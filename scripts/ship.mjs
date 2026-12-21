// pnpm ship <name>: build a project with its tablet board and deploy it to Cloudflare Workers.
// - the build: the site, plus /__tablet with the project's pages and handoff prompts written in (INBOLD_EXPORT=tablet), into
//   projects/<name>/dist-tablet
// - /handoff/: each handoff prompt as .md and as a standalone .html
// - _headers: noindex on every file
// - then wrangler deploy, with projects/<name>/wrangler.jsonc. Arguments after the name go to wrangler (--dry-run).
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { handoffPage } from '../tools/canvas/lib/handoff-html.mjs'
import { handoffOf } from '../tools/canvas/lib/project.mjs'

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

const out = join(dir, 'dist-tablet')
run('pnpm', ['exec', 'astro', 'build', '--outDir', 'dist-tablet'], { ...process.env, INBOLD_EXPORT: 'tablet' })

const prompts = await handoffOf(dir)
if (prompts.length) await mkdir(join(out, 'handoff'), { recursive: true })
for (const p of prompts) {
	await writeFile(join(out, 'handoff', p.name), p.text)
	await writeFile(join(out, 'handoff', p.name.replace(/\.md$/, '.html')), handoffPage({ name: p.name, markdown: p.text }))
}
await writeFile(join(out, '_headers'), '/*\n  X-Robots-Tag: noindex\n')
console.log(`Built ${name} with its tablet board (${prompts.length} handoff prompt${prompts.length === 1 ? '' : 's'})`)

run('npx', ['--yes', 'wrangler@4', 'deploy', ...args])
