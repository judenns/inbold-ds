---
name: inbold-build-page
description: Builds a page of an inbold Astro project on the project's system, from its Figma frames (faithful to the design) or from a wireframe, content doc or brief (on the approved patterns). Use when a page needs to become code, designed or not.
---

# Build a page

This skill turns a page into code using only the project's system. Two inputs, one skill:

- A design (modes A and B): Figma frames of the page. The design decides the values; `DESIGN.md` decides how they map to code.

- Content (mode C): a wireframe, content doc or brief. The input gives the content and its order; `DESIGN.md` gives everything else. Never its layout or styling.

- It owns: reading the input, choosing a pattern per block, mapping values to tokens, building patterns and the page, comparing against the source.

- It does not own: the system (`inbold-extract-system`), breakpoints the design does not draw and the changes asked for in review (`inbold-derive-responsive`), the full check (`inbold-verify`), new patterns (a designer, then `inbold-extract-system`).

- Read first: the repo's `AGENTS.md` (Inputs and modes, Workflow, Design fidelity) and the project's `DESIGN.md`, all of it. No `DESIGN.md`, or one still full of `{{…}}`: stop, run `inbold-extract-system`.

## Where code goes

- Page: `src/pages/<route>.astro`, on `src/layouts/Base.astro`.

- Pattern markup: `src/components/<PatternName>.astro`, one per pattern (`P-SPLIT` is `Split.astro`).

- Pattern CSS: `src/styles/patterns/<pattern-name>.css`, imported in `src/styles/index.css` with `layer(patterns)`. Plain global classes as `DESIGN.md` names them, never Astro scoped styles (the classes must survive a handoff to Webflow). A project whose system is copied from another repo (Foreman): its `src/styles/patterns.css`, never the copy.

- Values: tokens from `src/styles/tokens.css` only.

- Assets: `public/images/`, `public/icons/`, `public/fonts/`, downloaded, never linked to Figma.

## 1. Read the input

- A design: load the `figma:figma-design-to-code` skill before calling `get_design_context`. Read every frame of the page, at every width drawn. An image only: say the scale you assumed, treat every size as an estimate, ask for the Figma link.
  - Done when you hold a screenshot of each frame and its values (spacing, size, colour, type, assets).

- Content: take only the text, its order, its sections, the links, images and numbers. List what is missing (a photo, a figure, where a link goes) and ask for it in one message.
  - Done when every block is listed with its content.

## 2. Name the patterns

- Give each block a pattern from `DESIGN.md` > Patterns, by what it holds, never by how it is drawn (`DESIGN.md` > From a wireframe to a page). Write the plan before coding:
  - block → pattern → existing component or new → why

- Content already on an approved page keeps the pattern and background it has there.

- A block no pattern covers: stop and ask (Known gaps). Never invent one.

## 3. Map values (a design)

- Follow `AGENTS.md` > Design fidelity > Mapping a value to the system.

- Collect as you go:
  - rounded: design value → token
  - conflicts: a design value the system overrules
  - stop and ask: rounding over 2px, a colour on a different step

- Content has no values to map: the patterns' own are used as they are.

## 4. Build

- The frame from `DESIGN.md` > Layout: nav, hero, sections, the next step, footer. Backgrounds follow `DESIGN.md` (e.g. page and band alternate); never move, merge or split a section to make a rule work, change a background instead. Spacing: the base rhythm, then the exceptions (`SP-n`).

- Mobile first (`AGENTS.md` > Responsive). Build what the frames draw:
  - mode A: desktop and mobile as drawn
  - mode B: desktop as drawn; mobile and tablet go to `inbold-derive-responsive` once desktop matches
  - mode C: the patterns' own responsive behaviour, nothing new

- A pattern that already has a component: reuse it. A fix goes into the component or its CSS, never a page override.

- Copy word for word, in order. A missing photo is a placeholder in the pattern's ratio.

- Done when `pnpm build <name>` passes and every block is on the page.

## 5. Compare

- A design: run `pnpm dev <name>`, screenshot the page in headless Chrome at each frame's width (the `inbold-verify` sweep does this) and compare it with the frame, block by block. A finding names numbers: "gap 12, design 16". Fix what you caused, compare again.

- Content: read the built page against the source, line by line: same words, same order. Then `DESIGN.md` > Do's and Don'ts, for every block.

- Done when every difference left is a rounding or a question.

## 6. Report

- The plan as built: block → pattern.

- A design: Fidelity (element · design · built · status: match, rounded, off by Npx, missing); rounded and conflicts; missing states (what the frames do not draw: hover, open menu, error).

- Content: additions (placeholders, icons a pattern names; nothing else); asked or open (missing content, gaps).

- Where it runs and the widths compared. Anything not compared is `unverified`.

- Next: `inbold-derive-responsive` (mode B, or tablet), a review in UI debug (`pnpm ui-debug <name>`), then `inbold-verify`.

## Before you finish

- A hex, a px size or an `rgb()` in a component or page: map it to a token.

- An Astro `<style>` block on a pattern: move it to the pattern's CSS file.

- A value in code that appears only in the screenshot, not in the Figma data: read it from the file.

- A new component for a one-off group: inline it as markup.

- A section, button or divider the source doesn't have: remove it.

- A pattern changed for this page only: undo it, or raise it as a change to the system.

- Lorem ipsum or invented numbers: replace with the source's, or ask.

- A comparison claimed with no screenshot: take it, or report `unverified`.
