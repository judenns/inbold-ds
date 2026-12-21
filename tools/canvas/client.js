// The layout canvas: preview a page at any width, click a part, tune its layout for one breakpoint range in the
// inspector, see it live, save it to the project's overrides. Rules: AGENTS.md (Responsive), skill inbold-layout-canvas.
import { icon } from './icons.js'
import { RANGES, declsOf, findRule, rangeOf, scopeOf, setRule, targetOf, toCss } from './lib/overrides.mjs'

const $ = (s) => document.querySelector(s)

/** A small element builder: h('div', { class, onclick, … }, ...children). */
function h(tag, attrs = {}, ...kids) {
	const el = document.createElement(tag)
	for (const [k, v] of Object.entries(attrs)) {
		if (v == null || v === false) continue
		if (k === 'class') el.className = v
		else if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
		else el.setAttribute(k, v === true ? '' : v)
	}
	el.append(...kids.flat(Infinity).filter((k) => k != null && k !== false))
	return el
}
function svg(name, size) {
	const t = document.createElement('template')
	t.innerHTML = icon(name, size)
	return t.content.firstChild
}

const ui = {
	project: $('#cv-project'),
	page: $('#cv-page'),
	devices: [...document.querySelectorAll('#cv-devices button')],
	width: $('#cv-width'),
	range: $('#cv-range'),
	modeSelect: $('#cv-mode-select'),
	modeInteract: $('#cv-mode-interact'),
	status: $('#cv-status'),
	save: $('#cv-save'),
	stage: $('#cv-stage'),
	sizer: $('#cv-sizer'),
	frame: $('#cv-frame'),
	frameLabel: $('#cv-frame-label'),
	iframe: $('#cv-iframe'),
	handle: $('#cv-handle'),
	tabs: { style: $('#cv-tab-style'), changes: $('#cv-tab-changes') },
	panels: { style: $('#cv-style'), changes: $('#cv-changes-panel') },
	style: $('#cv-style'),
	changes: $('#cv-changes'),
	count: $('#cv-count'),
}

const STEPS = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 100, 120, 160]
const TOKENS = ['--section-gap', '--band-y', '--head-gap', '--subsection-gap', '--grid-gutter', '--gutter']
const SKIP = 'script, style, template, link, meta, br, svg, path, [data-cv-ui]'
const LEAF = 'p, h1, h2, h3, h4, h5, h6, span, a, dt, dd, label, small, strong, em, b, i, address, time, code'

const state = {
	project: '',
	pages: [],
	model: { version: 1, rules: [] },
	saved: '',
	rev: '', // the revision of overrides.json this model came from: a save from a stale copy is refused
	page: '/',
	width: 1440,
	apply: 'auto', // 'auto' (the range of the preview width) or 'tablet-all'
	interact: false,
	sel: null, // { pattern, index, target }
}
/** The selected elements in the frame: the pattern's root and the node inside it (the root itself for the whole pattern). */
let cur = null
let savedMsg = ''
const closed = new Set(['Visibility'])

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const rangeName = (r) => RANGES[r].label.replace(/\s*\(.*\)$/, '')
const rangeSpan = (r) => RANGES[r].label.match(/\((.*)\)/)?.[1] ?? ''

// ---------- state in the URL ----------
function readHash() {
	const p = new URLSearchParams(location.hash.slice(1))
	if (p.get('page')) state.page = p.get('page')
	const w = Number(p.get('w'))
	if (w >= 320 && w <= 2560) state.width = w
	if (p.get('apply') === 'tablet-all') state.apply = 'tablet-all'
}
function writeHash() {
	const p = new URLSearchParams({ page: state.page, w: String(state.width) })
	if (state.apply !== 'auto') p.set('apply', state.apply)
	history.replaceState(null, '', '#' + p)
}

function range() {
	const r = rangeOf(state.width)
	return state.apply === 'tablet-all' && r.startsWith('tablet') ? 'tablet-all' : r
}
const keyOf = () => ({ pattern: state.sel.pattern, range: range(), target: state.sel.target })
const ruleNow = () => (state.sel ? findRule(state.model, keyOf()) : undefined)
const dirty = () => JSON.stringify(state.model) !== state.saved

function sync() {
	const d = dirty()
	ui.save.disabled = !d
	ui.status.toggleAttribute('data-dirty', d)
	ui.status.textContent = d ? 'Unsaved' : savedMsg
	ui.status.title = ''
}

// ---------- the stage ----------
function fit() {
	const avail = Math.max(200, ui.stage.clientWidth - 48 - 16)
	const s = Math.min(1, avail / state.width)
	const height = Math.max(400, ui.stage.clientHeight - 60)
	ui.frame.style.width = state.width + 'px'
	ui.frame.style.height = height / s + 'px'
	ui.frame.style.transform = s < 1 ? `scale(${s})` : ''
	ui.sizer.style.width = state.width * s + 'px'
	ui.sizer.style.height = height + 'px'
	ui.width.value = state.width
	for (const b of ui.devices) b.setAttribute('aria-pressed', String(Number(b.dataset.w) === state.width))
	const r = range()
	ui.range.dataset.range = r
	ui.range.lastElementChild.textContent = `${rangeName(r)} · ${rangeSpan(r)}`
	ui.frameLabel.replaceChildren(h('b', {}, `${state.width}px`), s < 1 ? `shown at ${Math.round(s * 100)}%` : '')
	return s
}

let reopenTimer
function setWidth(w) {
	state.width = Math.round(clamp(w, 320, 2560))
	if (state.apply === 'tablet-all' && !rangeOf(state.width).startsWith('tablet')) state.apply = 'auto'
	tokenCache.clear()
	fit()
	writeHash()
	clearTimeout(reopenTimer)
	reopenTimer = setTimeout(restoreSelection, 150)
}

/** Edit another range: move the preview into it, so what you edit is what you see. */
function setRange(r) {
	state.apply = r === 'tablet-all' ? 'tablet-all' : 'auto'
	const now = rangeOf(state.width)
	if (r === 'tablet-all' ? now.startsWith('tablet') : now === r) {
		fit()
		writeHash()
		restoreSelection()
	} else setWidth(RANGES[r].preview)
}

for (const b of ui.devices) b.addEventListener('click', () => setWidth(Number(b.dataset.w)))
ui.width.addEventListener('change', () => setWidth(Number(ui.width.value) || state.width))
ui.handle.addEventListener('pointerdown', (e) => {
	e.preventDefault()
	ui.handle.setPointerCapture(e.pointerId)
	const x0 = e.clientX
	const w0 = state.width
	const s0 = fit()
	ui.sizer.dataset.dragging = ''
	const move = (ev) => setWidth(w0 + (ev.clientX - x0) / s0)
	const up = () => {
		ui.handle.removeEventListener('pointermove', move)
		ui.handle.removeEventListener('pointerup', up)
		ui.handle.removeEventListener('pointercancel', up)
		delete ui.sizer.dataset.dragging
	}
	ui.handle.addEventListener('pointermove', move)
	ui.handle.addEventListener('pointerup', up)
	ui.handle.addEventListener('pointercancel', up)
})
ui.handle.addEventListener('keydown', (e) => {
	const step = e.shiftKey ? 100 : 10
	if (e.key === 'ArrowLeft') setWidth(state.width - step)
	else if (e.key === 'ArrowRight') setWidth(state.width + step)
	else return
	e.preventDefault()
})
addEventListener('resize', fit)

ui.page.addEventListener('change', () => {
	state.page = ui.page.value
	state.sel = null
	writeHash()
	load()
})

