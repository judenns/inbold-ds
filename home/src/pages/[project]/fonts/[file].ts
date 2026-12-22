import { readFile } from 'node:fs/promises'
import type { APIRoute } from 'astro'
import { fontsOf, getProjects, projectPath } from '@/lib/projects'

export const getStaticPaths = async () =>
	(await getProjects()).flatMap(({ id }) =>
		fontsOf(id).map((file) => ({ params: { project: id, file } })),
	)

export const GET: APIRoute = async ({ params }) => {
	const font = await readFile(projectPath(params.project!, 'public', 'fonts', params.file!))
	return new Response(new Uint8Array(font), { headers: { 'Content-Type': 'font/woff2' } })
}
