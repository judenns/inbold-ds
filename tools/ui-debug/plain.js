// UI debug shows the layout alone: no colour, no motion, no hover. Put in every page's <head> by index.mjs; it does nothing
// unless the page is in a frame of the board (/__ui-debug). The page on its own, and the design system's previews, keep theirs.
{
	const onBoard = () => {
		try {
			return parent !== window && parent.location.pathname.startsWith('/__ui-debug')
		} catch {
			return false // Another site's frame
		}
	}
	if (onBoard()) {
		const style = document.createElement('style')
		style.textContent = `
			html { filter: grayscale(1) !important; scroll-behavior: auto !important; }
			*, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; }
			dialog, [popover] { filter: grayscale(1); }
			astro-dev-toolbar { display: none !important; }`
		document.head.append(style)

		/** A selector list at its own commas, not those inside :is() */
		const split = (selector) => selector.split(/,(?![^(]*\))/)
		// :not(:hover) is how a part looks at rest: it stays
		const hovers = (selector) => selector.replace(/:not\([^)]*\)/g, '').includes(':hover')
		const strip = (owner) => {
			for (let i = owner.cssRules.length - 1; i >= 0; i--) {
				const rule = owner.cssRules[i]
				if (rule.selectorText && hovers(rule.selectorText)) {
					const rest = split(rule.selectorText).filter((s) => !hovers(s))
					if (!rest.length) {
						owner.deleteRule(i)
						continue
					}
					rule.selectorText = rest.join(',')
				}
				if (rule.cssRules?.length) strip(rule)
			}
		}
		const stripAll = () => {
			for (const sheet of document.styleSheets) {
				try {
					strip(sheet)
				} catch {
					// Another site's stylesheet cannot be read
				}
			}
		}
		document.addEventListener('DOMContentLoaded', () => {
			stripAll()
			// The dev server replaces a stylesheet when its file is saved
			new MutationObserver(stripAll).observe(document.head, { childList: true, subtree: true, characterData: true })
		})
		addEventListener('load', stripAll)
	}
}