function setMode(interact) {
	state.interact = interact
	ui.modeSelect.setAttribute('aria-pressed', String(!interact))
	ui.modeInteract.setAttribute('aria-pressed', String(interact))
	hover(null)
}
ui.modeSelect.addEventListener('click', () => setMode(false))
ui.modeInteract.addEventListener('click', () => setMode(true))

function setTab(name) {
	for (const [k, tab] of Object.entries(ui.tabs)) {
		tab.setAttribute('aria-selected', String(k === name))
		tab.tabIndex = k === name ? 0 : -1
		ui.panels[k].hidden = k !== name
	}
}
for (const [k, tab] of Object.entries(ui.tabs)) {
	tab.addEventListener('click', () => setTab(k))
	tab.addEventListener('keydown', (e) => {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
		const other = k === 'style' ? 'changes' : 'style'
		setTab(other)
		ui.tabs[other].focus()
	})
}

// ---------- the page in the frame ----------
const frameDoc = () => ui.iframe.contentDocument
const frameWin = () => ui.iframe.contentWindow

function load() {
	cur = null
	ui.iframe.src = state.page
}

const UI_CSS = `
[data-cv-hover] { outline: 1px solid #2563eb !important; outline-offset: -1px !important; }
[data-cv-root] { outline: 1px dashed rgb(37 99 235 / 0.7) !important; outline-offset: -1px !important; }
[data-cv-sel] { outline: 2px solid #2563eb !important; outline-offset: -2px !important; }
astro-dev-toolbar { display: none !important; }
.cv-tag { position: absolute; z-index: 2147483647; pointer-events: none; height: 18px; padding: 0 6px; font: 500 11px/18px ui-sans-serif, system-ui, sans-serif; letter-spacing: 0; text-transform: none; white-space: nowrap; border-radius: 3px; }
#cv-label { display: flex; gap: 6px; color: #fff; background: #2563eb; }
#cv-label[data-up] { pointer-events: auto; cursor: pointer; }
#cv-label .cv-up { padding-left: 6px; border-left: 1px solid rgb(255 255 255 / 0.4); }
#cv-hover { color: #2563eb; background: #fff; box-shadow: 0 0 0 1px #2563eb; }
#cv-grid { position: absolute; z-index: 2147483646; pointer-events: none; }
#cv-grid i { position: absolute; top: 0; bottom: 0; background: rgb(37 99 235 / 0.05); border-inline: 1px dashed rgb(37 99 235 / 0.35); }
#cv-grid i.on { background: rgb(37 99 235 / 0.12); }
.cv-tag[hidden], #cv-grid[hidden] { display: none !important; }
`

ui.iframe.addEventListener('load', () => {
	const doc = frameDoc()
	if (!doc?.body) return
	const make = (tag, id, cls) => {
		const el = doc.createElement(tag)
		if (id) el.id = id
		if (cls) el.className = cls
		el.dataset.cvUi = ''
		return el
	}
	const style = make('style')
	style.textContent = UI_CSS
	const label = make('div', 'cv-label', 'cv-tag')
	const tip = make('div', 'cv-hover', 'cv-tag')
	const grid = make('div', 'cv-grid')
	label.hidden = tip.hidden = grid.hidden = true
	doc.head.append(style, make('style', 'cv-live'))
	doc.body.append(grid, tip, label)
	tokenCache.clear()
	applyLive()

	doc.addEventListener('pointerover', onOver, true)
	doc.addEventListener('pointerout', (e) => !e.relatedTarget && hover(null), true)
	doc.addEventListener('click', onClick, true)
	doc.addEventListener('submit', (e) => !state.interact && e.preventDefault(), true)
	doc.addEventListener('keydown', onKey)

	// A link followed in Interact mode: keep the page list in step
	const path = frameWin().location.pathname.replace(/\/$/, '') || '/'
	if (path !== state.page && state.pages.includes(path)) {
		state.page = path
		ui.page.value = path
		state.sel = null
		writeHash()
	}
	restoreSelection()
})

function setAttr(doc, attr, el) {
	for (const old of doc.querySelectorAll(`[${attr}]`)) if (old !== el) old.removeAttribute(attr)
	el?.setAttribute(attr, '')
}

/** Put a tag at an element's top left corner: above it, or inside when there is no room above. */
function place(tag, el, text) {
	const win = frameWin()
	const r = el.getBoundingClientRect()
	if (!r.width && !r.height) return void (tag.hidden = true)
	const top = r.top + win.scrollY
	tag.hidden = false
	tag.textContent = text
	tag.style.left = Math.max(0, r.left + win.scrollX) + 'px'
	tag.style.top = (top >= 20 ? top - 20 : top + 2) + 'px'
}

/** Outline the part a click would select, with its name. `up`: the click goes to the selection's parent. */
function hover(part, up = false) {
	const doc = frameDoc()
	const tip = doc?.getElementById('cv-hover')
	if (!tip) return
	const show = part && part.node !== cur?.node ? part : null
	setAttr(doc, 'data-cv-hover', show?.node)
	if (!show) return void (tip.hidden = true)
	place(tip, show.node, (up ? '↑ ' : '') + labelFor(show.root, show.node))
	// Beside the selection's tag when both sit on one corner
	const label = doc.getElementById('cv-label')
	if (label.hidden || tip.hidden) return
	const a = label.getBoundingClientRect()
	const b = tip.getBoundingClientRect()
	if (Math.abs(a.top - b.top) < 18 && b.left < a.right && a.left < b.right) tip.style.left = a.right + frameWin().scrollX + 4 + 'px'
}

/** The deepest part under the last click: a click on it again selects one part up, so a wrapper its children cover can be reached. */
let lastHit = null

/** What a click on a target selects: the part under it, or the selection's parent when it is clicked again. */
function partAt(target) {
	const root = target.closest?.('[data-pattern]')
	if (!root) return null
	const hit = { root, node: nodeFrom(target, root) }
	const parent = cur && lastHit === hit.node && cur.node.contains(hit.node) ? parentOf(cur) : null
	return { hit, next: parent ?? hit, up: !!parent }
}

function onOver(e) {
	if (state.interact) return
	if (e.target.closest?.('#cv-label')) return hover(cur && parentOf(cur), true)
	const at = partAt(e.target)
	hover(at?.next, at?.up)
}

function onClick(e) {
	if (state.interact) return
	e.preventDefault()
	e.stopPropagation()
	if (e.target.closest?.('#cv-label')) return selectParent()
	const at = partAt(e.target)
	if (!at) return
	setTab('style')
	select(at.next.root, at.next.node, false)
	lastHit = at.hit.node
	// The pointer has not moved: show what the next click here does
	const then = partAt(e.target)
	hover(then.next, then.up)
}

// ---------- layout nodes inside a pattern ----------
const css = (el) => frameWin().getComputedStyle(el)
const hasKids = (el) => [...el.children].some((c) => !c.matches(SKIP))
const isGrid = (el) => hasKids(el) && /grid/.test(css(el).display)
const isFlex = (el) => hasKids(el) && /flex/.test(css(el).display)
const isLayout = (el) => !!el && (isGrid(el) || isFlex(el))
/** Text with no element inside it: nothing to lay out, its parent is the node. */
const isLeaf = (el) => el.matches(LEAF) && !hasKids(el)
/** A part worth selecting: a layout container, or an item of one. */
const relevant = (el) => !isLeaf(el) && (isLayout(el) || isLayout(el.parentElement))
const kindOf = (el) => (isGrid(el) ? 'grid' : isFlex(el) ? (css(el).flexDirection.startsWith('column') ? 'rows' : 'cols') : 'box')
const tracksOf = (cs) =>
	cs.gridTemplateColumns
		.split(' ')
		.map(parseFloat)
		.filter((n) => !Number.isNaN(n))

