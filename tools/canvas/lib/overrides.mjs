// The canvas's model: layout overrides per pattern and breakpoint range, and the CSS made from them.
// Shared by the dev server (writes the files) and the canvas page (live preview). No DOM, no Node APIs.

/** Breakpoint ranges, in the order their rules are written (a later one wins at equal specificity). */
export const RANGES = {
	'tablet-all': { label: 'Tablet, all (768–1279)', query: '(min-width: 48rem) and (max-width: 79.99rem)', preview: 900 },
	tablet: { label: 'Tablet (768–1023)', query: '(min-width: 48rem) and (max-width: 63.99rem)', preview: 834 },
	'tablet-wide': { label: 'Tablet wide (1024–1279)', query: '(min-width: 64rem) and (max-width: 79.99rem)', preview: 1024 },
	mobile: { label: 'Mobile (up to 767)', query: '(max-width: 47.99rem)', preview: 390 },
	desktop: { label: 'Desktop (1280 and up)', query: '(min-width: 80rem)', preview: 1440 },
}

/** The range a viewport width falls in (tablet-all is only ever chosen by hand). */
export const rangeOf = (px) => (px < 768 ? 'mobile' : px < 1024 ? 'tablet' : px < 1280 ? 'tablet-wide' : 'desktop')

/**
 * Properties the canvas may set. Flagged for review: order and display none (AGENTS.md: Layout and grid),
 * a fixed width or height (AGENTS.md: never on a box of text).
 */
export const PROPS = new Set([
	'grid-template-columns',
	'grid-column',
	'row-gap',
	'column-gap',
	'gap',
	'align-self',
	'justify-self',
	'align-items',
	'justify-items',
	'justify-content',
	'flex-direction',
	'flex-wrap',
	'flex',
	'width',
	'height',
	'min-width',
	'max-width',
	'min-height',
	'max-height',
	'aspect-ratio',
	'margin-block-start',
	'margin-block-end',
	'margin-inline-start',
	'margin-inline-end',
	'padding-block-start',
	'padding-block-end',
	'padding-inline-start',
	'padding-inline-end',
	'order',
	'display',
])

/**
 * A rule's CSS declarations. `hidden` is the canvas's own key, kept apart from `display` so hiding a part and
 * showing it again leaves its layout (flex, grid) as it was: while it is on, `display: none` replaces the layout value.
 */
export function declsOf(props) {
	const { hidden, ...css } = props
	if (hidden) css.display = 'none'
	return Object.entries(css)
}

/** The flags a rule carries, from its properties. */
export function flagsOf(props) {
	const flags = []
	if ('order' in props) flags.push('order')
	if (props.hidden || props.display === 'none') flags.push('hidden')
	if (['width', 'height'].some((k) => /(px|rem)$/.test(props[k] ?? ''))) flags.push('fixed-size')
	return flags
}

/**
 * A rule's scope: every element of the pattern, never inside a pattern nested in it.
 * Its target is the shortest selector that names the node inside one instance (or :scope, the pattern's root),
 * so it holds on every instance even when their markup differs a little.
 */
export const scopeOf = (pattern) => `@scope ([data-pattern='${pattern}']) to (:scope [data-pattern])`
export const targetOf = (rule) => rule.target || ':scope'
export const selectorOf = (rule) => `${rule.pattern} ${targetOf(rule)}`

const VALUE = /^[a-z0-9 ./()%,-]+$/i
const PATTERN = /^P-[A-Z0-9-]+$/
const TARGET = /^[a-z0-9 .>:()_=\-'"[\]#]*$/i

/** A target is a selector: its brackets and quotes close, so it can never run into the CSS around it. */
function closed(target) {
	const open = []
	let quote = ''
	for (const c of target) {
		if (quote) {
			if (c === quote) quote = ''
		} else if (c === "'" || c === '"') quote = c
		else if (c === '(' || c === '[') open.push(c)
		else if (c === ')' || c === ']') {
			if (open.pop() !== (c === ')' ? '(' : '[')) return false
		}
	}
	return !quote && !open.length
}
const isText = (v) => typeof v === 'string'

/** A clean copy of a model: unknown ranges, properties and unsafe values are dropped; empty rules go. */
export function normalize(input) {
	const rules = []
	for (const r of Array.isArray(input?.rules) ? input.rules : []) {
		const target = r?.target ?? ''
		if (!isText(r?.pattern) || !PATTERN.test(r.pattern)) continue
		if (!isText(r.range) || !Object.hasOwn(RANGES, r.range)) continue
		if (!isText(target) || !TARGET.test(target) || !closed(target)) continue
		const props = {}
		for (const [k, v] of Object.entries(r.props ?? {})) {
			if (k === 'hidden' ? v === 'true' : PROPS.has(k) && isText(v) && VALUE.test(v.trim())) props[k] = v.trim()
		}
		// A hidden part needs no `display: none` of its own (an older model wrote it that way)
		if (props.display === 'none') {
			delete props.display
			props.hidden = 'true'
		}
		const note = isText(r.note) ? r.note.trim().slice(0, 500) : ''
		if (!Object.keys(props).length && !note) continue
		rules.push({ pattern: r.pattern, range: r.range, target, props, flags: flagsOf(props), note })
	}
	const order = Object.keys(RANGES)
	rules.sort(
		(a, b) =>
			order.indexOf(a.range) - order.indexOf(b.range) ||
			a.pattern.localeCompare(b.pattern) ||
			a.target.localeCompare(b.target),
	)
	return { version: 1, rules }
}

/** The stylesheet for a model, one @media block per range. */
export function toCss(model, { header = true } = {}) {
	const { rules } = normalize(model)
	const out = []
	if (header) {
		out.push(
			'/* Generated by the layout canvas from canvas/overrides.json: do not edit by hand.',
			'   Change it in the canvas (/__canvas on the dev server), or fold it into the system (skill: inbold-layout-canvas). */',
			'',
		)
	}
	for (const [range, { label, query }] of Object.entries(RANGES)) {
		const inRange = rules.filter((r) => r.range === range && Object.keys(r.props).length)
		if (!inRange.length) continue
		out.push(`/* ${label} */`, `@media ${query} {`)
		for (const pattern of [...new Set(inRange.map((r) => r.pattern))]) {
			out.push(`\t${scopeOf(pattern)} {`)
			for (const r of inRange.filter((r) => r.pattern === pattern)) {
				const notes = [r.flags.length ? `flagged: ${r.flags.join(', ')}` : '', r.note].filter(Boolean)
				// No run of stars before a slash survives, so a note can never close its comment
				if (notes.length) out.push(`\t\t/* ${notes.join(' · ').replace(/\s+/g, ' ').replace(/\*+\//g, '')} */`)
				out.push(`\t\t${targetOf(r)} {`)
				for (const [k, v] of declsOf(r.props)) out.push(`\t\t\t${k}: ${v};`)
				out.push('\t\t}')
			}
			out.push('\t}')
		}
		out.push('}', '')
	}
	return out.join('\n')
}

/** Find, add or remove the rule for one node in one range. Returns a new model. */
export function setRule(model, key, props, note = '') {
	const rest = normalize(model).rules.filter(
		(r) => !(r.pattern === key.pattern && r.range === key.range && r.target === key.target),
	)
	return normalize({ rules: [...rest, { ...key, props, note }] })
}

export const findRule = (model, key) =>
	model.rules.find((r) => r.pattern === key.pattern && r.range === key.range && r.target === key.target)
