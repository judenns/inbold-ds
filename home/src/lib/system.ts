import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { projectPath } from '@/lib/projects'

/** One look of a part, where it is used: the page, and which match on it. */
export interface Example {
	page: string
	nth: number
	/** The other pages with one that looks the same */
	also: string[]
	/** A control's style, from its classes: Primary */
	variant?: string
	/** Its sizes, shown side by side: the class each adds to its own */
	sizes?: { base: string; all: { name: string; class: string }[] }
}
export interface Part {
	kind: 'sections' | 'components'
	slug: string
	/** As DESIGN.md writes it: P-SPLIT, Outline button */
	name: string
	label: string
	selector: string
	/** A small control, shown centred */
	small: boolean
	examples: Example[]
	/** Parts DESIGN.md lists apart that are one component (an outline button, a primary one) */
	variants?: Part[]
}

const read = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : '')

/** A page of src/pages/examples/, which sources() leaves out */
const example = (id: string, page: string) =>
	read(projectPath(id, 'src', 'pages', `.${page}.astro`))

function sources(id: string) {
	const list = (dir: string) => {
		const root = projectPath(id, 'src', dir)
		if (!existsSync(root)) return []
		return readdirSync(root, { recursive: true, encoding: 'utf8' })
			.filter((f) => f.endsWith('.astro') && !f.includes('[') && !/^examples[\\/]/.test(f))
			.map((f) => ({ file: f, html: read(`${root}/${f}`) }))
	}
	const pages = list('pages').map(({ file, html }) => ({
		page: `/${file.replace(/\.astro$/, '')}`.replace(/\/index$/, '') || '/',
		html,
	}))
	pages.sort((a, b) => a.page.localeCompare(b.page))
	// A component is shown on the first page that imports it (a form), else on Home (the nav, the footer: in the layout)
	const pageOf = (file: string) =>
		pages.find(({ html }) => new RegExp(`import .*/${file.replace('.', '\\.')}['"]`).test(html))
			?.page ?? '/'
	return [
		...pages.map((p) => ({ ...p, shared: false })),
		...list('components').map(({ file, html }) => ({ page: pageOf(file), html, shared: true })),
	]
}

/** The essential controls and pieces, in the order the sidebar lists them. Of the rest, only whole sections are listed. */
const ESSENTIAL = [
	/button/i,
	/link/i,
	/^(field|input|select|dropdown|text ?area|checkbox|radio|switch|toggle)/i,
	/upload/i,
	/^(tag|badge|tooltip)/i,
	/^P-(NAV|HEADER)$/,
	/^P-FOOTER$/,
]
/** What a part is commonly called, where DESIGN.md names it by its use. */
const COMMON: [RegExp, string][] = [
	[/^field$/i, 'Input'],
	[/^select$/i, 'Dropdown'],
	[/^text link$/i, 'Link'],
	[/^P-(NAV|HEADER)$/, 'Navigation'],
]
const rank = (name: string) =>
	name.startsWith('P-') && !/^P-(NAV|HEADER|FOOTER)$/.test(name)
		? -1
		: ESSENTIAL.findIndex((e) => e.test(name))

/** A part with no P-NAME is found by the classes of its markup: a class that is its name (Field: .field), or the first
 * element in its rule with a class that shares a word with its name (File upload: .upload). */
function classesOf(name: string, rule: string) {
	const words = name.toLowerCase().replace('button', 'btn').split(/\W+/)
	if (words.length === 1) return words
	for (const [, value] of rule.matchAll(/<\w+ class="([^"{…]+)"/g)) {
		const classes = value.split(' ').filter((c) => c && !c.startsWith('text-'))
		if (classes.some((c) => c.split('-').some((w) => words.includes(w)))) return classes
	}
}

/** A field's other controls, in a shape: a tag and its classes on each line */
const INSIDE_FIELD = /^\w+ (.* )?(select|upload)( |$)/m

const slugOf = (label: string) => label.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')

const VOID = /^(area|br|col|embed|hr|img|input|source|track|wbr)$/