/** The node a click lands on: the nearest layout container or item between the target and the pattern's root. */
function nodeFrom(target, root) {
	for (let el = target; el && el !== root; el = el.parentElement) {
		if (el.closest('[data-pattern]') !== root) continue
		if (relevant(el)) return el
	}
	return root
}

/** The part around a part: the next container up, across a pattern's edge too. Null at the outermost pattern. */
function parentOf({ root, node }) {
	const top = node === root ? root.parentElement?.closest('[data-pattern]') : root
	if (!top) return null
	let p = node.parentElement
	while (p !== top && !(p.closest('[data-pattern]') === top && relevant(p))) p = p.parentElement
	return { root: top, node: p }
}

/** A part's ancestors from the outermost pattern down, the part last. */
function lineage(part) {
	const out = []
	for (let p = part; p; p = parentOf(p)) out.unshift(p)
	return out
}

const okClass = (c) => /^[a-z][a-z0-9_-]*$/i.test(c) && !c.startsWith('cv-')
const sameKind = (a, b) => a.parentElement === b.parentElement && a.className === b.className && a.tagName === b.tagName

/** One step of a node's path: a class only it has among its siblings, else its classes minus its siblings', else its place. */
function stepOf(el) {
	const sibs = [...el.parentElement.children].filter((s) => s !== el && !s.matches(SKIP))
	const cls = [...el.classList].filter(okClass)
	const own = cls.find((c) => !sibs.some((s) => s.classList.contains(c)))
	if (own) return '.' + own
	const base = cls.length ? cls.map((c) => '.' + c).join('') : el.tagName.toLowerCase()
	const clash = sibs.filter((s) => s.matches(base))
	// Items of one kind (the same classes) are one target: a rule for one card is a rule for all of them
	if (!clash.length || clash.every((s) => sameKind(s, el))) return base
	const nots = clash.filter((s) => !sameKind(s, el)).map((s) => [...s.classList].filter(okClass).find((c) => !el.classList.contains(c)))
	if (nots.every(Boolean)) return base + [...new Set(nots)].map((c) => `:not(.${c})`).join('')
	if (el.dataset.col) return `${base}[data-col='${el.dataset.col}']`
	return `${base}:nth-child(${[...el.parentElement.children].indexOf(el) + 1})`
}

/** The elements a target names inside one instance of a pattern (never inside a pattern nested in it). */
function scopedAll(root, target) {
	if (!target) return [root]
	try {
		return [...root.querySelectorAll(target)].filter((e) => e.closest('[data-pattern]') === root)
	} catch {
		return []
	}
}

/** A node's target: the shortest path, going up from the node, that names it alone in its pattern. */
function pathOf(el, root) {
	if (el === root) return ''
	let sel = stepOf(el)
	let up = el.parentElement
	const unique = (sel) => scopedAll(root, sel).every((m) => m === el || sameKind(m, el))
	while (!unique(sel) && up && up !== root) {
		sel = `${stepOf(up)} > ${sel}`
		up = up.parentElement
	}
	if (!unique(sel)) sel = `:scope > ${sel}`
	return sel
}

/** A node's short name: its first class, else its tag. */
const short = (el) => {
	const c = [...el.classList].find(okClass)
	return c ? '.' + c : el.tagName.toLowerCase()
}
const labelFor = (root, node) => (node === root ? root.dataset.pattern : `${root.dataset.pattern} › ${short(node)}`)

// ---------- selection ----------
let watcher
function select(root, node = root, reveal = true, target = pathOf(node, root)) {
	const doc = frameDoc()
	const win = frameWin()
	if (reveal) {
		// Off screen, or only its edge showing: scroll its top under the sticky header
		const r = node.getBoundingClientRect()
		if (r.top < 0 || r.top > win.innerHeight * 0.75) win.scrollTo({ top: r.top + win.scrollY - 120, behavior: 'instant' })
	}
	const all = [...doc.querySelectorAll(`[data-pattern='${root.dataset.pattern}']`)]
	cur = { root, node }
	lastHit = null
	state.sel = { pattern: root.dataset.pattern, index: all.indexOf(root), target }
	setAttr(doc, 'data-cv-sel', node)
	setAttr(doc, 'data-cv-root', node === root ? null : root)
	hover(null)
	// Keep the tag and the column overlay on the node while the page reflows under it
	watcher?.disconnect()
	watcher = new win.ResizeObserver(queueDraw)
	for (const el of new Set([doc.body, root, node])) watcher.observe(el)
	draw()
	renderStyle()
}

function deselect() {
	const doc = frameDoc()
	cur = null
	state.sel = null
	watcher?.disconnect()
	if (doc?.body) {
		setAttr(doc, 'data-cv-sel', null)
		setAttr(doc, 'data-cv-root', null)
	}
	draw()
	renderStyle()
}

function restoreSelection() {
	const doc = frameDoc()
	if (!doc?.body) return
	if (!state.sel) return deselect()
	const root = doc.querySelectorAll(`[data-pattern='${state.sel.pattern}']`)[state.sel.index]
	if (!root) return deselect()
	// The same rule, so the same target: a path worked out again could name the node another way
	const node = scopedAll(root, state.sel.target)[0]
	if (node) select(root, node, true, state.sel.target)
	else select(root)
}

/** Esc: the part around the selection, up through the patterns around it, then nothing. */
function selectParent() {
	if (!cur) return
	const p = parentOf(cur)
	if (p) select(p.root, p.node, false)
	else deselect()
}

/**
 * Where an item sits on its parent grid: start column, span and the parent's column count.
 * What the CSS says wins over the box: an item centred or capped in its area still spans the same columns.
 */
function placeOf(el) {
	const parent = el.parentElement
	const pcs = css(parent)
	const tracks = tracksOf(pcs)
	const gap = parseFloat(pcs.columnGap) || 0
	const cols = Math.max(1, tracks.length)
	const r = el.getBoundingClientRect()
	const near = (a, b) => Math.abs(a - b) < 2
	// Each column's left and right edge
	const edges = []
	let x = parent.getBoundingClientRect().left + parseFloat(pcs.paddingLeft) + parseFloat(pcs.borderLeftWidth)
	for (const w of tracks) {
		edges.push([x, x + w])
		x += w + gap
	}
	const cs = css(el)
	const line = (v) => (parseInt(v) < 0 ? cols + 2 + parseInt(v) : parseInt(v))
	const from = line(cs.gridColumnStart)
	const to = line(cs.gridColumnEnd)
	const size = parseInt(`${cs.gridColumnStart} ${cs.gridColumnEnd}`.match(/span (\d+)/)?.[1])
	let start = 1
	let span = cols
	if (from > 0) {
		// Placed on a line
		start = from
		span = size > 0 ? size : to > from ? to - from : 1
	} else if (size > 0) {
		// Auto-placed with a span: the area of that many columns the box sits in (filling it, centred, or on an edge)
		span = Math.min(size, cols)
		const areas = []
		for (let s = 1; s + span - 1 <= cols; s++) {
			const [left] = edges[s - 1]
			const [, right] = edges[s + span - 2]
			if (r.left >= left - 2 && r.right <= right + 2) areas.push({ s, left, right })
		}
		const best =
			areas.find((a) => near(a.left, r.left) && near(a.right, r.right)) ??
			areas.find((a) => near((a.left + a.right) / 2, (r.left + r.right) / 2)) ??
			areas.find((a) => near(a.left, r.left)) ??
			areas.find((a) => near(a.right, r.right)) ??
			areas[0]
		if (best) start = best.s
	} else {
		// Auto-placed, one column or stretched across: read it from the box
		let end = cols
		edges.forEach(([left, right], i) => {
			if (near(left, r.left)) start = i + 1
			if (near(right, r.right)) end = i + 1
		})
		span = end - start + 1
	}
	start = clamp(start, 1, cols)
	return { cols, start, span: clamp(span, 1, cols - start + 1) }
}

