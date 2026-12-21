# Foreman staging: tablet layouts (768 to 1279)

Paste this whole file into your coding agent, working in the staging site's repository (the site at https://inbold-a-s.github.io/foreman-staging/).

## Task

Give the staging site the tablet layouts decided in the layout canvas on 21 Dec 2026. Only between 768 and 1279 px wide, and only inside the page's sections:

- Phones (767 and under) and desktop (1280 and up) stay exactly as they are.
- The nav and the footer stay exactly as they are, at every width.
- No HTML changes: the CSS below works on the markup as it is.

## Where the code goes

- `assets/css/base.css` is the designer's stylesheet: never edit it.
- `assets/css/site.css` is generated from `src/site.css` by `tools/build_css.py` (its first line says so). Edit `src/site.css`, then run the build. Never edit `assets/css/site.css` by hand.
- Add the CSS below at the end of `src/site.css`, as its own section, `9. Tablet`.
- Keep the selectors as they are. Several are written to win over a base.css rule of the same weight: for example `.track .site-grid:has(> .photo) > .center:not(.photo)` beats base.css's `.site-grid:has(> [data-col]:nth-child(2):last-child) > .center`. No `!important`.
- Every rule inside the page starts from `section`: the nav and the footer are not sections, so nothing here can reach them.
- Breakpoints stay in `rem` (48rem = 768, 64rem = 1024, 80rem = 1280), as in base.css.

## What changes, section by section

768 to 1023 (blocks stacked):

- **Home, hero:** the title, the side text and the audience rows read as one block at the video's foot: side text 32 under the title, its small line 8 over the intro, the audience rows 32 under it, 40 under the rows to the hero's foot.
- **Our approach, track record (`.ap-track`):** the paragraph runs the whole content width, like the photo above it, 40 under the head.
- **ESG, SFDR (`.esg-sfdr`):** the intro runs the whole content width; the head, the photo and the documents 40 apart.

1024 to 1279 (side by side on the 8 columns):

- **Splits (`.track`, `.ap-track`, `.inv-portal`):** the photo is square beside the text.
- **Home, track record (`.track`):** the text is as tall as the photo: the head at its top, the figures at its foot, level with the photo's bottom, never closer than 32 to the head.
- **Our approach, track record:** the paragraph 32 under the head.
- **ESG, SFDR:** the square photo on columns 1–4, beside the head (top) and the documents (under it) on 5–8, 64 between head and documents.
- **Figures (`.stat` rows):** 24 between the lines.
- **Facts (`.fact` rows):** 2 a row; an odd count's last fact takes the whole row.
- **Value cards (Home, Our approach):** 4 a row, the illustration 8 over its number. A case's thumbnail stacks over its line and link: beside it, the line ran 100 px wide and the link broke onto two lines.
- **A case page (`companies/*.html`):** the overview (`.narrow`), the story splits and the last band (`.story-end`) on columns 2–7; a story's text and photo 3 columns each.
- **Investors, Who to call (`.inv-call`):** the head and its button above, the three contact cards across the page. From 768 to 1023 they are already like this; at 1024 they were squeezed beside the head.

768 to 1279:

- **Running text and intros** (`.prose`, a head's intro, a hero's intro) stop at 65ch, about 90 characters a line (was 70ch). The stacked paragraphs above are the exception: they run the whole width.
- **Value cards:** side by side they share their rows (subgrid), so the rules over the cases line up. Rows of cards are `--subsection-gap` apart, with 24 on each side of a card's rule (was 32 over and 40 under).

## The CSS (append to `src/site.css`)

