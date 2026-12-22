// pnpm ship <name>: build a project with its UI debug board and deploy it to Cloudflare Workers.
// - the build: the site, plus /__ui-debug with the project's pages written in (INBOLD_EXPORT=ui-debug), into
//   projects/<name>/dist-ui-debug
// - _headers: noindex on every file
// - then wrangler deploy, with projects/<name>/wrangler.jsonc. Arguments after the name go to wrangler (--dry-run).
// pnpm ship home: the homepage with every design system, to Cloudflare Pages as inbold-ds (https://inbold-ds.pages.dev).
// Its previews show the deployed projects of home/deployed.json: ship a project first, and add its address there.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const [name, ...args] = process.argv.slice(2)
const home = name === 'home'
const dir = name && (home ? join(root, 'home') : join(root, 'projects', name))
if (!dir || !existsSync(dir)) {
	console.error('Usage: pnpm ship <name> [wrangler deploy options]')
	process.exit(1)
}
if (!home && !existsSync(join(dir, 'wrangler.jsonc'))) {
	console.error(`projects/${name}/wrangler.jsonc is missing: copy projects/foreman/wrangler.jsonc and set its name`)
	process.exit(1)
}

const run = (cmd, argv, env = process.env) => {
	const r = spawnSync(cmd, argv, { cwd: dir, stdio: 'inherit', env })
	if (r.status !== 0) process.exit(r.status ?? 1)
}

const noindex = (out, more = '') => writeFile(join(out, '_headers'), `/*\n  X-Robots-Tag: noindex\n${more}`)

if (home) {
	const servers = JSON.parse(await readFile(join(dir, 'deployed.json'), 'utf8'))
	run('pnpm', ['run', 'build'], { ...process.env, INBOLD_SERVERS: JSON.stringify(servers) })
	// DESIGN.md opens in the browser instead of downloading
	await noindex(join(dir, 'dist'), '/:project/DESIGN.md\n  Content-Type: text/plain; charset=utf-8\n')
	const dry = args.includes('--dry-run')
	console.log(`Built the homepage${dry ? '; --dry-run: not deployed' : ''}`)
	const deploy = ['pages', 'deploy', 'dist', '--project-name', 'inbold-ds', '--branch', 'main', ...args]
	if (!dry) run('npx', ['--yes', 'wrangler@4', ...deploy])
	process.exit(0)
}

const out = join(dir, 'dist-ui-debug')
run('pnpm', ['exec', 'astro', 'build', '--outDir', 'dist-ui-debug'], { ...process.env, INBOLD_EXPORT: 'ui-debug' })

await noindex(out)
console.log(`Built ${name} with its UI debug board`)

run('npx', ['--yes', 'wrangler@4', 'deploy', ...args])