// ---------- the overlay in the frame: the selection's tag and its grid's columns ----------
let drawQueued = false
function queueDraw() {
	if (drawQueued) return
	drawQueued = true
	requestAnimationFrame(() => {
		drawQueued = false
		draw()
	})
}

function draw() {
	const doc = frameDoc()
	const label = doc?.getElementById('cv-label')
	const grid = doc?.getElementById('cv-grid')
	if (!label || !grid) return
	if (!cur?.node.isConnected) return void (label.hidden = grid.hidden = true)
	const { root, node } = cur
	place(label, node, labelFor(root, node))
	// The tag is a button to the parent, for a part with no pixel of its own to click
	const parent = parentOf(cur)
	label.toggleAttribute('data-up', !!parent)
	if (parent) {
		const up = doc.createElement('span')
		up.className = 'cv-up'
		up.textContent = '↑'
		label.title = `Select ${labelFor(parent.root, parent.node)} (Esc, or click the part again)`
		label.append(up)
	}
	const box = isGrid(node) ? node : node !== root && isGrid(node.parentElement) ? node.parentElement : null
	grid.hidden = !box
	if (!box) return
	const win = frameWin()
	const cs = css(box)
	const r = box.getBoundingClientRect()
	const tracks = tracksOf(cs)
	const gap = parseFloat(cs.columnGap) || 0
	const top = parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth)
	const bottom = parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth)
	grid.style.left = r.left + win.scrollX + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth) + 'px'
	grid.style.top = r.top + win.scrollY + top + 'px'
	grid.style.height = Math.max(0, r.height - top - bottom) + 'px'
	const at = box === node ? null : placeOf(node)
	let x = 0
	grid.replaceChildren(
		...tracks.map((w, i) => {
			const col = doc.createElement('i')
			col.style.left = x + 'px'
			col.style.width = w + 'px'
			if (at && i + 1 >= at.start && i + 1 < at.start + at.span) col.className = 'on'
			x += w + gap
			return col
		}),
	)
}

// ---------- the model ----------
function update(key, props, note) {
	state.model = setRule(state.model, key, props, note)
	applyLive()
	renderChanges()
	queueDraw()
}

/** Change properties of the selected node at the current range. A null value clears one. */
function setProps(patch, quiet = false) {
	const key = keyOf()
	const rule = findRule(state.model, key)
	const props = { ...rule?.props }
	for (const [k, v] of Object.entries(patch)) {
		if (v == null || v === '') delete props[k]
		else props[k] = String(v)
	}
	update(key, props, rule?.note ?? '')
	if (!quiet) renderStyle()
}

/** Rules saved in the file but removed or changed here: put those properties back to the layers below. */
function revertCss() {
	const saved = JSON.parse(state.saved || '{"rules":[]}')
	const out = []
	for (const r of saved.rules) {
		const now = new Set(declsOf(findRule(state.model, r)?.props ?? {}).map(([k]) => k))
		const gone = declsOf(r.props)
			.map(([k]) => k)
			.filter((k) => !now.has(k))
		if (!gone.length) continue
		const decl = gone.map((k) => `${k}: revert-layer;`).join(' ')
		out.push(`@media ${RANGES[r.range].query} { ${scopeOf(r.pattern)} { ${targetOf(r)} { ${decl} } } }`)
	}
	return out.join('\n')
}

function applyLive() {
	const live = frameDoc()?.getElementById('cv-live')
	if (live) live.textContent = `@layer overrides {\n${revertCss()}\n${toCss(state.model, { header: false })}\n}`
	sync()
}

// ---------- inspector controls ----------
/** A row's label. Blue when its property is set at this range (click clears it), orange when set at another range. */
function label(text, names, isSet = (p) => names.some((n) => n in p)) {
	if (isSet(ruleNow()?.props ?? {})) {
		const here = rangeName(range())
		return h(
			'button',
			{
				type: 'button',
				class: 'cv-lbl is-set',
				title: `Set at ${here}: click to clear`,
				'aria-label': `${text}: clear the value set at ${here}`,
				onclick: (e) => {
					if ('scrubbed' in e.currentTarget.dataset) return void delete e.currentTarget.dataset.scrubbed
					setProps(Object.fromEntries(names.map((n) => [n, null])))
				},
			},
			text,
			h('span', { class: 'cv-x' }, svg('close', 12)),
		)
	}
	const others = Object.keys(RANGES).filter(
		(r) => r !== range() && isSet(findRule(state.model, { ...keyOf(), range: r })?.props ?? {}),
	)
	const title = others.length ? `Set at ${others.map(rangeName).join(', ')}` : null
	return h('span', { class: 'cv-lbl' + (others.length ? ' is-other' : ''), title }, text)
}

const row = (lbl, control) => h('div', { class: 'cv-row' }, lbl, control)

function section(title, ...kids) {
	const d = h(
		'details',
		{ class: 'cv-sec', open: !closed.has(title) },
		h('summary', {}, title, svg('chevron', 14)),
		h('div', { class: 'cv-sec-body' }, kids),
	)
	d.addEventListener('toggle', () => (d.open ? closed.delete(title) : closed.add(title)))
	return d
}

/** A segmented control: options are { value, text } or { value, icon, title }. */
function seg({ ctl, name, options, current, pick, axis, kind }) {
	return h(
		'div',
		{ class: 'cv-seg', role: 'group', 'aria-label': name, 'data-axis': axis, 'data-kind': kind },
		options.map((o) =>
			h(
				'button',
				{
					type: 'button',
					'data-ctl': `${ctl}:${o.value}`,
					'aria-pressed': String(o.value === current),
					'aria-label': o.icon ? o.title : null,
					title: o.title,
					onclick: () => o.value !== current && pick(o.value),
				},
				o.icon ? svg(o.icon) : o.text,
			),
		),
	)
}

const tokenCache = new Map()
function tokenPx(name) {
	if (tokenCache.has(name)) return tokenCache.get(name)
	const doc = frameDoc()
	let px = null
	if (css(doc.documentElement).getPropertyValue(name).trim()) {
		const probe = doc.createElement('div')
		probe.dataset.cvUi = ''
		probe.style.cssText = `position:absolute;visibility:hidden;padding-top:var(${name})`
		doc.body.append(probe)
		px = Math.round(parseFloat(css(probe).paddingTop))
		probe.remove()
	}
	tokenCache.set(name, px)
	return px
}

const shortValue = (v) => v.replace(/^var\(--(.+)\)$/, '$1').replace(/px$/, '')

/** A spacing value: the system's tokens and steps only. The readout shows the page's value until one is set. */
function val({ name, prop, px, wide, auto }) {
	const set = ruleNow()?.props?.[prop]
	const tokens = TOKENS.map((t) => [t, tokenPx(t)]).filter(([, n]) => n !== null)
	const select = h(
		'select',
		{ 'data-ctl': prop, 'aria-label': name, onchange: (e) => setProps({ [prop]: e.target.value || null }) },
		h('option', { value: '' }, set ? 'Clear (back to the default)' : `Default (${px}px)`),
		auto && h('option', { value: 'auto' }, 'Auto (takes the free space)'),
		tokens.length > 0 &&
			h(
				'optgroup',
				{ label: 'Tokens' },
				tokens.map(([t, n]) => h('option', { value: `var(${t})` }, `${t.slice(2)} · ${n}px`)),
			),
		h(
			'optgroup',
			{ label: 'Steps' },
			STEPS.map((n) => h('option', { value: n + 'px' }, n + 'px')),
		),
	)
	if (set && ![...select.options].some((o) => o.value === set)) select.append(h('option', { value: set }, set))
	select.value = set ?? ''
	const cls = `cv-val${wide ? ' is-wide' : ''}${set ? ' is-set' : ' is-default'}`
	return h('label', { class: cls, title: name }, h('span', {}, set ? shortValue(set) : String(px)), wide && svg('chevron', 14), select)
}

