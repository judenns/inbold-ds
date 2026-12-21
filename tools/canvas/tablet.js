// The tablet board: one page at 768, 834, 1024 and 1279 side by side (both ends of tablet and tablet wide), scrolled together
// section by section. For reviewing the derived tablet layouts; edit them in the layout canvas.
import { RANGES, rangeOf } from './lib/overrides.mjs'

const FRAMES = [
	{ w: 768, note: 'start of tablet' },
	{ w: 834, note: 'iPad portrait' },
	{ w: 1024, note: 'start of tablet wide' },
	{ w: 1279, note: 'end of tablet wide' },
]

const $ = (s) => document.querySelector(s)
const ui = {
	project: $('#tb-project'),
	page: $('#tb-page'),
	zoom: [...document.querySelectorAll('#tb-zoom button')],
	sync: $('#tb-sync'),
	canvas: $('#tb-canvas'),
	board: $('#tb-board'),
}
const state = { page: '/', zoom: 'fit', pages: [] }

function readHash() {
	const p = new URLSearchParams(location.hash.slice(1))
	if (p.get('page')) state.page = p.get('page')
	if (['fit', '0.5', '0.75', '1'].includes(p.get('zoom'))) state.zoom = p.get('zoom')
}
function writeHash() {
	const p = new URLSearchParams({ page: state.page })
	if (state.zoom !== 'fit') p.set('zoom', state.zoom)
	history.replaceState(null, '', '#' + p)
	ui.canvas.href = `/__canvas#page=${encodeURIComponent(state.page)}&w=1024`
}

// ---------- frames ----------
const frames = FRAMES.map(({ w, note }) => {
	const range = rangeOf(w)
	const col = document.createElement('section')
	col.className = 'tb-col'
	col.setAttribute('aria-label', `${w} pixels wide`)
	const label = document.createElement('p')
	label.className = 'tb-label'
	label.innerHTML = `<b>${w}</b><span class="tb-chip" data-range="${range}"><i></i></span><span></span>`
	label.querySelector('.tb-chip').append(RANGES[range].label.replace(/\s*\(.*\)$/, ''))
	label.lastChild.textContent = note
	const sizer = document.createElement('div')
	sizer.className = 'tb-sizer'
	const frame = document.createElement('div')
	frame.className = 'tb-frame'
	const iframe = document.createElement('iframe')
	iframe.title = `The page at ${w} pixels`
	frame.append(iframe)
	sizer.append(frame)
	col.append(label, sizer)
	ui.board.append(col)
	return { w, col, sizer, frame, iframe }
})

function fit() {
	const gaps = 24 * (frames.length - 1) + 48
	const total = frames.reduce((n, f) => n + f.w, 0)
	const s = state.zoom === 'fit' ? Math.min(1, (ui.board.clientWidth - gaps) / total) : Number(state.zoom)
	const h = Math.max(300, ui.board.clientHeight - 16 - 24 - 28)
	for (const f of frames) {
		f.frame.style.width = f.w + 'px'
		f.frame.style.height = h / s + 'px'
		f.frame.style.transform = `scale(${s})`
		f.sizer.style.width = f.w * s + 'px'
		f.sizer.style.height = h + 'px'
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
	for (const f of frames) f.iframe.src = state.page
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

for (const f of frames) {
	f.iframe.addEventListener('load', () => {
		const doc = f.iframe.contentDocument
		if (!doc?.body) return
		const style = doc.createElement('style')
		style.textContent = 'astro-dev-toolbar { display: none !important; }'
		doc.head.append(style)
		f.iframe.contentWindow.addEventListener('scroll', () => follow(f), { passive: true })
		// A link followed in one frame: every frame goes there
		const path = f.iframe.contentWindow.location.pathname.replace(/\/$/, '') || '/'
		if (path !== state.page && state.pages.includes(path)) {
			state.page = path
			ui.page.value = path
			writeHash()
			for (const g of frames) if (g !== f) g.iframe.src = path
		}
	})
}

// ---------- start ----------
const res = await fetch('/__canvas/api/state')
const data = await res.json()
state.pages = data.pages ?? ['/']
ui.project.textContent = `${data.project ?? 'Project'} · tablet`
document.title = `Tablet board · ${data.project ?? ''}`
for (const p of state.pages) {
	const o = document.createElement('option')
	o.value = o.textContent = p
	ui.page.append(o)
}
readHash()
if (!state.pages.includes(state.page)) state.page = state.pages[0] ?? '/'
ui.page.value = state.page
writeHash()
fit()
load()