/** An element's markup, from its opening tag to its own closing one (the formatter may break a line inside it). */
function markupOf(html: string, at: number) {
	const tag = html.slice(at).match(/^<(\w+)/)![1]
	let depth = 0
	for (const m of html.slice(at).matchAll(new RegExp(`<${tag}\\b[^>]*>|</${tag}\\s*>`, 'g'))) {
		if (m[0].startsWith('</')) depth--
		else if (!VOID.test(tag) && !m[0].endsWith('/>')) depth++
		if (depth <= 0) return html.slice(at, at + m.index + m[0].length)
	}
	return html.slice(at)
}

/** The markup of the first element on a page with these classes (.btn-primary, .audience.path), its indent taken off */
export function firstMarkup(id: string, page: string, selector: string) {
	const html = sources(id).find((s) => s.page === page && !s.shared)?.html ?? example(id, page)
	const classes = [...selector.matchAll(/\.([\w-]+)/g)].map((m) => m[1])
	for (const m of html.matchAll(/<\w+\b[^>]*?\sclass="([^"]*)"/g)) {
		const own = m[1].split(/\s+/)
		if (!classes.every((c) => own.includes(c))) continue
		const indent = html.slice(html.lastIndexOf('\n', m.index) + 1, m.index).match(/^\s*/)![0]
		return markupOf(html, m.index).replaceAll(`\n${indent}`, '\n')
	}
	return ''
}

/** What an element is made of: its tags with what changes their look, in order, without the text. Two with one shape look
 * the same. A tag repeated in a row (a select's options) counts once. */
