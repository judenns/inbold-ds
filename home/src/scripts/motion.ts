// The examples of the Motion page: each is a page of the project at the desktop width (it hovers only there), showing one
// element in its middle (tools/ui-debug/preview.js). The cell shows that middle at its real size, and tells
// the page how much of it is seen: a card wider than its cell takes the cell's width.

const examples = [
	...document.querySelectorAll<HTMLElement>('.example-screen:not([data-scroll])'),
].map((box) => ({
	box,
	frame: box.querySelector('iframe')!,
	/** How much of its width the page thinks is seen */
	room: 0,
	ready: false,
}))
type Example = (typeof examples)[number]

function fit(x: Example) {
	// Its row may be taller
	x.frame.style.height = `${x.box.clientHeight}px`
	const seen = x.box.clientWidth
	if (!x.ready || x.room === seen) return
	x.room = seen
	x.frame.contentWindow?.postMessage({ type: 'ui-room', width: seen }, '*')
}

addEventListener('message', (e) => {
	const from = examples.find((x) => x.frame.contentWindow === e.source)
	if (!from || e.data?.type !== 'ui-preview') return
	if (e.data.missing) return from.box.closest('li')!.remove()
	from.ready = true
	// None yet, or it has loaded again
	from.room = e.data.room ?? 0
	from.box.style.minHeight = `${e.data.height}px`
	fit(from)
	// It has yet to take the cell's width
	if (from.room !== e.data.room) return
	from.box.dataset.ready = ''
	// A label is never cut: one still wider than its cell takes the row
	if (e.data.width > from.room) from.box.closest('li')!.dataset.wide = ''
})
// It may have reported before this script ran
for (const x of examples) x.frame.contentWindow?.postMessage({ type: 'ui-report' }, '*')
for (const x of examples) new ResizeObserver(() => fit(x)).observe(x.box)

// What moves on scroll: a whole page of the project, scrolled in its frame. The page keeps a real window's width (--page, the
// phone's in a narrow cell) and is scaled to the cell.
for (const box of document.querySelectorAll<HTMLElement>('.example-screen[data-scroll]')) {
	const frame = box.querySelector('iframe')!
	const scale = () => {
		const page = Number(getComputedStyle(box).getPropertyValue('--page'))
		const by = box.clientWidth / page
		frame.style.width = `${page}px`
		frame.style.height = `${box.clientHeight / by}px`
		frame.style.transform = `scale(${by})`
	}
	new ResizeObserver(scale).observe(box)
	addEventListener('message', (e) => {
		if (e.source !== frame.contentWindow || e.data?.type !== 'ui-preview') return
		if (e.data.missing) return box.closest('li')!.remove()
		box.dataset.ready = ''
	})
	frame.contentWindow?.postMessage({ type: 'ui-report' }, '*')
}
