// What the canvas and the tablet board read from a project: its pages and its handoff prompts.
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join, sep } from 'node:path'

export const HANDOFF = 'handoff'

/** The project's page routes, Home first. */
export async function pagesOf(root) {
	const dir = join(root, 'src', 'pages')
	if (!existsSync(dir)) return []
	const files = await readdir(dir, { recursive: true })
	return files
		.filter((f) => f.endsWith('.astro') && !f.includes('['))
		.map((f) => '/' + f.replace(/\.astro$/, '').split(sep).join('/'))
		.map((r) => (r === '/index' ? '/' : r.replace(/\/index$/, '')))
		.sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)))
}

/** The project's handoff prompts: every Markdown file in handoff/, by name. No folder is an empty list. */
export async function handoffOf(root) {
	const dir = join(root, HANDOFF)
	if (!existsSync(dir)) return []
	const names = (await readdir(dir)).filter((f) => f.endsWith('.md')).sort()
	return Promise.all(names.map(async (name) => ({ name, text: await readFile(join(dir, name), 'utf8') })))
}
