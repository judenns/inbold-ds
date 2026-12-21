// A handoff prompt (handoff/*.md) as one standalone HTML page: the prompt laid out to read, a button that copies the Markdown
// itself (what goes into the other person's agent), a copy button on each code block. No outside files: it opens from a disk.
// Markdown read: headings, paragraphs, lists, tables, fenced code, `code`, **bold**, [links](https://…) and bare https links.

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

function inline(text) {
	return text
		.split(/(`[^`]+`)/)
		.map((part, i) =>
			i % 2
				? `<code>${esc(part.slice(1, -1))}</code>`
				: esc(part)
						.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
						.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
						.replace(/(^|[\s(])(https?:\/\/[^\s)<"]*[^\s)<".,;:])/g, '$1<a href="$2">$2</a>'),
		)
		.join('')
}

const slug = (s) =>
	s
		.toLowerCase()
		.replace(/[`*]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')

const cells = (line) =>
	line
		.trim()
		.replace(/^\||\|$/g, '')
		.split('|')
		.map((c) => c.trim())

/** Markdown → HTML, for the subset above. */
export function markdownToHtml(md) {
	const lines = md.replace(/\r\n?/g, '\n').split('\n')
	const out = []
	let para = []
	let list = []
	const flush = () => {
		if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`)
		if (list.length) out.push(`<ul>\n${list.map((li) => `<li>${inline(li)}</li>`).join('\n')}\n</ul>`)
		para = []
		list = []
	}
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i]
		const fence = line.match(/^```\s*([\w-]*)/)
		if (fence) {
			flush()
			const code = []
			while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i])
			const lang = fence[1] || 'text'
			out.push(
				`<figure class="code"><figcaption><span>${esc(lang.toUpperCase())}</span>` +
					`<button type="button" class="copy-code">Copy ${esc(lang === 'text' ? 'code' : lang.toUpperCase())}</button></figcaption>` +
					`<pre><code>${esc(code.join('\n'))}</code></pre></figure>`,
			)
			continue
		}
		const heading = line.match(/^(#{1,6})\s+(.*)$/)
		if (heading) {
			flush()
			const n = heading[1].length
			out.push(`<h${n} id="${slug(heading[2])}">${inline(heading[2])}</h${n}>`)
			continue
		}
		if (/^\s*\|/.test(line) && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1] ?? '')) {
			flush()
			const head = cells(line)
			const rows = []
			i++
			while (i + 1 < lines.length && /^\s*\|/.test(lines[i + 1])) rows.push(cells(lines[++i]))
			out.push(
				`<div class="table"><table>\n<thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead>\n<tbody>\n` +
					rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('\n') +
					`\n</tbody>\n</table></div>`,
			)
			continue
		}
		const item = line.match(/^\s*[-*]\s+(.*)$/)
		if (item) {
			if (para.length) flush()
			list.push(item[1])
			continue
		}
		if (!line.trim()) {
			flush()
			continue
		}
		// a line under a list item carries on that item
		if (list.length && /^\s+/.test(line)) list[list.length - 1] += ' ' + line.trim()
		else {
			if (list.length) flush()
			para.push(line.trim())
		}
	}
	flush()
	return out.join('\n')
}

