---
name: inbold-new-page
description: Builds a new page for an inbold project from a wireframe, content doc or brief, using only the project's approved patterns. Use when a page has content but no design.
---

# Build a new page from its content

This skill builds a page nobody drew (mode C) in the system the core pages set. The input gives the content and its order; `DESIGN.md` gives everything else.

- It owns: choosing a pattern per block, composing the page, the next step.

- It does not own: new patterns (a designer, or `inbold-extract-system` once one is drawn), the check (`inbold-verify`).

- Read first: `AGENTS.md` > Inputs and modes, Workflow, Design fidelity > Content; the project's `DESIGN.md`, all of it.

## 1. Read the content

- Take from the input only: the text, its order, its sections, the links, images and numbers. Never its layout or its styling.

- List what is missing: a photo, a figure, where a link goes. Ask for those, in one message.

- Done when every block is listed with its content.

## 2. Choose a pattern per block

- Use `DESIGN.md` > From a wireframe to a page: pick by what the block holds, never by how the wireframe draws it.

- Write the plan before coding, as bullets:
  - block → pattern → why

- Content already on an approved page keeps the pattern and background it has there.

- A block no pattern fits: it is a Known gap. Stop and ask; never draw a new pattern.

## 3. Compose

- The frame from `DESIGN.md` > Layout: nav, hero, sections, the next step, footer.

- Backgrounds follow `DESIGN.md` (e.g. page and band alternate). Never move, merge or split a section to make a rule work; change a background instead.

- Spacing: the base rhythm, then the exceptions (`SP-n`).

- Build with the existing components in `src/components/` and the page on `src/layouts/Base.astro`.

- Done when `pnpm build <name>` passes and the page reads in the source's order.

## 4. Check the composition

- Read the built page against the source, line by line: same words, same order.

- `DESIGN.md` > Do's and Don'ts, for every block.

- Then `inbold-verify` on the page.

## 5. Report

- The plan as built: block → pattern.

- Additions: placeholders, icons a pattern names. Nothing else is added.

- Asked or open: missing content, gaps.

## Before you finish

- A colour, size or spacing not in the tokens: remove it, use the pattern as it is.

- A section, button or divider the source doesn't have: remove it.

- A pattern changed for this page only: undo it, or raise it as a change to the system.

- Lorem ipsum or invented numbers: replace with the source's, or ask.
