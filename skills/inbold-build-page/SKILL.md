---
name: inbold-build-page
description: Builds an approved core page from its Figma frames into an inbold Astro project, faithful to the design and on the project's system. Use when a designed page (desktop, or desktop and mobile) needs to become code.
---

# Build a page from its design

This skill turns a designed page into code that matches it, using only the project's system. The design decides the values; `DESIGN.md` decides how they map to code.

- It owns: reading the frames, mapping values to tokens, building patterns and the page, comparing against the design.

- It does not own: the system (`inbold-extract-system`), breakpoints the design does not draw (`inbold-derive-responsive`), the full check (`inbold-verify`).

- Read first: the repo's `AGENTS.md` (Inputs and modes, Workflow, Design fidelity) and the project's `DESIGN.md`. No `DESIGN.md`, or one still full of `{{…}}`: stop, run `inbold-extract-system`.

## Where code goes

- Page: `src/pages/<route>.astro`, on `src/layouts/Base.astro`.

- Pattern markup: `src/components/<PatternName>.astro`, one per pattern (`P-SPLIT` is `Split.astro`).

- Pattern CSS: `src/styles/patterns/<pattern-name>.css`, imported in `src/styles/index.css` with `layer(patterns)`. Plain global classes as `DESIGN.md` names them, never Astro scoped styles (the classes must survive a handoff to Webflow).

- Values: tokens from `src/styles/tokens.css` only.

- Assets: `public/images/`, `public/icons/`, `public/fonts/`, downloaded, never linked to Figma.

## 1. Read the design

- Load the `figma:figma-design-to-code` skill before calling `get_design_context`. Read every frame of the page, at every width drawn.

- An image only: say the scale you assumed, treat every size as an estimate, ask for the Figma link.

- Done when you hold a screenshot of each frame and its values (spacing, size, colour, type, assets).

## 2. Name the patterns

- Give each block of the page a pattern from `DESIGN.md` > Patterns, by its content. Write the list before coding:
  - block → pattern → existing component or new

- A block no pattern covers: stop and ask (Known gaps). Never invent one.

## 3. Map values

- Follow `AGENTS.md` > Design fidelity > Mapping a value to the system.

- Collect as you go:
  - rounded: design value → token
  - conflicts: a design value the system overrules
  - stop and ask: rounding over 2px, a colour on a different step

## 4. Build

- Mobile first (`AGENTS.md` > Responsive). Build what the frames draw:
  - mode A: desktop and mobile as drawn
  - mode B: desktop as drawn; mobile and tablet go to `inbold-derive-responsive` once desktop matches

- A pattern that already has a component: reuse it. A fix goes into the component or its CSS, never a page override.

- Copy word for word, in order. A missing photo is a placeholder in the pattern's ratio.

- Done when `pnpm build <name>` passes and every block is on the page.

## 5. Compare

- Run `pnpm dev <name>`. Screenshot the page in headless Chrome at each frame's width (the `inbold-verify` sweep does this) and compare it with the frame, block by block.

- A finding names numbers: "gap 12, design 16". Fix what you caused, compare again.

- Done when every difference left is a rounding or a question.

## 6. Report

- Fidelity: element · design · built · status (match, rounded, off by Npx, missing).

- Rounded and conflicts.

- Missing states: what the frames do not draw (hover, open menu, error).

- Next: `inbold-derive-responsive` (mode B, or tablet), then `inbold-verify`.

- Where it runs and the widths compared. Anything not compared is `unverified`.

## Before you finish

- A hex, a px size or an `rgb()` in a component or page: map it to a token.

- An Astro `<style>` block on a pattern: move it to `src/styles/patterns/`.

- A value in code that appears only in the screenshot, not in the Figma data: read it from the file.

- A new component for a one-off group: inline it as markup.

- A section, button or divider the design does not have: remove it.

- A comparison claimed with no screenshot: take it, or report `unverified`.