/** The whole page. `name` is the file's name (tablet-staging.md); `title` defaults to the prompt's first heading. */
export function handoffPage({ name, markdown, title }) {
	const h1 = markdown.match(/^#\s+(.*)$/m)?.[1]
	const heading = title ?? h1 ?? name
	// The Markdown rides along as JSON; < escaped so no text in it can close the script
	const raw = JSON.stringify(markdown).replace(/</g, '\\u003c')
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(heading.replace(/`/g, ''))}</title>
<style>
:root {
	color-scheme: light;
	--ink: #171717;
	--text: #3f3f3f;
	--muted: #666;
	--line: #e7e7e7;
	--fill: #f3f3f3;
	--fill-hover: #e9e9e9;
	--accent: #2563eb;
	--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
	--mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
	font: 16px/1.6 ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
	color: var(--text);
	-webkit-font-smoothing: antialiased;
	-webkit-text-size-adjust: 100%;
}
*, *::before, *::after { box-sizing: border-box; }
html { scrollbar-gutter: stable; scroll-padding-block-start: 72px; }
body { margin: 0; background: #fafafa; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.bar {
	position: sticky; top: 0; z-index: 1;
	display: flex; align-items: center; justify-content: space-between; gap: 12px;
	min-height: 56px;
	padding: 10px max(16px, env(safe-area-inset-right, 0px)) 10px max(16px, env(safe-area-inset-left, 0px));
	border-bottom: 1px solid var(--line);
	background: #fff;
}
.bar-start { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.bar-start b { color: var(--ink); font-size: 14px; font-weight: 600; }
.bar-start span { min-width: 0; color: var(--muted); font: 12px/1.4 var(--mono); overflow-wrap: anywhere; }
button {
	font: inherit; border: 1px solid transparent; cursor: pointer;
	touch-action: manipulation; -webkit-tap-highlight-color: transparent; user-select: none;
	transition: transform 160ms var(--ease-out), background-color 150ms ease;
}
button:active { transform: scale(0.97); }
.copy-all {
	display: inline-grid; flex-shrink: 0;
	min-height: 36px; padding: 0 14px; border-radius: 8px;
	background: var(--ink); color: #fff; font-size: 14px; font-weight: 500; white-space: nowrap;
}
/* both labels in one cell: the width never jumps */
.copy-all > span { grid-area: 1 / 1; align-self: center; transition: opacity 150ms ease; }
.copy-all[data-state='idle'] [data-when='copied'], .copy-all[data-state='copied'] [data-when='idle'] { opacity: 0; }
main {
	max-width: 880px; margin: 32px auto 64px; padding: 40px 48px 48px;
	border: 1px solid transparent; border-radius: 12px; background: #fff;
	box-shadow: 0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04), 0 12px 32px -8px oklch(0 0 0 / 0.1);
}
main > :is(p, ul, h1, h2, h3) { max-width: 60ch; }
h1, h2, h3 { color: var(--ink); line-height: 1.25; text-wrap: balance; }
h1 { margin: 0 0 16px; font-size: 1.75rem; letter-spacing: -0.02em; }
h2 { margin: 48px 0 12px; font-size: 1.25rem; letter-spacing: -0.01em; }
h3 { margin: 32px 0 8px; font-size: 1.0625rem; }
p, ul { margin: 0 0 16px; text-wrap: pretty; }
ul { padding-inline-start: 1.25em; }
li + li { margin-top: 6px; }
strong { color: var(--ink); font-weight: 600; }
a { color: var(--accent); text-underline-offset: 2px; overflow-wrap: anywhere; }
code { font: 0.875em/1.5 var(--mono); padding: 1px 5px; border-radius: 4px; background: var(--fill); color: var(--ink); overflow-wrap: anywhere; }
.code { margin: 16px 0 24px; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.code figcaption {
	display: flex; align-items: center; justify-content: space-between; gap: 12px;
	padding: 6px 6px 6px 14px; border-bottom: 1px solid var(--line); background: #fbfbfb;
	color: var(--muted); font: 500 12px/1.4 var(--mono); letter-spacing: 0.05em;
}
.copy-code { min-height: 28px; padding: 0 10px; border-radius: 6px; background: var(--fill); color: var(--ink); font-size: 12px; font-weight: 500; letter-spacing: 0; white-space: nowrap; }
.code pre { margin: 0; padding: 16px 18px; overflow-x: auto; tab-size: 2; overscroll-behavior-x: contain; background: #fff; }
.code pre code { padding: 0; background: none; font-size: 13px; line-height: 1.6; overflow-wrap: normal; }
.table { margin: 16px 0 24px; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.45; font-variant-numeric: tabular-nums; }
th, td { padding: 8px 12px 8px 0; border-bottom: 1px solid var(--line); text-align: start; vertical-align: top; }
th { color: var(--ink); font-weight: 600; white-space: nowrap; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (hover: hover) and (pointer: fine) {
	.copy-all:hover { background: #000; }
	.copy-code:hover { background: var(--fill-hover); }
}
@media (max-width: 47.99rem) {
	main { margin: 0; padding: 24px 16px 40px; border-radius: 0; box-shadow: none; }
	.bar-start span { display: none; }
}
@media (prefers-reduced-motion: reduce) {
	button { transition: background-color 150ms ease; }
	button:active { transform: none; }
}
@media print {
	.bar, .copy-code { display: none; }
	main { margin: 0; padding: 0; box-shadow: none; }
}
</style>
</head>
<body>
<header class="bar">
	<div class="bar-start"><b>Handoff prompt</b><span translate="no">${esc(name)}</span></div>
	<button type="button" class="copy-all" data-state="idle"><span data-when="idle">Copy prompt</span><span data-when="copied" aria-hidden="true">Copied</span></button>
</header>
<main>
${markdownToHtml(markdown)}
</main>
<p class="sr" role="status" id="status"></p>
<script type="application/json" id="prompt">${raw}</script>
<script>
const prompt = JSON.parse(document.getElementById('prompt').textContent)
const status = document.getElementById('status')
async function copy(text, button, label) {
	try {
		await navigator.clipboard.writeText(text)
		status.textContent = label + ' copied to the clipboard'
		return true
	} catch {
		// No clipboard (some browsers refuse it on a file opened from disk): select the text for Command C or Control C
		const target = button.closest('.code')?.querySelector('pre') ?? document.querySelector('main')
		getSelection().selectAllChildren(target)
		status.textContent = 'Copy was refused: the text is selected, press Command C or Control C'
		return false
	}
}
const all = document.querySelector('.copy-all')
let reset = 0
all.addEventListener('click', async () => {
	if (!(await copy(prompt, all, 'The prompt'))) return
	all.dataset.state = 'copied'
	clearTimeout(reset)
	reset = setTimeout(() => ((all.dataset.state = 'idle'), (status.textContent = '')), 2000)
})
for (const b of document.querySelectorAll('.copy-code')) {
	const label = b.textContent
	b.addEventListener('click', async () => {
		if (!(await copy(b.closest('.code').querySelector('pre').textContent, b, 'The code'))) return
		b.style.minWidth = b.offsetWidth + 'px'
		b.textContent = 'Copied'
		setTimeout(() => (b.textContent = label), 2000)
	})
}
</script>
</body>
</html>
`
}