function shapeOf(html: string, at: number) {
	return [...markupOf(html, at).matchAll(/<(\w+)\b([^>]*)/g)]
		.map(([, name, attributes]) => {
			const look = [...attributes.matchAll(/\s([\w-]+)(?:="([^"]*)")?/g)]
				.filter(
					([pair, key]) =>
						/^(style|disabled|checked|aria-(current|disabled|invalid|expanded|pressed))$/.test(
							key,
						) ||
						// A text field looks the same whatever it asks for
						(key === 'type' &&
							name === 'input' &&
							!/="(text|email|tel|url|search|password|number)"/.test(pair)) ||
						(key.startsWith('data-') && key !== 'data-pattern'),
				)
				.map(([, key, value]) => `${key}=${value ?? ''}`)
				.sort()
			return [name, attributes.match(/\sclass="([^"]*)"/)?.[1] ?? '', ...look].join(' ')
		})
		.filter((line, i, all) => line !== all[i - 1])
		.join('\n')
}

/** A control's shape: its own classes and state, and the fields in it. The tag it is written with, its text's role and what
 * it holds (an arrow or none) are uses of one component. */
function controlShapeOf(html: string, at: number) {
	const [own, ...inside] = shapeOf(html, at).split('\n')
	const look = own.split(' ').slice(1)
	return [
		look.filter((c) => !c.startsWith('text-')).join(' '),
		...inside.filter((line) => /^(input|textarea|select) /.test(line)),
	].join('\n')
}

/** The sizes of a control, in the order they are listed: what its class ends in, and its name */
const SIZES: [string, string][] = [
	['xs', 'Extra small'],
	['sm', 'Small'],
	['', 'Base'],
	['md', 'Medium'],
	['lg', 'Large'],
	['xl', 'Extra large'],
]
/** A control's own class, and what the others add to it: .btn, primary, lg. A field's are its input's. */
function lookOf(shape: string) {
	const lines = shape.split('\n').map((line) => line.split(' '))
	const classes = lines.find((l) => /^(input|textarea|select)$/.test(l[0]))?.slice(1) ?? lines[0]
	const [base] = classes
	const added = classes.filter((c) => c.startsWith(`${base}-`)).map((c) => c.slice(base.length + 1))
	const isSize = (c: string) => SIZES.some(([key]) => key === c)
	return {
		base,
		style: added.filter((c) => !isSize(c)).join(' '),
		size: added.find(isSize) ?? '',
	}
}
/** A control's variants: one for each style it is used in, with every size its CSS has side by side. */
function variantsOf(id: string, examples: (Example & { shape: string })[]): Example[] {
	const looks = examples.map((e) => ({ ...e, ...lookOf(e.shape) }))
	const css = cssOf(id)
	const sizesOf = (base: string) =>
		SIZES.filter(([size]) => !size || (base && css.includes(`.${base}-${size} `)))
	const kinds = new Map<string, Example>()
	for (const { page, nth, also, shape, base, style } of looks) {
		const sizes = sizesOf(base)
		const sized = sizes.length > 1
		// Without sizes, two shapes of one style are two looks
		const key = sized ? `${base} ${style}` : shape
		if (kinds.has(key)) continue
		kinds.set(key, {
			page,
			nth,
			also,
			variant: style ? style[0].toUpperCase() + style.slice(1) : undefined,
			sizes: sized
				? { base, all: sizes.map(([size, name]) => ({ name, class: size && `${base}-${size}` })) }
				: undefined,
		})
	}
	return [...kinds.values()]
}

/** A section's layout: the columns its blocks start on and the patterns inside it. What else a page changes (its own class
 * for a photo's crop or shade, the text's length) is a use of one layout. A section with neither is compared whole. */
function layoutOf(html: string, at: number) {
	const markup = markupOf(html, at)
	const inside = markup.slice(markup.indexOf('>'))
	const all = (test: RegExp) =>
		[...new Set([...inside.matchAll(test)].map(([, value]) => value))].sort()
	const columns = all(/\sdata-col="(\d+)/g)
	const patterns = all(/\sdata-pattern="([^"]+)"/g)
	return columns.length || patterns.length ? [...columns, ...patterns].join(' ') : shapeOf(html, at)
}

/** One use of each shape, with the other pages that have it. */
function kindsOf(uses: (Omit<Example, 'also'> & { shape: string })[]) {
	const kinds = new Map<string, Example & { shape: string }>()
	for (const { page, nth, shape } of uses) {
		// Two component files on the same page give the same address: once is enough
		if ([...kinds.values()].some((k) => k.page === page && k.nth === nth)) continue
		const kind = kinds.get(shape)
		if (!kind) kinds.set(shape, { page, nth, also: [], shape })
		else if (page !== kind.page && !kind.also.includes(page)) kind.also.push(page)
	}
	return [...kinds.values()]
}

/** The parts DESIGN.md lists under Components (or Patterns) that the project's pages use: the essential controls, and
 * the patterns that are a whole <section>. What sits inside a section (a row, facts, a quote) shows there, not alone. */
export function partsOf(id: string): Part[] {
	const files = sources(id)
	const lines = read(projectPath(id, 'DESIGN.md')).split('\n')
	const start = lines.findIndex((l) => /^## (Components|Patterns)\s*$/.test(l))
	if (start < 0) return []
	const length = lines.slice(start + 1).findIndex((l) => l.startsWith('## '))
	const body = lines.slice(start + 1, length < 0 ? undefined : start + 1 + length)

	const parts: Part[] = []
	for (let i = 0; i < body.length; i++) {
		const match = body[i].match(/^- (?:\*\*(.+?)[.:]?\*\*|(P-[A-Z][A-Z-]*))[.:]?\s*(.*)/)
		if (!match) continue
		const name = (match[1] ?? match[2]).replace(/[.:]$/, '')
		const block = [match[3]]
		while (body[i + 1] && /^\s+\S/.test(body[i + 1])) block.push(body[++i].trim())
		const rule = block.join('\n')

		const isPattern = name.startsWith('P-')
		const classes = isPattern ? undefined : classesOf(name, rule)
		const kind = rank(name) < 0 ? 'sections' : 'components'
		if (!isPattern && (!classes || kind === 'sections')) continue

		const isField = /^field$/i.test(name)
		const tag = kind === 'sections' ? 'section' : ''
		const selector = isPattern
			? `${tag}[data-pattern="${name}"]`
			: `.${classes!.join('.')}${isField ? ':not(.upload, :has(.select, .upload))' : ''}`
		const opening = new RegExp(`<${tag || '\\w+'}\\b[^>]*\\sdata-pattern="${name}"`, 'g')
		const shapeIn = (html: string, at: number) => {
			if (isPattern) return tag ? layoutOf(html, at) : shapeOf(html, at)
			// Every text link is one component: with an arrow, without, or pointing back
			if (/^text link$/i.test(name)) return ''
			const shape = controlShapeOf(html, at)
			// A field's own classes (the first line) only place it in its form
			return isField ? shape.split('\n').slice(1).join('\n') : shape
		}
		const uses = files.flatMap(({ page, html, shared }) => {
			const found = isPattern
				? [...html.matchAll(opening)]
				: [...html.matchAll(/<\w+\b[^>]*?\sclass="([^"]*)"/g)].filter(([, value]) =>
						classes!.every((c) => value.split(/\s+/).includes(c)),
					)
			// A field around a select or an upload is that control, not an input
			const all = isField ? found.filter((m) => !INSIDE_FIELD.test(shapeOf(html, m.index))) : found
			// Where the nav's or the footer's come among the page's own is not known: their first stands for them
			const own = shared && !isPattern ? all.slice(0, 1) : all
			return own.map((m, nth) => ({
				page,
				nth,
				shape: shapeIn(html, m.index),
			}))
		})
		const kinds = kindsOf(uses)
		const examples = isPattern ? kinds : variantsOf(id, kinds)
		if (!examples.length) continue

		const words = isPattern ? name.slice(2).replaceAll('-', ' ').toLowerCase() : name
		const common =
			COMMON.find(([test]) => test.test(name))?.[1] ??
			(words[0].toUpperCase() + words.slice(1)).replace(/\bcta\b/i, 'CTA')
		// Two parts with one common name (Select and Dropdown): the second keeps DESIGN.md's
		const label = parts.some((p) => p.kind === kind && p.label === common) ? name : common
		parts.push({
			kind,
			name,
			label,
			slug: slugOf(label),
			selector,
			small: !isPattern,
			examples,
		})
	}
	// A select is a field with its own look: DESIGN.md writes it inside Field
	const selects = files.filter(({ html }) => /class="select[ "]/.test(html))
	if (selects.length && !parts.some((p) => p.label === 'Dropdown'))
		parts.push({
			kind: 'components',
			name: 'Select',
			label: 'Dropdown',
			slug: 'dropdown',
			selector: '.field:has(.select)',
			small: true,
			examples: kindsOf(
				selects.flatMap(({ page, html }) =>
					[...html.matchAll(/<\w+\b[^>]*?\sclass="select[ "]/g)].map((m, nth) => ({
						page,
						nth,
						shape: shapeOf(html, m.index),
					})),
				),
			),
		})

	// Two entries for one element: the shorter name is the element's own
	const own = parts.filter(
		(p) =>
			!parts.some((o) => o !== p && o.selector === p.selector && o.name.length < p.name.length),
	)
	const components = own.filter((p) => p.kind === 'components')
	components.sort((a, b) => rank(a.name) - rank(b.name))
	return [...together(components, /button/i, 'Button'), ...own.filter((p) => p.kind === 'sections')]
}

