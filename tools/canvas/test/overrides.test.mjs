import assert from 'node:assert/strict'
import { test } from 'node:test'
import { declsOf, flagsOf, normalize, rangeOf, setRule, toCss } from '../lib/overrides.mjs'

test('rangeOf: each width falls in its range', () => {
	assert.equal(rangeOf(390), 'mobile')
	assert.equal(rangeOf(767), 'mobile')
	assert.equal(rangeOf(768), 'tablet')
	assert.equal(rangeOf(1023), 'tablet')
	assert.equal(rangeOf(1024), 'tablet-wide')
	assert.equal(rangeOf(1279), 'tablet-wide')
	assert.equal(rangeOf(1280), 'desktop')
})

test('normalize drops unknown ranges, properties, unsafe values and empty rules', () => {
	const m = normalize({
		rules: [
			{ pattern: 'P-SPLIT', range: 'tablet', target: '.site-container', props: { 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', color: 'red' } },
			{ pattern: 'P-SPLIT', range: 'nowhere', target: '', props: { order: '1' } },
			{ pattern: 'P-SPLIT', range: 'mobile', target: '', props: { 'row-gap': '1px; } body { display: none' } },
			{ pattern: 'not-a-pattern', range: 'mobile', target: '', props: { order: '1' } },
		],
	})
	assert.equal(m.rules.length, 1)
	assert.deepEqual(m.rules[0].props, { 'grid-template-columns': 'repeat(2, minmax(0, 1fr))' })
})

test('flags: order and display none are flagged', () => {
	assert.deepEqual(flagsOf({ order: '2', display: 'none' }), ['order', 'hidden'])
	assert.deepEqual(flagsOf({ hidden: 'true' }), ['hidden'])
	assert.deepEqual(flagsOf({ 'row-gap': '8px' }), [])
	assert.deepEqual(flagsOf({ width: '320px' }), ['fixed-size'])
	assert.deepEqual(flagsOf({ width: '50%', 'max-width': '60ch', 'min-height': '200px', height: 'auto' }), [])
})

test('toCss: one media block per range, tablet-all before tablet, flags as comments', () => {
	let m = { rules: [] }
	m = setRule(m, { pattern: 'P-SPLIT', range: 'tablet', target: '.photo' }, { 'grid-column': '1 / span 4' })
	m = setRule(m, { pattern: 'P-NUMBERS', range: 'tablet-all', target: '' }, { order: '2' }, 'try the figures first')
	const css = toCss(m)
	assert.ok(css.indexOf('max-width: 79.99rem') < css.indexOf('max-width: 63.99rem'))
	assert.match(css, /@scope \(\[data-pattern='P-SPLIT'\]\) to \(:scope \[data-pattern\]\) \{\n\t\t\.photo \{\n\t\t\tgrid-column: 1 \/ span 4;/)
	assert.match(css, /@scope \(\[data-pattern='P-NUMBERS'\]\)[^{]*\{\n\t\t\/\* flagged: order · try the figures first \*\/\n\t\t:scope \{/)
	assert.match(css, /flagged: order · try the figures first/)
})

test('setRule with no props and no note removes the rule', () => {
	const key = { pattern: 'P-SPLIT', range: 'tablet', target: '' }
	let m = setRule({ rules: [] }, key, { 'row-gap': '8px' })
	assert.equal(m.rules.length, 1)
	m = setRule(m, key, {})
	assert.equal(m.rules.length, 0)
})

test('hidden is kept apart from display: showing a part again leaves its layout', () => {
	const key = { pattern: 'P-CARDS', range: 'tablet', target: '.cards' }
	let m = setRule({ rules: [] }, key, { display: 'grid', hidden: 'true' })
	assert.deepEqual(declsOf(m.rules[0].props), [['display', 'none']])
	assert.match(toCss(m), /display: none;/)
	assert.doesNotMatch(toCss(m), /hidden:/)
	m = setRule(m, key, { display: 'grid' })
	assert.match(toCss(m), /display: grid;/)
	// An older model wrote the hidden state as display: none
	assert.deepEqual(normalize({ rules: [{ ...key, props: { display: 'none' } }] }).rules[0].props, { hidden: 'true' })
})

test('normalize refuses what could break the stylesheet or the canvas', () => {
	const rule = (over) => ({ pattern: 'P-SPLIT', range: 'tablet', target: '.photo', props: { order: '1' }, ...over })
	const kept = (over) => normalize({ rules: [rule(over)] }).rules.length
	assert.equal(kept({}), 1)
	assert.equal(kept({ range: 'constructor' }), 0)
	assert.equal(kept({ target: 5 }), 0)
	assert.equal(kept({ pattern: ['P-SPLIT'] }), 0)
	assert.equal(kept({ target: "[x='" }), 0)
	assert.equal(kept({ target: '.a:not(.b' }), 0)
	assert.equal(kept({ target: ".a:not(.b) > [data-col='1-6']" }), 1)
})

test('a note can never close its comment', () => {
	const m = setRule({ rules: [] }, { pattern: 'P-SPLIT', range: 'tablet', target: '' }, { order: '1' }, 'x **// } body{display:none} /* y')
	const comment = toCss(m).split('\n').find((l) => l.includes('flagged'))
	assert.equal(comment.match(/\*\//g).length, 1)
	assert.ok(comment.trimEnd().endsWith('*/'))
})
