// UI debug: one page at the popular widths of a device (mobile, tablet, desktop: lib/devices.mjs) side by side, scrolled
// together section by section. For debugging a layout across the widths of a range.
import { DEVICES } from './lib/devices.mjs'

/** Where the project's pages start: nothing on its dev server, /<name>/demo on the shipped site */
const BASE = location.pathname.split('/__ui-debug')[0]

const $ = (s) => document.querySelector(s)
const ui = {
	project: $('#tb-project'),
	devices: [...document.querySelectorAll('#tb-device button')],
	widths: $('#tb-widths'),
	page: $('#tb-page'),
	zoom: [...document.querySelectorAll('#tb-zoom button')],
	sync: $('#tb-sync'),
	board: $('#tb-board'),
}
const state = { device: 'desktop', project: '', page: '/', zoom: 'fit', pages: [] }
/** An export build (pnpm ship) carries the project in the page: the /__ui-debug/api calls below are dev only, and
 * dropped from the build. */
const built = import.meta.env.DEV ? null : JSON.parse(document.getElementById('tb-data')?.textContent || 'null')

function readHash() {
	const p = new URLSearchParams(location.hash.slice(1))
	if (Object.hasOwn(DEVICES, p.get('device'))) state.device = p.get('device')
	if (p.get('page')) state.page = p.get('page')
	if (['fit', '0.5', '0.75', '1'].includes(p.get('zoom'))) state.zoom = p.get('zoom')
}
function writeHash() {
	const p = new URLSearchParams({ device: state.device, page: state.page })
	if (state.zoom !== 'fit') p.set('zoom', state.zoom)
	history.replaceState(null, '', '#' + p)
}

// ---------- frames: the device's widths ----------
let frames = []

function build() {
	const device = DEVICES[state.device]
	frames = device.frames.map(({ w, h, note }) => {
		const col = document.createElement('section')
		col.className = 'tb-col'
		col.setAttribute('aria-label', `${w} by ${h} pixels`)
		const label = document.createElement('p')
		label.className = 'tb-label'
		label.innerHTML = `<b>${w}×${h}</b><span></span>`
		label.lastChild.textContent = note
		label.title = `${w}×${h}, ${note}`
		const sizer = document.createElement('div')
		sizer.className = 'tb-sizer'
		const frame = document.createElement('div')
		frame.className = 'tb-frame'
		const iframe = document.createElement('iframe')
		iframe.title = `The page at ${w} by ${h} pixels`
		frame.append(iframe)
		sizer.append(frame)
		col.append(label, sizer)
		const f = { w, h, col, sizer, frame, iframe }
		iframe.addEventListener('load', () => loaded(f))
		return f
	})
	ui.board.replaceChildren(...frames.map((f) => f.col))
	ui.board.scrollLeft = 0
	for (const b of ui.devices) b.setAttribute('aria-pressed', String(b.dataset.device === state.device))
	ui.widths.textContent = `${device.label}: ${device.frames.map((f) => f.w).join(', ')}`
	document.title = `UI debug · ${device.label} · ${state.project}`
	fit()
	load()
}

for (const b of ui.devices) {
	b.addEventListener('click', () => {
		if (b.dataset.device === state.device) return
		state.device = b.dataset.device
		writeHash()
		build()
	})
}

const GAP = 24
const LABEL = 28 // a label's line and the 8 under it

/** The frames in rows of `per`, as the board's grid lays them out: a column is as wide as its widest frame. The largest scale
 * at which they all show whole in the room given. */
function scaleFor(per, width, height) {
	const rows = Math.ceil(frames.length / per)
	const edge = 2 * DEVICES[state.device].bezel
	const cols = Array.from({ length: per }, (_, j) =>
		Math.max(0, ...frames.filter((_, i) => i % per === j).map((f) => f.w + edge)),
	)
	const tall = Array.from({ length: rows }, (_, r) =>
		Math.max(...frames.slice(r * per, r * per + per).map((f) => f.h + edge)),
	)
	const w = cols.reduce((n, c) => n + c, 0)
	const h = tall.reduce((n, t) => n + t, 0)
	return Math.min(1, (width - GAP * (per - 1)) / w, (height - LABEL * rows - GAP * (rows - 1)) / h)
}

/** Each frame is its viewport, scaled. Fit: every frame whole, in the rows that show them largest (four desktops in one row are
 * a fifth of their size, two rows of two near twice that); rows share the frames evenly. A fixed zoom: one row, scrolled sideways. */
