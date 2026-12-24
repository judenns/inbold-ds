# AGENTS.md

- Rules for every inbold site: `../../AGENTS.md` (the repo root). Read it first.

- This project's system: `DESIGN.md` in this folder. Read it before any UI work.

- Code:
  - tokens: `src/styles/tokens.css` (values from `DESIGN.md`)
  - type roles, container, grid, sections: `src/styles/system.css`
  - patterns: one file each in `src/styles/patterns/`, imported in `src/styles/index.css` in the `patterns` layer
  - layout: `src/layouts/Base.astro` (head, skip link, landmarks, focus script)

- Every pattern's root carries `data-pattern="P-NAME"`.

- UI debug: `pnpm ui-debug {{name}}` from the repo root, then `/__ui-debug`: every page at the popular viewports of mobile, tablet and desktop, side by side. A person reviews there; their changes go into the patterns and `DESIGN.md` (skill `inbold-derive-responsive`).

- Notes: `NOTES.md`, the list of what a person wants updated, written on the design system's Notes page (`pnpm dev {{name}}`, then `/{{name}}/design-system/notes/`). The page makes the file on its first note. Asked to work through the notes, do the open to-dos (`- [ ]`) and tick each one when it is done (`- [x]`); never delete or reword one.

- A fix goes into the tokens, `system.css` or a pattern, never into one page.

- Commands (from the repo root): `pnpm dev {{name}}`, `pnpm ui-debug {{name}}`, `pnpm build {{name}}`. In this folder: `pnpm dev`, `pnpm build`, `pnpm check`.
