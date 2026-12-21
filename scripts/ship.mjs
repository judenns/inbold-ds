// pnpm ship <name>: build a project with its UI debug board and deploy it to Cloudflare Workers.
// - the build: the site, plus /__ui-debug with the project's pages written in (INBOLD_EXPORT=ui-debug), into
//   projects/<name>/dist-ui-debug
// - _headers: noindex on every file
// - then wrangler deploy, with projects/<name>/wrangler.jsonc. Arguments after the name go to wrangler (--dry-run).
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const [name, ...args] = process.argv.slice(2)
const dir = name && join(root, 'projects', name)
if (!dir || !existsSync(dir)) {
	console.error('Usage: pnpm ship <name> [wrangler deploy options]')
	process.exit(1)
}
if (!existsSync(join(dir, 'wrangler.jsonc'))) {
	console.error(`projects/${name}/wrangler.jsonc is missing: copy projects/foreman/wrangler.jsonc and set its name`)
	process.exit(1)
}

const run = (cmd, argv, env = process.env) => {
	const r = spawnSync(cmd, argv, { cwd: dir, stdio: 'inherit', env })
	if (r.status !== 0) process.exit(r.status ?? 1)
}

const out = join(dir, 'dist-ui-debug')
run('pnpm', ['exec', 'astro', 'build', '--outDir', 'dist-ui-debug'], { ...process.env, INBOLD_EXPORT: 'ui-debug' })

await writeFile(join(out, '_headers'), '/*\n  X-Robots-Tag: noindex\n')
console.log(`Built ${name} with its UI debug board`)

run('npx', ['--yes', 'wrangler@4', 'deploy', ...args])
