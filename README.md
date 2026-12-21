# inbold-ds

inbold's guideline for building websites, and the sites built from it.

- `AGENTS.md`: the rules for every inbold site
- `DESIGN.md`: the template for one project's design system (copied into each project)
- `templates/site`: the Astro starting point for a project
- `tools/ui-debug`: UI debug, an Astro integration every project loads (`/__ui-debug` on the dev server)
- `projects/<name>`: one folder per client site

## Commands (from the repo root)

- `pnpm new <name>`: create `projects/<name>` from the template (also `pnpm new --project-name <name>`)
  - name: lowercase letters, numbers and dashes, e.g. `foreman-capital`
- `pnpm dev <name>`: dev server for a project (`template` for the template)
- `pnpm ui-debug <name> [mobile|tablet|desktop]`: the dev server, with the UI debug URL printed (opens on the device given)
- `pnpm build <name>`: type check and build a project
- `pnpm preview <name>`: preview a project's build
- `pnpm ship <name> [--dry-run]`: build a project with UI debug and deploy it to Cloudflare Workers
- `pnpm check`: format check and lint, every project
- `pnpm format`: format every project
- `pnpm sweep <url> [--paths /,/about] [--long]`: screenshot a running page at every width in headless Chrome and report sideways overflow (screenshots in `.verify/`)

## Skills

In `skills/`, linked into `.claude/skills/` so Claude Code finds them in this repo:

- `inbold-extract-system`: core pages (Figma) → the project's `DESIGN.md`, `tokens.css` and patterns
- `inbold-build-page`: a page → code: from its design (Figma), or from a wireframe, content doc or brief on the approved patterns
- `inbold-derive-responsive`: the breakpoints the design does not draw, then the changes a person asks for in review, recorded in `DESIGN.md`
- `inbold-verify`: sweep, design comparison, worst-case content, Lighthouse, report

## The flow

1. `pnpm new <name>`, then `inbold-extract-system`: `DESIGN.md`, `tokens.css`, the patterns. Approved before any page.
2. `inbold-build-page` for each core page, from its frames.
3. `inbold-derive-responsive`: the widths nobody drew, straight into the patterns' CSS, each line `Derived` in `DESIGN.md`.
4. Review in UI debug (`pnpm ui-debug <name>`): a person scrolls each page at each device and says what to change, in words ("P-SPLIT at 1024: the photo square"). The agent (`inbold-derive-responsive`) changes the pattern, checks it on every page that has it, and marks the line `Approved` with who and when.
5. `inbold-verify` before a page is called done.
6. Every other page: `inbold-build-page` from its wireframe or brief, then 4 and 5.

## UI debug

One page at a device's popular viewports, side by side, for scrolling through every page and finding what breaks: `pnpm ui-debug <name>` (or `pnpm dev <name>`), then open the printed `/__ui-debug` URL.

- Device (the icons in the bar), each at four viewports, each frame its real width and height (a part sized to the window, `100svh`, shows as on the device):
  - Mobile: 360×800 (Android), 375×667 (iPhone SE), 390×844 (iPhone), 430×932 (iPhone Pro Max)
  - Tablet: 768×1024 and 834×1194 (tablet), 1024×768 and 1279×800 (tablet wide): both ends of each range
  - Desktop: 1280×800, 1440×900, 1536×864, 1920×1080
  - the sizes are in `tools/ui-debug/lib/devices.mjs`
- Each frame's chip names its range (mobile, tablet, tablet wide, desktop).
- Fit shows every frame whole, in one row or two, whichever shows them larger; 50%, 75% and 100% keep one row and scroll sideways.
- Sync scroll: scrolling one frame scrolls the others to the same section (`data-pattern`), so one block is seen at every width at once. A link followed in one frame takes every frame there.
- The URL keeps the device, page and zoom (`#device=tablet&page=/team`): send it to point someone at a view.

### Ship it

`pnpm ship <name>` builds the project with UI debug and deploys it to Cloudflare Workers (`wrangler deploy`, logged in with `wrangler login`), from the project's `wrangler.jsonc`: copy `projects/foreman/wrangler.jsonc` and set its `name`. What goes out: the pages, and UI debug at `/__ui-debug/` with the pages written into it. Opening the Worker's address goes to UI debug; every file is `noindex`. `pnpm ship <name> --dry-run` builds and stops before uploading.

Foreman: https://foreman-inbold.ludenstran.workers.dev (`pnpm ship foreman`).
