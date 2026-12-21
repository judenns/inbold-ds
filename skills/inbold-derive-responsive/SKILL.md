---
name: inbold-derive-responsive
description: Works out the breakpoints a design does not draw (tablet, mobile from desktop-only frames, wide) for an inbold project, repairs the layout in a fixed order, and records every derived decision in DESIGN.md; then applies the layout changes a person asks for after reviewing in UI debug. Use after a desktop page is built, when tablet or mobile looks wrong, or when someone asks for a layout change at a width ("at 1024 the photo should be square").
---

# Derive the missing breakpoints

This skill makes a page work at the widths the designer did not draw, without inventing a new design. It repairs with constraints first, reuses what the design already draws, and hands anything structural to a person. Then a person reviews the result in UI debug and asks for changes in words; this skill makes them, in the pattern, and records them.

- It owns: tablet in every project, mobile in mode B, wide when not drawn; the changes asked for in review; the `Derived`, `Needs decision` and `Approved` lines in `DESIGN.md`.

- It does not own: the drawn widths (`inbold-build-page`), the final check (`inbold-verify`).

- Read first: `AGENTS.md` > Responsive (all of it), Layout and grid, Typography; the project's `DESIGN.md` > Layout and spacing, Layout behavior, Patterns (each pattern's Responsive line).

## 1. Look before changing

- Run `pnpm ui-debug <name>` and the `inbold-verify` sweep on the page, at every width. UI debug (`/__ui-debug`) shows a device's popular viewports side by side, scrolled together: what a person will review.

- For each pattern on the page, note the widths where it breaks (overflow, clipped, overlapping) or looks awkward (`AGENTS.md` > Responsive > Awkward results).

- Done when you have a list: pattern · width range · what is seen.

## 2. Repair in order

- For each finding, stop at the first step that works (`AGENTS.md` > Deriving a breakpoint):
  1. let text wrap, cap a width, let a track shrink
  2. keep blocks side by side while they fit (from about `64rem`)
  3. reduce the row count to one that divides the columns (12 → 8 → 4)
  4. stack in DOM order; image keeps its ratio, or the pattern's stacked ratio
  5. reuse a pattern the design draws at another width or on another page
  6. anything else: `Needs decision`, with one proposal

- Every change goes in the pattern's CSS (`src/styles/patterns/`; a project whose system is copied from another repo: `src/styles/patterns.css`, never the copy), mobile first, with `--tablet`, `--tablet-wide`, `--desktop` custom media. Never in a page.

- Type, margins and section spacing are fluid already: never re-set a size per breakpoint to make something fit.

- Never: shrink text, `display: none` on content, `overflow-x: hidden` on the root, `zoom` or `scale()`, a breakpoint at one device's width.

## 3. Structural decisions

- These are never decided alone. Propose one, build it only if asked, mark it `Needs decision`:
  - the mobile nav (drawer, full-screen menu, tab bar)
  - a table turned into cards, a grid turned into a carousel
  - a different composition on a wide screen
  - a reorder that changes reading order

## 4. Record

- In `DESIGN.md` > Patterns, the Responsive line of each pattern you touched:
  - tablet and mobile lines, as built
  - the tag `Derived` (or `Needs decision`), and the step of the ladder it came from

- Never mark a line `Approved` on your own: only a person who reviewed it does (step 6).

## 5. Report

- Derived: pattern · width · what changed · ladder step. `Needs decision` first, each with its proposal.

- Left as is: widths you looked at where nothing needed a change.

- Next: a review in UI debug (`pnpm ui-debug <name> tablet`, or the device you changed; give the URL with `#device=…&page=…`), then `inbold-verify`.

## 6. Apply what a review asks for

A person scrolls the pages in UI debug and says what to change: "P-SPLIT at 1024: the photo square", "the value cards on tablet: less space around the rule". Each request is a change to a pattern at a range, never to one page.

- Name it before changing: pattern · range (mobile up to 767, tablet 768–1023, tablet wide 1024–1279, tablet 768–1279, desktop 1280 up) · what changes · why, in the person's words. An unclear range or reason: ask.

- Check it against the system before writing it:
  - a part off whole columns, or a row count that does not divide the range's columns (8 on tablet, 4 on mobile): propose the nearest that fits, ask
  - a spacing value outside the tokens and steps; an aspect ratio outside the project's set: propose the nearest, ask
  - reordering or hiding content: ask, unless a designed frame draws it
  - a fixed width or height on a box of text: write it as `max-width` or `min-height`
  - text past its measure (count the characters on the longest line): ask, the measure is a MUST in `AGENTS.md`
  - a `Designed` line it contradicts: ask which wins

- Write it in the pattern's CSS with the pattern's own classes, at the range's media query. The same change on several patterns (every split, every row of cards) is a system rule: once, where they share it.

- Measure it on every page that holds the pattern, at both ends of the range, before and after (screenshots side by side, the sweep or UI debug):
  - no effect on any page (`flex-direction` on a grid, `width: 100%` on a block already that wide): say so, write nothing
  - an effect on an instance the person did not look at (a split on another page glued to its neighbour): scope it to the instance meant
  - a side effect not asked for (`justify-items: center` shrinking a column's rule to nothing): reach the intent without it
  - an intent the change does not reach (`margin: auto` in a column with no free height): say what does, ask

- Record:
  - the pattern's Responsive line, as built, tagged `Approved`, with who and the date
  - `DESIGN.md` > Decisions, one line per change: date · not X, use Y · why · who
  - a line the person looked at and kept as it is: its `Derived` tag becomes `Approved`, with who and the date

- Report: each change → file → `DESIGN.md` line; what was asked back; the widths and pages measured. Then `inbold-verify` on the pages the patterns are on.

## Before you finish

- A media query in `px` or at a device width: use the custom media in `tokens.css`.

- A font size or spacing token set inside a breakpoint: remove it, the fluid value holds.

- `order`, `row-reverse` or grid placement that changes reading order: undo, stack in DOM order.

- A derived change with no line in `DESIGN.md`: add it as `Derived`.

- A change asked for in review written into one page, or only checked on the page it was asked about: move it to the pattern, measure every page that has it.

- A requested change with no Decisions line: add it, with the person's reason.

- A structural change made without asking: revert it, list it as `Needs decision`.
