// pnpm dev <name>, pnpm build <name>, pnpm preview <name>: run a project's script from the repo root.
// pnpm dev <name> tablet: the dev server, pointing at the tablet board (/__tablet: the page at 768, 834, 1024 and 1279).
// "template" runs templates/site.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const [script, name, ...args] = process.argv.slice(2)

// Views of the dev server: a word after the name, never passed on to the project's script
const VIEWS = ['tablet']
const view = script === 'dev' && VIEWS.includes(args[0]) ? args[0] : ''
const rest = view ? args.slice(1) : args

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

const env = view ? { ...process.env, INBOLD_VIEW: view } : process.env
const run = spawnSync('pnpm', ['run', script, ...rest], { cwd: dir, stdio: 'inherit', env })
process.exit(run.status ?? 1)