/** The parts of one family as one component, where the first of them was. */
function together(parts: Part[], family: RegExp, label: string): Part[] {
	const variants = parts.filter((p) => family.test(p.name))
	if (variants.length < 2) return parts
	const one: Part = {
		...variants[0],
		name: variants.map((v) => v.name).join(', '),
		label,
		slug: label.toLowerCase(),
		variants,
	}
	return parts.flatMap((p) => (p === variants[0] ? [one] : variants.includes(p) ? [] : [p]))
}

/** The sidebar's two groups: the small controls and what frames every page, then a page's sections from its top to its end.
 * Inside a group, parts are in the order of its patterns; one that no pattern knows goes last. */
const GROUPS: [string, RegExp[]][] = [
	[
		'Components',
		[
			/^button/i,
			/^link$/i,
			/^input/i,
			/^text ?area/i,
			/^(select|dropdown)/i,
			/^(checkbox|radio|switch|toggle)/i,
			/upload/i,
			/form$/i,
			/^(tag|badge|tooltip)/i,
			/^navigation/i,
			/^footer/i,
		],
	],
	[
		'Sections',
		[
			/^hero home/i,
			/^hero/i,
			/^centred head/i,
			/^split head/i,
			/^split/i,
			/^narrow/i,
			/^story/i,
			/^quote/i,
			/^photo/i,
			/^feature/i,
			/^listing/i,
			/^tiles/i,
			/^(value )?cards/i,
			/^people/i,
			/^person/i,
			/^(fund|facts|numbers|downloads|row)/i,
			/^cta/i,
			/^next steps/i,
			/^contact/i,
		],
	],
]
export function groupsOf(parts: Part[]) {
	const place = ({ label, small }: Part) => {
		for (const [group, tests] of GROUPS) {
			const at = tests.findIndex((t) => t.test(label))
			if (at >= 0) return { group, at }
		}
		return { group: small ? 'Components' : 'Sections', at: Infinity }
	}
	return GROUPS.map(([label]) => ({
		label,
		parts: parts
			.map((part) => ({ part, ...place(part) }))
			.filter((p) => p.group === label)
			.sort((a, b) => (a.at === b.at ? 0 : a.at - b.at))
			.map((p) => p.part),
	})).filter((g) => g.parts.length)
}

