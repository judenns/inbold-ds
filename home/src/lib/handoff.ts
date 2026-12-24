// The prompt a motion's "Copy for agent" button copies: what moves, its props, markup, CSS and script, for an agent that works
// in the site's own repository. All of it is read from the project; what that site has of its own is in the project's
// handoff/motion.md: a start for every prompt, then a "## <Element>" section for each.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { getProjects, projectPath } from './projects'
import {
	cssOf,
	cssVars,
	firstMarkup,
	linesUnder,
	motionOf,
	type Moving,
	type Scrolling,
} from './system'

interface Rule {
	/** The queries around it */
	at: string[]
	selector: string
	declarations: string[]
}

/** What a rule needs to be about motion, then what is kept with it: a part's type and spacing stay the site's own */
const MOVES =
	/^(--|transition|animation|view-timeline|transform|translate|scale|clip-path|isolation)/
const WITH =
	/^(content|display|position|inset|z-index|overflow|width|height|gap|flex-shrink|object-|color|border-color|background-)/
/** Rules kept whole: a state, and a layer drawn only to move */
const WHOLE = /:hover|:active|\[data-|::(before|after)/

/** At its own commas, not those inside :is() */
const split = (list: string) => list.split(/,(?![^(]*\))/).map((s) => s.trim())
const block = (head: string, lines: string[]) =>
	`${head} {\n${lines.map((l) => l.replaceAll(/^/gm, '\t')).join('\n')}\n}`

/** The project's CSS as flat rules, its custom media written out */
function rulesOf(css: string) {
	const media = new Map(
		[...css.matchAll(/@custom-media\s+(--[\w-]+)\s+([^;]+);/g)].map((m) => [m[1], m[2]]),
	)
	const rules: Rule[] = []
	const open: { head: string; declarations: string[] }[] = []
	for (const [, raw, end] of css.matchAll(/((?:[^{};"']|"[^"]*"|'[^']*')*)([{};])/g)) {
		const text = raw.replaceAll(/\s+/g, ' ').replaceAll('( ', '(').replaceAll(' )', ')').trim()
		if (end === '{') {
			const head = text.replaceAll(/\((--[\w-]+)\)/g, (all, name) => media.get(name) ?? all)
			open.push({ head, declarations: [] })
			continue
		}
		if (text) open.at(-1)?.declarations.push(`${text};`)
		if (end === ';') continue
		const { head, declarations } = open.pop()!
		if (!declarations.length) continue
		const at = open.map((o) => o.head).filter((h) => h.startsWith('@') && !h.startsWith('@layer'))
		rules.push({ at, selector: head, declarations })
	}
	return rules
}

/** A selector list without the parts that are not these classes */
function narrow(selector: string, classes: Set<string>) {
	const has = (s: string) => [...s.matchAll(/\.([\w-]+)/g)].some(([, name]) => classes.has(name))
	return split(selector)
		.filter(has)
		.map((s) =>
			s.replace(/^:is\(([^()]*)\)/, (_, list) => {
				const kept = split(list).filter(has)
				return kept.length > 1 ? `:is(${kept.join(', ')})` : (kept[0] ?? `:is(${list})`)
			}),
		)
		.filter(has)
		.join(',\n')
}

/** The CSS that moves these classes, with the @property and @keyframes it uses. All of it, for classes that are only about it */
function motionCss(css: string, classes: Set<string>, all = false) {
	const rules = rulesOf(css)
	const kept = rules.flatMap((rule) => {
		if (rule.selector.startsWith('@') || rule.at.some((a) => a.startsWith('@keyframes'))) return []
		const selector = narrow(rule.selector, classes)
		if (!selector) return []
		const whole = all || WHOLE.test(selector)
		if (!whole && !rule.declarations.some((d) => MOVES.test(d))) return []
		const declarations = rule.declarations.filter((d) => whole || MOVES.test(d) || WITH.test(d))
		return [{ ...rule, selector, declarations }]
	})
	const text = kept.flatMap((r) => r.declarations).join('\n')
	const uses = (name: string) => new RegExp(`(^|[^\\w-])${name}(?![\\w-])`, 'm').test(text)
	const properties = rules.filter(
		(r) => r.selector.startsWith('@property') && uses(r.selector.split(' ')[1]),
	)
	const frames = Map.groupBy(
		rules.filter((r) => r.at.some((a) => a.startsWith('@keyframes') && uses(a.split(' ')[1]))),
		(r) => r.at.at(-1)!,
	)

	const out = properties.map((r) => block(r.selector, r.declarations))
	// Rules in a row under the same queries share one block
	for (let i = 0; i < kept.length;) {
		const { at } = kept[i]
		const group: string[] = []
		for (; i < kept.length && kept[i].at.join() === at.join(); i++)
			group.push(block(kept[i].selector, kept[i].declarations))
		out.push(at.reduceRight((inside, query) => block(query, [inside]), group.join('\n')))
	}
	for (const [name, steps] of frames)
		out.push(
			block(
				name,
				steps.map((r) => block(r.selector, r.declarations)),
			),
		)
	return out.join('\n')
}

/** The site script's blocks that set an attribute this CSS reads (each starts with a "// -----" line) */
function scriptFor(id: string, css: string) {
	const dir = projectPath(id, 'src', 'scripts')
	const attributes = new Set([...css.matchAll(/\[(data-[\w-]+)/g)].map((m) => m[1]))
	if (!existsSync(dir) || !attributes.size) return ''
	return readdirSync(dir)
		.flatMap((f) => readFileSync(`${dir}/${f}`, 'utf8').split(/^(?=\/\/ -{5,})/m))
		.filter((part) => [...attributes].some((a) => part.includes(`'${a}'`)))
		.join('\n')
		.trim()
}

/** A rule under Motion in DESIGN.md, by how its bold name starts, with what is indented under it */
function ruleOf(lines: string[], name: string) {
	const from = lines.findIndex((l) => l.startsWith(`- **${name}`))
	if (from < 0) return []
	const rest = lines.slice(from + 1)
	const end = rest.findIndex((l) => !l.startsWith('  '))
	return [lines[from], ...rest.slice(0, end < 0 ? undefined : end)]
}

/** handoff/motion.md: its start, and the section whose heading names this element */
function notesOf(id: string, element: string) {
	const file = projectPath(id, 'handoff', 'motion.md')
	if (!existsSync(file)) return { start: '', own: '' }
	const [start, ...sections] = readFileSync(file, 'utf8').split(/^## /m)
	const own = sections.find((s) => s.split('\n')[0].split(', ').includes(element))
	return { start: start.trim(), own: own?.slice(own.indexOf('\n')).trim() ?? '' }
}

const fence = (lang: string, code: string) => `\`\`\`${lang}\n${code}\n\`\`\``

export async function handoffOf(id: string, motion: Moving | Scrolling) {
	const project = (await getProjects()).find((p) => p.id === id)!
	const lines = linesUnder(id, 'Motion')
	const css = cssOf(id)
	const vars = cssVars(id)
	const { curves, durations } = motionOf(id)
	const hovers = 'durations' in motion

	const markup = firstMarkup(id, motion.page, motion.selector)
	const classes = new Set([...motion.selector.matchAll(/\.([\w-]+)/g)].map((m) => m[1]))
	// A page's section is moved by its own class; a control by those of its parts too
	if (hovers)
		for (const [, value] of markup.matchAll(/\sclass="([^"]*)"/g))
			for (const name of value.split(/\s+/)) if (!/^(text-|icon$|$)/.test(name)) classes.add(name)

	const code = motionCss(css, classes, !hovers)
	const script = scriptFor(id, code)
	const tokens = [...new Set([...code.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))].filter((t) =>
		vars.has(t),
	)

	const props = hovers
		? durations
				.filter((d) => motion.durations.includes(d.name))
				.map((d) => {
					const value = curves.find((c) => c.name === d.easing)?.value
					return [d.name, `${d.in} in, ${d.out} out, ${d.easing}${value ? ` = ${value}` : ''}`]
				})
		: motion.props
	const rules = [
		...ruleOf(lines, motion.rule),
		...(hovers
			? [...motion.durations, 'A hover moves on', 'Hover is desktop only', 'Reduced motion']
					.filter((name) => name !== motion.rule)
					.flatMap((name) => ruleOf(lines, name))
			: []),
	]
	// A colour points at a step of its ramp: its value
	const valueOf = (value: string): string =>
		value.replaceAll(/var\((--[\w-]+)\)/g, (all, name) =>
			vars.has(name) ? valueOf(vars.get(name)!) : all,
		)
	const { start, own } = notesOf(id, motion.name)

	return [
		`# ${project.title}: ${motion.name}, a motion to bring to the site`,
		start,
		`## What it does\n\n${rules.join('\n')}`,
		`## Props\n\n| Prop | Value |\n| --- | --- |\n${props.map((row) => `| ${row.join(' | ')} |`).join('\n')}`,
		own && `## On the site\n\n${own}`,
		`## Markup, as in the design system\n\n${fence('html', markup)}`,
		`## CSS\n\n${fence('css', code)}`,
		tokens.length &&
			`Tokens it reads. Add to \`:root\` those the site does not have:\n\n${fence(
				'css',
				block(
					':root',
					tokens.map((t) => `${t}: ${valueOf(vars.get(t)!)};`),
				),
			)}`,
		script && `## Script\n\n${fence('js', script)}`,
	]
		.filter(Boolean)
		.join('\n\n')
}
