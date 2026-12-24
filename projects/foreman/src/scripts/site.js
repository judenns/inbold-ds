// The staging site's behaviour: the nav on scroll, the contact dialog, the language lists, the form's upload.
// The menu is a popover and the Portfolio filters are the browser's own selects: no script.

// ---------- the nav: solid past the hero, hidden while scrolling down ----------
{
	const nav = document.querySelector('.nav')
	const hero = document.querySelector('.hero')
	let last = scrollY
	const update = () => {
		const y = scrollY
		const height = nav.offsetHeight
		nav.toggleAttribute('data-solid', !hero || hero.getBoundingClientRect().bottom <= height)
		// A small scroll changes nothing
		if (Math.abs(y - last) < 8) return
		nav.toggleAttribute('data-hidden', y > last && y > height)
		last = y
	}
	addEventListener('scroll', update, { passive: true })
	update()
}

// ---------- the hovers that move on (foreman.css, "the hover fill"): each way runs to its end before the other starts ----------
// The pointer may come and go faster than a fill crosses; turned round half way, the fill would run back or start in the
// middle. data-hold keeps the part on or off from the start of its fill to the end, then it follows the pointer again. It is
// set at the start, not when the pointer turns round: by then the browser may have turned the fill already
{
	const PARTS =
		'.btn, .nav-btn, .lang, .audience, .tile, .tm-card, .doc, .case-card, .nav-link, a.link, .ft-list a, .lang-list a'
	const NUMBERS = ['--in', '--out', '--lap']
	const busy = new WeakSet()
	const run = (part, on) => {
		busy.add(part)
		part.setAttribute('data-hold', on ? 'on' : 'off')
		// None under reduced motion: it is over at once
		const fills = part
			.getAnimations({ subtree: true })
			.filter((a) => NUMBERS.includes(a.transitionProperty))
		Promise.allSettled(fills.map((a) => a.finished)).then(() => {
			const over = part.matches(':hover')
			if (over !== on) return run(part, over)
			busy.delete(part)
			part.removeAttribute('data-hold')
		})
	}
	const onPointer = (e) => {
		if (e.pointerType === 'touch' || !(e.target instanceof Element)) return
		if (e.target.matches(PARTS) && !busy.has(e.target)) run(e.target, e.type === 'pointerenter')
	}
	document.addEventListener('pointerenter', onPointer, true)
	document.addEventListener('pointerleave', onPointer, true)
}

// ---------- the contact dialog: opened by every [data-open-contact], and by #contact in the address ----------
{
	const dialog = document.getElementById('contact')
	const open = (e) => {
		e?.preventDefault()
		const menu = document.getElementById('site-menu')
		if (menu?.matches(':popover-open')) menu.hidePopover()
		dialog.showModal()
	}
	for (const el of document.querySelectorAll('[data-open-contact]'))
		el.addEventListener('click', open)
	for (const el of dialog.querySelectorAll('[data-close-contact]'))
		el.addEventListener('click', () => dialog.close())
	// A click on the backdrop
	dialog.addEventListener('click', (e) => e.target === dialog && dialog.close())
	if (location.hash === '#contact') open()
}

// ---------- the language lists: one open at a time; a click outside or Escape closes it ----------
{
	const lists = [...document.querySelectorAll('.lang-dd')]
	const button = (dd) => dd.querySelector('.lang')
	const isOpen = (dd) => button(dd).getAttribute('aria-expanded') === 'true'
	const set = (dd, open) => {
		button(dd).setAttribute('aria-expanded', String(open))
		dd.querySelector('.lang-list').hidden = !open
	}
	for (const dd of lists) {
		button(dd).addEventListener('click', () => {
			const open = !isOpen(dd)
			for (const other of lists) set(other, other === dd && open)
		})
		dd.addEventListener('keydown', (e) => {
			if (e.key !== 'Escape' || !isOpen(dd)) return
			// The menu or the dialog around it stays open
			e.preventDefault()
			e.stopPropagation()
			set(dd, false)
			button(dd).focus()
		})
	}
	document.addEventListener('click', (e) => {
		for (const dd of lists) if (!dd.contains(e.target)) set(dd, false)
	})
}

// ---------- the form's upload (P-CONTACT): PDF or DOCX, up to 10 MB ----------
// The form is not connected: a chosen file shows as a card that fills over 1.5s, then as done, with a bin to remove it
{
	const MAX = 10 * 1024 * 1024
	const sizeOf = (bytes) =>
		bytes < 1024 * 1024
			? `${Math.max(1, Math.round(bytes / 1024))} KB`
			: `${(bytes / 1024 / 1024).toFixed(1)} MB`

	for (const box of document.querySelectorAll('[data-upload]')) {
		const part = (name) => box.querySelector(`.up-${name}`)
		const input = part('input')
		const card = part('card')
		const error = part('error')
		const submit = box.closest('form').querySelector('button[type="submit"]')
		let timer

		const busy = (on) => {
			submit.disabled = on
			submit.querySelector('.btn-label').textContent = on ? 'Uploading...' : 'Submit'
		}
		const showCard = (on) => {
			card.hidden = !on
			part('zone').hidden = on
		}
		const reset = () => {
			clearInterval(timer)
			input.value = ''
			box.removeAttribute('data-state')
			showCard(false)
			busy(false)
		}
		const refuse = (message) => {
			reset()
			error.textContent = message
			error.hidden = false
		}

		input.addEventListener('change', () => {
			const file = input.files[0]
			error.hidden = true
			if (!file) return reset()
			const type = file.name.split('.').pop().toLowerCase()
			if (type !== 'pdf' && type !== 'docx') return refuse('Please choose a PDF or DOCX file.')
			if (file.size > MAX) return refuse('This file is over 10 MB. Please choose a smaller one.')

			part('name').textContent = file.name
			part('size').textContent = sizeOf(file.size)
			part('ext').textContent = type.toUpperCase()
			box.setAttribute('data-state', 'uploading')
			showCard(true)
			busy(true)
			let progress = 0
			card.style.setProperty('--progress', '0%')
			clearInterval(timer)
			timer = setInterval(() => {
				progress = Math.min(100, progress + 8)
				card.style.setProperty('--progress', `${progress}%`)
				if (progress < 100) return
				clearInterval(timer)
				box.setAttribute('data-state', 'done')
				busy(false)
			}, 120)
		})
		part('remove').addEventListener('click', () => {
			reset()
			input.focus()
		})
	}
}