const UNITS = ['px', '%', 'ch', 'rem']
const SIZE = /^(-?\d*\.?\d+)\s*(px|%|ch|rem)?$/

/**
 * A size: a number with a unit, or a keyword ({ value, text }). Type `320`, `50%`, `60ch`, `auto`, or pick a unit.
 * The placeholder is what the page has now. Returns its element and `commit(n, quiet)` for scrubbing.
 */
function dim({ name, prop, shown, keywords }) {
	const set = ruleNow()?.props?.[prop]
	const num = set?.match(SIZE)
	const word = (v) => keywords.find((k) => k.value === v)
	const text = num ? num[1] : set ? (word(set)?.text ?? set) : ''
	const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'data-ctl': prop, 'aria-label': name, placeholder: shown })
	input.value = text
	const unitNow = num ? num[2] : shown.endsWith('%') ? '%' : 'px'
	const unit = h(
		'select',
		{ 'data-ctl': `${prop}:unit`, 'aria-label': `${name}: unit` },
		UNITS.map((u) => h('option', { value: u }, u)),
		h(
			'optgroup',
			{ label: 'Keywords' },
			keywords.map((k) => h('option', { value: k.value }, k.text)),
		),
	)
	unit.value = num || !set ? unitNow : set
	const put = (n, u, quiet) => setProps({ [prop]: `${Math.round(n * 100) / 100}${u}` }, quiet)
	const apply = () => {
		const raw = input.value.trim().toLowerCase()
		if (!raw) return setProps({ [prop]: null })
		const k = keywords.find((k) => k.value === raw || k.text.toLowerCase() === raw)
		if (k) return setProps({ [prop]: k.value })
		const m = raw.match(SIZE)
		if (!m) return void (input.value = text)
		put(parseFloat(m[1]), m[2] ?? unitNow)
	}
	input.addEventListener('change', apply)
	input.addEventListener('keydown', (e) => {
		if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
		const n = parseFloat(input.value || shown)
		if (Number.isNaN(n)) return
		e.preventDefault()
		put(Math.max(0, n + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1)), unitNow)
	})
	unit.addEventListener('change', () => {
		const u = unit.value
		if (!UNITS.includes(u)) return setProps({ [prop]: u })
		// A new unit starts from a value that means something in it
		const n = parseFloat(input.value)
		const from = { px: parseFloat(shown) || 0, '%': 100, ch: 60, rem: Math.round((parseFloat(shown) || 16) / 16) }
		put(Number.isNaN(n) || !num ? from[u] : n, u)
	})
	const commit = (n, quiet) => {
		input.value = n
		put(n, unitNow, quiet)
	}
	const el = h(
		'div',
		{ class: 'cv-dim' + (set ? ' is-set' : '') },
		input,
		h('label', { class: 'cv-unit' }, h('span', {}, num || !set ? unitNow : '–'), unit),
	)
	return { el, commit, value: parseFloat(num ? num[1] : shown) || 0 }
}

/** One of a short list of values, with the page's own value as the default. */
function choice({ name, prop, shown, options }) {
	const set = ruleNow()?.props?.[prop]
	const select = h(
		'select',
		{ 'data-ctl': prop, 'aria-label': name, onchange: (e) => setProps({ [prop]: e.target.value || null }) },
		h('option', { value: '' }, set ? 'Clear (back to the default)' : `Default (${shown})`),
		options.map((o) => h('option', { value: o.value }, o.text)),
	)
	if (set && !options.some((o) => o.value === set)) select.append(h('option', { value: set }, set))
	select.value = set ?? ''
	const text = set ? (options.find((o) => o.value === set)?.text ?? set) : shown
	return h('label', { class: `cv-val is-wide${set ? ' is-set' : ' is-default'}`, title: name }, h('span', {}, text), svg('chevron', 14), select)
}

/** A whole number with steppers. `onset(n, quiet)`: quiet while scrubbing (no re-render under the pointer). */
function num({ ctl, name, value, min, max, set, onset }) {
	const input = h('input', { type: 'number', inputmode: 'numeric', min, max, step: 1, autocomplete: 'off', 'data-ctl': ctl, 'aria-label': name })
	input.value = value
	const commit = (n, quiet) => {
		const v = clamp(Math.round(n), min, max)
		input.value = v
		onset(v, quiet)
	}
	input.addEventListener('change', () => {
		const n = Number(input.value)
		commit(input.value.trim() === '' || Number.isNaN(n) ? value : n)
	})
	const step = (by, ic) =>
		h(
			'button',
			{
				type: 'button',
				'data-ctl': `${ctl}:${ic}`,
				'aria-label': `${by < 0 ? 'Decrease' : 'Increase'} ${name}`,
				disabled: by < 0 ? value <= min : value >= max,
				onclick: () => commit(value + by),
			},
			svg(ic, 14),
		)
	return { el: h('div', { class: 'cv-num' + (set ? ' is-set' : '') }, step(-1, 'minus'), input, step(1, 'plus')), commit }
}

/** Drag a number's label sideways to change it (8px a step). */
function scrub(lbl, { value, min, max, commit }) {
	lbl.classList.add('cv-scrub')
	lbl.addEventListener('pointerdown', (e) => {
		if (e.button !== 0) return
		const x0 = e.clientX
		let last = value
		let moved = false
		lbl.setPointerCapture(e.pointerId)
		const move = (ev) => {
			const dx = ev.clientX - x0
			if (!moved && Math.abs(dx) < 3) return
			moved = true
			document.body.dataset.scrubbing = ''
			const n = clamp(value + Math.round(dx / 8), min, max)
			if (n === last) return
			last = n
			commit(n, true)
		}
		const up = () => {
			lbl.removeEventListener('pointermove', move)
			lbl.removeEventListener('pointerup', up)
			lbl.removeEventListener('pointercancel', up)
			delete document.body.dataset.scrubbing
			if (!moved) return
			lbl.dataset.scrubbed = ''
			setTimeout(renderStyle)
		}
		lbl.addEventListener('pointermove', move)
		lbl.addEventListener('pointerup', up)
		lbl.addEventListener('pointercancel', up)
	})
	return lbl
}

const ALIGN = [
	{ value: 'start', icon: 'alignStart', title: 'Start' },
	{ value: 'center', icon: 'alignCenter', title: 'Center' },
	{ value: 'end', icon: 'alignEnd', title: 'End' },
	{ value: 'stretch', icon: 'alignStretch', title: 'Stretch' },
]
const BASELINE = { value: 'baseline', icon: 'alignBaseline', title: 'Baseline' }
const JUSTIFY = [
	{ value: 'start', icon: 'justifyStart', title: 'Start' },
	{ value: 'center', icon: 'justifyCenter', title: 'Center' },
	{ value: 'end', icon: 'justifyEnd', title: 'End' },
	{ value: 'space-between', icon: 'justifyBetween', title: 'Space between' },
]
const SAME = {
	'flex-start': 'start',
	'self-start': 'start',
	left: 'start',
	'flex-end': 'end',
	'self-end': 'end',
	right: 'end',
	'first baseline': 'baseline',
	'last baseline': 'baseline',
}
/** A computed alignment keyword as the control's value; `auto` is what `normal` / `auto` resolve to here. */
const keyword = (v, auto) => (v === 'normal' || v === 'auto' || v === 'legacy' ? auto : (SAME[v] ?? v))
const displayOf = (cs) => (cs.display === 'flow-root' ? 'block' : cs.display.replace('inline-', ''))
const px = (v) => Math.round(parseFloat(v) || 0)
const one = (prop) => (v) => setProps({ [prop]: v })

