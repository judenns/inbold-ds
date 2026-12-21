import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { handoffPage, markdownToHtml } from '../lib/handoff-html.mjs'

test('markdown: headings, lists, tables, code, inline', () => {
	const html = markdownToHtml(
		[
			'# Title `x`',
			'',
			'A **bold** line,',
			'carried on, with `a < b` and https://example.com/x/).',
			'',
			'- one',
			'  more of one',
			'- two',
			'',
			'| A | B |',
			'| --- | --- |',
			'| 1 | `2` |',
			'',
			'```css',
			'a > b { color: red; }',
			'```',
		].join('\n'),
	)
	assert.match(html, /<h1 id="title-x">Title <code>x<\/code><\/h1>/)
	assert.match(html, /<p>A <strong>bold<\/strong> line, carried on, with <code>a &lt; b<\/code> and <a href="https:\/\/example.com\/x\/">https:\/\/example.com\/x\/<\/a>\)\.<\/p>/)
	assert.match(html, /<li>one more of one<\/li>\n<li>two<\/li>/)
	assert.match(html, /<th scope="col">A<\/th><th scope="col">B<\/th>/)
	assert.match(html, /<td>1<\/td><td><code>2<\/code><\/td>/)
	assert.match(html, /<pre><code>a &gt; b \{ color: red; \}<\/code><\/pre>/)
})

test('page: the Markdown rides along whole and cannot close its script', () => {
	const markdown = 'x </script><script>alert(1)</script> y'
	const page = handoffPage({ name: 'a.md', markdown })
	const json = page.match(/<script type="application\/json" id="prompt">(.*?)<\/script>/s)[1]
	assert.equal(JSON.parse(json), markdown)
	assert.equal(page.match(/<\/script>/g).length, 2)
})

test('page: the Foreman handoff converts whole', () => {
	const md = readFileSync(new URL('../../../projects/foreman/handoff/tablet-staging.md', import.meta.url), 'utf8')
	const page = handoffPage({ name: 'tablet-staging.md', markdown: md })
	const json = page.match(/<script type="application\/json" id="prompt">(.*?)<\/script>/s)[1]
	assert.equal(JSON.parse(json), md)
	assert.match(page, /<title>Foreman staging: tablet layouts \(768 to 1279\)<\/title>/)
	assert.equal((page.match(/<figure class="code">/g) ?? []).length, 1)
	assert.equal((page.match(/<table>/g) ?? []).length, 1)
})
