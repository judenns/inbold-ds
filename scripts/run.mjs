// pnpm dev [name]: the homepage (home/, every project and its links) on http://localhost:4321, and the project on the next
// free port. No name: every project.
// pnpm ui-debug <name> [mobile|tablet|desktop]: the same, pointing at UI debug (/__ui-debug: one page at a device's popular
// viewports, side by side).
// pnpm build <name>, pnpm preview <name>: run a project's script from the repo root.
// "template" runs templates/site, "home" the homepage alone.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { createServer } from 'node:net'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HOME_PORT = 4321
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const [command, name, ...args] = process.argv.slice(2)

// pnpm ui-debug runs the project's dev server; a device after the name picks the board's first view
const DEVICES = ['mobile', 'tablet', 'desktop']
const debug = command === 'ui-debug'
const device = debug && DEVICES.includes(args[0]) ? args[0] : ''
const rest = device ? args.slice(1) : args

const projects = existsSync(join(root, 'projects'))
	? readdirSync(join(root, 'projects'), { withFileTypes: true })
			.filter((d) => d.isDirectory())
			.map((d) => d.name)
	: []

const fail = (msg) => {
	console.error(msg)
	process.exit(1)
}

if (!name && command !== 'dev') {
	console.error(`Usage: pnpm ${command} <name>${debug ? ' [mobile|tablet|desktop]' : ''}`)
	fail(`Projects: ${projects.length ? projects.join(', ') : 'none yet (pnpm new <name>)'}, template, home`)
}

const OWN = { template: join(root, 'templates', 'site'), home: join(root, 'home') }
const dirOf = (project) => OWN[project] ?? join(root, 'projects', project)
if (name && !existsSync(dirOf(name)))
	fail(`No project "${name}". Projects: ${projects.join(', ') || 'none yet'}, template, home`)

if (command === 'dev' || debug) await dev()
else {
	const run = spawnSync('pnpm', ['run', command, ...rest], { cwd: dirOf(name), stdio: 'inherit' })
	process.exit(run.status ?? 1)
}

function isFree(port) {
	return new Promise((done) => {
		const server = createServer()
		server.once('error', () => done(false))
		server.listen(port, 'localhost', () => server.close(() => done(true)))
	})
}

async function dev() {
	if (!(await isFree(HOME_PORT)))
		fail(`Port ${HOME_PORT} is in use, probably by another pnpm dev. Stop it first: the homepage always runs there.`)

	const names = name ? [name].filter((n) => n !== 'home') : projects
	const ports = {}
	let port = HOME_PORT
	for (const project of names) {
		do port++
		while (!(await isFree(port)))
		ports[project] = port
	}

	// The homepage links to the servers started here (home/src/lib/projects.ts)
	const servers = Object.fromEntries(names.map((n) => [n, `http://localhost:${ports[n]}`]))
	const children = []
	const stop = (code) => {
		for (const child of children) child.kill()
		process.exit(code)
	}
	const start = (dir, onPort, extra, env) => {
		const argv = ['dev', '--port', String(onPort), ...extra]
		const child = spawn(join(dir, 'node_modules', '.bin', 'astro'), argv, {
			cwd: dir,
			stdio: 'inherit',
			env: { ...process.env, ...env },
		})
		child.on('error', (e) => {
			console.error(`${dir}: ${e.message} (run pnpm install)`)
			stop(1)
		})
		// Run by an agent, Astro moves each server to the background and exits with 0: the others go on
		child.on('exit', (code) => code && stop(code))
		children.push(child)
	}
	process.on('SIGINT', () => stop(0))
	process.on('SIGTERM', () => stop(0))

	console.log(`Homepage: http://localhost:${HOME_PORT}`)
	start(OWN.home, HOME_PORT, [], { INBOLD_SERVERS: JSON.stringify(servers) })
	for (const project of names) start(dirOf(project), ports[project], rest, debug ? { INBOLD_DEVICE: device } : {})
}