// ---------- inspector sections ----------
function emptyState() {
	return h(
		'div',
		{ class: 'cv-empty' },
		h('span', { class: 'cv-empty-ico' }, svg('cursor', 18)),
		h('h2', {}, 'Select a part of the page'),
		h('p', {}, 'Click a section in the preview. Edits apply to one breakpoint range, on every instance of the pattern.'),
		h(
			'dl',
			{ class: 'cv-keys' },
			h('dt', {}, 'Click again'),
			h('dd', {}, 'Select the parent'),
			h('dt', {}, h('kbd', {}, 'Esc')),
			h('dd', {}, 'Select the parent'),
			h('dt', {}, h('kbd', {}, 'V'), ' ', h('kbd', {}, 'I')),
			h('dd', {}, 'Select or interact'),
			h('dt', {}, h('kbd', {}, '⌘S')),
			h('dd', {}, 'Save'),
		),
	)
}

function head({ root, node }) {
	const crumb = (p) =>
		h(
			'button',
			{
				type: 'button',
				class: 'cv-crumb' + (p.node === p.root ? ' is-pattern' : ''),
				'aria-current': String(p.node === node),
				title: p.node === p.root ? `${p.root.dataset.pattern}, the whole pattern` : `${p.root.dataset.pattern} ${pathOf(p.node, p.root)}`,
				onclick: () => p.node !== node && select(p.root, p.node),
				onpointerenter: () => hover(p),
				onpointerleave: () => hover(null),
			},
			svg(p.node === p.root ? 'component' : kindOf(p.node), 14),
			p.node === p.root ? p.root.dataset.pattern : short(p.node),
		)
	const r = range()
	const pick = h(
		'select',
		{ 'data-ctl': 'range', 'aria-label': 'Breakpoint range the edits apply to', onchange: (e) => setRange(e.target.value) },
		['desktop', 'tablet-wide', 'tablet', 'tablet-all', 'mobile'].map((k) => h('option', { value: k }, RANGES[k].label)),
	)
	pick.value = r
	return h(
		'div',
		{ class: 'cv-head' },
		h(
			'nav',
			{ class: 'cv-crumbs', 'aria-label': 'Selection' },
			lineage({ root, node }).map((p, i) => [i > 0 && h('span', { class: 'cv-sep', 'aria-hidden': 'true' }, '›'), crumb(p)]),
		),
		h(
			'label',
			{ class: 'cv-bp', 'data-range': r, title: 'Edits apply to this breakpoint range' },
			h('i', { class: 'cv-dot' }),
			h('span', {}, rangeName(r)),
			h('span', { class: 'cv-bp-span' }, rangeSpan(r)),
			svg('chevron', 14),
			pick,
		),
	)
}

function layout({ cs }) {
	const display = displayOf(cs)
	const rows = [
		row(
			label('Display', ['display']),
			seg({
				ctl: 'display',
				name: 'Display',
				current: ruleNow()?.props?.display ?? display,
				pick: one('display'),
				options: [
					{ value: 'block', text: 'Block' },
					{ value: 'flex', text: 'Flex' },
					{ value: 'grid', text: 'Grid' },
				],
			}),
		),
	]
	if (display === 'flex') {
		const dir = cs.flexDirection.startsWith('column') ? 'column' : 'row'
		rows.push(
			row(
				label('Direction', ['flex-direction']),
				seg({
					ctl: 'dir',
					name: 'Direction',
					current: dir,
					pick: one('flex-direction'),
					options: [
						{ value: 'row', icon: 'arrowRight', title: 'Row' },
						{ value: 'column', icon: 'arrowDown', title: 'Column' },
					],
				}),
			),
			row(
				label('Align', ['align-items']),
				seg({ ctl: 'align', name: 'Align items', axis: dir, kind: 'align', current: keyword(cs.alignItems, 'stretch'), pick: one('align-items'), options: [...ALIGN, BASELINE] }),
			),
			row(
				label('Justify', ['justify-content']),
				seg({ ctl: 'justify', name: 'Justify content', axis: dir, kind: 'justify', current: keyword(cs.justifyContent, 'start'), pick: one('justify-content'), options: JUSTIFY }),
			),
			row(
				label('Wrap', ['flex-wrap']),
				seg({
					ctl: 'wrap',
					name: 'Wrap',
					current: cs.flexWrap === 'nowrap' ? 'nowrap' : 'wrap',
					pick: one('flex-wrap'),
					options: [
						{ value: 'nowrap', text: 'No wrap' },
						{ value: 'wrap', text: 'Wrap' },
					],
				}),
			),
			row(label('Gap', ['gap']), val({ name: 'Gap', prop: 'gap', px: px(dir === 'row' ? cs.columnGap : cs.rowGap), wide: true })),
		)
	}
	if (display === 'grid') {
		const n = tracksOf(cs).length || 1
		const set = 'grid-template-columns' in (ruleNow()?.props ?? {})
		const cols = num({
			ctl: 'cols',
			name: 'Columns',
			value: n,
			min: 1,
			max: 12,
			set,
			onset: (v, quiet) => setProps({ 'grid-template-columns': `repeat(${v}, minmax(0, 1fr))` }, quiet),
		})
		rows.push(
			row(scrub(label('Columns', ['grid-template-columns']), { value: n, min: 1, max: 12, commit: cols.commit }), cols.el),
			row(label('Column gap', ['column-gap']), val({ name: 'Column gap', prop: 'column-gap', px: px(cs.columnGap), wide: true })),
			row(label('Row gap', ['row-gap']), val({ name: 'Row gap', prop: 'row-gap', px: px(cs.rowGap), wide: true })),
			row(
				label('Align', ['align-items']),
				seg({ ctl: 'align', name: 'Align items', axis: 'row', kind: 'align', current: keyword(cs.alignItems, 'stretch'), pick: one('align-items'), options: ALIGN }),
			),
			row(
				label('Justify', ['justify-items']),
				seg({ ctl: 'justify', name: 'Justify items', axis: 'column', kind: 'align', current: keyword(cs.justifyItems, 'stretch'), pick: one('justify-items'), options: ALIGN }),
			),
		)
	}
	return section('Layout', rows)
}

