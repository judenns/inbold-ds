// The preview's width: presets, the number on the blue line, either edge (a pointer), or the right one (the keyboard).
// The window stays centred, so an edge moves half as far as the width changes: a drag counts twice.
// Scale: 1920 always fits the canvas, so every width from 375 up can be dragged to on any screen, and the scale never changes mid-drag:
// the edge stays under the pointer. A small control opens narrower and at its real size; past the canvas's width the edge
// stays at the canvas's side and the page scales down instead.
import { rangeOf, RANGES } from '@inbold/ui-debug/devices'

const MIN = 375
const MAX = 1920
const DESKTOP = 1440
const SMALL = 720
/** The first and the last width of each range: a drag catches on them (hold Alt to pass) */
const CATCH = [375, 390, 767, 768, 1023, 1024, 1279, 1280, 1440, 1920]
const CATCH_WITHIN = 8

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const root = document.querySelector<HTMLElement>('.preview')!
const stage = $('stage')
const frame = $('frame')
const view = $<HTMLIFrameElement>('view')
const screen = $('screen')
const handle = $('handle')
const handles = [...root.querySelectorAll<HTMLElement>('.handle')]
const field = $<HTMLInputElement>('width')
const example = document.querySelector<HTMLSelectElement>('#example')
const presets = [...root.querySelectorAll<HTMLButtonElement>('.seg button')]
const small = 'small' in root.dataset

const KEY = small ? 'design-system-width-small' : 'design-system-width'
const clamp = (n: number) => Math.round(Math.min(MAX, Math.max(MIN, n)))
const stored = Number(
	new URLSearchParams(location.hash.slice(1)).get('w') ?? sessionStorage.getItem(KEY),
)
const phone = matchMedia('(max-width: 47.99rem)')
let width = stored ? clamp(stored) : phone.matches ? MIN : small ? SMALL : DESKTOP
let height = small ? 240 : 800
let scale = 1

function draw() {
	// On a phone there are no edges to drag: each width fits the screen on its own
	const base = phone.matches || small ? width : MAX
	const room = stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft)
	scale = Math.min(1, room / base)

	screen.style.width = `${width * scale}px`
	screen.style.height = `${height * scale}px`
	view.style.width = `${width}px`
	view.style.height = `${height}px`
	view.style.transform = `scale(${scale})`

	const range = rangeOf(width)
	for (const b of presets)
		b.setAttribute('aria-pressed', String(b.dataset.ranges!.split(' ').includes(range)))
	if (document.activeElement !== field) field.value = String(width)
	$('scale').textContent = `${Math.round(scale * 100)}%`
	handle.setAttribute('aria-valuemax', String(MAX))
	handle.setAttribute('aria-valuenow', String(width))
	handle.setAttribute('aria-valuetext', `${width} pixels, ${RANGES[range]}`)
	const page = example?.selectedOptions[0].text.trim() ?? root.dataset.example
	$('reference').dataset.copy = `${root.dataset.name} at ${width}, ${page}`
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
let drag: { id: number; x: number; from: number; side: number; scale: number } | null = null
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
			side: Number(edge.dataset.side),
			scale: small ? 1 : scale,
		}
		edge.setPointerCapture(e.pointerId)
		root.setAttribute('data-dragging', '')
	})
	edge.addEventListener('pointermove', (e) => {
		if (e.pointerId !== drag?.id) return
		if (!e.buttons) return drop()
		const to = drag.from + (2 * drag.side * (e.clientX - drag.x)) / drag.scale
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

// ---------- the page in the frame ----------
// The frame shows only once the page says it holds the part alone (tools/ui-debug/preview.js): never the whole page
let waiting = 0
function wait() {
	clearTimeout(waiting)
	frame.setAttribute('data-waiting', '')
	waiting = window.setTimeout(() => {
		frame.hidden = true
		$('stale').hidden = false
	}, 4000)
}
wait()
example?.addEventListener('change', () => {
	wait()
	// replace: Back leaves the page, never the example
	view.contentWindow!.location.replace(example.value)
	draw()
})
addEventListener('message', (e) => {
	if (e.source !== view.contentWindow || e.data?.type !== 'ui-preview') return
	clearTimeout(waiting)
	frame.removeAttribute('data-waiting')
	$('stale').hidden = true
	$('missing').hidden = !e.data.missing
	frame.hidden = Boolean(e.data.missing)
	if (e.data.height) height = e.data.height
	draw()
})
// It may have reported before this script ran
view.contentWindow?.postMessage({ type: 'ui-report' }, '*')
new ResizeObserver(draw).observe(stage)