```css
/* ---------- 9. Tablet, 768 to 1279 (the layout canvas, 21 Dec 2026) ----------
   Only between 48rem and 79.99rem: phones and desktop stay exactly as they are. Only inside the page's sections: the nav and the
   footer stay exactly as they are at every width. */

/* 768 to 1279 */
@media (min-width: 48rem) and (max-width: 79.99rem) {
	/* running text and intros stop at 65ch (about 90 characters), not 70ch; a hero's side block itself has no cap */
	section .prose,
	section .head > p:not(.eyebrow),
	section .step > p,
	section .hero-side > .text-lg,
	section .site-grid > .head + .text-lg {
		max-inline-size: 65ch;
	}
	section .hero-side {
		max-inline-size: none;
	}

	/* value cards (Home, Our approach): side by side they share their rows, so the rules over the cases line up; rows of cards
     --subsection-gap apart; 24 on each side of a card's rule */
	section .value-card {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		row-gap: 0;
		justify-items: start;
	}
	section .row:has(> .value-card) {
		row-gap: var(--subsection-gap);
	}
	section .value-text {
		margin-block-end: 24px;
	}
	section :is(.value-case, .value-case.ap-case) {
		padding-block-start: 24px;
	}
}

/* 768 to 1023: blocks stacked */
@media (min-width: 48rem) and (max-width: 63.99rem) {
	/* Home hero: the title, the side text and the audience rows one block at the video's foot */
	.hero-home .site-grid {
		row-gap: 32px;
	}
	.hero-home .hero-side {
		row-gap: 8px;
	}
	.hero-home .audiences {
		margin-block-start: 32px;
	}
	.hero.hero-home {
		padding-block-end: 40px;
	}

	/* a split's paragraph runs the whole content width, like the photo over it, 40 under its head */
	.ap-track-text {
		row-gap: 40px;
	}
	section .ap-track-text .prose,
	section .esg-sfdr .head > .text-lg {
		max-inline-size: none;
	}
	/* ESG, SFDR: the head, the photo and the documents 40 apart */
	.sfdr {
		row-gap: 40px;
	}
}

/* 1024 to 1279: side by side on the 8 columns */
@media (min-width: 64rem) and (max-width: 79.99rem) {
	/* splits: a square photo beside the text */
	:is(.track, .ap-track, .inv-portal) .site-grid > .photo {
		aspect-ratio: 1 / 1;
	}

	/* Home, track record: the text as tall as the photo, the head at its top, the figures at its foot (at least 32 under the head) */
	.track .site-grid:has(> .photo) > .center:not(.photo) {
		display: flex;
		flex-direction: column;
		row-gap: 32px;
		align-self: stretch;
	}
	.track .center > .row:has(> .stat) {
		margin-block-start: auto;
	}

	/* Our approach, track record: the paragraph 32 under the head */
	.ap-track-text {
		row-gap: 32px;
	}

	/* ESG, SFDR: the square photo on 1–4 beside the head over the documents on 5–8, 64 between them */
	.sfdr {
		row-gap: 64px;
	}
	.sfdr > .photo {
		grid-column: 1 / 5;
		grid-row: 1 / span 2;
		align-self: center;
	}
	.sfdr > .head,
	.sfdr > .docs {
		grid-column: 5 / 9;
	}
	.sfdr > .head {
		grid-row: 1;
		align-self: end;
	}
	.sfdr > .docs {
		grid-row: 2;
		align-self: start;
	}

	/* figures two a row: 24 between the lines */
	section .row:has(> .stat) {
		row-gap: 24px;
	}

	/* facts 2 a row; an odd count's last fact takes the row */
	section .row:has(> .fact) {
		--per-row: 2;
	}
	section .row:has(> .fact) > .fact:last-child:nth-child(odd) {
		grid-column: 1 / -1;
	}

	/* value cards 4 a row, the illustration 8 over its number; a case's thumbnail over its line and link */
	section .row:has(> .value-card) {
		--per-row: 4;
	}
	section .value-head {
		padding-block-start: 8px;
	}
	.value-case.ap-case {
		flex-direction: column;
		gap: 16px;
	}
	.ap-case-text {
		max-width: none;
	}

	/* a case: its content on columns 2–7; a story's text and photo 3 and 3 */
	section .site-grid > :is(.narrow, .story-end) {
		grid-column: 2 / 8;
	}
	.story .site-grid:has(> [data-col]:nth-child(2):last-child) > [data-col]:first-child {
		grid-column: 2 / 5;
	}
	.story .site-grid:has(> [data-col]:nth-child(2):last-child) > [data-col]:last-child {
		grid-column: 5 / 8;
	}

	/* Investors, Who to call: the head above, the three cards across the page */
	.inv-call .site-grid > [data-col] {
		grid-column: 1 / -1;
	}
}
```

## Check before you call it done

Load each page fresh at 768, 834, 1024 and 1279, and at 767 and 1280 to see that nothing else moved. Expected, measured with this CSS on the staging pages:

| Page                                          | Width       | Expected                                                             |
| --------------------------------------------- | ----------- | -------------------------------------------------------------------- |
| every page                                    | 768–1279    | no sideways scroll; the nav and the footer as before                 |
| every page                                    | 767, 1280   | no element moves compared with before the change                     |
| `index.html` track record                     | 1024        | photo 466 × 466; the figures' bottom level with the photo's bottom   |
| `index.html` track record                     | 1279        | photo 588 × 588; the figures' bottom level with the photo's bottom   |
| `index.html`, `our-approach.html` value cards | 768 / 834   | 2 rows of 2, cards 344 / 375 wide                                    |
| `index.html`, `our-approach.html` value cards | 1024 / 1279 | 1 row of 4, cards 221 / 282 wide; every case link on one line        |
| `our-approach.html` track record              | 834         | the paragraph as wide as the photo (about 100 characters a line)     |
| `esg.html` SFDR                               | 1024        | the photo on the left half, the head and documents on the right half |
| `investors.html` Who to call                  | 768–1279    | the head above; 3 cards in one row (224 wide at 768, 305 at 1024)    |
| `companies/company-1.html` overview           | 1024        | from x 157 to 867 (columns 2–7)                                      |

Report what you checked, at which widths, and anything that did not match.

## Out of scope

- Anything at 767 and under or 1280 and up, the nav, the footer.
- Content and copy.
- Five pages have no `<main>` landmark (our-approach, esg, investment-criteria, investors, team). Worth fixing, but not in this change: report it.
