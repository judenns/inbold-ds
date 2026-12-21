# AGENTS.md

- Rules for every inbold site: `../../AGENTS.md` (the repo root). Read it first.

- This project's system: `DESIGN.md` in this folder, Foreman Capital's design system from foreman-ds. Read it before any UI work.

- This project is a wireframe demo for testing layouts: Foreman's layout, type and spacing, with greys in place of colour, grey boxes in place of photos and illustrations, and no motion.

- Code:
  - Foreman's tokens and parts: `src/styles/foreman.css`, a copy of foreman-ds's `base.css`. Its classes are the ones `DESIGN.md` names. A change to the system goes to foreman-ds first, then is copied here.
  - layouts decided in this project (review, `DESIGN.md` Decisions): `src/styles/patterns.css`, in the `patterns` layer over `foreman.css`, until foreman-ds takes them
  - the wireframe layer: `src/styles/wireframe.css` (greys, placeholders, no motion). Remove its import in `src/styles/index.css` to see Foreman's colours.
  - breakpoints as custom media and token aliases: `src/styles/tokens.css`
  - nav and footer: `src/components/Nav.astro`, `src/components/Footer.astro`
  - layout: `src/layouts/Page.astro` (nav, footer) on `src/layouts/Base.astro` (head, skip link, landmarks, focus script)
  - pages: `src/pages/`, one per staging page. Each section starts with a comment naming its pattern.

- Pages: Home `/`, Portfolio `/portfolio`, Case `/case`, Our approach `/our-approach`, Investment criteria `/investment-criteria`, Investors `/investors`, Team `/team`, ESG `/esg`. All but ESG come from foreman-ds's `pages/`; ESG is built from the staging page's content.

- Every pattern's root carries `data-pattern="P-NAME"` (Foreman's names, from `DESIGN.md`).

- UI debug: `pnpm ui-debug foreman [mobile|tablet|desktop]`, then `/__ui-debug`: every page at the popular viewports of each device, side by side. A layout change asked for in review goes into `src/styles/patterns.css` and `DESIGN.md` (skill `inbold-derive-responsive`); foreman-ds takes it later, by hand.

- Handoff prompts: `handoff/*.md`, written for another person's agent to paste (where the code goes on that site, the CSS, the widths to check). `handoff/tablet-staging.md` brings `patterns.css`'s tablet layouts to the staging site (https://inbold-a-s.github.io/foreman-staging/), whose markup differs from this demo's: its selectors are the staging site's, measured there. Kept as a file only for now: UI debug and `pnpm ship` no longer show or publish it. A change to the tablet layouts here updates that file too.

- Shipped for review: https://foreman-inbold.ludenstran.workers.dev, UI debug with every page (Cloudflare Worker `foreman-inbold`, `wrangler.jsonc`). After a layout or a prompt changes, ship again: `pnpm ship foreman`.

- Commands (from the repo root): `pnpm dev foreman`, `pnpm ui-debug foreman`, `pnpm build foreman`, `pnpm ship foreman`, `pnpm sweep <url>`. In this folder: `pnpm dev`, `pnpm build`, `pnpm check`.
