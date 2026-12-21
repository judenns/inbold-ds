---
name: inbold-extract-system
description: Turns a client's approved core pages (Figma) into the project's DESIGN.md, tokens.css and pattern list, so later pages are built from one system. Use at the start of a new inbold site, or when a project has core pages but no DESIGN.md.
---

# Extract the system

This skill reads the core pages a designer drew and writes the project's system: `DESIGN.md`, `src/styles/tokens.css`, the type roles in `src/styles/system.css`, and the list of patterns. Every later skill builds from what it writes.

- It owns: tokens, type roles, grid, spacing rhythm, the pattern list, the wireframe map, known gaps.

- It does not own: building pages (`inbold-build-page`), breakpoints the design does not draw (`inbold-derive-responsive`), checks (`inbold-verify`).

- Rules for every site are in the repo's `AGENTS.md`. Read it first. This skill never repeats a rule from it in `DESIGN.md`.

## 1. Set up the project

- No `projects/<name>` yet: run `pnpm new <name>` from the repo root. It copies the template and the `DESIGN.md` template.

- Ask for what is missing, in one message:
  - the Figma link of each core page, and which are approved
  - whether mobile frames exist (mode A) or only desktop (mode B)
  - the fonts and their licence files

- Done when you have a link for every core page and know the mode.

## 2. Inventory the frames

- With a Figma link, load the `figma:figma-design-to-code` skill before calling `get_design_context`, then read each frame (variables, text styles, layout grids, auto layout).

- List every frame by page and width. Frames that show the same page at different widths are one page at several breakpoints.

- Fill `DESIGN.md` > Overview > Inputs: each page, its link, desktop width, mobile width or "not drawn", status.

- Done when every frame in scope is listed with its width.

## 3. Tokens

- Colours:
  - read the Figma variables first; a raw hex only where no variable exists
  - map them to the semantic names in `AGENTS.md` > Color and tokens (`--txt-*`, `--bg-*`, `--bd-*`); a colour with no matching role becomes a project role in `DESIGN.md` with its use
  - build the ramps (11 steps, 50–950, brand on its anchor step): the Labs Color tool in ludenskit (`./lab color`) does this and exports DESIGN.md and tokens
  - compute the contrast of every pair the pages use; a pair under its WCAG threshold is a finding to raise, not to fix silently

- Type:
  - one role per text style the pages use (`display`, `h1`–`h6`, `lg`, `base`, `sm`, `label`); two styles that differ by under 2px are one role, reported
  - sizes at the mobile and desktop design widths; mode B: the mobile size is `Derived` (proposed, marked in `DESIGN.md`)
  - the Labs Grid & Type tool (`./lab grid`) makes the fluid scale with whole px at the major widths

- Grid and spacing:
  - columns, gutter and margin from the frames' layout grids
  - section rhythm from the gaps between sections, read from auto layout, never absolute x/y: `--section-gap`, `--band-y`, `--head-gap`, `--subsection-gap`
  - the step scale inside parts, from the values the pages use

- Write the values to `DESIGN.md` (front matter and sections) and to `src/styles/tokens.css`. Type role line heights, tracking and weights go in `src/styles/system.css`.

- Done when `tokens.css` holds no placeholder value and every value traces to a frame or a variable.

## 4. Patterns

- Walk each page top to bottom. Give each section a pattern name, `P-NAME`. The same structure on two pages is one pattern.

- For each pattern, write in `DESIGN.md` > Patterns:
  - what it is: its columns at desktop, its parts, the spacing between them
  - its states (hover, focus, press, open), as drawn
  - use for / not for
  - its markup in one line, with its classes

- Fill `DESIGN.md` > Layout > The frame, the spacing exceptions (`SP-n`), and From a wireframe to a page.

- Responsive: on each pattern, a Responsive line only for what a mobile frame draws, tagged `Designed`. Leave the rest to `inbold-derive-responsive`.

- Done when every section of every core page names a pattern.

## 5. Gaps and decisions

- Known gaps: pages and states the core pages do not cover (404, legal, empty listing, form sent, mobile nav in mode B).

- Every rule you worked out rather than read is added to `DESIGN.md` > Decisions as `inferred`.

## 6. Report and stop

- Show the person, as bullets:
  - the tokens (colours with contrast, type roles, grid, rhythm)
  - the patterns, one line each
  - rounded values and conflicts (a colour off the palette, a near-duplicate type style)
  - inferred rules, for confirmation
  - known gaps

- Stop for approval. No page is built on an unapproved system.

## Before you finish

- A hex or a size in `DESIGN.md` that no frame or variable shows: read it from the file, or remove it.

- Two type roles a few px apart: merge them and report it.

- A pattern drawn on one page only, with no name: name it, or list it as a gap.

- A `{{…}}` left in `DESIGN.md` or a placeholder in `tokens.css`: fill it, or say why it is open.

- A contrast pair that fails, not reported: report it.
