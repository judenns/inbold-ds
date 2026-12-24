import { readFile } from 'node:fs/promises'
import type { APIRoute } from 'astro'
import { getProjects, logoOf, projectPath } from '@/lib/projects'

export const getStaticPaths = async () =>
	(await getProjects()).flatMap(({ id }) => {
		const ext = logoOf(id)?.split('.')[1]
		return ext ? [{ params: { project: id, ext } }] : []
	})

export const GET: APIRoute = async ({ params }) => {
	const logo = await readFile(projectPath(params.project!, 'public', `logo.${params.ext}`))
	return new Response(new Uint8Array(logo), {
		headers: { 'Content-Type': params.ext === 'svg' ? 'image/svg+xml' : 'image/png' },
	})
}
