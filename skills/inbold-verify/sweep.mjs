// Sweep a page at every width AGENTS.md lists, in headless Chrome.
// Usage (from the repo root): pnpm sweep <url> [--paths /,/about] [--widths 390,1440] [--long] [--out dir]
//   --paths   more routes under the same origin (default: the url's own path)
//   --widths  only these widths (default: AGENTS.md's list, plus landscape and 200% zoom)
//   --long    also render every text ~40% longer, at 390 and 1280
//   --out     screenshot folder (default: .verify/<time>)
// Prints one line per width; exits 1 when a page scrolls sideways.
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const args = process.argv.slice(2)
const opt = (name) => {
	const i = args.indexOf(`--${name}`)
	return i >= 0 ? args[i + 1] : undefined
}
const url = args.find((a) => /^https?:\/\//.test(a))
if (!url) {
	console.error('Usage: pnpm sweep <url> [--paths /,/about] [--widths 390,1440] [--long] [--out dir]')
	process.exit(1)
}

const WIDTHS = [320, 360, 375, 390, 480, 767, 768, 820, 1024, 1279, 1280, 1440, 1920, 2560]
const heightOf = (w) => (w < 768 ? 844 : w < 1280 ? 1024 : w < 1920 ? 800 : 1080)
const widths = opt('widths')?.split(',').map(Number) ?? WIDTHS
const views = widths.map((w) => ({ label: `${w}`, width: w, height: heightOf(w) }))
if (!opt('widths')) {
	views.push({ label: '844x390-landscape', width: 844, height: 390 })
	// 200% zoom on a 1280 window: a 640px CSS viewport at twice the pixel density
	views.push({ label: '1280-zoom200', width: 640, height: 400, scale: 2 })
}
if (args.includes('--long')) {
	views.push({ label: '390-long', width: 390, height: 844, long: true })
	views.push({ label: '1280-long', width: 1280, height: 800, long: true })
}

const origin = new URL(url).origin
const paths = opt('paths')?.split(',') ?? [new URL(url).pathname]
const out = opt('out') ?? join('.verify', new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19))

const CHROMES = [
	process.env.CHROME,
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/Applications/Chromium.app/Contents/MacOS/Chromium',
	'/usr/bin/chromium',
	'/usr/lib/chromium/chromium',
	'/usr/bin/google-chrome',
].filter(Boolean)
const executablePath = CHROMES.find((p) => existsSync(p))
if (!executablePath) {
	console.error('No Chrome or Chromium found: set CHROME to its path.')
	process.exit(1)
}

const browser = await chromium.launch({ executablePath, headless: true })
let failed = false

for (const path of paths) {
	const slug = path.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'home'
	mkdirSync(join(out, slug), { recursive: true })
	console.log(`\n${origin}${path}`)

	for (const v of views) {
		const context = await browser.newContext({
			viewport: { width: v.width, height: v.height },
			deviceScaleFactor: v.scale ?? 1,
			reducedMotion: 'reduce',
		})
		const page = await context.newPage()
		const errors = []
		page.on('pageerror', (e) => errors.push(e.message))
		await page.goto(origin + path, { waitUntil: 'networkidle' })
		await page.evaluate(() => document.fonts.ready)

		if (v.long) {
			// Every text ~40% longer: repeat the start of each text node
			await page.evaluate(() => {
				const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
				const nodes = []
				while (walk.nextNode()) nodes.push(walk.currentNode)
				for (const n of nodes) {
					const t = n.textContent.trim()
					if (t.length > 2 && !n.parentElement.closest('script, style')) {
						n.textContent += ' ' + t.slice(0, Math.ceil(t.length * 0.4))
					}
				}
			})
		}

		// Scroll to the bottom and back, so lazy content and sticky states are in place
		await page.evaluate(async () => {
			for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
				scrollTo(0, y)
				await new Promise((r) => setTimeout(r, 50))
			}
			scrollTo(0, 0)
		})

		const result = await page.evaluate(() => {
			const root = document.documentElement
			const overflow = root.scrollWidth - root.clientWidth
			const offenders = []
			if (overflow > 0) {
				for (const el of document.body.querySelectorAll('*')) {
					const r = el.getBoundingClientRect()
					if (r.width && (r.right > root.clientWidth + 1 || r.left < -1)) {
						const name =
							el.tagName.toLowerCase() +
							(el.id ? `#${el.id}` : '') +
							(el.classList.length ? '.' + [...el.classList].join('.') : '')
						offenders.push(`${name} (${Math.round(r.left)}→${Math.round(r.right)})`)
					}
				}
			}
			return { overflow, offenders: offenders.slice(0, 5) }
		})

		await page.screenshot({ path: join(out, slug, `${v.label}.png`), fullPage: true })
		await context.close()

		if (result.overflow > 0) failed = true
		const status = result.overflow > 0 ? `OVERFLOW ${result.overflow}px: ${result.offenders.join(', ')}` : 'ok'
		console.log(`  ${v.label.padEnd(18)} ${status}${errors.length ? `  [page errors: ${errors.length}]` : ''}`)
	}
}

await browser.close()
console.log(`\nScreenshots: ${out}`)
process.exit(failed ? 1 : 0)
