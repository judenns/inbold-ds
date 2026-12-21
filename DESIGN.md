---
# DESIGN.md template (inbold). Copy into a project as DESIGN.md and fill every {{…}}.
# Values come from the core pages' Figma variables or the Labs tools, never typed by eye.
# Delete this comment block in the project's copy.
name: "{{Project}} design system"
description: "The design system of the {{Project}} site, for building its pages."
colors:
  "txt-default": "{{hex}}"
  "txt-strong": "{{hex}}"
  "txt-muted": "{{hex}}"
  "txt-brand": "{{hex}}"
  "txt-on-brand": "{{hex}}"
  "bg-default": "{{hex}}"
  "bg-white": "{{hex}}"
  "bg-muted": "{{hex}}"
  "bg-brand": "{{hex}}"
  "bg-brand-strong": "{{hex}}"
  "bg-brand-muted": "{{hex}}"
  "bg-brand-hover": "{{hex}}"
  "bd-default": "{{hex}}"
  "bd-strong": "{{hex}}"
  "bd-brand": "{{hex}}"
typography:
  # One entry per role, at the desktop design width.
  "display": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 400, lineHeight: 1, letterSpacing: "{{em}}" }
  "h1": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 500, lineHeight: 1.1, letterSpacing: "{{em}}" }
  "h2": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 500, lineHeight: 1.1, letterSpacing: "{{em}}" }
  "h3": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 500, lineHeight: 1.2, letterSpacing: "{{em}}" }
  "h4": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 500, lineHeight: 1.2, letterSpacing: "{{em}}" }
  "h5": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 500, lineHeight: 1.3, letterSpacing: "{{em}}" }
  "h6": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 500, lineHeight: 1.4, letterSpacing: "{{em}}" }
  "lg": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 400, lineHeight: 1.4, letterSpacing: "0em" }
  "base": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 400, lineHeight: 1.5, letterSpacing: "0em" }
  "sm": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 400, lineHeight: 1.4, letterSpacing: "0em" }
  "label": { fontFamily: "{{family}}", fontSize: "{{px}}", fontWeight: 500, lineHeight: 1, letterSpacing: "0.05em" }
rounded:
  none: 0px
  "{{name}}": "{{px}}"
spacing:
  margin-mobile: "{{px}}"
  gutter-mobile: "{{px}}"
  margin-tablet: "{{px}}"
  gutter-tablet: "{{px}}"
  margin-desktop: "{{px}}"
  gutter-desktop: "{{px}}"
  container-max: "{{px}}"
  section-gap: "{{px}}"
  section-gap-mobile: "{{px}}"
  band-y: "{{px}}"
  band-y-mobile: "{{px}}"
  head-gap: "{{px}}"
  head-gap-mobile: "{{px}}"
  subsection-gap: "{{px}}"
  subsection-gap-mobile: "{{px}}"
---

<!-- How to fill this file
- This file holds only this project's values and rules. Rules for every inbold site are in AGENTS.md; never repeat them here.
- Every line names a token, a class or a value.
- Delete these comments in the project's copy. -->

# {{Project}} design system

- Client: {{who they are, what the site does}}

- Character: {{three to five words}}

- Mode: {{A, desktop + mobile / B, desktop only}}

- Design widths: mobile {{390}}, desktop {{1440}}, wide {{1920}}

- Core pages: {{Home: Figma link · Approved}}, {{…}}

- Code: `{{base.css}}`. Fonts: {{family, weights}}.

## Colors

Format: variable · use. Values are in the front matter.

- `--txt-default` · running text
- `--txt-strong` · titles
- `--txt-muted` · captions, secondary text
- `--txt-brand` · links
- `--txt-on-brand` · text on a brand fill or a photo
- `--bg-default` · the page
- `--bg-white` · cards and fields on a band
- `--bg-muted` · a band
- `--bg-brand` · {{a primary button}}
- `--bg-brand-strong` · {{…}}
- `--bg-brand-muted` · {{…}}
- `--bg-brand-hover` · a hovered primary button
- `--bd-default` · dividers, a card's edge
- `--bd-strong` · a field's edge
- `--bd-brand` · focus ring, error