function fit() {
	const width = ui.board.clientWidth - 2 * GAP
	const height = ui.board.clientHeight - 16 - GAP
	let per = frames.length
	let s = Number(state.zoom)
	if (state.zoom === 'fit') {
		s = 0
		for (let rows = 1; rows <= frames.length; rows++) {
			const n = Math.ceil(frames.length / rows)
			if (n === per && rows > 1) continue
			const t = scaleFor(n, width, height)
			// a second row only when it shows the frames clearly larger
			if (t > s * 1.05) {
				s = t
				per = n
			}
		}
		s = Math.max(0.05, s)
	}
	ui.board.style.gridTemplateColumns = `repeat(${per}, max-content)`
	const { bezel, radius } = DEVICES[state.device]
	ui.board.style.setProperty('--bezel', `${bezel * s}px`)
	ui.board.style.setProperty('--body-radius', `${(bezel + radius) * s}px`)
	// Inside the scaled frame, so not scaled here
	ui.board.style.setProperty('--screen-radius', `${radius}px`)
	for (const f of frames) {
		const w = (f.w + 2 * bezel) * s
		f.frame.style.width = f.w + 'px'
		f.frame.style.height = f.h + 'px'
		f.frame.style.transform = `scale(${s})`
		f.col.style.width = w + 'px'
		f.sizer.style.width = w + 'px'
		f.sizer.style.height = (f.h + 2 * bezel) * s + 'px'
	}
	for (const b of ui.zoom) b.setAttribute('aria-pressed', String(b.dataset.zoom === state.zoom))
}
addEventListener('resize', fit)
for (const b of ui.zoom) {
	b.addEventListener('click', () => {
		state.zoom = b.dataset.zoom
		writeHash()
		fit()
	})
}

function load() {
	for (const f of frames) f.iframe.src = BASE + state.page
}
ui.page.addEventListener('change', () => {
	state.page = ui.page.value
	writeHash()
	load()
})

// ---------- scroll together, section by section ----------
/** The outermost patterns in the page's content, in order: the same list at every width (the bar stays on top, so it never counts). */
const sections = (doc) =>
	[...((doc?.querySelector('main') ?? doc?.body)?.querySelectorAll('[data-pattern]') ?? [])].filter(
		(el) => !el.parentElement.closest('[data-pattern]'),
	)

let leading = null
let release = 0
function follow(from) {
	if (!ui.sync.checked || (leading && leading !== from)) return
	leading = from
	clearTimeout(release)
	release = setTimeout(() => (leading = null), 120)
	const doc = from.iframe.contentDocument
	const list = sections(doc)
	// The section at the top of the leading frame, and how far into it
	const i = Math.max(
		0,
		list.findIndex((el) => el.getBoundingClientRect().bottom > 0),
	)
	const r = list[i]?.getBoundingClientRect()
	const into = r && r.height ? Math.min(1, Math.max(0, -r.top / r.height)) : 0
	for (const f of frames) {
		if (f === from) continue
		const win = f.iframe.contentWindow
		const el = sections(f.iframe.contentDocument)[i]
		if (!win || !el) continue
		const er = el.getBoundingClientRect()
		win.scrollTo({ top: er.top + win.scrollY + into * er.height, behavior: 'instant' })
	}
}

/** A frame loaded: hide the dev toolbar, follow its scroll, and take every frame to a page a link led to. */
function loaded(f) {
	const doc = f.iframe.contentDocument
	if (!doc?.body) return
	const style = doc.createElement('style')
	style.textContent = 'astro-dev-toolbar { display: none !important; }'
	doc.head.append(style)
	f.iframe.contentWindow.addEventListener('scroll', () => follow(f), { passive: true })
	// A link followed in one frame: every frame goes there
	const path = f.iframe.contentWindow.location.pathname.slice(BASE.length).replace(/\/$/, '') || '/'
	if (path !== state.page && state.pages.includes(path)) {
		state.page = path
		ui.page.value = path
		writeHash()
		for (const g of frames) if (g !== f) g.iframe.src = BASE + path
	}
}

// ---------- start ----------
const data = import.meta.env.DEV ? await (await fetch('/__ui-debug/api/state')).json() : built
state.pages = data.pages ?? ['/']
state.project = data.project ?? 'Project'
ui.project.textContent = `${state.project} · UI debug`
for (const p of state.pages) {
	const o = document.createElement('option')
	o.value = o.textContent = p
	ui.page.append(o)
}
readHash()
if (!state.pages.includes(state.page)) state.page = state.pages[0] ?? '/'
ui.page.value = state.page
build()