/** The lines under a heading of DESIGN.md, up to the next one. */
export function linesUnder(id: string, heading: string) {
	const lines = read(projectPath(id, 'DESIGN.md')).split('\n')
	const from = lines.indexOf(`## ${heading}`)
	if (from < 0) return []
	const length = lines.slice(from + 1).findIndex((l) => l.startsWith('## '))
	return lines.slice(from + 1, length < 0 ? undefined : from + 1 + length)
}
const cellsOf = (line: string) =>
	line
		.split('|')
		.slice(1, -1)
		.map((c) => c.trim().replaceAll('`', ''))

/** The first table with these columns, a record per row. */
function tableOf(lines: string[], needs: string[]) {
	const start = lines.findIndex(
		(l) => l.startsWith('|') && needs.every((n) => cellsOf(l).includes(n)),
	)
	if (start < 0) return
	const head = cellsOf(lines[start])
	const rows: Record<string, string>[] = []
	for (const line of lines.slice(start + 2)) {
		if (!line.startsWith('|')) break
		const row = cellsOf(line)
		rows.push(Object.fromEntries(head.map((h, i) => [h, row[i] ?? ''])))
	}
	return { head, rows }
}

export interface Curve {
	name: string
	/** cubic-bezier's four numbers */
	points: number[]
	value: string
	use: string
}
export interface Duration {
	name: string
	in: string
	out: string
	easing: string
}
/** An element that moves, live from a page of the project */
export interface Moving {
	name: string
	selector: string
	page: string
	/** What it is shown on, where the page's own background is not enough: a custom property */
	background: string
	/** Durations by name */
	durations: string[]
	/** Its rule under Motion, by how its name starts */
	rule: string
}
/** What moves as the page scrolls: a page of the project to scroll in its frame */
export interface Scrolling {
	name: string
	selector: string
	page: string
	rule: string
	/** How fast, against the page */
	speed: string
	/** The table's other columns: name and value */
	props: [string, string][]
}
/** What moves, from the tables under Motion in DESIGN.md: Easing, Duration, Examples, On scroll. */
export function motionOf(id: string) {
	const lines = linesUnder(id, 'Motion')
	const rows = (needs: string[]) => tableOf(lines, needs)?.rows ?? []
	const curves = rows(['Token', 'Curve']).map((r): Curve => ({
		name: r.Token,
		value: r.Curve,
		points: [...r.Curve.matchAll(/-?[\d.]+/g)].map(Number),
		use: r.Use ?? '',
	}))
	const durations = rows(['Name', 'In', 'Out']).map((r): Duration => ({
		name: r.Name,
		in: r.In,
		out: r.Out,
		easing: r.Easing ?? '',
	}))
	const examples = rows(['Element', 'Selector', 'Page']).map((r): Moving => ({
		name: r.Element,
		selector: r.Selector,
		page: r.Page,
		background: r.Background ?? '',
		durations: (r.Duration ?? '').split(', ').filter(Boolean),
		rule: r.Rule ?? r.Element,
	}))
	const scrolling = rows(['Element', 'Selector', 'Speed']).map((r): Scrolling => {
		const { Element: name, Selector: selector, Page: page, ...props } = r
		return { name, selector, page, rule: name, speed: r.Speed, props: Object.entries(props) }
	})
	return { curves, durations, examples, scrolling }
}

