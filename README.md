# inbold-ds

inbold's guideline for building websites, and the sites built from it.

- `AGENTS.md`: the rules for every inbold site
- `DESIGN.md`: the template for one project's design system (copied into each project)
- `templates/site`: the Astro starting point for a project
- `tools/canvas`: the layout canvas, an Astro integration every project loads on its dev server (`/__canvas`)
- `projects/<name>`: one folder per client site

## Commands (from the repo root)

- `pnpm new <name>`: create `projects/<name>` from the template (also `pnpm new --project-name <name>`)
  - name: lowercase letters, numbers and dashes, e.g. `foreman-capital`
- `pnpm dev <name>`: dev server for a project (`template` for the template); `pnpm dev <name> tablet` points at the tablet board
- `pnpm build <name>`: type check and build a project
- `pnpm preview <name>`: preview a project's build
- `pnpm check`: format check and lint, every project
- `pnpm format`: format every project
- `pnpm canvas <name>`: the project's dev server with the layout canvas; open `/__canvas` on it (the URL is printed)
- `pnpm test`: the canvas's unit tests
- `pnpm sweep <url> [--paths /,/about] [--long]`: screenshot a running page at every width in headless Chrome and report sideways overflow (screenshots in `.verify/`)

## Skills

In `skills/`, linked into `.claude/skills/` so Claude Code finds them in this repo:

- `inbold-extract-system`: core pages (Figma) → the project's `DESIGN.md`, `tokens.css` and patterns
- `inbold-build-page`: a designed page → code, faithful to the design
- `inbold-derive-responsive`: the breakpoints the design does not draw, recorded in `DESIGN.md` as `Derived`
- `inbold-new-page`: a wireframe or content doc → a page from the approved patterns
- `inbold-verify`: sweep, design comparison, worst-case content, Lighthouse, report
- `inbold-layout-canvas`: folds what a person changed in the layout canvas into the system and `DESIGN.md`

Order for a new site: extract-system → build-page (each core page) → derive-responsive → verify; then new-page → verify for every other page.

`pnpm create` is pnpm's own command (it runs a `create-*` package), so the scaffold command is `pnpm new`.

## A new project

1. `pnpm new <name>`
2. Fill in `projects/<name>/DESIGN.md` from the core pages
3. Copy its values into `projects/<name>/src/styles/tokens.css`
4. `pnpm dev <name>`

## Tablet board

The derived tablet layouts, 768 to 1279, side by side: `pnpm dev <name> tablet`, then open the printed `/__tablet` URL. One page at 768, 834, 1024 and 1279 (both ends of tablet and tablet wide), scrolled together section by section; Fit or a fixed zoom; a link followed in one frame takes every frame there. To change a layout, open the canvas (`/__canvas`).

The Handoff prompt tab shows the project's `handoff/*.md` files as they are, with Copy prompt (the Markdown itself) and Download .html (the prompt as one standalone page to send, made by `tools/canvas/lib/handoff-html.mjs`): a prompt for another person's agent to carry the layouts to a real site (for Foreman, `handoff/tablet-staging.md` brings the tablet layouts to the staging site). The files are read again each time the tab opens.

### Ship the board

`pnpm ship <name>` builds the project with its tablet board and deploys it to Cloudflare Workers (`wrangler deploy`, logged in with `wrangler login`), from the project's `wrangler.jsonc`: copy `projects/foreman/wrangler.jsonc` and set its `name`. What goes out: the pages, the board at `/__tablet/` with the pages and handoff prompts written into it, and `/handoff/` (each prompt as `.md` and `.html`). Not the layout canvas: no `/__canvas`, no API, no save. Opening the Worker's address goes to the board; every file is `noindex`. `pnpm ship <name> --dry-run` builds and stops before uploading.

Foreman: https://foreman-inbold.ludenstran.workers.dev (`pnpm ship foreman`).

## Layout canvas

Adjust a pattern's layout for one breakpoint range and see it live, for example a section that works on desktop and mobile but breaks on tablet.

1. `pnpm canvas <name>` and open the printed `/__canvas` URL
2. Pick a page and a width (the device buttons, the width field, or drag the handle beside the page). The chip beside the width names the breakpoint range
3. Click a part of the page. The Style panel shows it as a breadcrumb (pattern › parent › part); for the parent, click the part again, click its blue tag, click a crumb or press Esc (a wrapper its children cover is reached this way). Columns of the grid it sits on are drawn over the page
4. Adjust in the Style panel:
   - Layout: Display (Block, Flex, Grid), then direction, align, justify, wrap and gap, or columns and gaps
   - Grid item: click or drag across the columns to place it, or set Start and Span (drag a number's label to scrub)
   - Flex item: Sizing (Shrink, Grow, Fixed) and its own alignment
   - Size: width, height, their minimum and maximum (type `320`, `50%`, `60ch`, `auto`, or pick a unit) and the aspect ratio. A fixed width or height is flagged for review
   - Spacing: margin and padding on the four sides, tokens and steps only (a margin can also be Auto)
   - Visibility: Order and Hidden are flagged for a designer
   - A blue label is set at this range (click it to clear); an orange one is set at another range
   - The range chip at the top of the panel moves the preview to another range (Tablet, all covers 768–1279)
   - Note: it becomes the reason in `DESIGN.md`
5. Save (⌘S): `canvas/overrides.json` and `src/styles/overrides.css` in the project

An edit applies to every instance of the pattern on every page. When done, ask an agent to fold the changes into the system (skill `inbold-layout-canvas`).
