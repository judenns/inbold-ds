// What UI debug reads from a project: its pages.
import { existsSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { join, sep } from 'node:path'

/** The project's page routes, Home first. Not examples/: those are for the design system's Motion page. */
export async function pagesOf(root) {
	const dir = join(root, 'src', 'pages')
	if (!existsSync(dir)) return []
	const files = await readdir(dir, { recursive: true })
	return files
		.filter((f) => f.endsWith('.astro') && !f.includes('[') && !f.startsWith(`examples${sep}`))
		.map((f) => '/' + f.replace(/\.astro$/, '').split(sep).join('/'))
		.map((r) => (r === '/index' ? '/' : r.replace(/\/index$/, '')))
		.sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)))
}
