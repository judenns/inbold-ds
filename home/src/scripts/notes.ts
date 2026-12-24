// The Notes page: a small block editor (Tiptap) on the project's NOTES.md. It saves by itself.
import { Editor, Extension, type ChainedCommands, type Range } from '@tiptap/core'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { Placeholder } from '@tiptap/extensions'
import { Markdown } from '@tiptap/markdown'
import { Selection } from '@tiptap/pm/state'
import StarterKit from '@tiptap/starter-kit'
import Suggestion, { type SuggestionProps } from '@tiptap/suggestion'

const root = document.querySelector<HTMLElement>('.notes')!
const state = document.querySelector<HTMLElement>('#notes-state')!
const alert = root.querySelector<HTMLElement>('.notes-alert p')!
const actions = root.querySelector<HTMLElement>('.notes-actions')!
const url = `/__notes/${root.dataset.project}`

/* ---------- blocks: what "/" offers ---------- */
interface Block {
	name: string
	/** What to type for it instead */
	keys: string
	/** Other words that find it */
	words: string
	/** Set already: choosing it again keeps the block where it is, nested or not */
	on?: [string, object?]
	set: (chain: ChainedCommands) => ChainedCommands
}
const BLOCKS: Block[] = [
	{
		name: 'To-do',
		keys: '[]',
		words: 'todo task check',
		on: ['taskItem'],
		set: (c) => c.toggleTaskList(),
	},
	{
		name: 'Heading',
		keys: '#',
		words: 'title h1',
		on: ['heading', { level: 1 }],
		set: (c) => c.setHeading({ level: 1 }),
	},
	{
		name: 'Subheading',
		keys: '##',
		words: 'title h2',
		on: ['heading', { level: 2 }],
		set: (c) => c.setHeading({ level: 2 }),
	},
	{
		name: 'Bulleted list',
		keys: '-',
		words: 'unordered ul',
		on: ['bulletList'],
		set: (c) => c.toggleBulletList(),
	},
	{
		name: 'Numbered list',
		keys: '1.',
		words: 'ordered ol',
		on: ['orderedList'],
		set: (c) => c.toggleOrderedList(),
	},
	{ name: 'Text', keys: '', words: 'paragraph plain', set: (c) => c },
	{ name: 'Quote', keys: '>', words: 'blockquote', set: (c) => c.setBlockquote() },
	{ name: 'Code', keys: '```', words: 'pre block', set: (c) => c.setCodeBlock() },
	{ name: 'Divider', keys: '---', words: 'line rule hr', set: (c) => c.setHorizontalRule() },
]

function blockMenu() {
	const menu = document.createElement('ul')
	menu.className = 'notes-menu'
	menu.id = 'notes-menu'
	menu.role = 'listbox'
	menu.ariaLabel = 'Blocks'
	let unmount: (() => void) | undefined
	let props: SuggestionProps<Block, Block>
	let chosen = 0

	const mark = () => {
		const dom = props.editor.view.dom
		for (const [i, option] of [...menu.children].entries()) {
			option.ariaSelected = String(i === chosen)
			if (i === chosen) option.scrollIntoView({ block: 'nearest' })
		}
		// Focus stays in the text: the chosen block is named to a screen reader from there
		if (props.items.length) {
			dom.setAttribute('aria-controls', menu.id)
			dom.setAttribute('aria-activedescendant', `notes-block-${chosen}`)
		} else unmark()
	}
	const unmark = () => {
		props.editor.view.dom.removeAttribute('aria-controls')
		props.editor.view.dom.removeAttribute('aria-activedescendant')
	}
	const draw = (next: typeof props) => {
		props = next
		chosen = 0
		menu.hidden = !props.items.length
		menu.replaceChildren(
			...props.items.map((block, i) => {
				const option = document.createElement('li')
				option.id = `notes-block-${i}`
				option.role = 'option'
				const keys = document.createElement('kbd')
				keys.textContent = block.keys
				keys.ariaHidden = 'true'
				option.append(block.name, keys)
				option.addEventListener('pointermove', () => {
					if (chosen === i) return
					chosen = i
					mark()
				})
				// The text keeps its focus and its selection
				option.addEventListener('pointerdown', (e) => e.preventDefault())
				option.addEventListener('mousedown', (e) => e.preventDefault())
				option.addEventListener('click', () => props.command(block))
				return option
			}),
		)
		mark()
	}
	return {
		onStart(next: typeof props) {
			draw(next)
			unmount = next.mount(menu)
		},
		onUpdate: draw,
		onKeyDown({ event }: { event: KeyboardEvent }) {
			const { length } = props.items
			if (!length || event.isComposing) return false
			if (event.key === 'ArrowDown') chosen = (chosen + 1) % length
			else if (event.key === 'ArrowUp') chosen = (chosen + length - 1) % length
			else if (event.key === 'Enter' || event.key === 'Tab') {
				props.command(props.items[chosen])
				return true
			} else return false
			mark()
			return true
		},
		onExit() {
			unmark()
			unmount?.()
			unmount = undefined
		},
	}
}

