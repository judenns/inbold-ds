import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { getCollection } from 'astro:content'

/** Where each project's pages are: the dev servers pnpm dev started (scripts/run.mjs), or /<name>/demo on the shipped site (scripts/ship.mjs). */
const servers: Record<string, string> = JSON.parse(process.env.INBOLD_SERVERS ?? '{}')

/** A file of a project. Astro runs from home/, next to projects/. */
export const projectPath = (id: string, ...path: string[]) => resolve('..', 'projects', id, ...path)

export async function getProjects() {
	const entries = await getCollection('projects')
	return entries
		.map(({ id, data }) => ({
			id,
			data,
			title: data.name.replace(/ design system$/i, ''),
			url: servers[id],
		}))
		.sort((a, b) => a.title.localeCompare(b.title))
}

/** The project's web fonts (public/fonts). */
export function fontsOf(id: string) {
	const dir = projectPath(id, 'public', 'fonts')
	return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.woff2')) : []
}

/** The project's logo, made for its brand colour (public/logo.svg or logo.png). */
export const logoOf = (id: string) =>
	['logo.svg', 'logo.png'].find((file) => existsSync(projectPath(id, 'public', file)))

/** The project's @font-face rules, pointing at the copies this site serves. */
export function fontCssOf(id: string) {
	const file = join(projectPath(id), 'src', 'styles', 'fonts.css')
	if (!existsSync(file)) return ''
	return readFileSync(file, 'utf8').replaceAll("url('/fonts/", `url('/${id}/fonts/`)
}
