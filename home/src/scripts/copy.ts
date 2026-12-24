// Every [data-copy] button copies its text. "Copied" shows for a moment, and is announced once.
const live = document.querySelector<HTMLElement>('#status')!
const timers = new WeakMap<Element, number>()

document.addEventListener('click', async (e) => {
	const button = (e.target as Element).closest<HTMLElement>('[data-copy]')
	if (!button) return
	const text = button.dataset.copy!
	const { says } = button.dataset
	try {
		await navigator.clipboard.writeText(text)
	} catch {
		live.textContent = `Unable to copy${says ? ` ${says}` : `. Select the text instead: ${text}`}`
		return
	}
	live.textContent = `Copied ${says ?? text}`
	button.setAttribute('data-copied', '')
	clearTimeout(timers.get(button))
	timers.set(
		button,
		window.setTimeout(() => {
			button.removeAttribute('data-copied')
			live.textContent = ''
		}, 1200),
	)
})

export {}
