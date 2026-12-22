import { readFile } from 'node:fs/promises'
import type { APIRoute } from 'astro'
import { getProjects, projectPath } from '@/lib/projects'

export const getStaticPaths = async () =>
	(await getProjects()).map(({ id }) => ({ params: { project: id } }))

/** The file as it is, front matter included. */
export const GET: APIRoute = async ({ params }) =>
	new Response(await readFile(projectPath(params.project!, 'DESIGN.md'), 'utf8'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	})
