// The tablet board: one page at 768, 834, 1024 and 1279 side by side (both ends of tablet and tablet wide), scrolled together
// section by section. For reviewing the derived tablet layouts. A second tab shows the project's
// handoff prompts (handoff/*.md) as they are, to copy into another person's agent.
import { handoffPage } from './lib/handoff-html.mjs'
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
	board: $('#tb-board'),
	tabs: [...document.querySelectorAll('#tb-tabs [role="tab"]')],
	tools: [...document.querySelectorAll('.tb-tools')],
	handoff: $('#tb-handoff'),
	doc: $('#tb-doc'),
	filePick: $('#tb-file-pick'),
	file: $('#tb-file'),
	path: $('#tb-path'),
	meta: $('#tb-meta'),
	copy: $('#tb-copy'),
	download: $('#tb-download'),
	text: $('#tb-text'),
	empty: $('#tb-empty'),
	status: $('#tb-status'),
}
const state = { page: '/', zoom: 'fit', pages: [], view: 'board', file: '', files: [] }
/** An export build (pnpm ship <name>) carries the project in the page and has no canvas: the /__canvas/api calls below
 * are dev only, and dropped from the build. */
const built = import.meta.env.DEV ? null : JSON.parse(document.getElementById('tb-data')?.textContent || 'null')

function readHash() {
	const p = new URLSearchParams(location.hash.slice(1))
	if (p.get('page')) state.page = p.get('page')
	if (['fit', '0.5', '0.75', '1'].includes(p.get('zoom'))) state.zoom = p.get('zoom')
	if (p.get('view') === 'handoff') state.view = 'handoff'
	if (p.get('file')) state.file = p.get('file')
}
function writeHash() {
	const p = new URLSearchParams({ page: state.page })
	if (state.zoom !== 'fit') p.set('zoom', state.zoom)
	if (state.view === 'handoff') p.set('view', 'handoff')
	if (state.view === 'handoff' && state.file) p.set('file', state.file)
	history.replaceState(null, '', '#' + p)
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
	if (ui.board.hidden) return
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

// ---------- views: the board, the handoff prompt (tabs, per the WAI-ARIA APG: arrows move and select) ----------
function show(view, { focus = false } = {}) {
	state.view = view
	for (const t of ui.tabs) {
		const on = t.dataset.view === view
		t.setAttribute('aria-selected', String(on))
		t.tabIndex = on ? 0 : -1
		if (on && focus) t.focus()
	}
	ui.board.hidden = view !== 'board'
	ui.handoff.hidden = view !== 'handoff'
	for (const el of ui.tools) el.hidden = el.dataset.view !== view
	writeHash()
	if (view === 'board') fit()
	else loadHandoff()
}
for (const t of ui.tabs) {
	t.addEventListener('click', () => show(t.dataset.view))
	t.addEventListener('keydown', (e) => {
		const i = ui.tabs.indexOf(t)
		const n = ui.tabs.length
		const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
		if (next === undefined) return
		e.preventDefault()
		show(ui.tabs[next].dataset.view, { focus: true })
	})
}

/** Read fresh each time the tab opens: an edit to the file shows without a reload. */
async function loadHandoff() {
	let files = built?.handoff ?? []
	if (import.meta.env.DEV) {
		try {
			const res = await fetch('/__canvas/api/handoff')
			const data = await res.json()
			if (!res.ok) throw new Error(data.error ?? res.statusText)
			files = data.files ?? []
		} catch (e) {
			ui.doc.hidden = true
			ui.empty.hidden = false
			ui.empty.textContent = `The handoff prompts did not load: ${e.message}`
			return
		}
	}
	state.files = files
	ui.doc.hidden = files.length === 0
	ui.empty.hidden = files.length > 0
	if (!files.length) {
		ui.empty.textContent =
			'No handoff prompt yet. A Markdown file in this project’s handoff folder shows here, ready to copy.'
		return
	}
	if (!files.some((f) => f.name === state.file)) state.file = files[0].name
	ui.file.replaceChildren(
		...files.map((f) => {
			const o = document.createElement('option')
			o.value = o.textContent = f.name
			return o
		}),
	)
	ui.file.value = state.file
	ui.filePick.hidden = files.length < 2
	render()
}
function render() {
	const f = state.files.find((x) => x.name === state.file)
	if (!f) return
	ui.path.textContent = `handoff/${f.name}`
	ui.path.hidden = state.files.length > 1
	const lines = f.text.split('\n').length
	ui.meta.textContent = `${new Intl.NumberFormat().format(lines)} lines`
	ui.text.textContent = f.text
	// Download .html: the prompt as one standalone page to send (lib/handoff-html.mjs), named after the file
	if (ui.download.href.startsWith('blob:')) URL.revokeObjectURL(ui.download.href)
	const page = handoffPage({ name: f.name, markdown: f.text })
	ui.download.href = URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' }))
	ui.download.download = f.name.replace(/\.md$/, '.html')
	writeHash()
}
ui.file.addEventListener('change', () => {
	state.file = ui.file.value
	render()
	ui.handoff.scrollTop = 0
})

let copied = 0
ui.copy.addEventListener('click', async () => {
	const f = state.files.find((x) => x.name === state.file)
	if (!f) return
	try {
		await navigator.clipboard.writeText(f.text)
		ui.copy.dataset.state = 'copied'
		ui.status.textContent = `${f.name} copied to the clipboard`
		clearTimeout(copied)
		copied = setTimeout(() => {
			ui.copy.dataset.state = 'idle'
			ui.status.textContent = ''
		}, 2000)
	} catch {
		// No clipboard (an insecure origin, a refused permission): select the text for ⌘C
		getSelection().selectAllChildren(ui.text)
		ui.status.textContent = 'Copy was refused: the text is selected, press Command C or Control C'
	}
})

// ---------- start ----------
const data = import.meta.env.DEV ? await (await fetch('/__canvas/api/state')).json() : built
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
show(state.view)
load()
