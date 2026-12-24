// The Notes page's file, projects/<name>/NOTES.md, read and written by the dev server. Not on the shipped site.
// GET /__notes/<name>: the text, and its version. PUT: the new text, over the version it was written on.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import type { AstroIntegration } from 'astro'

const LIMIT = 1_000_000

const read = (file: string) => (existsSync(file) ? readFileSync(file, 'utf8') : '')
const versionOf = (text: string) => createHash('sha1').update(text).digest('hex')

/** Only the page itself may write: no other site open in the browser. */
function sameOrigin({ headers }: IncomingMessage) {
	const site = headers['sec-fetch-site']
	if (site && site !== 'same-origin' && site !== 'none') return false
	return !headers.origin || URL.parse(headers.origin)?.host === headers.host
}

async function bodyOf(req: IncomingMessage) {
	const chunks: Buffer[] = []
	let size = 0
	for await (const chunk of req) {
		size += chunk.length
		if (size > LIMIT) return
		chunks.push(chunk)
	}
	try {
		const { text, base } = JSON.parse(Buffer.concat(chunks).toString('utf8'))
		if (typeof text === 'string' && typeof base === 'string') return { text, base }
	} catch {
		// Not JSON: refused below
	}
}

async function answer(req: IncomingMessage, res: ServerResponse) {
	const send = (status: number, data: object) => {
		res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
		res.end(JSON.stringify(data))
	}
	if (!sameOrigin(req)) return send(403, { error: 'Cross-site request refused' })
	const id = req.url?.match(/^\/([a-z0-9-]+)$/)?.[1]
	const dir = id && resolve('..', 'projects', id)
	if (!dir || !existsSync(dir)) return send(404, { error: 'No such project' })

	const file = resolve(dir, 'NOTES.md')
	if (req.method === 'GET') {
		const text = read(file)
		return send(200, { text, version: versionOf(text) })
	}
	if (req.method !== 'PUT') return send(405, { error: 'GET or PUT' })

	const body = await bodyOf(req)
	if (!body) return send(400, { error: 'Not a note' })
	// Changed since the page read it (an agent, an editor, another tab): never written over
	const text = read(file)
	if (versionOf(text) !== body.base) return send(409, { text, version: versionOf(text) })
	if (body.text !== text) writeFileSync(file, body.text)
	send(200, { version: versionOf(body.text) })
}

export const notes = (): AstroIntegration => ({
	name: 'inbold-notes',
	hooks: {
		'astro:server:setup': ({ server }) => {
			server.middlewares.use('/__notes', (req, res, next) => {
				answer(req, res).catch(next)
			})
		},
	},
})
