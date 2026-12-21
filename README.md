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

`pnpm create` is pnpm's own command (it runs a `create-*` package), so the scaffold command is `pnpm new`.

## A new project

1. `pnpm new <name>`
2. Fill in `projects/<name>/DESIGN.md` from the core pages
3. Copy its values into `projects/<name>/src/styles/tokens.css`
4. `pnpm dev <name>`