Ramps: neutral {{name}} 50–950; brand {{name}} 50–950, anchor {{hex}} on 700.

Outside the tokens (photo shades, a translucent nav): {{value · where}}

Contrast, every pair the pages use: {{`--txt-default` on `--bg-default`: x:1}}, {{…}}

## Typography

- Family: {{family}} ({{weights}}), fallback {{metric-matched fallback}}.

- Roles, size at mobile / desktop / wide:
  - `display` · {{}} / {{}} / {{}}
  - `h1` · {{}} / {{}} / {{}}
  - `h2` · {{}} / {{}} / {{}}
  - `h3` · {{}} / {{}} / {{}}
  - `h4` · {{}} / {{}} / {{}}
  - `h5` · {{}} / {{}} / {{}}
  - `h6` · {{}} / {{}} / {{}}
  - `lg` · {{}} / {{}} / {{}}
  - `base` · {{}} / {{}} / {{}}
  - `sm` · {{}} / {{}} / {{}}
  - `label` · {{}} / {{}} / {{}}

## Layout and spacing

- Container: `{{.site-container}}`, content at most {{max}}px. Grid: `{{.site-grid}}`.

- Grid: mobile 4 columns, tablet 8, desktop 12. Margins and gutters are in the front matter.

- Section spacing, desktop / mobile: `--section-gap` {{}} / {{}}, `--band-y` {{}} / {{}}, `--head-gap` {{}} / {{}}, `--subsection-gap` {{}} / {{}}

- Spacing exceptions: {{SP-1 …}} / none

## Layout behavior

How a layout responds, and what may be adjusted per range (by an agent, or by a person in the layout canvas at `/__canvas`).

- Ranges: mobile up to 767 · tablet 768–1023 · tablet wide 1024–1279 · desktop 1280 and up. {{Project-specific: e.g. two blocks side by side from tablet wide}}

- Every pattern's root carries `data-pattern="P-NAME"`: the canvas and the agents find patterns by it.

- Per range, a pattern may change: its row count (dividing the range's columns), the column span of its parts, gaps, padding and section spacing (tokens and steps only), alignment, a part's size (a share of its container, a `ch` measure, a minimum or maximum, a ratio from the project's set).

- A fixed width or height is checked before it stays: never on a box of text (`max-width` and `min-height` instead). The canvas flags it.

- Never per range without a designer: reading order, hiding content. The canvas flags both.

- Each pattern's Responsive line says where each range's layout comes from: `Designed` (a frame draws it), `Derived` (an agent worked it out), `Canvas` (a person set it in the canvas), `Approved` (a designer checked a derived line).

- Canvas changes live in `canvas/overrides.json` until an agent folds them into the pattern's CSS and its Responsive line (skill `inbold-layout-canvas`).

## Shape and imagery

- Corners: {{…}}

- Shadows: {{…}}

- Photo ratios: {{3:2, 16:9, 4:5, …}}

- Icons: {{set}}, {{1.5}} stroke.

## Patterns

Added as the core pages are built, one entry per pattern:

<!--
- P-NAME (the page it comes from)
  - What: its columns, its parts
  - Use for: … / Not for: …
  - Responsive: tablet …, tablet wide …, mobile … (Designed / Derived / Canvas / Approved)
  - Markup: the classes, in one line of HTML
-->

- {{P-NAME}}: {{…}}

## Known gaps

Stop and ask before building any of these.

- {{pages, states or parts with no design yet}}

## Decisions

Format: date · rule · why · decided by (or `inferred`)

- {{YYYY-MM-DD}} · {{not X, use Y}} · {{why}} · {{name}}
