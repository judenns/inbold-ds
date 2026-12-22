import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { projectPath } from '@/lib/projects'

/** One place a part is used: the page, and which match on it. */
export interface Example {
	page: string
	nth: number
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
}

const read = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : '')

function sources(id: string) {
	const list = (dir: string) => {
		const root = projectPath(id, 'src', dir)
		if (!existsSync(root)) return []
		return readdirSync(root, { recursive: true, encoding: 'utf8' })
			.filter((f) => f.endsWith('.astro') && !f.includes('['))
			.map((f) => ({ file: f, html: read(`${root}/${f}`) }))
	}
	const pages = list('pages').map(({ file, html }) => ({
		page: `/${file.replace(/\.astro$/, '')}`.replace(/\/index$/, '') || '/',
		html,
	}))
	pages.sort((a, b) => a.page.localeCompare(b.page))
	// A component (the nav, the footer) is shown on Home
	return [...pages, ...list('components').map(({ html }) => ({ page: '/', html }))]
}

/** The essential controls and pieces, in the order the sidebar lists them. Of the rest, only whole sections are listed. */
const ESSENTIAL = [
	/button/i,
	/link/i,
	/^(field|input|select|text ?area|checkbox|radio|switch|toggle)/i,
	/upload/i,
	/^(language|tag|badge|tooltip)/i,
	/^head$/i,
	/^P-(NAV|HEADER)$/,
	/^P-FOOTER$/,
	/^photo$/i,
	/icon/i,
]
const rank = (name: string) =>
	name.startsWith('P-') && !/^P-(NAV|HEADER|FOOTER)$/.test(name)
		? -1
		: ESSENTIAL.findIndex((e) => e.test(name))

/** A part with no P-NAME is found by the classes of its markup: a class that is its name (Field: .field), or the first
 * element in its rule with a class that shares a word with its name (File upload: .upload). */
function classesOf(name: string, rule: string) {
	const words = name.toLowerCase().replace('button', 'btn').replace('language', 'lang').split(/\W+/)
	if (words.length === 1) return words
	for (const [, value] of rule.matchAll(/<\w+ class="([^"{…]+)"/g)) {
		const classes = value.split(' ').filter((c) => c && !c.startsWith('text-'))
		if (classes.some((c) => c.split('-').some((w) => words.includes(w)))) return classes
	}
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

		const tag = kind === 'sections' ? 'section' : ''
		const selector = isPattern ? `${tag}[data-pattern="${name}"]` : `.${classes!.join('.')}`
		const opening = new RegExp(`<${tag || '\\w+'}\\b[^>]*\\sdata-pattern="${name}"`, 'g')
		const uses = files.flatMap(({ page, html }) => {
			const count = isPattern
				? [...html.matchAll(opening)].length
				: [...html.matchAll(/class="([^"]*)"/g)].filter(([, value]) =>
						classes!.every((c) => value.split(/\s+/).includes(c)),
					).length
			// Every use of a pattern; one of a control on each page
			return Array.from({ length: isPattern ? count : Math.min(count, 1) }, (_, nth) => ({
				page,
				nth,
			}))
		})
		// Two component files on the same page give the same address: once is enough
		const examples = uses.filter(
			(u, i) => uses.findIndex((o) => o.page === u.page && o.nth === u.nth) === i,
		)
		if (!examples.length) continue

		const words = isPattern ? name.slice(2).replaceAll('-', ' ').toLowerCase() : name
		const label =
			name === 'Head'
				? 'Section head'
				: (words[0].toUpperCase() + words.slice(1)).replace(/\bcta\b/i, 'CTA')
		parts.push({
			kind,
			name,
			label,
			slug: words.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'),
			selector,
			small: !isPattern,
			examples,
		})
	}
	// A select is a field with its own look: DESIGN.md writes it inside Field
	const selects = files.filter(({ html }) => /class="select[ "]/.test(html))
	if (selects.length && !parts.some((p) => p.name === 'Select'))
		parts.push({
			kind: 'components',
			name: 'Select',
			label: 'Select',
			slug: 'select',
			selector: '.field:has(.select)',
			small: true,
			examples: selects.map(({ page }) => ({ page, nth: 0 })),
		})

	// Two entries for one element: the shorter name is the element's own
	const own = parts.filter(
		(p) =>
			!parts.some((o) => o !== p && o.selector === p.selector && o.name.length < p.name.length),
	)
	const components = own.filter((p) => p.kind === 'components')
	components.sort((a, b) => rank(a.name) - rank(b.name))
	return [...components, ...own.filter((p) => p.kind === 'sections')]
}

/** The first table with these columns under a heading of DESIGN.md, a record per row. */
function tableOf(id: string, heading: string, needs: string[]) {
	const cells = (line: string) =>
		line
			.split('|')
			.slice(1, -1)
			.map((c) => c.trim().replaceAll('`', ''))
	const lines = read(projectPath(id, 'DESIGN.md')).split('\n')
	const from = lines.indexOf(`## ${heading}`)
	if (from < 0) return
	const length = lines.slice(from + 1).findIndex((l) => l.startsWith('## '))
	const body = lines.slice(from + 1, length < 0 ? undefined : from + 1 + length)
	const start = body.findIndex((l) => l.startsWith('|') && needs.every((n) => cells(l).includes(n)))
	if (start < 0) return
	const head = cells(body[start])
	const rows: Record<string, string>[] = []
	for (const line of body.slice(start + 2)) {
		if (!line.startsWith('|')) break
		const row = cells(line)
		rows.push(Object.fromEntries(head.map((h, i) => [h, row[i] ?? ''])))
	}
	return { head, rows }
}

/** Each role's size at the design widths. */
export function typeSizes(id: string) {
	const table = tableOf(id, 'Typography', ['Role', 'Desktop'])
	if (!table) return
	const widths = ['Mobile', 'Tablet', 'Desktop', 'Wide'].filter((w) => table.head.includes(w))
	return { widths, sizes: new Map(table.rows.map((r) => [r.Role, widths.map((w) => r[w])])) }
}

/** What each colour is for, by its token's name. */
export const colorUses = (id: string) =>
	new Map(
		tableOf(id, 'Colors', ['Variable', 'Use'])?.rows.map((r) => [
			r.Variable.replace('--', ''),
			r.Use,
		]),
	)

/** The custom properties the project's CSS declares. */
export function cssNames(id: string) {
	const dir = projectPath(id, 'src', 'styles')
	if (!existsSync(dir)) return new Set<string>()
	const css = readdirSync(dir, { recursive: true, encoding: 'utf8' })
		.filter((f) => f.endsWith('.css'))
		.map((f) => read(`${dir}/${f}`))
		.join('\n')
	return new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))
}

/** WCAG 2 contrast of two #rrggbb colours. */
export function contrast(a: string, b: string) {
	const light = (hex: string) => {
		const [r, g, bl] = [1, 3, 5].map((i) => {
			const c = parseInt(hex.slice(i, i + 2), 16) / 255
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
		})
		return 0.2126 * r + 0.7152 * g + 0.0722 * bl
	}
	const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x)
	return (hi + 0.05) / (lo + 0.05)
}
