// UI debug: an Astro integration, active on the dev server, and in an export build (pnpm ship).
// - /__ui-debug: the board (board.astro): one page at the popular widths of a device (mobile, tablet, desktop), side by side,
//   scrolled together section by section, as layout alone: no colour, motion or hover (plain.js)
// - ?ui-only=<selector> on any page: that part alone (preview.js)
// - /__ui-debug/api/state: the project's name and pages, read only
// An export build (INBOLD_EXPORT=ui-debug, from pnpm ship) keeps /__ui-debug, with its pages written into it, and ?ui-only,
// for the deployed design system (pnpm ship).
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEVICES } from './lib/devices.mjs'
import { pagesOf } from './lib/project.mjs'

const ROUTE = '/__ui-debug'
/** The dev server restarts when one of these changes: the board's own server code, and what goes into every page's <head> */
const WATCHED = ['./index.mjs', './lib/project.mjs', './preview.js', './plain.js'].map((file) =>
	fileURLToPath(new URL(file, import.meta.url)),
)

const send = (res, status, data) => {
	res.statusCode = status
	res.setHeader('Content-Type', 'application/json')
	res.end(JSON.stringify(data))
}

/** Only the board itself may call the API: no other site open in the browser. */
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

function api(getRoot) {
	return {
		name: 'inbold-ui-debug-api',
		configureServer(server) {
			// These files are outside the project, where Vite does not look: without this a change waits for the next start
			server.watcher.add(WATCHED)
			server.middlewares.use(`${ROUTE}/api`, async (req, res) => {
				const root = getRoot()
				try {
					if (!sameOrigin(req)) return send(res, 403, { error: 'Cross-site request refused' })
					if (req.method !== 'GET') return send(res, 405, { error: 'Read only' })
					if (req.url.startsWith('/state')) return send(res, 200, { project: basename(root), pages: await pagesOf(root) })
					send(res, 404, { error: 'Not found' })
				} catch (e) {
					send(res, 500, { error: e.message })
				}
			})
		},
	}
}

/** @returns {import('astro').AstroIntegration} */
export default function uiDebug() {
	let root = ''
	return {
		name: '@inbold/ui-debug',
		hooks: {
			'astro:config:setup': ({ command, config, injectRoute, injectScript, updateConfig, addWatchFile }) => {
				const inject = () => {
					for (const file of ['./preview.js', './plain.js'])
						injectScript('head-inline', readFileSync(new URL(file, import.meta.url), 'utf8'))
				}
				// pnpm ship: the board, built with the site; board.astro reads the project from INBOLD_ROOT
				if (command === 'build' && process.env.INBOLD_EXPORT === 'ui-debug') {
					process.env.INBOLD_ROOT = fileURLToPath(config.root)
					injectRoute({ pattern: ROUTE, entrypoint: '@inbold/ui-debug/board.astro', prerender: true })
					inject()
					return
				}
				if (command !== 'dev') return
				root = fileURLToPath(config.root)
				for (const file of WATCHED) addWatchFile(file)
				injectRoute({ pattern: ROUTE, entrypoint: '@inbold/ui-debug/board.astro' })
				// ?ui-only: one part of a page on its own, for the design system's previews (home/)
				// (preview.js), and the board's frames: layout alone (plain.js)
				inject()
				updateConfig({ vite: { plugins: [api(() => root)] } })
			},
			'astro:server:start': ({ address, logger }) => {
				if (!root) return
				// pnpm ui-debug <name> [mobile|tablet|desktop]: the board opens on that device
				const device = Object.hasOwn(DEVICES, process.env.INBOLD_DEVICE ?? '') ? process.env.INBOLD_DEVICE : ''
				const url = `http://localhost:${address.port}${ROUTE}${device ? `#device=${device}` : ''}`
				logger.info(`UI debug (mobile, tablet, desktop): ${url}`)
			},
		},
	}
}
