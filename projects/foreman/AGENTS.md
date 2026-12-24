# AGENTS.md

- Rules for every inbold site: `../../AGENTS.md` (the repo root). Read it first.

- This project's system: `DESIGN.md` in this folder, Foreman Capital's design system. Read it before any UI work.

- This project is a demo of the staging site (https://inbold-a-s.github.io/foreman-staging/): its markup, colours, type, icons, illustrations and motion. Photos, the hero's video, logos and the LinkedIn feed are placeholders. A change on staging is copied here, never redrawn.

- Code:
  - Foreman's tokens and parts: `src/styles/foreman.css`, staging's `base.css`, then `src/styles/site.css`, staging's `site.css` without its font files. A layout of ours never goes in them; a token, a part or its motion does.
  - layouts decided in this project that staging does not have yet (review, `DESIGN.md` Decisions): `src/styles/patterns.css`, in the `patterns` layer over both
  - placeholders: `src/styles/placeholders.css` and `src/components/Photo.astro` (a photo without a `src` is a grey box in its ratio; give it a `src` to show the photo)
  - scripts: `src/scripts/site.js` (the nav on scroll, the contact dialog, the language lists, the hovers that move on, the upload)
  - breakpoints as custom media and token aliases: `src/styles/tokens.css`
  - nav, footer, contact dialog and form: `Nav`, `Footer`, `ContactDialog` and `ContactForm` in `src/components/`
  - layout: `src/layouts/Page.astro` (nav, footer) on `src/layouts/Base.astro` (head, skip link, landmarks, focus script)
  - pages: `src/pages/`, one per staging page. Each section starts with a comment naming its pattern.
  - `src/pages/examples/`: not pages of the site, what the design system's Motion page shows on scroll (`DESIGN.md`: Motion, On scroll)

- Pages: Home `/`, Portfolio `/portfolio`, Case `/case`, Our approach `/our-approach`, Investment criteria `/investment-criteria`, Investors `/investors`, Team `/team`, Team member `/team-member`, ESG `/esg`, each from its staging page.

- Every pattern's root carries `data-pattern="P-NAME"` (Foreman's names, from `DESIGN.md`).

- UI debug: `pnpm ui-debug foreman [mobile|tablet|desktop]`, then `/__ui-debug`: every page at the popular viewports of each device, side by side, as layout alone (greys, no motion, no hover: `tools/ui-debug/plain.js`), for finding layout bugs. Colours, motion and hover are on the demo's own pages and in the design system. A layout change asked for in review goes into `src/styles/patterns.css` and `DESIGN.md` (skill `inbold-derive-responsive`); staging takes it later, by hand.

- Notes: `NOTES.md`, the list of what a person wants updated, written on the design system's Notes page (`pnpm dev foreman`, then `/foreman/design-system/notes/`). The page makes the file on its first note. Asked to work through the notes, do the open to-dos (`- [ ]`) and tick each one when it is done (`- [x]`); never delete or reword one.

- Handoff prompts, `handoff/*.md`: for another person's agent, working on the staging site, whose markup differs from this demo's. Their selectors are staging's, measured there.
  - `motion.md`: what staging needs for each motion. The design system's Motion page adds it to the prompt its “Copy for agent” button copies (`home/src/lib/handoff.ts`): how to work there, then a section for each element in `DESIGN.md`'s Examples and On scroll tables. A new row there gets a section here
  - `tablet-staging.md`: `patterns.css`'s tablet layouts. Staging has them (its `site.css`, section 9): kept as a record

- Shipped for review: https://inbold-ds.pages.dev/foreman/demo/, UI debug at https://inbold-ds.pages.dev/foreman/demo/__ui-debug/, with the design system on one site (Cloudflare Pages `inbold-ds`). After a change, ship again: `pnpm ship`.

- Commands (from the repo root): `pnpm dev foreman`, `pnpm ui-debug foreman`, `pnpm build foreman`, `pnpm ship`, `pnpm sweep <url>`. In this folder: `pnpm dev`, `pnpm build`, `pnpm check`.