const Blocks = Extension.create({
	name: 'blocks',
	addProseMirrorPlugins() {
		return [
			Suggestion<Block, Block>({
				editor: this.editor,
				char: '/',
				allow: ({ editor }) => !editor.isActive('codeBlock'),
				items: ({ query }) => {
					const q = query.toLowerCase()
					return BLOCKS.filter((b) => `${b.name} ${b.words}`.toLowerCase().includes(q))
				},
				command: ({
					editor,
					range,
					props: block,
				}: {
					editor: Editor
					range: Range
					props: Block
				}) => {
					const chain = editor.chain().focus().deleteRange(range)
					if (block.on && editor.isActive(...block.on)) chain.run()
					else block.set(chain.clearNodes()).run()
				},
				render: blockMenu,
			}),
		]
	},
})

/** ⌘/Ctrl+Enter ticks the to-do the caret is in; ⌘/Ctrl+S saves now. */
const Keys = Extension.create({
	name: 'keys',
	priority: 1000,
	addKeyboardShortcuts() {
		return {
			'Mod-Enter': ({ editor }) =>
				editor.isActive('taskItem') &&
				editor.commands.updateAttributes('taskItem', {
					checked: !editor.getAttributes('taskItem').checked,
				}),
			'Mod-s': () => {
				save()
				return true
			},
		}
	},
})

const editor = new Editor({
	element: root.querySelector<HTMLElement>('.notes-doc')!,
	editable: false,
	extensions: [
		StarterKit.configure({
			heading: { levels: [1, 2, 3] },
			link: { openOnClick: true, defaultProtocol: 'https' },
		}),
		TaskList,
		TaskItem.configure({
			nested: true,
			// Its own words, not those of the to-dos under it
			a11y: { checkboxLabel: (node) => node.firstChild?.textContent || 'Empty to-do' },
		}),
		Placeholder.configure({
			includeChildren: true,
			// One in a to-do says so in system.css
			placeholder: ({ node }) =>
				node.type.name === 'heading' ? 'Heading' : 'Write, or type / for blocks…',
		}),
		Markdown,
		Blocks,
		Keys,
	],
	editorProps: {
		attributes: {
			role: 'textbox',
			'aria-multiline': 'true',
			'aria-labelledby': 'notes-title',
		},
	},
	onUpdate: () => {
		dirty = true
		clearTimeout(timer)
		timer = window.setTimeout(save, 500)
	},
})

/* ---------- the file ---------- */
let version = ''
let dirty = false
let saving = false
/** The file changed under unsaved work: nothing is written until a person picks one */
let conflict: { text: string; version: string } | undefined
let timer = 0

