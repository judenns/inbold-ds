Paste this whole file into your coding agent, working in the staging site's repository (the site at https://inbold-a-s.github.io/foreman-staging/). See it move first: https://inbold-ds.pages.dev/foreman/design-system/styleguide/motion/

- `assets/css/base.css` is the designer's stylesheet: never edit it. `assets/css/site.css` is generated from `src/site.css` by `tools/build_css.py`: add the CSS at the end of `src/site.css`, then run the build.
- The script, where there is one, goes at the end of `assets/js/foreman-ui.js`, once, whichever motions you bring.
- The markup below is the design system's. Keep the site's own text, links and class names; change only what "On the site" says.
- Check at 1440 and 390: in and out, slowly and fast, with the keyboard, and with `prefers-reduced-motion: reduce`. No sideways scroll, nothing else on the page changed.

## Primary button, Outline button

- The primary button is `.btn-solid` there: write it for `.btn-primary` in the CSS.
- A button's arrow holds two copies of its icon: add a third, the same, or it is gone after the hover.
- The old fill is a `background-image` that grows. Take it off, after the CSS below:

```css
.btn {
	background-image: none;
}
```

## Text link

- The old underline is redrawn in a loop. Stop it, after the CSS below:

```css
@media (hover: hover) and (min-width: 80rem) {
	.link:hover,
	.case-card:hover .link {
		animation: none;
	}
}
```

## Hero card, Our approach card

- The two are one part, `.audience`: bring it once.
- The old fill slides in from outside the card. Put it in its place, after the CSS below:

```css
.audience::before {
	transform: none;
}
```

## Hero parallax

- Only on the heroes you are asked for: it is not approved for every page.
- Add `hero-parallax` to the hero's `<section>`, and make `.hero-img` the frame around the photo:
  - an `<img class="hero-img">` alone: put it in a `<picture class="hero-img">`, and take the class off the `<img>` (a case's `top` goes with it)
  - in a `<picture>` already: move the class from the `<img>` to the `<picture>`
  - Home: one `<div class="hero-img">` around the still's `<picture>` and the video; the still loses `hero-img`, the video keeps `hero-video` only
- Portfolio and a case (`.hero-below`): from desktop the photo starts under the 84 bar, so it waits until it reaches the window's top:

```css
@media (min-width: 80rem) {
	.hero-below.hero-parallax > .hero-img :is(img, video) {
		animation-range: exit-crossing 84px exit-crossing 100%;
	}
}
```
