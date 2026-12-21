# AGENTS.md

- Rules for every inbold site: `../../AGENTS.md` (the repo root). Read it first.

- This project's system: `DESIGN.md` in this folder. Read it before any UI work.

- Code:
  - tokens: `src/styles/tokens.css` (values from `DESIGN.md`)
  - type roles, container, grid, sections: `src/styles/system.css`
  - patterns: one file each in `src/styles/patterns/`, imported in `src/styles/index.css` in the `patterns` layer
  - layout: `src/layouts/Base.astro` (head, skip link, landmarks, focus script)

- Every pattern's root carries `data-pattern="P-NAME"`.

- The layout canvas: `/__canvas` on the dev server. What it saves (`canvas/overrides.json`, `src/styles/overrides.css`) is folded into the patterns by the skill `inbold-layout-canvas`.

- A fix goes into the tokens, `system.css` or a pattern, never into one page.

- Commands (from the repo root): `pnpm dev {{name}}`, `pnpm build {{name}}`. In this folder: `pnpm dev`, `pnpm build`, `pnpm check`.
