# inbold-ds

inbold's guideline for building websites, and the sites built from it.

- `AGENTS.md`: the rules for every inbold site
- `DESIGN.md`: the template for one project's design system (copied into each project)
- `templates/site`: the Astro starting point for a project
- `tools/ui-debug`: UI debug, an Astro integration every project loads
- `skills/`: the agent skills, linked into `.claude/skills/`
- `projects/<name>`: one folder per client site

## Commands (from the repo root)

- `pnpm new <name>`: create `projects/<name>` from the template (lowercase letters, numbers, dashes)
- `pnpm dev <name>`: dev server (`template` for the template)
- `pnpm ui-debug <name> [mobile|tablet|desktop]`: dev server, with the UI debug URL printed
- `pnpm build <name>`: type check and build
- `pnpm preview <name>`: preview the build
- `pnpm ship <name> [--dry-run]`: build with UI debug and deploy to Cloudflare Workers
- `pnpm check`: format check and lint, every project
- `pnpm format`: format every project
- `pnpm sweep <url> [--paths /,/about] [--long]`: screenshot a running page at every width and report sideways overflow (in `.verify/`)

## The flow

1. `pnpm new <name>`, then `inbold-extract-system`: core pages (Figma) → `DESIGN.md`, `tokens.css`, the patterns. Approved before any page.
2. `inbold-build-page`: each core page, from its frames.
3. `inbold-derive-responsive`: the widths nobody drew, in the patterns' CSS, each marked `Derived` in `DESIGN.md`.
4. Review in UI debug: a person says what to change, in words ("P-SPLIT at 1024: the photo square"). `inbold-derive-responsive` changes the pattern, checks every page that has it, and marks the line `Approved` with who and when.
5. `inbold-verify`: sweep, design comparison, worst-case content, Lighthouse, report. Before a page is called done.
6. Every other page: `inbold-build-page` from its wireframe, content doc or brief, then 4 and 5.

## UI debug

One page at a device's four popular viewports, side by side, at `/__ui-debug` on the dev server.

- Devices: mobile, tablet, desktop, each frame at its real width and height (sizes in `tools/ui-debug/lib/devices.mjs`)
- Zoom: Fit shows every frame whole; 50%, 75% and 100% keep one row and scroll sideways
- Sync scroll: every frame follows to the same section (`data-pattern`), and follows links
- The URL keeps the device, page and zoom (`#device=tablet&page=/team`): send it to share a view

### Ship it

`pnpm ship <name>` needs `wrangler login` and the project's `wrangler.jsonc` (copy `projects/foreman/wrangler.jsonc`, set its `name`). It deploys the pages and UI debug; the Worker's address opens UI debug, and every file is `noindex`. `--dry-run` stops before uploading.

Foreman: https://foreman-inbold.ludenstran.workers.dev
