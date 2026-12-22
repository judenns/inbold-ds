// pnpm new <name>  (also: pnpm new --project-name <name>, pnpm new --name <name>)
// Copies templates/site to projects/<name>, adds the DESIGN.md template, then installs.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const template = join(root, 'templates', 'site')
const SKIP = new Set(['node_modules', '.astro', 'dist'])

const args = process.argv.slice(2)
const flag = args.findIndex((a) => a === '--project-name' || a === '--name')
const name = (flag >= 0 ? args[flag + 1] : args.find((a) => !a.startsWith('-')))?.trim()

const fail = (msg) => {
	console.error(msg)
	process.exit(1)
}

if (!name) fail('Usage: pnpm new <name>   (lowercase letters, numbers and dashes, e.g. foreman-capital)')
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name))
	fail(`"${name}" is not a valid name: use lowercase letters, numbers and dashes (e.g. foreman-capital).`)

if (['home', 'template'].includes(name)) fail(`"${name}" is taken: pnpm dev ${name} runs the repo's own.`)

const dest = join(root, 'projects', name)
if (existsSync(dest)) fail(`projects/${name} already exists.`)

// Title for DESIGN.md: foreman-capital -> Foreman Capital
const title = name
	.split('-')
	.map((w) => w[0].toUpperCase() + w.slice(1))
	.join(' ')

cpSync(template, dest, { recursive: true, filter: (src) => !SKIP.has(basename(src)) })

const edit = (file, fn) => {
	const path = join(dest, file)
	writeFileSync(path, fn(readFileSync(path, 'utf8')))
}

edit('package.json', (s) => {
	const pkg = JSON.parse(s)
	pkg.name = name
	return JSON.stringify(pkg, null, '\t') + '\n'
})
edit('AGENTS.md', (s) => s.replaceAll('{{name}}', name))
edit('README.md', (s) => s.replace(/^# .*/, `# ${title}`))
edit('src/pages/index.astro', (s) => s.replaceAll('Site template', title))

// DESIGN.md: the repo's template, with the project's name filled in
writeFileSync(
	join(dest, 'DESIGN.md'),
	readFileSync(join(root, 'DESIGN.md'), 'utf8').replaceAll('{{Project}}', title),
)

console.log(`Created projects/${name}. Installing…`)
const install = spawnSync('pnpm', ['install'], { cwd: root, stdio: 'inherit' })
if (install.status !== 0) fail('pnpm install failed: run it again from the repo root.')

console.log(`
Done: projects/${name}
  - Fill in projects/${name}/DESIGN.md, then src/styles/tokens.css from it
  - pnpm dev ${name}`)
