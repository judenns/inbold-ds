// The layout canvas: an Astro integration, active on the dev server only.
// - /__canvas: the canvas page (canvas.astro)
// - /__tablet: the tablet board (tablet.astro): one page at 768, 834, 1024 and 1279 side by side
// - /__canvas/api/state: the project's pages and its overrides
// - /__canvas/api/save: writes canvas/overrides.json and src/styles/overrides.css
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalize, toCss } from './lib/overrides.mjs'

const MODEL = 'canvas/overrides.json'
const CSS = 'src/styles/overrides.css'

async function pagesOf(root) {
	const dir = join(root, 'src', 'pages')
	if (!existsSync(dir)) return []
	const files = await readdir(dir, { recursive: true })
	return files
		.filter((f) => f.endsWith('.astro') && !f.includes('['))
		.map((f) => '/' + f.replace(/\.astro$/, '').split(sep).join('/'))
		.map((r) => (r === '/index' ? '/' : r.replace(/\/index$/, '')))
		.sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)))
}

const revOf = (text) => createHash('sha1').update(text).digest('hex')

/**
 * The saved model and its revision. A missing file is an empty model; a file that does not parse is an error,
 * never an empty model (the next save would wipe it).
 */
async function readModel(root) {
	let text = ''
	try {
		text = await readFile(join(root, MODEL), 'utf8')
	} catch (e) {
		if (e.code !== 'ENOENT') throw e
	}
	try {
		return { model: normalize(text.trim() ? JSON.parse(text) : {}), rev: revOf(text) }
	} catch (e) {
		throw new Error(`${MODEL} does not parse (${e.message}). Fix or delete the file, then reload.`)
	}
}

/** Write a file whole or not at all. */
async function writeWhole(file, text) {
	await mkdir(dirname(file), { recursive: true })
	await writeFile(file + '.tmp', text)
	await rename(file + '.tmp', file)
}

/** Saves run one at a time. A save made from a stale copy of the model is refused (409). */
let saving = Promise.resolve()
function save(root, body) {
	const run = async () => {
		const { rev } = await readModel(root)
		if (body?.rev !== rev) return { status: 409, data: { error: `${MODEL} changed on disk since the canvas loaded it. Reload the canvas.` } }
		const model = normalize(body.model)
		const json = JSON.stringify(model, null, '\t') + '\n'
		const css = toCss(model)
		await writeWhole(join(root, CSS), css)
		await writeWhole(join(root, MODEL), json)
		return { status: 200, data: { ok: true, rules: model.rules.length, files: [MODEL, CSS], rev: revOf(json) } }
	}
	saving = saving.then(run, run)
	return saving
}

/** Only the canvas page itself may call the API: no other site open in the browser. */
function sameOrigin(req) {
	const site = req.headers['sec-fetch-site']
	if (site && site !== 'same-origin' && site !== 'none') return false
	const origin = req.headers.origin
	if (!origin) return true
	try {
		return new URL(origin).host === req.headers.host
	} catch {
		return false
	}
}

async function readBody(req) {
	req.setEncoding('utf8')
	let body = ''
	for await (const chunk of req) {
		body += chunk
		if (body.length > 1_000_000) throw new Error('Too large')
	}
	return JSON.parse(body)
}

const send = (res, status, data) => {
	res.statusCode = status
	res.setHeader('Content-Type', 'application/json')
	res.end(JSON.stringify(data))
}

function api(getRoot) {
	return {
		name: 'inbold-canvas-api',
		configureServer(server) {
			server.middlewares.use('/__canvas/api', async (req, res) => {
				const root = getRoot()
				try {
					if (!sameOrigin(req)) return send(res, 403, { error: 'Cross-site request refused' })
					if (req.method === 'GET' && req.url.startsWith('/state')) {
						return send(res, 200, {
							project: basename(root),
							pages: await pagesOf(root),
							...(await readModel(root)),
							files: { model: MODEL, css: CSS },
						})
					}
					if (req.method === 'POST' && req.url.startsWith('/save')) {
						if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) return send(res, 415, { error: 'JSON only' })
						const { status, data } = await save(root, await readBody(req))
						return send(res, status, data)
					}
					send(res, 404, { error: 'Not found' })
				} catch (e) {
					send(res, 500, { error: e.message })
				}
			})
		},
	}
}

/** @returns {import('astro').AstroIntegration} */
export default function canvas() {
	let root = ''
	return {
		name: '@inbold/canvas',
		hooks: {
			'astro:config:setup': ({ command, config, injectRoute, updateConfig, addWatchFile }) => {
				if (command !== 'dev') return
				root = fileURLToPath(config.root)
				// The dev server restarts when the canvas's own server code changes
				addWatchFile(new URL('./index.mjs', import.meta.url))
				addWatchFile(new URL('./lib/overrides.mjs', import.meta.url))
				injectRoute({ pattern: '/__canvas', entrypoint: '@inbold/canvas/canvas.astro' })
				injectRoute({ pattern: '/__tablet', entrypoint: '@inbold/canvas/tablet.astro' })
				updateConfig({ vite: { plugins: [api(() => root)] } })
			},
			'astro:server:start': ({ address, logger }) => {
				if (!root) return
				const url = `http://localhost:${address.port}`
				// pnpm dev <name> tablet: the tablet board first
				if (process.env.INBOLD_VIEW === 'tablet') logger.info(`Tablet board (768–1279): ${url}/__tablet`)
				logger.info(`Layout canvas: ${url}/__canvas`)
				if (process.env.INBOLD_VIEW !== 'tablet') logger.info(`Tablet board: ${url}/__tablet`)
				if (!existsSync(join(root, CSS))) logger.warn(`${relative(root, join(root, CSS))} is missing: import it in index.css`)
			},
		},
	}
}
