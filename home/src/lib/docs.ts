import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import {
	COMMENT_NODE,
	ELEMENT_NODE,
	type ElementNode,
	type Node,
	parse,
	renderSync,
	TEXT_NODE,
} from 'ultrahtml'

/** The files every project works from, each a tab of the home page. */
export const DOCS = {
	agents: { file: 'AGENTS.md', lede: '' },
	design: {
		file: 'DESIGN.md',
		lede: 'The template of a project’s own DESIGN.md: copy it into the project and fill every marked blank.',
	},
} as const

export const rawDoc = async (file: string) =>
	new Response(await readFile(resolve('..', file), 'utf8'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	})

const escape = (s: string) =>
	s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** {{hex}}, a blank to fill in */
export const blanks = (html: string) =>
	html.replaceAll(
		/\{\{(.*?)\}\}/g,
		(_, hint: string) => `<span class="blank">${hint.trim() || '…'}</span>`,
	)

/** A comment is written for whoever fills the file: a titled one becomes a note, a list alone an example of what to write. */
function comment(text: string) {
	const lines = text.replaceAll(/^\s*\n|\s+$/g, '').split('\n')
	if (lines[0].startsWith('- ')) return `<pre class="example">${escape(lines.join('\n'))}</pre>`
	const items = lines
		.slice(1)
		.map((line) => `<li>${escape(line.replace(/^- /, '')).replaceAll("'", '’')}</li>`)
	return `<div class="note"><p>${escape(lines[0].trim())}</p><ul>${items.join('')}</ul></div>`
}

/** cubic-bezier(0.23, 1, 0.32, 1), drawn before its name in a 16 by 16 box, y up */
function curve(code: string) {
	const [, name, value] = code.match(/^(--[\w-]+): (cubic-bezier\(.+\))$/) ?? []
	// A short name stays on one line, a long one may break
	if (!name) return `<code${code.length <= 24 ? ' class="whole"' : ''}>${code}</code>`
	const [a, b, c, d] = value.match(/-?[\d.]+/g)!.map((n) => Number(n) * 16)
	return `<span class="curve"><svg viewBox="-1 -1 18 18" width="18" height="18" aria-hidden="true"><path d="M0 16C${a} ${16 - b} ${c} ${16 - d} 16 0"/></svg><code>${name}<i>: </i><span>${value}</span></code></span>`
}

const isTag = <N extends string>(node: Node, ...names: N[]): node is ElementNode & { name: N } =>
	node.type === ELEMENT_NODE && (names as string[]).includes(node.name)
const textOf = (nodes: Node[]): string =>
	nodes
		.map((n) => (n.type === TEXT_NODE ? n.value : 'children' in n ? textOf(n.children) : ''))
		.join('')
const LEVEL = /^\s*(MUST|SHOULD|NEVER): /

/** One item: its level, the few words before its first colon or dot (its name), the rest of its line, then its blocks. */
function itemOf(li: ElementNode) {
	const nodes = li.children.filter((n) => n.type !== TEXT_NODE || n.value.trim())
	const loose = isTag(nodes[0], 'p')
	const end = loose ? 1 : nodes.findIndex((n) => isTag(n, 'ul', 'ol', 'p', 'pre'))
	const blocks = end < 0 ? [] : nodes.slice(end)
	let line = loose ? (nodes[0] as ElementNode).children : end < 0 ? nodes : nodes.slice(0, end)

	const cut = (node: Node, from: number, to?: number) => ({
		...node,
		value: (node as { value: string }).value.slice(from, to),
	})
	const level = line[0]?.type === TEXT_NODE ? line[0].value.match(LEVEL) : null
	if (level) line = [cut(line[0], level[0].length), ...line.slice(1)] as Node[]

	const at = line.findIndex((n) => n.type === TEXT_NODE && /:\s| · |:$/.test(n.value))
	const mark = at < 0 ? null : (line[at] as { value: string }).value.match(/:(?=\s|$)| · /)!
	const name = mark ? ([...line.slice(0, at), cut(line[at], 0, mark.index)] as Node[]) : []
	const words = textOf(name)
	// A name is a token, or a few words: past that, or past a full stop, the colon is the sentence's own
	const token = name.every((n) => isTag(n, 'code') || !textOf([n]).trim())
	const named = words.trim() !== '' && (token || (words.length <= 44 && !/[.;] /.test(words)))
	return {
		level: level?.[1],
		name: named ? name : undefined,
		mark: mark?.[0] ?? '',
		line: named
			? ([cut(line[at], mark!.index! + mark![0].length), ...line.slice(at + 1)] as Node[])
			: line,
		blocks,
	}
}

/** A file's HTML for a person: rules led by their level, lists of values as tables, blanks and comments shown. The words and
 * their order stay the file's own; the page brings the h1. */
export function readable(html: string) {
	const root = parse(html) as ElementNode
	const headings = root.children.filter((n) => isTag(n, 'h2', 'h3')) as ElementNode[]

	/** (see Design fidelity), (see Responsive > Deriving a breakpoint): to that heading */
	const link = (text: string) =>
		text.replaceAll(/\bsee ([A-Z][^).]*)/g, (all, name: string) => {
			const last = name.split('&gt;').at(-1)!.trim()
			const to = headings.find((h) => textOf(h.children).startsWith(last))
			return to ? `see <a href="#${to.attributes.id}">${name}</a>` : all
		})
	const all = (nodes: Node[]) => nodes.map(print).join('')

	function list(node: ElementNode) {
		const items = node.children.filter((n) => isTag(n, 'li')).map((li) => itemOf(li as ElementNode))
		const names = items.filter((i) => i.name).length
		// Most of its items are a name and a value: a table of them
		const terms =
			node.name === 'ul' && names > 1 && names / items.length > 0.6 && !items.some((i) => i.level)
		const rows = items.map(({ level, name, mark, line, blocks }) => {
			const rest = all(line).trim()
			if (terms && name)
				return `<li><span class="term">${all(name)}</span><span class="mark">${mark}</span> <div class="body">${rest && `<p>${rest}</p>`}${all(blocks)}</div></li>`
			const words = `${name ? `<strong>${all(name)}${mark}</strong> ` : ''}${rest}`
			const kind = level ? 'rule' : rest.startsWith('Done when') ? 'done' : ''
			return `<li${kind && ` class="${kind}"`}${level ? ` data-level="${level.toLowerCase()}"` : ''}>${level ? `<span class="level">${level}</span> ` : ''}<div class="body">${words && `<p>${words}</p>`}${all(blocks)}</div></li>`
		})
		const kind = terms ? 'terms' : items.some((i) => i.level) ? 'rules' : 'plain'
		return node.name === 'ol'
			? `<ol class="steps">${rows.join('')}</ol>`
			: `<ul class="${kind}">${rows.join('')}</ul>`
	}

	function print(node: Node): string {
		if (node.type === TEXT_NODE) return link(node.value)
		if (node.type === COMMENT_NODE) return comment(node.value)
		if (isTag(node, 'h1')) return ''
		if (isTag(node, 'h2', 'h3'))
			return `<${node.name} id="${node.attributes.id}"><a href="#${node.attributes.id}">${all(node.children)}</a></${node.name}>`
		if (isTag(node, 'ul', 'ol')) return list(node)
		if (isTag(node, 'code')) return curve(textOf(node.children))
		if (isTag(node, 'p', 'strong', 'em'))
			return `<${node.name}>${all(node.children)}</${node.name}>`
		return renderSync(node)
	}
	return blanks(all(root.children))
}
