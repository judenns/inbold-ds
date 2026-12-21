---
name: inbold-derive-responsive
description: Works out the breakpoints a design does not draw (tablet, mobile from desktop-only frames, wide) for an inbold project, repairs the layout in a fixed order, and records every derived decision in DESIGN.md for review. Use after a desktop page is built, or when tablet or mobile looks wrong.
---

# Derive the missing breakpoints

This skill makes a page work at the widths the designer did not draw, without inventing a new design. It repairs with constraints first, reuses what the design already draws, and hands anything structural to a person.

- It owns: tablet in every project, mobile in mode B, wide when not drawn; the `Derived` and `Needs decision` lines in `DESIGN.md`.

- It does not own: the drawn widths (`inbold-build-page`), the final check (`inbold-verify`).

- Read first: `AGENTS.md` > Responsive (all of it), Layout and grid, Typography; the project's `DESIGN.md` > Layout and spacing, Layout behavior, Patterns (each pattern's Responsive line).

## 1. Look before changing

- Run `pnpm dev <name>` and the `inbold-verify` sweep on the page, at every width.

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

- Every change goes in the pattern's CSS (`src/styles/patterns/`), mobile first, with `--tablet`, `--tablet-wide`, `--desktop` custom media. Never in a page.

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

- Never mark a line `Approved`: only a designer does.

## 5. Report

- Derived: pattern · width · what changed · ladder step. `Needs decision` first, each with its proposal.

- Left as is: widths you looked at where nothing needed a change.

- Next: `inbold-verify`.

## Before you finish

- A media query in `px` or at a device width: use the custom media in `tokens.css`.

- A font size or spacing token set inside a breakpoint: remove it, the fluid value holds.

- `order`, `row-reverse` or grid placement that changes reading order: undo, stack in DOM order.

- A derived change with no line in `DESIGN.md`: add it as `Derived`.

- A structural change made without asking: revert it, list it as `Needs decision`.
