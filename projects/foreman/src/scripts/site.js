// The staging site's scripts: the nav on scroll, then foreman-ui.js (the contact dialog, the language lists, the upload).
{
	const nav = document.querySelector('.nav'),
		hero = document.querySelector('.hero')
	let last = scrollY
	const update = () => {
		const y = scrollY,
			h = nav.offsetHeight
		nav.toggleAttribute('data-solid', !hero || hero.getBoundingClientRect().bottom <= h) // past the hero: solid
		if (Math.abs(y - last) < 8) return // a small scroll changes nothing
		nav.toggleAttribute('data-hidden', y > last && y > h) // down: hidden; up, or at the top: shown
		last = y
	}
	addEventListener('scroll', update, { passive: true })
	update()
}

/* Foreman Capital – the contact dialog (the one behaviour base.css and the site script don't cover).
   Every element with data-open-contact (the nav's and the menu's Contact, "Start a conversation") opens #contact,
   a native <dialog>, after closing the menu popover. A click on the backdrop closes it; so does Escape (native).
   The menu is a popover (no script); the Portfolio filters are the browser's own selects. The language lists are dropdowns
   (the second block below; in Webflow: the native Dropdown).
   In Webflow: a Modal, or this script as custom code. */
;(function () {
	var dialog = document.getElementById('contact')
	if (!dialog || !dialog.showModal) return
	function openContact(e) {
		if (e) e.preventDefault()
		var menu = document.getElementById('site-menu')
		if (menu && menu.hidePopover && menu.matches(':popover-open')) menu.hidePopover()
		dialog.showModal()
	}
	document.querySelectorAll('[data-open-contact]').forEach(function (el) {
		el.addEventListener('click', openContact)
	})
	dialog.querySelectorAll('[data-close-contact]').forEach(function (el) {
		el.addEventListener('click', function () {
			dialog.close()
		})
	})
	dialog.addEventListener('click', function (e) {
		if (e.target === dialog) dialog.close()
	}) // a click on the backdrop
	if (location.hash === '#contact') openContact()
})()

/* The language dropdowns (.lang-dd): the button toggles its list (aria-expanded, hidden); opening one closes the others;
   a click outside closes them, Escape closes the open one and puts focus back on its button. */
;(function () {
	var dds = [].slice.call(document.querySelectorAll('.lang-dd'))
	function set(dd, open) {
		dd.querySelector('.lang').setAttribute('aria-expanded', open ? 'true' : 'false')
		dd.querySelector('.lang-list').hidden = !open
	}
	dds.forEach(function (dd) {
		var btn = dd.querySelector('.lang')
		btn.addEventListener('click', function () {
			var open = btn.getAttribute('aria-expanded') !== 'true'
			dds.forEach(function (o) {
				set(o, o === dd && open)
			})
		})
		dd.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
				e.preventDefault()
				e.stopPropagation()
				set(dd, false)
				btn.focus()
			}
		})
	})
	document.addEventListener('click', function (e) {
		dds.forEach(function (dd) {
			if (!dd.contains(e.target)) set(dd, false)
		})
	})
})()

/* The contact form's upload (P-CONTACT, Figma 2026-12-18 "Contact / Uploading" and "Contact / Done Upload").
   A file chosen (or dropped on the zone) shows as a card: name, size, "Uploading..." and a 5% red fill growing across it,
   the Submit button "Uploading...", disabled. The form is not connected, so the upload is shown over ~1.5s; then the card
   shows a green check and a bin that removes the file. PDF or DOCX under 10 MB; anything else gets a message under the zone.
   In Webflow: the same script as custom code (or Webflow's native File Upload field, which has its own states). */
;(function () {
	var MAX = 10 * 1024 * 1024
	function size(b) {
		return b < 1024 * 1024
			? Math.max(1, Math.round(b / 1024)) + ' KB'
			: (b / 1024 / 1024).toFixed(1) + ' MB'
	}
	document.querySelectorAll('[data-upload]').forEach(function (box) {
		var input = box.querySelector('.up-input'),
			zone = box.querySelector('.up-zone'),
			card = box.querySelector('.up-card'),
			err = box.querySelector('.up-error'),
			form = box.closest('form'),
			btn = form && form.querySelector('button[type="submit"]'),
			label = btn && btn.querySelector('.btn-label'),
			timer
		function busy(on) {
			if (!btn) return
			btn.disabled = on
			if (label) label.textContent = on ? 'Uploading...' : 'Submit'
		}
		function reset() {
			clearInterval(timer)
			input.value = ''
			box.removeAttribute('data-state')
			card.hidden = true
			zone.hidden = false
			busy(false)
		}
		input.addEventListener('change', function () {
			var f = input.files && input.files[0]
			err.hidden = true
			if (!f) return reset()
			var ext = (f.name.split('.').pop() || '').toLowerCase()
			if (ext !== 'pdf' && ext !== 'docx') {
				reset()
				err.textContent = 'Please choose a PDF or DOCX file.'
				err.hidden = false
				return
			}
			if (f.size > MAX) {
				reset()
				err.textContent = 'This file is over 10 MB. Please choose a smaller one.'
				err.hidden = false
				return
			}
			box.querySelector('.up-name').textContent = f.name
			box.querySelector('.up-size').textContent = size(f.size)
			box.querySelector('.up-ext').textContent = ext.toUpperCase()
			box.setAttribute('data-state', 'uploading')
			zone.hidden = true
			card.hidden = false
			busy(true)
			var p = 0
			card.style.setProperty('--progress', '0%')
			clearInterval(timer)
			timer = setInterval(function () {
				p = Math.min(100, p + 8)
				card.style.setProperty('--progress', p + '%')
				if (p === 100) {
					clearInterval(timer)
					box.setAttribute('data-state', 'done')
					busy(false)
				}
			}, 120)
		})
		box.querySelector('.up-remove').addEventListener('click', function () {
			reset()
			input.focus()
		})
	})
})()
