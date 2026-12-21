# inbold-ds

inbold's guideline for building websites, and the sites built from it.

- `AGENTS.md`: the rules for every inbold site
- `DESIGN.md`: the template for one project's design system (copied into each project)
- `templates/site`: the Astro starting point for a project
- `projects/<name>`: one folder per client site

## Commands (from the repo root)

- `pnpm new <name>`: create `projects/<name>` from the template (also `pnpm new --project-name <name>`)
  - name: lowercase letters, numbers and dashes, e.g. `foreman-capital`
- `pnpm dev <name>`: dev server for a project (`template` for the template)
- `pnpm build <name>`: type check and build a project
- `pnpm preview <name>`: preview a project's build
- `pnpm check`: format check and lint, every project
- `pnpm format`: format every project
- `pnpm sweep <url> [--paths /,/about] [--long]`: screenshot a running page at every width in headless Chrome and report sideways overflow (screenshots in `.verify/`)

## Skills

In `skills/`, linked into `.claude/skills/` so Claude Code finds them in this repo:

- `inbold-extract-system`: core pages (Figma) → the project's `DESIGN.md`, `tokens.css` and patterns
- `inbold-build-page`: a designed page → code, faithful to the design
- `inbold-derive-responsive`: the breakpoints the design does not draw, recorded in `DESIGN.md` as `Derived`
- `inbold-new-page`: a wireframe or content doc → a page from the approved patterns
- `inbold-verify`: sweep, design comparison, worst-case content, Lighthouse, report

Order for a new site: extract-system → build-page (each core page) → derive-responsive → verify; then new-page → verify for every other page.

`pnpm create` is pnpm's own command (it runs a `create-*` package), so the scaffold command is `pnpm new`.

## A new project

1. `pnpm new <name>`
2. Fill in `projects/<name>/DESIGN.md` from the core pages
3. Copy its values into `projects/<name>/src/styles/tokens.css`
4. `pnpm dev <name>`
