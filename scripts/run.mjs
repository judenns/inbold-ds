// pnpm dev <name>, pnpm build <name>, pnpm preview <name>: run a project's script from the repo root.
// pnpm ui-debug <name> [mobile|tablet|desktop]: the dev server, pointing at UI debug (/__ui-debug: one page at a device's
// popular viewports, side by side). "template" runs templates/site.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const [command, name, ...args] = process.argv.slice(2)

// pnpm ui-debug runs the project's dev server; a device after the name picks the board's first view
const DEVICES = ['mobile', 'tablet', 'desktop']
const debug = command === 'ui-debug'
const script = debug ? 'dev' : command
const device = debug && DEVICES.includes(args[0]) ? args[0] : ''
const rest = device ? args.slice(1) : args

const projects = existsSync(join(root, 'projects'))
	? readdirSync(join(root, 'projects'), { withFileTypes: true })
			.filter((d) => d.isDirectory())
			.map((d) => d.name)
	: []

if (!name) {
	console.error(`Usage: pnpm ${command} <name>${debug ? ' [mobile|tablet|desktop]' : ''}`)
	console.error(`Projects: ${projects.length ? projects.join(', ') : 'none yet (pnpm new <name>)'}, template`)
	process.exit(1)
}

const dir = name === 'template' ? join(root, 'templates', 'site') : join(root, 'projects', name)
if (!existsSync(dir)) {
	console.error(`No project "${name}". Projects: ${projects.join(', ') || 'none yet'}, template`)
	process.exit(1)
}

const env = debug ? { ...process.env, INBOLD_DEVICE: device } : process.env
const run = spawnSync('pnpm', ['run', script, ...rest], { cwd: dir, stdio: 'inherit', env })
process.exit(run.status ?? 1)
