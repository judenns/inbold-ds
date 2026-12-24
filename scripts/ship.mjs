// pnpm ship [--dry-run]: everything on one site, Cloudflare Pages' inbold-ds (https://inbold-ds.pages.dev).
// - /, /agents/, /design/, /<name>/design-system/, /<name>/DESIGN.md: the homepage (home/)
// - /<name>/demo/: each project's pages, and its UI debug at /<name>/demo/__ui-debug/ (INBOLD_EXPORT=ui-debug)
// --dry-run builds home/dist and stops there. Other arguments go to wrangler.
import { spawnSync } from 'node:child_process'
import { cp, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const home = join(root, 'home')
const dist = join(home, 'dist')
const args = process.argv.slice(2)
if (args.some((a) => !a.startsWith('-'))) {
	console.error('Usage: pnpm ship [--dry-run] (the homepage and every project, together)')
	process.exit(1)
}

const run = (cwd, cmd, argv, env) => {
	const r = spawnSync(cmd, argv, { cwd, stdio: 'inherit', env: { ...process.env, ...env } })
	if (r.status !== 0) process.exit(r.status ?? 1)
}

const projects = (await readdir(join(root, 'projects'), { withFileTypes: true }))
	.filter((d) => d.isDirectory())
	.map((d) => d.name)
const demoOf = (name) => `/${name}/demo`

/** A project is built for the root of a site: its own addresses (/team, /icons/mail.svg, /fonts/…) move under its demo. */
async function moveAddresses(dir, base) {
	for (const file of await readdir(dir, { recursive: true })) {
		if (!/\.(html|css)$/.test(file)) continue
		const text = await readFile(join(dir, file), 'utf8')
		const moved = text
			.replace(/(\s(?:href|src|srcset|poster|action)=")\/(?!\/)/g, `$1${base}/`)
			.replace(/(url\(["']?)\/(?!\/)/g, `$1${base}/`)
		if (moved !== text) await writeFile(join(dir, file), moved)
	}
}

run(home, 'pnpm', ['run', 'build'], {
	INBOLD_SERVERS: JSON.stringify(Object.fromEntries(projects.map((name) => [name, demoOf(name)]))),
})
for (const name of projects) {
	const dir = join(root, 'projects', name)
	run(dir, 'pnpm', ['exec', 'astro', 'build', '--outDir', 'dist-ui-debug'], { INBOLD_EXPORT: 'ui-debug' })
	const demo = join(dist, name, 'demo')
	await cp(join(dir, 'dist-ui-debug'), demo, { recursive: true, filter: (file) => !file.endsWith('_headers') })
	await moveAddresses(demo, demoOf(name))
}
// For review, never for search engines. The .md files open in the browser instead of downloading
await writeFile(
	join(dist, '_headers'),
	'/*\n  X-Robots-Tag: noindex\n' +
		['/AGENTS.md', '/DESIGN.md', '/:project/DESIGN.md']
			.map((path) => `${path}\n  Content-Type: text/plain; charset=utf-8\n`)
			.join(''),
)
console.log(`Built the homepage with ${projects.join(', ') || 'no projects'}`)

const deploy = ['pages', 'deploy', 'dist', '--project-name', 'inbold-ds', '--branch', 'main']
if (!args.includes('--dry-run')) run(home, 'npx', ['--yes', 'wrangler@4', ...deploy, ...args])