function gridItem({ node, cs }) {
	const { cols, start, span } = placeOf(node)
	const pcs = css(node.parentElement)
	const set = 'grid-column' in (ruleNow()?.props ?? {})
	const put = (s, k, quiet) => {
		const from = clamp(s, 1, cols)
		const size = clamp(k, 1, cols - from + 1)
		setProps({ 'grid-column': from === 1 && size === cols ? '1 / -1' : `${from} / span ${size}` }, quiet)
	}
	const cells = Array.from({ length: cols }, (_, i) => h('span', { class: i + 1 >= start && i + 1 < start + span ? 'on' : null }))
	const bar = h('div', { class: 'cv-cols', style: `--n:${cols}`, title: 'Click a column to move the item, drag across to size it' }, cells)
	bar.addEventListener('pointerdown', (e) => {
		if (e.button !== 0) return
		const at = (ev) => {
			const r = bar.getBoundingClientRect()
			return clamp(Math.floor(((ev.clientX - r.left) / r.width) * cols) + 1, 1, cols)
		}
		const a = at(e)
		let dragged = false
		bar.setPointerCapture(e.pointerId)
		const paint = (s, k) => cells.forEach((c, i) => c.classList.toggle('on', i + 1 >= s && i + 1 < s + k))
		const move = (ev) => {
			const b = at(ev)
			if (!dragged && b === a) return
			dragged = true
			paint(Math.min(a, b), Math.abs(a - b) + 1)
			put(Math.min(a, b), Math.abs(a - b) + 1, true)
		}
		const up = () => {
			bar.removeEventListener('pointermove', move)
			bar.removeEventListener('pointerup', up)
			bar.removeEventListener('pointercancel', up)
			// A click moves the item and keeps its width
			if (!dragged) put(Math.min(a, cols - span + 1), span, true)
			setTimeout(renderStyle)
		}
		bar.addEventListener('pointermove', move)
		bar.addEventListener('pointerup', up)
		bar.addEventListener('pointercancel', up)
	})
	const from = num({ ctl: 'col-start', name: 'Start column', value: start, min: 1, max: cols, set, onset: (v, q) => put(v, span, q) })
	const size = num({ ctl: 'col-span', name: 'Columns spanned', value: span, min: 1, max: cols - start + 1, set, onset: (v, q) => put(start, v, q) })
	const full = start === 1 && span === cols
	return section(
		'Grid item',
		row(label('Columns', ['grid-column']), bar),
		row(scrub(label('Start', ['grid-column']), { value: start, min: 1, max: cols, commit: from.commit }), from.el),
		row(
			scrub(label('Span', ['grid-column']), { value: span, min: 1, max: cols - start + 1, commit: size.commit }),
			h(
				'div',
				{ class: 'cv-pair' },
				size.el,
				h('button', { type: 'button', class: 'cv-toggle', 'data-ctl': 'col-full', 'aria-pressed': String(full), onclick: () => !full && put(1, cols) }, 'Full row'),
			),
		),
		row(
			label('Align', ['align-self']),
			seg({ ctl: 'align-self', name: 'Align self', axis: 'row', kind: 'align', current: keyword(cs.alignSelf, keyword(pcs.alignItems, 'stretch')), pick: one('align-self'), options: ALIGN }),
		),
		row(
			label('Justify', ['justify-self']),
			seg({ ctl: 'justify-self', name: 'Justify self', axis: 'column', kind: 'align', current: keyword(cs.justifySelf, keyword(pcs.justifyItems, 'stretch')), pick: one('justify-self'), options: ALIGN }),
		),
	)
}

function flexItem({ node, cs }) {
	const pcs = css(node.parentElement)
	const axis = pcs.flexDirection.startsWith('column') ? 'column' : 'row'
	const grow = parseFloat(cs.flexGrow) > 0 ? 'grow' : parseFloat(cs.flexShrink) === 0 ? 'fixed' : 'shrink'
	const FLEX = { shrink: '0 1 auto', grow: '1 1 0%', fixed: '0 0 auto' }
	return section(
		'Flex item',
		row(
			label('Sizing', ['flex']),
			seg({
				ctl: 'flex',
				name: 'Sizing',
				current: grow,
				pick: (v) => setProps({ flex: FLEX[v] }),
				options: [
					{ value: 'shrink', text: 'Shrink', title: 'Its own size, shrinks when there is no room' },
					{ value: 'grow', text: 'Grow', title: 'Takes the free space' },
					{ value: 'fixed', text: 'Fixed', title: 'Its own size, never shrinks' },
				],
			}),
		),
		row(
			label('Align', ['align-self']),
			seg({ ctl: 'align-self', name: 'Align self', axis, kind: 'align', current: keyword(cs.alignSelf, keyword(pcs.alignItems, 'stretch')), pick: one('align-self'), options: ALIGN }),
		),
	)
}

const RATIOS = ['auto', '1 / 1', '4 / 3', '3 / 2', '16 / 9', '3 / 4', '4 / 5'].map((value) => ({
	value,
	text: value === 'auto' ? 'Auto' : value.replace(' / ', ':'),
}))
const FILL = { value: '100%', text: 'Fill' }
const FIT = { value: 'fit-content', text: 'Fit' }
const AUTO = { value: 'auto', text: 'Auto' }

function size({ node, cs }) {
	const r = node.getBoundingClientRect()
	// What the page has now: the box as drawn, and its limits as written
	const limit = (v, none) => (v === 'none' || v === 'auto' ? none : v.replace(/px$/, ''))
	const cell = (text, name, prop, shown, keywords) => {
		const d = dim({ name, prop, shown, keywords })
		return h('div', { class: 'cv-cell' }, scrub(label(text, [prop]), { value: d.value, min: 0, max: 4000, commit: d.commit }), d.el)
	}
	const props = ruleNow()?.props ?? {}
	const fixed = ['width', 'height'].filter((k) => /(px|rem)$/.test(props[k] ?? ''))
	return section(
		'Size',
		h(
			'div',
			{ class: 'cv-grid2' },
			cell('W', 'Width', 'width', String(Math.round(r.width)), [AUTO, FILL, FIT]),
			cell('H', 'Height', 'height', String(Math.round(r.height)), [AUTO, FILL, FIT]),
			cell('Min W', 'Minimum width', 'min-width', limit(cs.minWidth, 'Auto'), [AUTO, FIT]),
			cell('Min H', 'Minimum height', 'min-height', limit(cs.minHeight, 'Auto'), [AUTO, FIT]),
			cell('Max W', 'Maximum width', 'max-width', limit(cs.maxWidth, 'None'), [{ value: 'none', text: 'None' }, FILL, FIT]),
			cell('Max H', 'Maximum height', 'max-height', limit(cs.maxHeight, 'None'), [{ value: 'none', text: 'None' }, FILL, FIT]),
		),
		row(
			label('Ratio', ['aspect-ratio']),
			choice({ name: 'Aspect ratio', prop: 'aspect-ratio', shown: cs.aspectRatio === 'auto' ? 'Auto' : cs.aspectRatio.replace(' / ', ':'), options: RATIOS }),
		),
		fixed.length > 0 &&
			h('p', { class: 'cv-flagnote' }, svg('warn', 14), `A fixed ${fixed.join(' and ')} is flagged for review: never on a box of text (use max width or min height).`),
	)
}

function spacing({ cs }) {
	const pick = (side, name, prop, v, auto) => {
		const el = val({ name, prop, px: px(v), auto })
		el.classList.add(side)
		return el
	}
	return section(
		'Spacing',
		h(
			'div',
			{ class: 'cv-box' },
			h('span', { class: 'cv-box-name' }, 'Margin'),
			pick('t', 'Margin top', 'margin-block-start', cs.marginTop, true),
			pick('l', 'Margin left', 'margin-inline-start', cs.marginLeft, true),
			pick('r', 'Margin right', 'margin-inline-end', cs.marginRight, true),
			pick('b', 'Margin bottom', 'margin-block-end', cs.marginBottom, true),
			h(
				'div',
				{ class: 'cv-box-in' },
				h('span', { class: 'cv-box-name' }, 'Padding'),
				pick('t', 'Padding top', 'padding-block-start', cs.paddingTop),
				pick('l', 'Padding left', 'padding-inline-start', cs.paddingLeft),
				h('div', { class: 'cv-box-core' }),
				pick('r', 'Padding right', 'padding-inline-end', cs.paddingRight),
				pick('b', 'Padding bottom', 'padding-block-end', cs.paddingBottom),
			),
		),
	)
}

