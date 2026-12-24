// The preview's width: presets, the number on the blue line, either edge (a pointer), or the right one (the keyboard).
// The window stays centred, so an edge moves half as far as the width changes: a drag counts twice.
// Every part opens at the desktop width.
// A part as wide as the page (a section, the navigation, the footer) is scaled down: 1920 always fits the canvas, so every width
// from 375 up can be dragged to on any screen, and the scale never changes mid-drag: the edge stays under the pointer.
// A small control is always at its real size, in the middle of what shows: past the canvas's width the edge stays at the
// canvas's side, the page keeps its width and is told how much of it is seen.
import { rangeOf, RANGES } from '@inbold/ui-debug/devices'

const MIN = 375
const MAX = 1920
const DESKTOP = 1440
/** The first and the last width of each range: a drag catches on them (hold Alt to pass) */
const CATCH = [375, 390, 767, 768, 1023, 1024, 1279, 1280, 1440, 1920]
const CATCH_WITHIN = 8
/** A control's sizes stand side by side where each has this much, else one under the other */
const COLUMN = 280

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const root = document.querySelector<HTMLElement>('.preview')!
const stage = $('stage')
const frame = $('frame')
/** The windows, one for each look of the part */
const views = [...document.querySelectorAll<HTMLElement>('.view')].map((box) => ({
	box,
	screen: box.querySelector<HTMLElement>('.screen')!,
	frame: box.querySelector('iframe')!,
	height: 0,
	/** How much of its width the page thinks is seen */
	room: 0,
	/** A control in its sizes: a caption for each, and how tall the tallest is */
	sizes: [...box.querySelectorAll<HTMLElement>('.size')],
	tallest: 0,
	/** A hero: as tall as the device's window, whatever it holds */
	first: false,
	/** It has said what it holds */
	ready: false,
	missing: false,
}))
const windows = $('windows')
const handle = $('handle')
const handles = [...root.querySelectorAll<HTMLElement>('.handle')]
const field = $<HTMLInputElement>('width')
const presets = [...root.querySelectorAll<HTMLButtonElement>('.seg button')]
const small = 'small' in root.dataset

const KEY = 'design-system-width'
const clamp = (n: number) => Math.round(Math.min(MAX, Math.max(MIN, n)))
const stored = Number(
	new URLSearchParams(location.hash.slice(1)).get('w') ?? sessionStorage.getItem(KEY),
)
const phone = matchMedia('(max-width: 47.99rem)')
let width = stored ? clamp(stored) : phone.matches ? MIN : DESKTOP
for (const v of views) v.height = small ? 240 : 800
let scale = 1

/** The window's height at a width: a phone, a tablet held upright, then a laptop growing to 1080 at 1920. */
function windowHeight() {
	const range = rangeOf(width)
	if (range === 'mobile') return 844
	if (range === 'tablet') return 1024
	return Math.max(800, Math.round((width * 9) / 16))
}

function draw() {
	// On a phone there are no edges to drag: each width fits the screen on its own
	const base = phone.matches ? width : MAX
	const room = Math.floor(stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft))
	scale = small ? 1 : Math.min(1, room / base)
	const seen = Math.min(width * scale, room)

	windows.style.width = `${seen}px`
	for (const v of views) {
		if (v.first) v.height = windowHeight()
		// Room for a caption under each
		const stacked = seen < v.sizes.length * COLUMN
		const rows = stacked ? v.sizes.length : 1
		if (v.tallest) v.height = (rows * Math.max(132, v.tallest * scale + 88)) / scale
		v.box.toggleAttribute('data-stacked', stacked)
		v.screen.style.height = `${v.height * scale}px`
		v.frame.style.width = `${width}px`
		v.frame.style.height = `${v.height}px`
		v.frame.style.transform = `scale(${scale})`
		if (!small) continue
		// The page's middle in the window's
		v.frame.style.marginInlineStart = `${(seen - width) / 2}px`
		if (v.ready && !v.missing && v.room !== seen) {
			v.room = seen
			v.frame.contentWindow?.postMessage({ type: 'ui-room', width: seen, stacked }, '*')
		}
	}

	const range = rangeOf(width)
	for (const b of presets)
		b.setAttribute('aria-pressed', String(b.dataset.ranges!.split(' ').includes(range)))
	if (document.activeElement !== field) field.value = String(width)
	const percent = document.getElementById('scale')
	if (percent) percent.textContent = `${Math.round(scale * 100)}%`
	handle.setAttribute('aria-valuemax', String(MAX))
	handle.setAttribute('aria-valuenow', String(width))
	handle.setAttribute('aria-valuetext', `${width} pixels, ${RANGES[range]}`)
}

function save() {
	sessionStorage.setItem(KEY, String(width))
	history.replaceState(null, '', `#w=${width}`)
}
function resize(to: number) {
	cancelAnimationFrame(gliding)
	gliding = 0
	width = clamp(to)
	draw()
	save()
}

