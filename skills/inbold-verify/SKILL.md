---
name: inbold-verify
description: Checks a page of an inbold project at every width, zoom and worst-case content, compares it with its design, runs Lighthouse, and writes the report AGENTS.md asks for. Use before calling any page done, and after any layout change.
---

# Verify a page

This skill proves a page works, with screenshots and numbers, and reports in the format `AGENTS.md` > Verify and report sets. It fixes what it finds only when the fix is a constraint; anything else goes back to the skill that owns it.

- It owns: the sweep, the comparison with the frames, worst-case content, keyboard, Lighthouse, the report.

- It hands back: a fidelity gap to `inbold-build-page`, a narrow-width problem to `inbold-derive-responsive`, a missing pattern to a person.

- It never stands in for the person's review in UI debug: a layout nobody reviewed stays `Derived` in `DESIGN.md`, and the report says so.

- Read first: `AGENTS.md` > Verify and report, Responsive > Awkward results, Text overflow and worst-case content.

- Headless only: never open a visible browser window.

## 1. Run the page

- `pnpm build <name>`, then `pnpm preview <name>` (or `pnpm dev <name>` while working). Note the URL.

- Done when the page loads with no console error.

## 2. Sweep every width

- From the repo root: `pnpm sweep <url> [--paths /,/about] [--long]`.
  - It loads each width fresh (320 to 2560, the `-1` widths, landscape 844×390, 200% zoom), waits for fonts, scrolls down and back, measures sideways overflow and names the elements past the edge.
  - `--long` adds a pass with every text ~40% longer, at 390 and 1280.
  - Screenshots go to `.verify/<time>/<route>/<width>.png`. Exit code 1 means a page scrolls sideways.

- Overflow is a finding. Fix the cause (`AGENTS.md` > Layout and grid), never `overflow-x: hidden` on the root.

## 3. Look at the screenshots

- The sweep finds overflow only. Read every screenshot for the rest (UI debug, `pnpm ui-debug <name>`, shows the same page at a device's popular viewports side by side, scrolled together: a quick way to see one block at every width):
  - `AGENTS.md` > Responsive > Awkward results, one by one
  - clipped text, overlapping parts, a line over ~70 characters, an orphan word
  - Vietnamese diacritics cut at the top of a heading (when the site has Vietnamese)
  - the menu opened, wherever a menu button shows (open it in a scratch script, or say it was not checked)

- A finding names a width and what is seen: "1024: the third card sits alone on its row".

## 4. Compare with the design

- For each core page, put the screenshot at the frame's width beside the frame. Walk block by block: size, gap, type, colour.

- "Gap is 12px, design is 16px" is a finding. Never report a match you did not look at.

## 5. Worst-case content and keyboard

- Worst case (`AGENTS.md` > Text overflow and worst-case content): long German compounds, 0, 1 and many items, a missing image. Use `--long` for length; for CMS fields, a scratch page or the `break-ui` skill.

- Keyboard: Tab through the page in a scratch script; every control shows a ring, nothing is covered by the sticky header, the skip link works.

## 6. Lighthouse

- Mobile and desktop, headless, from the repo root:
  - `npx -y lighthouse <url> --chrome-flags="--headless=new" --output=json --output-path=.verify/lh-mobile.json --quiet`
  - the same with `--preset=desktop` and `lh-desktop.json`

- List, as bullets, each problem that lowers a score and where it comes from (the audit and the element or file).

## 7. Report

- In the order `AGENTS.md` > Verify and report sets:
  1. Fidelity: element · design · built · status
  2. Derived: decisions the design did not draw, `Needs decision` first (from `DESIGN.md`)
  3. Rounded and conflicts
  4. Checks: widths (with the sweep's result), zoom, worst case, keyboard, Lighthouse issues
  5. Unverified: anything not looked at, by name

- Give the screenshot folder's path.

## Before you finish

- A width reported "ok" whose screenshot nobody read: read it, or list it as unverified.

- A fix that hides overflow (`overflow-x: hidden` on the root, `display: none`, a smaller font): undo it, fix the cause.

- A Lighthouse score given with no list of what lowers it: add the list.

- A visible browser window opened: never; use the sweep or a headless script.
