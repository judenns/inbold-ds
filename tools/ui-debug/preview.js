// One part of a page on its own, for the design system's previews (home/): put in every page's <head> by index.mjs, on the
// dev server and in pnpm ship. It does nothing unless the page is in a frame and its address has ?ui-only=<selector>.
// - ui-nth: which match (0 is the first)
// - ui-centre: a small control (a button, a field), centred on the page's own background, whatever band it sits on
// - ui-fit: with ui-centre, a part that fills its column (a card) keeps the size it has there
// - ui-back: with ui-centre, another background than the page's (a translucent card made for a photo)
// - ui-sizes: a control in each of its sizes, side by side or one under the other (ui-room), base:classes (btn:,btn-lg)
// - ui-text: what each of them says instead of the page's words, in that order (Small primary)
// - ui-first: a hero, as the first view of its page: the nav over it and what follows, in a frame as tall as a window
//   (the frame sets that height, so nothing is hidden and 100svh is the real one)
// - ui-scroll: with ui-first, the page scrolls in its frame (what moves on scroll)
// - ui-token: a custom property for the page, --name:value, as often as needed. The design system sends DESIGN.md's colours,
//   so a part looks as documented even where the project shows itself in others
// With ui-centre, the message ui-room says how much of the page's middle is seen: the part keeps to that width, its sizes one
// under the other when it says stacked.
// The rest of the page is hidden, not removed: the part keeps the CSS its place on the page gives it.
{
	const query = new URLSearchParams(location.search)
	const only = query.get('ui-only')
	if (only && parent !== window) {
		const FOLD = 800
		const root = document.documentElement
		root.style.visibility = 'hidden'
		const set = (el, name, value) => el.style.setProperty(name, value, 'important')
		for (const token of query.getAll('ui-token')) {
			const [, name, value] = token.match(/^(--[\w-]+):(.+)$/) ?? []
			if (name) set(root, name, value)
		}

		// The frame is as tall as the part, so a part sized by the window (min-height: 100svh) would follow its own frame.
		// Every vh in the page's CSS becomes px of a window FOLD tall instead: a height never depends on the frame's.
		const VH = /(-?[\d.]+)[sdl]?vh\b/g
		const untie = (style) => {
			for (const name of [...style]) {
				const value = style.getPropertyValue(name)
				const fixed = value.replace(VH, (_, n) => `${(n * FOLD) / 100}px`)
				if (fixed !== value) style.setProperty(name, fixed, style.getPropertyPriority(name))
			}
		}
		const untieRules = (rules) => {
			for (const rule of rules) {
				if (rule.style) untie(rule.style)
				if (rule.cssRules) untieRules(rule.cssRules)
			}
		}
		const untieAll = () => {
			for (const sheet of document.styleSheets) {
				try {
					untieRules(sheet.cssRules)
				} catch {
					// Another site's stylesheet cannot be read
				}
			}
		}

		document.addEventListener('DOMContentLoaded', async () => {
			// A built page's stylesheets may still be on their way, and what follows reads them
			const links = [...document.querySelectorAll('link[rel="stylesheet"]')].filter((link) => !link.sheet)
			await Promise.all(links.map((link) => new Promise((done) => (link.onload = link.onerror = done))))
			const matches = [...document.querySelectorAll(only)]
			let part = matches[Number(query.get('ui-nth')) || 0]
			// One the page hides at this width (the nav's language button on a phone): another that shows, if there is one
			if (part && !part.getClientRects().length) part = matches.find((el) => el.getClientRects().length) ?? part
			// Asked again by a design system that was not listening yet (home/src/scripts/preview.ts)
			let report = () => parent.postMessage({ type: 'ui-preview', missing: true }, '*')
			addEventListener('message', (e) => e.source === parent && e.data?.type === 'ui-report' && report())
			if (!part) return report()

			if (query.has('ui-first')) {
				const style = document.createElement('style')
				const still = query.has('ui-scroll') ? '' : 'overflow: hidden !important;'
				style.textContent = `astro-dev-toolbar { display: none !important; } html { ${still} scrollbar-gutter: auto !important; }`
				document.head.append(style)
				report = () => parent.postMessage({ type: 'ui-preview', first: true }, '*')
				report()
				root.style.visibility = ''
				return
			}

			untieAll()
			for (const el of document.querySelectorAll('[style*="vh"]')) untie(el.style)
			// The dev server replaces a stylesheet when its file is saved
			new MutationObserver(untieAll).observe(document.head, { childList: true, subtree: true, characterData: true })

			const centre = query.has('ui-centre')
			const own = query.has('ui-fit') && part.getBoundingClientRect()
			const style = document.createElement('style')
			// No scrollbar: it would make the page narrower than the width the preview says
			style.textContent =
				'astro-dev-toolbar { display: none !important; } html { scrollbar-width: none !important; scrollbar-gutter: auto !important; }'
			document.head.append(style)
			// The section the part sits in: a direct child of <main> or <body>
			let block = part
			while (block.parentElement !== document.body && block.parentElement.tagName !== 'MAIN') block = block.parentElement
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
				}))
					set(document.body, name, value)
				if (query.has('ui-back')) set(document.body, 'background', query.get('ui-back'))
				if (own) {
					// A card may get narrower, a label never less than its words
					set(document.body, 'grid-template-columns', `minmax(min-content, ${own.width}px)`)
					set(part, 'min-height', `${own.height}px`)
				}
				// A photo is as wide as its column: alone it has none, so it gets one
				if (part.getBoundingClientRect().width < 48 && part.matches('img, picture, video, [class*="photo"]'))
					set(document.body, 'grid-template-columns', 'minmax(0, 30rem)')
			} else set(block, 'margin-top', '0')

			// A copy for each size, in its place on the page: the first is the part itself
			const [base, classes] = query.get('ui-sizes')?.split(':') ?? []
			const copies = base ? classes.split(',').map((_, i) => (i ? part.cloneNode(true) : part)) : [part]
			const controlOf = (el) => (!base || el.classList.contains(base) ? el : el.querySelector(`.${base}`))
			if (base) {
				part.after(...copies.slice(1))
				copies.forEach((copy, i) => {
					const control = controlOf(copy)
					for (const name of ['xs', 'sm', 'md', 'lg', 'xl']) control.classList.remove(`${base}-${name}`)
					const size = classes.split(',')[i]
					if (size) control.classList.add(size)
					const text = query.getAll('ui-text')[i]
					const label = copy.querySelector('label')
					if (text && label) label.textContent = text
					else if (text) {
						// Its words may be in several parts, one for each width: the icon stays
						for (const node of [...control.childNodes]) if (!node.querySelector?.('svg, img')) node.remove()
						control.prepend(text)
					}
					// One id on a page
					if (i) for (const el of [copy, ...copy.querySelectorAll('[id], [for]')]) ['id', 'for'].forEach((name) => el.removeAttribute(name))
					for (const [name, value] of Object.entries({ 'grid-area': 'auto', 'place-self': 'center', margin: '0' })) set(copy, name, value)
				})
				for (const [name, value] of Object.entries({
					padding: '0',
					'place-content': 'stretch',
					'grid-auto-rows': 'minmax(0, 1fr)',
				}))
					set(document.body, name, value)
			}
			const columns = (n) => set(document.body, 'grid-template-columns', `repeat(${n}, minmax(0, 1fr))`)
			if (base) columns(copies.length)
			let room = 0
			addEventListener('message', (e) => {
				if (e.source !== parent || e.data?.type !== 'ui-room') return
				room = e.data.width
				set(document.body, 'max-width', `${room}px`)
				set(document.body, 'margin-inline', 'auto')
				if (base) columns(e.data.stacked ? 1 : copies.length)
				report()
			})

			report = () => {
				let height = Math.ceil((centre ? part : block).getBoundingClientRect().height)
				if (centre) height = Math.max(240, height + 48)
				const tall = (el) => el.getBoundingClientRect().height
				// Each size's own height, and the tallest with its label
				const sizes = base && copies.map((copy) => Math.round(tall(controlOf(copy))))
				const tallest = Math.max(...copies.map(tall))
				// An open menu or dialog needs a window around it
				if (document.querySelector(':popover-open, dialog[open]')) height = Math.max(FOLD, height)
				const width = Math.ceil(part.getBoundingClientRect().width)
				parent.postMessage({ type: 'ui-preview', width, height, sizes, tallest, room }, '*')
			}
			document.addEventListener('toggle', report, true)
			new ResizeObserver(() => report()).observe(centre ? part : block)
			report()
			root.style.visibility = ''
		})
		// A preview stays on its part
		addEventListener('click', (e) => e.target.closest?.('a[href]') && e.preventDefault(), true)
		addEventListener('submit', (e) => e.preventDefault(), true)
	}
}
