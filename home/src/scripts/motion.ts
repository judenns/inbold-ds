// The examples of the Motion page: each is a page of the project at the desktop width (it hovers only there), showing one
// element in its middle (tools/ui-debug/preview.js). The cell shows that middle, scaled down where the element is wider.

const WIDTH = 1440
/** Around the element */
const SPACE = 24

const examples = [...document.querySelectorAll<HTMLElement>('.example-screen')].map((box) => ({
	box,
	frame: box.querySelector('iframe')!,
	width: 0,
	height: 0,
}))

function draw() {
	for (const { box, frame, width, height } of examples) {
		if (!width) continue
		const scale = Math.min(1, box.clientWidth / width)
		box.style.minHeight = `${height * scale}px`
		// Its row may be taller
		frame.style.height = `${box.clientHeight / scale}px`
		frame.style.transform = `translateX(${(-WIDTH * scale) / 2}px) scale(${scale})`
		box.dataset.ready = ''
	}
}

addEventListener('message', (e) => {
	const from = examples.find((x) => x.frame.contentWindow === e.source)
	if (!from || e.data?.type !== 'ui-preview') return
	if (e.data.missing) return from.box.closest('li')!.remove()
	from.width = e.data.width + 2 * SPACE
	from.height = e.data.height
	draw()
})
// It may have reported before this script ran
for (const x of examples) x.frame.contentWindow?.postMessage({ type: 'ui-report' }, '*')
for (const { box } of examples) new ResizeObserver(draw).observe(box)