function visibility({ cs }) {
	const order = parseInt(cs.order) || 0
	const set = 'order' in (ruleNow()?.props ?? {})
	const field = num({ ctl: 'order', name: 'Order', value: order, min: -5, max: 20, set, onset: (v, q) => setProps({ order: v }, q) })
	return section(
		'Visibility',
		row(scrub(label('Order', ['order']), { value: order, min: -5, max: 20, commit: field.commit }), field.el),
		row(
			label('Visible', ['hidden']),
			seg({
				ctl: 'visible',
				name: 'Visible',
				current: cs.display === 'none' ? 'hidden' : 'shown',
				pick: (v) => setProps({ hidden: v === 'hidden' ? 'true' : null }),
				options: [
					{ value: 'shown', text: 'Shown' },
					{ value: 'hidden', text: 'Hidden' },
				],
			}),
		),
		h('p', { class: 'cv-flagnote' }, svg('warn', 14), 'Order and hiding are flagged for a designer: visual order is DOM order.'),
	)
}

/** Writes a note still waiting on its typing pause into the model. */
let flushNote = null

function notes(rule) {
	const key = keyOf()
	const area = h('textarea', { class: 'cv-note', name: 'note', rows: 2, 'data-ctl': 'note', 'aria-label': 'Why this change', placeholder: 'Why this change…' })
	area.value = rule?.note ?? ''
	let timer = 0
	const write = () => {
		clearTimeout(timer)
		timer = 0
		update(key, { ...findRule(state.model, key)?.props }, area.value)
	}
	flushNote = () => timer && write()
	area.addEventListener('input', () => {
		clearTimeout(timer)
		timer = setTimeout(write, 300)
	})
	area.addEventListener('change', write)
	return section('Note', area)
}

function renderStyle() {
	const keep = document.activeElement?.dataset?.ctl
	if (!cur?.node.isConnected) return ui.style.replaceChildren(emptyState())
	const { root, node } = cur
	const rule = ruleNow()
	const ctx = { root, node, cs: css(node) }
	const parent = node === root ? null : node.parentElement
	ui.style.replaceChildren(
		...[
			head(ctx),
			layout(ctx),
			parent && isGrid(parent) ? gridItem(ctx) : parent && isFlex(parent) ? flexItem(ctx) : null,
			size(ctx),
			spacing(ctx),
			node !== root && visibility(ctx),
			notes(rule),
			rule &&
				h(
					'div',
					{ class: 'cv-foot' },
					h(
						'button',
						{
							type: 'button',
							class: 'cv-ghost',
							'data-ctl': 'clear',
							onclick: () => {
								update(keyOf(), {}, '')
								renderStyle()
							},
						},
						svg('undo', 14),
						`Clear changes at ${rangeName(range())}`,
					),
				),
		].filter(Boolean),
	)
	if (keep) ui.style.querySelector(`[data-ctl="${CSS.escape(keep)}"]`)?.focus()
}

// ---------- changes ----------
function showRule(r) {
	const roots = [...(frameDoc()?.querySelectorAll(`[data-pattern='${r.pattern}']`) ?? [])]
	const index = roots.findIndex((root) => scopedAll(root, r.target).length)
	if (index < 0) return void (ui.status.textContent = `${r.pattern}${r.target ? ' ' + r.target : ''} is not on this page`)
	state.apply = r.range === 'tablet-all' ? 'tablet-all' : 'auto'
	state.sel = { pattern: r.pattern, index, target: r.target }
	setTab('style')
	const now = rangeOf(state.width)
	if (r.range === 'tablet-all' ? now.startsWith('tablet') : now === r.range) {
		fit()
		writeHash()
		restoreSelection()
	} else setWidth(RANGES[r.range].preview)
}

function renderChanges() {
	const rules = state.model.rules
	ui.count.textContent = rules.length || ''
	if (!rules.length) {
		return ui.changes.replaceChildren(
			h('li', { class: 'cv-empty' }, h('h2', {}, 'No changes yet'), h('p', {}, 'Each layout change is listed here, by pattern and breakpoint range.')),
		)
	}
	const act = (ic, name, run) => h('button', { type: 'button', class: 'cv-icon-btn', 'aria-label': name, title: name, onclick: run }, svg(ic))
	ui.changes.replaceChildren(
		...rules.map((r) =>
			h(
				'li',
				{ class: 'cv-change' },
				h(
					'div',
					{ class: 'cv-change-head' },
					h('span', { class: 'cv-range', 'data-range': r.range }, h('i'), h('span', {}, rangeName(r.range))),
					h(
						'div',
						{ class: 'cv-acts' },
						act('locate', `Show ${r.pattern} ${r.target} at ${rangeName(r.range)}`, () => showRule(r)),
						act('trash', `Remove the change to ${r.pattern} ${r.target} at ${rangeName(r.range)}`, () => {
							update(r, {}, '')
							renderStyle()
						}),
					),
				),
				h('p', { class: 'cv-where' }, r.pattern, ' ', h('code', {}, r.target || 'whole pattern')),
				h(
					'div',
					{ class: 'cv-props' },
					Object.entries(r.props).map(([k, v]) => h('code', {}, `${k}: ${v}`)),
				),
				r.flags.length > 0 && h('p', { class: 'cv-flagnote' }, svg('warn', 14), `Flagged for review: ${r.flags.join(', ')}`),
				r.note && h('p', {}, r.note),
			),
		),
	)
}

// ---------- save, keys ----------
async function save() {
	flushNote?.()
	if (!dirty()) return
	ui.save.disabled = true
	ui.status.textContent = 'Saving…'
	// What was sent is what is saved: an edit made while the request runs stays unsaved
	const sent = JSON.stringify(state.model)
	try {
		const res = await fetch('/__canvas/api/save', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: `{"rev":${JSON.stringify(state.rev)},"model":${sent}}`,
		})
		const data = await res.json()
		if (!res.ok) throw new Error(data.error)
		state.saved = sent
		state.rev = data.rev
		savedMsg = `Saved ${data.rules} change${data.rules === 1 ? '' : 's'}`
		applyLive()
	} catch (e) {
		ui.save.disabled = false
		ui.status.textContent = `Not saved: ${e.message}`
		ui.status.title = e.message
	}
}
ui.save.addEventListener('click', save)

function onKey(e) {
	if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
		e.preventDefault()
		return save()
	}
	if (e.metaKey || e.ctrlKey || e.altKey) return
	if (e.target.closest?.('input, select, textarea, [contenteditable]')) return
	const inFrame = e.view !== window
	if (e.key === 'Escape' && !(inFrame && state.interact)) selectParent()
	else if (e.key === 'v' && !(inFrame && state.interact)) setMode(false)
	else if (e.key === 'i' && !(inFrame && state.interact)) setMode(true)
}
addEventListener('keydown', onKey)
addEventListener('beforeunload', (e) => {
	if (dirty()) e.preventDefault()
})

// ---------- start ----------
const res = await fetch('/__canvas/api/state')
const data = await res.json()
if (!res.ok) {
	ui.status.textContent = 'Not loaded'
	ui.style.replaceChildren(h('div', { class: 'cv-empty', role: 'alert' }, h('h2', {}, 'The canvas cannot start'), h('p', {}, data.error)))
	throw new Error(data.error)
}
state.project = data.project
state.rev = data.rev
state.pages = data.pages
state.model = data.model
state.saved = JSON.stringify(data.model)
ui.project.textContent = data.project
document.title = `Layout canvas · ${data.project}`
ui.page.replaceChildren(...data.pages.map((p) => h('option', { value: p }, p)))
readHash()
if (!state.pages.includes(state.page)) state.page = state.pages[0] ?? '/'
ui.page.value = state.page
fit()
writeHash()
sync()
renderChanges()
renderStyle()
load()