/** A device picked with the pointer: the page reflows through every width on the way, from wherever it is now. */
let gliding = 0
let goal = 0
const calm = matchMedia('(prefers-reduced-motion: reduce)')
function glide(to: number) {
	cancelAnimationFrame(gliding)
	goal = to
	const from = width
	const start = performance.now()
	const step = (now: number) => {
		const t = Math.min(1, Math.max(0, (now - start) / 320))
		width = Math.round(from + (to - from) * (1 - (1 - t) ** 4))
		draw()
		if (t < 1) gliding = requestAnimationFrame(step)
		else {
			gliding = 0
			save()
		}
	}
	gliding = requestAnimationFrame(step)
}
for (const b of presets)
	b.addEventListener('click', (e) => {
		const to = Number(b.dataset.width)
		// From the keyboard (no click count), or with reduced motion: at once
		if (e.detail && !calm.matches) glide(to)
		else resize(to)
	})

// ---------- the field ----------
const commit = () => {
	resize(Number(field.value) || width)
	field.value = String(width)
}
field.addEventListener('focus', () => {
	// Still on its way to a device: arrive, so the number is the final one
	if (gliding) resize(goal)
	field.value = String(width)
	field.select()
})
field.addEventListener('blur', commit)
field.addEventListener('keydown', (e) => {
	if (e.key === 'Enter') commit()
	if (e.key === 'Escape') field.value = String(width)
	if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
	e.preventDefault()
	field.value = String(width + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1))
	commit()
})

// ---------- the edges ----------
/** seen: the window's own width, less than the page's where the canvas cuts it */
let drag: {
	id: number
	x: number
	from: number
	seen: number
	side: number
	scale: number
} | null = null
function drop() {
	if (!drag) return
	drag = null
	root.removeAttribute('data-dragging')
	save()
}
for (const edge of handles) {
	edge.addEventListener('pointerdown', (e) => {
		// Ctrl and a click is a Mac's right click
		if (drag || e.button || e.ctrlKey) return
		// A typed number counts first (blur commits it): the drag starts from there
		if (document.activeElement === field) field.blur()
		cancelAnimationFrame(gliding)
		gliding = 0
		drag = {
			id: e.pointerId,
			x: e.clientX,
			from: width,
			seen: small ? windows.clientWidth : width,
			side: Number(edge.dataset.side),
			scale,
		}
		edge.setPointerCapture(e.pointerId)
		root.setAttribute('data-dragging', '')
	})
	edge.addEventListener('pointermove', (e) => {
		if (e.pointerId !== drag?.id) return
		if (!e.buttons) return drop()
		const by = (2 * drag.side * (e.clientX - drag.x)) / drag.scale
		// Cut by the canvas, the edge leaves its side only past a wobble, then it is under the pointer
		const cut = by < 0 && drag.seen < drag.from
		const to = !cut ? drag.from + by : by < -2 * CATCH_WITHIN ? drag.seen + by : drag.from
		// The nearest one: a range's last width and the next one's first are 1px apart
		const near = CATCH.reduce((a, b) => (Math.abs(b - to) < Math.abs(a - to) ? b : a))
		width = clamp(!e.altKey && Math.abs(near - to) <= CATCH_WITHIN ? near : to)
		draw()
	})
	// However it ends: released, cancelled, or taken by a menu
	edge.addEventListener('lostpointercapture', drop)
}
handle.addEventListener('keydown', (e) => {
	const step = e.shiftKey ? 10 : 1
	const to = { ArrowLeft: width - step, ArrowRight: width + step, Home: MIN, End: MAX }[e.key]
	if (to === undefined) return
	e.preventDefault()
	resize(to)
})

// ---------- the pages in the windows ----------
// They show only once each page says it holds the part alone (tools/ui-debug/preview.js): never the whole page, and nothing
// moves as the next one arrives. After 4s, those that answered show; if none did, the server is the problem
const show = () => {
	const ready = views.filter((v) => v.ready)
	const none = ready.length > 0 && ready.every((v) => v.missing)
	for (const v of views) v.box.hidden = !v.ready || v.missing
	$('stale').hidden = ready.length > 0
	$('missing').hidden = !none
	frame.hidden = !ready.length || none
	frame.removeAttribute('data-waiting')
}
let late = false
const waiting = window.setTimeout(() => {
	late = true
	show()
}, 4000)
addEventListener('message', (e) => {
	const from = views.find((v) => v.frame.contentWindow === e.source)
	if (!from || e.data?.type !== 'ui-preview') return
	from.ready = true
	from.missing = Boolean(e.data.missing)
	from.first = Boolean(e.data.first)
	// None yet, or it has loaded again
	from.room = e.data.room ?? 0
	if (e.data.height) from.height = e.data.height
	if (e.data.sizes) {
		from.tallest = e.data.tallest
		from.sizes.forEach((size, i) => (size.textContent = `${e.data.sizes[i]}px`))
	}
	draw()
	const all = views.every((v) => v.ready)
	if (all) clearTimeout(waiting)
	if (all || late) show()
})
// It may have reported before this script ran
for (const v of views) v.frame.contentWindow?.postMessage({ type: 'ui-report' }, '*')
new ResizeObserver(draw).observe(stage)