const textOf = () => {
	// An empty line at the end is only where the caret waits. An empty to-do keeps its space: "- [ ]" is not one
	const text = editor.getMarkdown().replace(/(\n|&nbsp;)+$/, '')
	return text ? `${text}\n` : ''
}

/** A tag written in the file (<Nav>) is words here, never HTML, which the editor would drop. Code is left as it is. */
const asWords = (text: string) =>
	text.replace(
		/(```[\s\S]*?```|`[^`\n]*`)|<(?=[a-z/!])(?!https?:)/gi,
		(_, code?: string) => code ?? '&lt;',
	)

/** An empty file opens on a to-do, ready to type in. */
function show(file: { text: string; version: string }) {
	const { from } = editor.state.selection
	editor.commands.setContent(file.text.trim() ? asWords(file.text) : '- [ ] ', {
		contentType: 'markdown',
		emitUpdate: false,
	})
	if (editor.isFocused)
		editor.commands.setTextSelection(Math.min(from, editor.state.doc.content.size))
	version = file.version
	dirty = false
}

function fail(message: string) {
	state.textContent = 'Not saved'
	if (alert.textContent !== message) alert.textContent = message
}
function clear() {
	alert.textContent = ''
	actions.hidden = true
}

async function save() {
	clearTimeout(timer)
	if (!dirty || saving || conflict) return
	saving = true
	dirty = false
	state.textContent = 'Saving…'
	try {
		const body = JSON.stringify({ text: textOf(), base: version })
		// Goes on after the page is left. The browser caps what may
		const keepalive = body.length < 20_000
		const res = await fetch(url, { method: 'PUT', body, keepalive })
		if (res.status === 409) {
			conflict = await res.json()
			dirty = true
			fail('NOTES.md was changed outside this page. Which one do you want to keep?')
			actions.hidden = false
			return
		}
		if (!res.ok) throw new Error(String(res.status))
		version = (await res.json()).version
		clear()
		state.textContent = 'Saved'
	} catch {
		dirty = true
		fail('Unable to save: the dev server does not answer. Keep this page open, it tries again.')
		timer = window.setTimeout(save, 3000)
		return
	} finally {
		saving = false
	}
	// Typed while it was saving
	if (dirty) save()
}

async function load() {
	try {
		const res = await fetch(url)
		if (!res.ok) throw new Error(String(res.status))
		const file = await res.json()
		// Typed since, or nothing new
		if (dirty || saving || conflict || file.version === version) return
		show(file)
		clear()
		state.textContent = ''
		editor.setEditable(true, false)
	} catch {
		// Once it is open, a save says so when there is something to lose
		if (!version) alert.textContent = 'Unable to read NOTES.md. Start the dev server, then reload.'
	}
}

actions.addEventListener('click', (e) => {
	const keep = (e.target as Element).closest<HTMLElement>('[data-keep]')?.dataset.keep
	if (!keep || !conflict) return
	const file = conflict
	conflict = undefined
	clear()
	if (keep === 'file') {
		show(file)
		state.textContent = ''
	} else {
		version = file.version
		save()
	}
	editor.commands.focus()
})

// An agent ticks things off in the file: coming back to the page shows it
addEventListener('focus', load)
document.addEventListener('visibilitychange', () => (document.hidden ? save() : load()))
addEventListener('pagehide', save)
addEventListener('beforeunload', (e) => {
	// Work the file does not have, and a save that already failed
	if (dirty && alert.textContent) e.preventDefault()
	save()
})

await load()
if (matchMedia('(pointer: fine)').matches) {
	// After the last words, not on the empty line the editor keeps under a list
	const { doc } = editor.state
	const last = doc.lastChild
	const under = doc.childCount > 1 && last && !last.childCount ? last.nodeSize : 0
	const at = Selection.near(doc.resolve(doc.content.size - under), -1)
	// A divider is no place for a caret
	editor.commands.focus(at.empty ? at.from : 'end')
}
