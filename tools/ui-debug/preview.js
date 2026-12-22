// One part of a page on its own, for the design system's previews (home/): dev server only, put in every page's <head> by
// index.mjs. It does nothing unless the page is in a frame and its address has ?ui-only=<selector>.
// - ui-nth: which match (0 is the first)
// - ui-centre: a small control (a button, a field), centred with nothing around it
// The rest of the page is hidden, not removed: the part keeps the CSS its place on the page gives it.
{
	const query = new URLSearchParams(location.search)
	const only = query.get('ui-only')
	if (only && parent !== window) {
		const FOLD = 800
		const root = document.documentElement
		root.style.visibility = 'hidden'
		const set = (el, name, value) => el.style.setProperty(name, value, 'important')

		document.addEventListener('DOMContentLoaded', () => {
			const matches = [...document.querySelectorAll(only)]
			let part = matches[Number(query.get('ui-nth')) || 0]
			// One the page hides at this width (the nav's language button on a phone): another that shows, if there is one
			if (part && !part.getClientRects().length) part = matches.find((el) => el.getClientRects().length) ?? part
			if (!part) return parent.postMessage({ type: 'ui-preview', missing: true }, '*')

			const centre = query.has('ui-centre')
			const style = document.createElement('style')
			// No scrollbar: it would make the page narrower than the width the preview says
			style.textContent =
				'astro-dev-toolbar { display: none !important; } html { scrollbar-width: none !important; scrollbar-gutter: auto !important; }'
			document.head.append(style)
			// The section the part sits in: a direct child of <main> or <body>
			let block = part
			while (block.parentElement !== document.body && block.parentElement.tagName !== 'MAIN') block = block.parentElement
			// A control made for a dark surface (the footer's language button) keeps that surface behind it
			let surface = part.parentElement
			const fill = (el) => getComputedStyle(el).backgroundColor
			while (surface !== root && /^(transparent|rgba\(.*, 0\))$/.test(fill(surface))) surface = surface.parentElement
			const ground = fill(surface)
			for (let el = part; el !== document.body; el = el.parentElement) {
				for (const other of el.parentElement.children) if (other !== el) set(other, 'display', 'none')
				if (!centre) continue
				if (el !== part) set(el, 'display', 'contents')
				// Text beside the part, in the same element
				for (const node of el.parentElement.childNodes) if (node.nodeType === Node.TEXT_NODE) node.data = ''
			}
			if (centre) {
				for (const [name, value] of Object.entries({
					display: 'grid',
					'place-content': 'center',
					'grid-template-columns': 'minmax(0, max-content)',
					'min-height': '100svh',
					padding: '24px',
					'background-color': ground,
				}))
					set(document.body, name, value)
				// A photo is as wide as its column: alone it has none, so it gets one
				if (part.getBoundingClientRect().width < 48 && part.matches('img, picture, video, [class*="photo"]'))
					set(document.body, 'grid-template-columns', 'minmax(0, 30rem)')
			} else set(block, 'margin-top', '0')

			// A part as tall as the window (min-height: 100svh) would follow its own frame, so it gets a window's height
			// instead. One with a fixed min-height that happens to match is found out as soon as the frame changes.
			const fixed = new Map()
			const untie = (el) => {
				el.style.removeProperty('min-height')
				const follows = Math.abs(parseFloat(getComputedStyle(el).minHeight) - innerHeight) < 2
				if (!follows) fixed.set(el, innerWidth)
				else if (fixed.get(el) !== innerWidth) set(el, 'min-height', `${FOLD}px`)
			}
			const report = () => {
				if (!centre) new Set([block, part]).forEach(untie)
				let height = Math.ceil((centre ? part : block).getBoundingClientRect().height)
				if (centre) height = Math.max(240, height + 48)
				// An open menu or dialog needs a window around it
				if (document.querySelector(':popover-open, dialog[open]')) height = Math.max(FOLD, height)
				parent.postMessage({ type: 'ui-preview', height }, '*')
			}
			document.addEventListener('toggle', report, true)
			addEventListener('message', (e) => e.source === parent && e.data?.type === 'ui-report' && report())
			new ResizeObserver(report).observe(centre ? part : block)
			report()
			root.style.visibility = ''
		})
		// A preview stays on its part
		addEventListener('click', (e) => e.target.closest?.('a[href]') && e.preventDefault(), true)
		addEventListener('submit', (e) => e.preventDefault(), true)
	}
}
