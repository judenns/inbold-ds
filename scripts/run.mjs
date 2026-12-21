// pnpm dev <name>, pnpm build <name>, pnpm preview <name>: run a project's script from the repo root.
// "template" runs templates/site.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const [script, name, ...rest] = process.argv.slice(2)

const projects = existsSync(join(root, 'projects'))
	? readdirSync(join(root, 'projects'), { withFileTypes: true })
			.filter((d) => d.isDirectory())
			.map((d) => d.name)
	: []

if (!name) {
	console.error(`Usage: pnpm ${script} <name>`)
	console.error(`Projects: ${projects.length ? projects.join(', ') : 'none yet (pnpm new <name>)'}, template`)
	process.exit(1)
}

const dir = name === 'template' ? join(root, 'templates', 'site') : join(root, 'projects', name)
if (!existsSync(dir)) {
	console.error(`No project "${name}". Projects: ${projects.join(', ') || 'none yet'}, template`)
	process.exit(1)
}

const run = spawnSync('pnpm', ['run', script, ...rest], { cwd: dir, stdio: 'inherit' })
process.exit(run.status ?? 1)
