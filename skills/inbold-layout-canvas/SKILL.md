---
name: inbold-layout-canvas
description: Folds the layout changes a person made in the layout canvas (canvas/overrides.json) into the project's system and DESIGN.md, then clears them. Use when someone says they adjusted layouts in the canvas, or when a project's overrides.css is not empty.
---

# Fold canvas changes into the system

The layout canvas (`tools/canvas`, at `/__canvas` on a project's dev server) lets a person adjust a pattern's layout for one breakpoint range and see it live. It saves to two files in the project:

- `canvas/overrides.json`: the changes, one rule per pattern, range and node, with the person's note.

- `src/styles/overrides.css`: the same rules as CSS, in the `overrides` layer, so the site shows them at once.

Those files are a staging area. This skill turns them into the system: the change goes into the pattern's own CSS and into `DESIGN.md`, then the overrides are cleared.

- It owns: reading the overrides, moving each into the pattern's CSS, the `DESIGN.md` lines, clearing the overrides.

- It does not own: deciding a layout (the person did that in the canvas), checking it (`inbold-verify`).

- Read first: the repo's `AGENTS.md` (Responsive, Layout and grid, Spacing) and the project's `DESIGN.md` (Layout behavior, Patterns, Decisions).

## How to read a rule

- `pattern`: the pattern's name, as on its root's `data-pattern`.

- `range`: where it applies:
  - `mobile`: up to 767
  - `tablet`: 768–1023
  - `tablet-wide`: 1024–1279
  - `tablet-all`: 768–1279
  - `desktop`: 1280 and up

- `target`: the node inside the pattern, as a selector inside `@scope ([data-pattern='…']) to (:scope [data-pattern])`. Empty means the pattern's root. A class names every item of that kind (`.value-card` is all the cards).

- `props`: the CSS the person chose. Spacing values are tokens (`var(--band-y)`) or steps (`24px`); sizes are free values (`50%`, `40ch`, `320px`, `auto`).

- `flags`: a flagged rule is a question for a designer, never folded silently:
  - `order` or `hidden`: AGENTS.md forbids reordering and hiding content unless a designed frame draws it
  - `fixed-size`: a `width` or `height` in px or rem. AGENTS.md forbids it on a box of text: fold it as `max-width` or `min-height`, or ask

- `note`: why, in the person's words.

## 1. Read

- Read `canvas/overrides.json` and the person's notes. List every rule, as bullets:
  - pattern · range · node · what changes · note · flags

- Open the canvas (`pnpm dev <name>`, then `/__canvas`) or run `pnpm sweep` at each rule's range, to see what the person saw.

- Measure each rule on every page that holds its pattern, at both ends of its range, with the overrides on and off (delete the `overrides` layer's rules in the page to see it off). Screenshots side by side.

- Done when every rule is listed and seen.

## 2. Check each rule against the system

- Against `AGENTS.md`:
  - a column span that leaves a part off whole columns, or a row count that does not divide the range's columns (8 on tablet, 4 on mobile): ask
  - a spacing value outside the tokens and steps: ask
  - `order` or `hidden`: ask, unless `DESIGN.md` or a frame already draws it
  - `fixed-size` on a part that holds text: ask, or propose `max-width` / `min-height`
  - an aspect ratio outside the project's set (`DESIGN.md`, Shape and imagery): ask

- Against `DESIGN.md`: a rule that contradicts a `Designed` or `Approved` line: ask which one wins.

- A rule with no note whose reason is not obvious: ask for the reason, it goes into Decisions.

- What the measurement shows:
  - no effect on any page (`flex-direction` on a grid, `width: 100%` on a block already that wide, `height: 100%` in an auto-height parent): drop it, list it in Decisions as dropped
  - an effect on another instance the person did not look at (a `margin-block-start: auto` that works inside one split glues the same pattern to its neighbour on another page): scope it to the instance it was meant for
  - a side effect the person did not ask for (`justify-items: center` on a column shrinks its `<hr>` to nothing): fold the intent without it
  - an intent the values do not reach (`margin: auto` in a column with no free height, so nothing moves): ask what was meant, propose the rule that reaches it
  - an off-grid inset (`padding-inline: 80px` on a section): propose the columns it is closest to, ask
  - text past its measure (count the characters on the longest line): ask, AGENTS.md's measure is a MUST

## 3. Fold

- Move each rule into the pattern's own CSS, at the media query of its range (mobile first, the project's custom media: `--tablet`, `--tablet-wide`, `--desktop`):
  - Foreman-style projects (the system copied from another repo): the project's `src/styles/patterns.css`, in the `patterns` layer over the copy. Never the copy itself, never the other repo: say in the report that it waits for the system's own repo
  - template projects: `src/styles/patterns/<pattern>.css`

- Write the rule with the pattern's own classes, not the canvas's `@scope` form, unless the pattern has no class of its own for that node.

- A rule that holds for several patterns (the same change on every split, every row of cards) is a system rule: put it once where those patterns share it, and say so.

## 4. Record in DESIGN.md

- `Patterns`: update the pattern's Responsive line (its tablet or mobile part) with the new behaviour, tagged `Canvas` (a person decided it in the canvas), with the date.

- `Decisions`: one line per rule: date · "not X, use Y" · the note as Why · the person.

- A flagged rule that a designer accepted: say so in its line (for example "reordered: the Figma Mobile frame draws it").

## 5. Clear and check

- Empty the overrides: `canvas/overrides.json` to `{ "version": 1, "rules": [] }` and `src/styles/overrides.css` to its header (or open the canvas, Remove each change, Save).

- `pnpm build <name>`, then `pnpm sweep` at each rule's range: the page looks as it did with the overrides. A difference is a finding.

- Report:
  - folded: rule → file and line → DESIGN.md line
  - asked: rules waiting for an answer (they stay in the overrides)
  - checks: widths swept, unverified

## Before you finish

- A rule folded with `order` or `display: none` and no designer's yes: put it back in the overrides, ask.

- A canvas `@scope` block copied as-is into the system when the pattern has a class for the node: rewrite it with the class.

- A changed layout with no Responsive line on its pattern in DESIGN.md: add it, tagged `Canvas`.

- Overrides left in place after folding: clear them, or the rule exists twice.
