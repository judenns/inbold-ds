// The type table's device: which sizes it shows. Kept from page to page, like a preview's width.
const KEY = 'design-system-device'
const guide = document.querySelector<HTMLElement>('.guide[data-device]')!
const buttons = [...guide.querySelectorAll<HTMLButtonElement>('.seg button')]

function show(device: string) {
	guide.dataset.device = device
	for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.device === device))
}
const stored = sessionStorage.getItem(KEY)
if (buttons.some((b) => b.dataset.device === stored)) show(stored!)
// A phone has no room for the desktop's headings: it opens on its own sizes
else if (matchMedia('(max-width: 47.99rem)').matches) show('mobile')
for (const b of buttons)
	b.addEventListener('click', () => {
		show(b.dataset.device!)
		sessionStorage.setItem(KEY, b.dataset.device!)
	})