/** The styleguide's pages: Motion only where DESIGN.md has its tables. */
export const guidesOf = (id: string) => [
	'colors',
	'typography',
	...(motionOf(id).durations.length ? ['motion'] : []),
]

/** A short paragraph from the project's own pages, to set the text roles in: a few lines, plain text. */
export function paragraphOf(id: string) {
	for (const { html } of sources(id))
		for (const [, inner] of html.matchAll(/<p\b[^>]*>([^<{]+)<\/p\s*>/g)) {
			const text = inner
				.replaceAll(/\s+/g, ' ')
				.trim()
				.replaceAll('&amp;', '&')
				.replaceAll(/&(nbsp|#160);/g, '\u00a0')
			// Not one still to be written: [EUR XXXm]
			if (text.length >= 120 && text.length <= 240 && !/[[\]]|&\w+;/.test(text)) return text
		}
}

interface RootBlock {
	/** The widths it applies at, in px */
	min: number
	max: number
	vars: [string, string][]
}
/** The project's CSS without its comments, in the order index.css imports the files. */
export function cssOf(id: string) {
	const dir = projectPath(id, 'src', 'styles')
	if (!existsSync(dir)) return ''
	const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) =>
		f.endsWith('.css'),
	)
	const imported = [...read(`${dir}/index.css`).matchAll(/@import\s+['"]\.\/([^'"]+)['"]/g)].map(
		(m) => m[1],
	)
	return [...new Set([...imported, ...files])]
		.map((f) => read(`${dir}/${f}`).replaceAll(/\/\*[\s\S]*?\*\//g, ''))
		.join('\n')
}

/** The case a role's class sets (.text-label is uppercase): DESIGN.md's format has no field for it. */
export function caseOf(id: string, name: string) {
	for (const [, selector, body] of cssOf(id).matchAll(/([^{};]+)\{([^{}]*)\}/g))
		if (selector.split(',').some((s) => s.trim() === `.text-${name}`)) {
			const found = body.match(/text-transform\s*:\s*([\w-]+)/)
			if (found) return found[1]
		}
}

/** The :root blocks of the project's CSS. A block inside anything but a width query (reduced motion, print) is left out. */
function rootBlocks(id: string): RootBlock[] {
	const css = cssOf(id)
	const named = new Map(
		[...css.matchAll(/@custom-media\s+(--[\w-]+)\s+([^;]+);/g)].map((m) => [m[1], m[2]]),
	)
	const px = (n: string, unit: string) => Number(n) * (unit === 'px' ? 1 : 16)

	const blocks: RootBlock[] = []
	const open: string[] = []
	// Each step: the text before the next brace, then the brace
	for (const [, text, brace] of css.matchAll(/([^{}]*)([{}])/g)) {
		if (brace === '{') {
			open.push(text.slice(text.lastIndexOf(';') + 1).trim())
			continue
		}
		const selector = open.pop()
		if (selector !== ':root') continue
		const queries = open
			.filter((o) => !o.startsWith('@layer'))
			.map((o) => o.replaceAll(/\((--[\w-]+)\)/g, (all, name) => named.get(name) ?? all))
		if (queries.some((q) => !/^@media (\((min|max)-width: [\d.]+(px|rem|em)\)( and )?)+$/.test(q)))
			continue
		const limits = [...queries.join(' ').matchAll(/(min|max)-width: ([\d.]+)(px|rem|em)/g)]
		const at = (end: string) => limits.filter((l) => l[1] === end).map((l) => px(l[2], l[3]))
		blocks.push({
			min: Math.max(0, ...at('min')),
			max: Math.min(Infinity, ...at('max')),
			vars: [...text.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)].map((m) => [m[1], m[2].trim()]),
		})
	}
	return blocks
}

/** The custom properties the project's CSS sets on :root, each with the value it is first given: the tokens come before what
 * overrides them (a breakpoint, a wireframe). */
export function cssVars(id: string) {
	const vars = new Map<string, string>()
	for (const block of rootBlocks(id))
		for (const [name, value] of block.vars) if (!vars.has(name)) vars.set(name, value)
	return vars
}

/** A length in px at a window's width: 1rem, or clamp(1rem, 0.5rem + 2vw, 3rem). */
function pxAt(value: string | undefined, width: number) {
	if (!value) return
	const sum = (terms: string) => {
		let total = 0
		for (const [, sign, n, unit] of terms.matchAll(/([+-]?)\s*([\d.]+)(rem|px|vw)/g))
			total +=
				(sign === '-' ? -1 : 1) * Number(n) * { rem: 16, px: 1, vw: width / 100 }[unit as 'rem']
		return total
	}
	if (/^[\d.]+(rem|px)$/.test(value)) return sum(value)
	const clamp = value.match(/^clamp\(([^,()]+),([^,()]+),([^,()]+)\)$/)
	if (!clamp) return
	const [low, fluid, high] = clamp.slice(1).map(sum)
	return Math.max(low, Math.min(fluid, high))
}

/** A device's first and last width, the one its sample is set at, and its column in DESIGN.md's table */
const RANGE = {
	mobile: { from: 390, to: 767, at: 390, column: 'Mobile' },
	tablet: { from: 768, to: 1279, at: 768, column: 'Tablet' },
	laptop: { from: 1280, to: 1919, at: 1440, column: 'Desktop' },
	desktop: { from: 1920, to: 1920, at: 1920, column: 'Wide' },
} as const
export type Device = keyof typeof RANGE
export interface TypeRole {
	/** What the sample is set in, in px */
	sample: number
	/** 16px, or 16 → 20px where it is fluid */
	size: string
	line: string
	tracking: string
}

/** A role on each device, from the project's CSS (--fs-h1, --lh-h1, --ls-h1); DESIGN.md's values where the CSS has none. */
export function typeOn(
	id: string,
	name: string,
	role: Record<string, string | number>,
): Record<Device, TypeRole> {
	const blocks = rootBlocks(id)
	const varAt = (key: string, width: number) =>
		blocks
			.filter((b) => b.min <= width && width <= b.max)
			.flatMap((b) => b.vars)
			.findLast(([n]) => n === `--${key}-${name}`)?.[1]
	const written = tableOf(linesUnder(id, 'Typography'), ['Role', 'Desktop'])?.rows.find(
		(r) => r.Role === name,
	)
	const on = (device: Device): TypeRole => {
		const { from, to, at, column } = RANGE[device]
		const fallback = parseFloat(written?.[column] ?? String(role.fontSize))
		const sizeAt = (width: number) => Math.round(pxAt(varAt('fs', width), width) ?? fallback)
		const start = sizeAt(from)
		const end = sizeAt(to)
		const tracking = varAt('ls', at) ?? String(role.letterSpacing)
		return {
			sample: sizeAt(at),
			size: start === end ? `${start}px` : `${start} → ${end}px`,
			line: varAt('lh', at) ?? String(role.lineHeight),
			tracking: tracking === '0' ? '0em' : tracking,
		}
	}
	return {
		mobile: on('mobile'),
		tablet: on('tablet'),
		laptop: on('laptop'),
		desktop: on('desktop'),
	}
}

/** The primitives: each ramp's steps, in the order the CSS sets them (--brand-50 to --brand-950). */
export function rampsOf(vars: Map<string, string>) {
	const ramps = new Map<string, { step: string; hex: string }[]>()
	for (const [key, value] of vars) {
		const [, name, step] = key.match(/^--([a-z]+)-(50|[1-9]00|950)$/) ?? []
		if (!name || !value.startsWith('#')) continue
		ramps.set(name, [...(ramps.get(name) ?? []), { step, hex: value.toLowerCase() }])
	}
	return [...ramps].map(([name, steps]) => ({ name, steps }))
}

/** The primitive a semantic colour points at (brand-700). Pure black and white have no ramp: they go by their name. */
export function primitiveOf(vars: Map<string, string>, name: string) {
	const value = vars.get(`--${name}`) ?? ''
	if (/^#(000|000000)$/.test(value)) return 'black'
	if (/^#(fff|ffffff)$/i.test(value)) return 'white'
	return value.match(/^var\(--([\w-]+)\)$/)?.[1]
}
