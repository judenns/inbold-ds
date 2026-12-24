# AGENTS.md

Guideline for building websites at inbold. Load it before building a page from a core design, deriving a missing breakpoint, generating a new page, or reviewing one.

## About this file

- Purpose: websites built from designed core pages (desktop only, or desktop and mobile). The agent:
  - builds the core pages faithfully
  - derives the breakpoints the design does not provied
  - builds new pages in the same system

- Two files:
  - `AGENTS.md` (this file): what is true for every inbold project
  - `DESIGN.md`: one project's system (tokens, type, grid, spacing, patterns, gaps, decisions). Every project has one, made from the `DESIGN.md` template in this repo
  - Read both before any UI work

- Which wins:
  - a `MUST` / `NEVER` here (accessibility, contrast, quality floors) beats `DESIGN.md`
  - `DESIGN.md` beats a `SHOULD` or a default value here
  - inside `DESIGN.md`: approved page > spacing exception > pattern > base token

- Framework-agnostic: Astro, React, Webflow, Framer, Hydrogen or vanilla HTML/CSS. Tokens are CSS custom properties. Astro is used for our own demos.

- Levels:
  - `MUST`: hard rule. Never break it; if you do, say why
  - `SHOULD`: do it unless there is a concrete reason not to
  - `NEVER`: never do this

- New rules are written as "not X, use Y", with exceptions listed. "Avoid" and "prefer" get applied literally and flag everything.

## Inputs and modes

- Mode A, desktop + mobile: build both as drawn; derive tablet (and wide, if not drawn)

- Mode B, desktop only: build desktop as drawn; derive tablet and mobile (see Responsive > Deriving a breakpoint)

- Mode C, new page from a wireframe, content doc or brief: build it from `DESIGN.md`'s patterns; take content and section order from wireframe, never its layout

- MUST: Frames that show the same thing at different widths are one component at several breakpoints, never create additonal component that doing the same thing

- MUST: Ask only for facts you were not given (a photo, a number, a link target, a missing state). Decide everything else from `DESIGN.md` and this file.

- MUST: A need listed under Known gaps in `DESIGN.md`, or one no pattern covers, stops the work: ask. Never fill a gap with a guess.

- MUST: Structural decisions need designer decision: the mobile nav pattern, a table turned into cards, a carousel instead of a grid, a new wide-screen composition. Propose one and mark it `Needs decision`.

## Workflow: build a page

1. Read the system: the project's `DESIGN.md`. No `DESIGN.md` yet: stop, extract one from the core pages (tokens, type, grid, spacing, patterns) and get it approved.
   - Done when you can name the tokens, the type roles, the grid and every pattern.

2. Read the design: Figma first (see Design fidelity). An image only when there is no file, and then ask for the file.
   - Done when every block has its measurements and assets.

3. Give each block a pattern from `DESIGN.md`, by what its content is, never by how it is drawn. Name the pattern you picked.
   - Done when no block is unnamed.

4. Compose the frame (nav, hero, sections, next step, footer), then the grid columns, then spacing: base rhythm first, then exceptions.

5. Responsive: build mobile first; follow the drawn frames, derive the rest.

6. Review: a person looks at the page in UI debug (`pnpm ui-debug <name>`, every device at its popular viewports, as layout alone: greys, no motion, no hover) and says what to change. Each change goes into the pattern, never the page.

7. Verify at every width (see Verify and report), fix, verify again.

8. Report in the format below. Anything not looked at is reported as `unverified`.

- MUST: A fix goes into the system (a token, a pattern's code, `DESIGN.md`), never into one page.

- MUST: When corrected on something no rule covers, or when you make the same mistake twice, add the rule to `DESIGN.md` (Decisions) in the same change and say so in the reply.

## Skills

The workflow above, step by step, in `skills/<name>/SKILL.md` (also linked in `.claude/skills/`). A tool that does not load skills reads the file before the task.

- `inbold-extract-system`: core pages (Figma) → the project's `DESIGN.md`, `tokens.css` and patterns. Run first on a new site.

- `inbold-build-page`: a page → code. From its design (Figma, modes A and B), faithful to it; or from a wireframe, content doc or brief (mode C), on the approved patterns.

- `inbold-derive-responsive`: the breakpoints the design does not draw, recorded in `DESIGN.md` as `Derived` or `Needs decision`; then the changes a person asks for in review, recorded as `Approved`.

- `inbold-verify`: sweep (`pnpm sweep <url>`), design comparison, worst-case content, keyboard, Lighthouse, the report. Run before calling any page done.

- Order for a new site: extract-system → build-page (each core page) → derive-responsive → review in UI debug → verify. Then build-page → review → verify for every other page.

## Design fidelity

### Reading a design

- MUST: Read values from the file, never from a screenshot. The screenshot is what you compare against, never an asset or a source of sizes.

- MUST: Trust order in Figma:
  - variable names over raw hex
  - auto layout gap and padding over absolute x/y
  - Code Connect over name matching
  - downloaded assets over Figma URLs (they expire)

- MUST: From an image only, sizes are ratios to the capture: state the scale you assumed and treat every measurement as an estimate.

- MUST: Export real assets (SVG icons and logos, photos at 2×). Never redraw, crop, squash or recolour a logo; set its width, never its height too.

### Mapping a value to the system

- Every value becomes a token:
  - bound to a variable, or equal to a token: that token
  - anything else (no token, off-palette colour, off-grid margin): the nearest token, reported as `rounded`

- MUST: Stop and ask if rounding moves a size or gap more than 2px, or a colour to another step.

- NEVER: A new token, arbitrary value or one-off class to hit a number. A one-off group is plain markup on existing tokens.

- MUST: At the frame's width, each block's size and gaps match the frame within 2px.

### Content

- MUST: Keep the supplied copy word for word, in its order, in its sections. Read the built page against the source line by line.

- NEVER: Add sections, buttons, dividers or decoration the source doesn't have. Photos, placeholders and icons named by a pattern are the only additions.

- MUST: A missing photo becomes a placeholder in its pattern's shape and ratio, never dropped.

- NEVER: Lorem ipsum in a delivered page. Use real copy and real item counts; ask when there is none.

## Layout and grid

- MUST: Every section's content sits in one container class (margins, max content width); columns in one grid class. Values in `DESIGN.md`.

- MUST: Every pattern's root carries `data-pattern="P-NAME"`, the name `DESIGN.md` gives it. UI debug's sync scroll and the agents find patterns by it.

- MUST: Every part starts on a column and ends on one, at every breakpoint.

- MUST: Photos and backgrounds run to the window's edges; text and controls stay inside the margins.

- MUST: A row's item count divides the columns, so each item takes whole columns:
  - desktop (12): 2, 3, 4 or 6 a row
  - tablet (8): 2 or 4, if there are 3 cards because of layout issue, move the cards to new row
  - mobile (4): 1 or 2
  - a count that leaves one item beside an empty half goes 1 a row, or its last item full width

- MUST: A column holds its longest unbroken string (email, phone, long name) at the narrowest width of its range (check 768, 1024, 1280).

- MUST: Long-form text is held by its measure: at most ~70-75 characters a line (`max-width` in `ch`, about `60ch`–`66ch`), centred on the grid.

- MUST: Visual order is DOM order. NEVER `order`, `row-reverse` or grid placement to rearrange content. Exception: a reorder a designed mobile frame draws, set by the pattern.

- MUST: `width: 100%`, never `100vw` (it includes the scrollbar).

- MUST: No sideways scroll at any width. Fix the cause; NEVER `overflow-x: hidden` on `html`/`body`.

- MUST: Respect safe areas: `env(safe-area-inset-*, 0px)` and `viewport-fit=cover` in the viewport meta (without it the insets are 0).

- SHOULD: Optical alignment; adjust ±1px when perception beats geometry.

- SHOULD: Flex/grid over JS measurement.

- SHOULD: Logical properties (`margin-inline-start`, `padding-block-end`, `text-align: start`); consider RTL early.

## Spacing

- MUST: Section spacing uses semantic tokens, never a typed number. Defaults (desktop / mobile, project values in `DESIGN.md`):
  - `--section-gap`, above and below a section on the page: 120–160 / 64–80
  - `--band-y`, inside a tinted band, top and bottom: 96–120 / 64–80
  - `--head-gap`, a section's head to its body: 64–100 / 40–60
  - `--subsection-gap`, a block under a section's text, a divider between blocks: 80–100 / 48–60

- MUST: Two page sections in a row share one `--section-gap` (the second has no top padding).

- MUST: Section tokens are fluid: fixed from desktop up, shrinking to the mobile value at the mobile design width (`clamp()`). Never set them per breakpoint by hand.

- MUST: Inside a part, only the step scale 4, 8, 12, 16, 20, 24, 32, 40 (48, 64 where `DESIGN.md` adds them):
  - 4–12 for pieces of one unit (a label and its value)
  - 16 inside a small part
  - 20–40 between groups

- MUST: A part's own measured sizes (a field's padding, a nav link's) belong to that part; never copy them into a new one.

- SHOULD: Spacing repeated across patterns becomes a semantic token.

## Responsive

### Breakpoints and widths

- MUST: Breakpoints come from the content, not device presets. Default ranges:
  - mobile: below `48rem` (768)
  - tablet: `48rem`–`80rem` (768–1279)
  - desktop: `80rem` (1280) and up
  - wide: from the design's wide width (often 1920)
  - `DESIGN.md` names the design widths (e.g. mobile 390, desktop 1440, wide 1920)

- MUST: Media queries in `rem` (`@media (min-width: 48rem)`).

- MUST: Mobile first: base styles for mobile, `min-width` queries up.

- SHOULD: Components adapt to their container (container queries). Keep the expanded layout until it stops fitting, then collapse. Test the smallest and largest sizes first.

### Deriving a breakpoint (mode B, and tablet in mode A)

Repair in this order, stop at the first step that works:

1. Let text wrap, cap a width (`max-width`, `ch`), let a track shrink (`minmax(0, 1fr)`).

2. Keep blocks side by side while they fit (two blocks stay 4 + 4 of 8 columns from about `64rem` / 1024).

3. Reduce the row count to one that divides the columns.

4. Stack in DOM order; an image keeps its ratio, or takes the pattern's stacked ratio.

5. Reuse a pattern the design draws at another width or on another page.

6. Anything else (nav, tables, carousels, a new composition): `Needs decision`.

- MUST: Type, margins and section spacing scale by themselves between design widths; never re-set a size per breakpoint.

- MUST: Text keeps its measure when it stacks: a paragraph stops at its `ch` cap across the tablet width.

- MUST: No image across the page in a list: an odd count that falls to one a row becomes rows (image beside text).

- MUST: What a part hides on a phone stays on tablet unless the part says so.

- SHOULD: A row that becomes a horizontal scroller on mobile:
  - shows a 16–32px peek of the next item
  - uses native `scroll-snap-type: x mandatory`
  - has buttons or visible overflow as an alternative to swiping

- NEVER: Fix a narrow layout by shrinking text, `zoom` / `transform: scale()`, `display: none` on content, or a breakpoint at one device's width.

### Awkward results (each one is a finding)

- A lone last card in a grid row

- One word per line; an orphan word at the end of a heading or paragraph

- A heading that fills most of a phone screen (still at its desktop size)

- A button stretched across a desktop window; a full-width mobile button not inset by the margin

- Sticky bars taking about a third of a phone's height

- Side padding taking about a third of a phone's width

- One column of oversized cards at tablet width

- An image pushing everything below the fold

- A label/value gap that grows with the viewport

- Text centred at one width and start-aligned at the next

## Typography

- MUST: Type is a set of roles: `display`, `h1`–`h6`, `lg`, `base`, `sm`, `label`. Each sets size (at every width), line height, tracking and weight. Use the role (tag or `.text-<role>`), never a font size in a component.

- MUST: Each body size has a default (400) and a bold (500/600/700) weight. Weights 100–300 only at 28px and up.

- MUST: Sizes in `rem`, letter-spacing in `em`, line height unitless.

- MUST: Fluid type between the mobile and desktop design widths (`clamp()`), whole px at 375, 768, 1024, 1280, 1440, 1920.

- MUST: Headings (`display`, `h1`–`h3`) scale with the layout from desktop to wide, so they break into the same lines as the design. Reading roles (`h4` down, `lg`, `base`, `sm`, `label`) never shrink to keep a proportion.

- MUST: Body text at least 16px on mobile; `sm` for labels and captions only; nothing under 12px.

- NEVER: A smaller role to make text fit. Give it more columns or a second line.

- MUST: Tracking:
  - headings 24px and up: tighter, −0.01 to −0.04em (per the design)
  - uppercase labels 14px and under: about +0.05em
  - body: 0

- SHOULD: Line height:
  - display and `h1`: 1–1.1
  - headings: 1.1–1.3
  - body: 1.4–1.6
  - anything that can wrap to 3+ lines: at least 1.4

- MUST: Vietnamese and other stacked diacritics: a heading with line height under 1.2 never clips its box (`overflow: hidden`, `line-clamp`, tight `background-clip: text`). Test with `Ẩ Ỗ Ữ Ỷ`.

- SHOULD: No orphan in a title, paragraph, list item or quote at any width:
  - titles, captions, short text: `text-wrap: balance`
  - paragraphs: `text-wrap: pretty`
  - NEVER fix a break with `<br>`, `&nbsp;` or a width set for one viewport

- MUST: `font-variant-numeric: tabular-nums` for numbers that change in place or are compared in columns.

- MUST: Load every face the design uses (no synthesised bold or italic).

- MUST: A metric-matched fallback font (`size-adjust`, `ascent-override`), generated from the font files, never guessed.

- SHOULD: Curly quotes (“ ”), the `…` character, non-breaking spaces in `10&nbsp;MB`, `⌘&nbsp;K` and brand names.

- SHOULD: Kerning is on by default; `font-kerning: none` is never a fix.

## Color and tokens

- MUST: Two layers:
  - primitives: each ramp has 11 steps, 50–950 (usually one neutral, one brand); the picked brand colour sits exactly on its anchor step (700 by default)
  - semantics: point at primitives and say when to use them
  - components use semantics only

- MUST: Semantic names, the same in Figma and CSS (`text/` = `--txt-`, `bg/` = `--bg-`, `border/` = `--bd-`):
  - text: `default` (running text), `strong` (headings), `muted` (secondary, small), `brand`, `brand-strong`, `brand-muted`, `on-brand` (on a brand fill or photo)
  - bg: `default` (the page), `white`, `muted` (a band), `brand`, `brand-strong`, `brand-muted`, `brand-hover` (hover fill)
  - border: `default` (dividers, card edges), `strong` (a field's edge), `muted`, `brand` (focus ring on light, error, active)
  - a project adds a role only in `DESIGN.md`, with its use

- MUST: Text steps are defaults, not rules: `text/default` starts at neutral 700, `text/strong` at 900 or 950 (or black). A text colour passes 4.5:1 on every background it sits on, `text/muted` included; move it a step darker only if it misses.

- MUST: Contrast per WCAG 2.x:
  - normal text 4.5:1
  - large text (24px, or 18.66px bold) 3:1
  - a control's edge, a focus ring 3:1
  - `DESIGN.md` lists every pair the pages use with its ratio

- SHOULD: APCA as an extra perceptual check, never a substitute.

- MUST: Never quietly darken the brand. A brand colour that fails with white text stays on its step; the fill uses a darker step, or the text changes.

- MUST: Text on a photo or video is measured where the image is brightest (a video's brightest frame); a shade under it keeps 4.5:1 there.

- NEVER: A hex, `rgb()` or primitive (`--brand-700`) in a component. Exceptions only as listed in `DESIGN.md` (photo shades, a translucent nav).

- MUST: A hover or state adds no colour of its own; it uses a named token (`bg/brand-hover`, `border/brand`).

- MUST: Never colour alone for status: an error has words, the current page has an underline and `aria-current`.

- MUST: Increase contrast on `:hover`, `:active`, `:focus`.

- MUST: Charts use colour-blind-friendly palettes.

- SHOULD: Tint borders, shadows and neutrals toward the brand hue (chroma 0.005–0.02), one hue across the ramp. An image's hairline stays pure black or white.

- SHOULD: Gradients interpolate `in oklab`.

- SHOULD: Match browser UI (scrollbars, form controls, `theme-color`) to the background; respect `prefers-contrast` and `forced-colors`.

## Shape, imagery and icons

- SHOULD: Layered shadows (ambient + direct); crisp edges with semi-transparent borders. Under a shadow ring, keep `border: 1px solid transparent` (forced-colors mode drops shadows).

- SHOULD: Nested radii are concentric: outer = inner + padding (+ border). Past 24px of padding, treat the layers as separate surfaces.

- MUST: Image ratios are a fixed set per project (`DESIGN.md`). A photo fills its frame (`object-fit: cover`), never stretched. A photo with faces crops from the top.

- SHOULD: A photo on a light surface has a 1px hairline inside its edge (black at 10%), on the frame, never on a zooming image.

- MUST: `width`, `height` and `alt` on every `<img>`; `width`/`height` on inline SVG; `aspect-ratio` on video and iframes. Decorative images `alt=""`.

- MUST: Interface icons:
  - from one set
  - one stroke weight on screen at every size (`vector-effect: non-scaling-stroke`)
  - `currentColor`
  - 1–1.25em beside text
  - stroke matches text weight: 1.5px for 400, 2px for 500–600

- NEVER: Scale an icon up to make it look bolder.

## Motion

- MUST: Easing tokens, never a made-up curve:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`: enter, press, opening
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`: moving across the screen
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`: drawer, sheet
  - `ease`: a colour on its own
  - `--ease-hover: cubic-bezier(0.215, 0.61, 0.355, 1)`: a hover fill that crosses a button or a card, a link's underline
  - `linear`: a progress fill, a marquee
  - NEVER `ease-in` on UI

- MUST: Durations:
  - press: 100–160ms
  - hover, colour: 150ms; a fill that crosses its part 260ms (a button) or 360ms (a card), out in 200 or 280; an underline that crosses once as a card, one that leaves and comes in again 500ms, out in 380 (a photo's zoom too)
  - tooltip: 125–200ms
  - dropdown: 150–250ms
  - menu, modal, drawer: 200–500ms
  - everything else in UI: under 300ms
  - an exit is shorter than its enter

- MUST: Press feedback on buttons: `:active { transform: scale(0.96–0.98) }` on `--ease-out`. Never on a disabled button, a link in text or a card.

- MUST: Hover only on devices that hover: `@media (hover: hover) and (pointer: fine)`. What hover reveals also shows on focus, and without hover on touch.

- MUST: Only links and controls react to hover. A card or photo without a link has no hover and no pointer cursor.

- MUST: Animate `transform`, `opacity`, `clip-path`, `filter`. A measured `height` is allowed for an accordion. NEVER `top`, `left`, `width` or padding.

- NEVER: `transition: all`. Each part declares its `transition` once, listing every property it animates.

- MUST: Entrances never start from `scale(0)`; use `scale(0.95)` + `opacity: 0`.

- MUST: `transform-origin` where the motion physically starts (a popover from its trigger). SVG transforms on a `<g>` with `transform-box: fill-box`.

- MUST: States use transitions (they interrupt and reverse); keyframes only for one-time entrances. Exception: a hover fill that moves on (in from the start, out at the end) cannot reverse; it finishes its way, then follows the pointer. Test it with the pointer going in and out fast.

- MUST: State changes on the click, never when an animation ends. An overlay gets `pointer-events: none` as soon as it starts closing.

- MUST: Scroll motion only where `DESIGN.md` asks for it. When used:
  - once per element, never replays
  - one entrance per container (never the parent and a stagger of its children)
  - 500–600ms, 8–12px of travel or a `clip-path` reveal
  - NEVER a fade-up on every section, never on body text

- MUST: Content is visible without JS and under reduced motion: a reveal's hidden start state is set only by the script that runs it.

- SHOULD: Hero entrance:
  - each element has a role: lead, support, decoration, static
  - steps 100–150ms apart on 0.5–0.6s entrances, `animation-fill-mode: both`
  - exits happen at once, never a reverse stagger

- MUST: `prefers-reduced-motion: reduce` means fewer and gentler, not forced to zero:
  - keep opacity and colour
  - drop movement, scale and parallax
  - a group fades together, no delays
  - autoplay video shows its still

- MUST: Autoplay motion over 5s alongside other content has pause, stop or hide controls (WCAG 2.2.2). Autoplay only for muted, non-essential loops. An idle loop runs once on an element that stays on screen.

- SHOULD: CSS (`@starting-style`, transitions) > Web Animations API > JS libraries. GSAP (and Webflow Interactions) run on the main thread: keep them off busy moments.

- SHOULD: `scroll-behavior: smooth` only inside `prefers-reduced-motion: no-preference`.

## Interactions

### Keyboard and focus

- MUST: Full keyboard support per [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/); manage focus (trap, move, return) per its patterns.

- MUST: Visible focus ring on `:focus-visible`:
  - 2px outline, offset 2–3px
  - `border/brand` on light, white on brand or a photo
  - group with `:focus-within`

- MUST: Sticky and fixed elements never cover focus: `scroll-padding-block-start` on the scroller, equal to the sticky header's height (not `scroll-margin-top` on each heading; never both).

- MUST: The ring shows from the keyboard only. Browsers match `:focus-visible` on a mouse click into `<input>` and `<select>`: mark a pointer press (`data-pointer` on `<html>`, cleared by a key that moves focus) and drop the ring then. A clicked field shows focus by its edge colour.

- NEVER: `outline: none` without a visible replacement.

### Targets and input

- MUST: Hit target at least 24×24px (WCAG 2.5.8); 44×44 on touch.

- MUST: Mobile `<input>` font-size at least 16px (prevents iOS zoom).

- NEVER: Disable browser zoom (`user-scalable=no`, `maximum-scale=1`).

- MUST: `touch-action: manipulation` on controls.

- SHOULD: `-webkit-tap-highlight-color: transparent`, and every tappable element has its own `:active` state.

- SHOULD: `user-select: none` and `-webkit-touch-callout: none` on buttons and controls, never on `body`.

### Buttons, links and controls

- MUST: Buttons and links stay on one line from desktop up (`white-space: nowrap`):
  - size the column to hold the label; never a smaller role or a shorter label
  - the row of buttons wraps (`flex-wrap`), each button `max-width: 100%`
  - `overflow-wrap: anywhere` only as a phone's last resort

- MUST: A button's width comes from its label (`min-width`, never a fixed width). Translations run 30–40% longer.

- MUST: Buttons and inputs match height. More heights are named variants of one component (small, base, large: `.btn-sm`, `.btn`, `.btn-lg`), at most 3: never a new component, nor a height set by its place (`.form .btn`). A field and a button on one line share one height.

- MUST: Navigation uses `<a>` (Cmd/Ctrl/middle-click work). NEVER `<div onClick>` for navigation.

- MUST: If it looks clickable, it is clickable; if it isn't, it doesn't look it (an eyebrow is never link-coloured).

- MUST: Every control has a hover, a press and a keyboard focus, each visible on its own.

- SHOULD: Buttons start with a verb or name their destination; links name where they go, never "Click here".

### Forms

- MUST: A label above every field, joined by `for`. A placeholder is an example, never the label, and ends with `…`.

- MUST: `autocomplete`, a meaningful `name`, the right `type` and `inputmode`.

- SHOULD: No spellcheck on emails, codes and usernames.

- MUST: Accept free text, validate after. Style errors with `:user-invalid`, never `:invalid`. Allow an incomplete submit so validation can show.

- MUST: Errors inline under the field, in words, joined by `aria-describedby`. On submit, focus moves to the first error.

- MUST: Enter submits the focused input; in a `<textarea>`, ⌘/Ctrl+Enter submits.

- MUST: Submit stays enabled until the request starts, then is disabled with a spinner and keeps its label (stack both labels in one grid cell so the width doesn't jump).

- MUST: Trim values. NEVER block paste. Works with password managers and 2FA; codes can be pasted.

- MUST: No dead zones on checkboxes and radios: label and control are one hit target.

- MUST: Design the sent state and the error state of every form.

### Feedback

- MUST: Confirm destructive actions or offer an Undo window.

- MUST: Polite `aria-live` for status messages and inline validation; `role="alert"` for blocking errors.

- SHOULD: `…` on options that open a follow-up ("Rename…") and on loading states ("Loading…").

- SHOULD: Inline help first, tooltips last. A tooltip waits before its first show; its peers then show at once, with no animation.

- MUST: `overscroll-behavior: contain` in modals, drawers and menus.

- MUST: Drag, swipe and pinch have a click and keyboard alternative unless essential.

## Content and accessibility

- MUST: `<html lang>`; landmarks (`header`, `nav`, `main`, `footer`); a "Skip to content" link; one `h1` per page; no skipped heading levels.

- MUST: `<title>` matches the page; each page has a meta description and a social image.

- MUST: Native semantics (`button`, `a`, `label`, `table`, `dialog`, `details`, `popover`) before ARIA.

- MUST: Accurate accessible names:
  - icon-only buttons have an `aria-label`
  - decorative elements are `aria-hidden`
  - decorative overlays (a hero's shade) also get `pointer-events: none`

- MUST: Media has captions, transcripts or descriptions as needed; controls are keyboard-operable; decorative media is hidden from assistive tech.

- MUST: Locale-aware dates, times and numbers (`Intl.DateTimeFormat`, `Intl.NumberFormat`).

- MUST: No dead ends: every page and state offers a next step. Design the empty, sparse, dense and error states of anything filled from a CMS.

- SHOULD: `translate="no"` on brand names, code tokens and identifiers.

### Text overflow and worst-case content

- MUST: Text containers handle short, average and very long content. Wrap by default; truncate or `line-clamp` only where `DESIGN.md` says, per field. NEVER truncate a number.

- MUST: `min-width: 0` on a flex child holding text, `minmax(0, 1fr)` grid tracks, `flex-shrink: 0` on icons.

- MUST: `overflow-wrap: break-word` where a long word, URL, email or ID could escape its box.

- MUST: `max-width` and `min-height`, never a fixed `width` or `height`, on a box of text.

- SHOULD: `white-space: nowrap` on labels and badges where a break looks broken.

- MUST: Test with worst-case content:
  - German compounds (`Benachrichtigungseinstellungen`)
  - copy 40% longer
  - stacked Vietnamese diacritics
  - a 2,000-character description
  - 0, 1 and many items
  - a missing image or field

## Performance and layout shift

- MUST: Preload the LCP image (`fetchpriority="high"`); lazy-load images below the fold; responsive images (`srcset`, `sizes`) in modern formats.

- MUST: No layout shift:
  - explicit image and video dimensions
  - reserved space for embeds
  - cookie and announcement bars as overlays, or rendered with the page
  - a sticky header keeps its in-flow height
  - a carousel takes its tallest slide's height

- MUST: States never move pixels: a transparent border in every state; text that turns bold reserves its bold width (hidden bold copy, `::after { content: attr(data-text) }`).

- SHOULD: `scrollbar-gutter: stable` on `html`.

- SHOULD: Critical fonts `<link rel="preload" as="font">` with `font-display: swap`; `<link rel="preconnect">` for CDN domains.

- SHOULD: `<video autoplay muted loop playsinline>` over animated GIF, with an H.264 MP4 `<source>`, a still `poster`, and the still under reduced motion.

- MUST: Batch layout reads and writes; avoid reflows.

- MUST: Don't animate `box-shadow` (it repaints every frame); animate a shadow layer's opacity. `will-change` only after a measured problem.

- MUST: Profile with throttling (Slow 4G, 4× CPU), extensions disabled.

- SHOULD: Test iOS Safari (Low Power Mode) and macOS Safari. Device emulation misses the toolbars, keyboard and safe areas.

## Mobile browser

- MUST: Viewport meta: `width=device-width, initial-scale=1, viewport-fit=cover`.

- MUST: Full-height hero: `min-height: 100svh` (stable while the toolbar collapses). `100dvh` only for a full-screen menu or overlay. NEVER `100vh` for either.

- MUST: `-webkit-text-size-adjust: 100%`.

- SHOULD: One `<meta name="theme-color">` per colour scheme, matching the header.

- SHOULD: Suppress rubber-band bounce only on fine pointers: `overscroll-behavior: none` on `<html>` inside `@media (pointer: fine)`; keep touch defaults for pull-to-refresh.

## Verify and report

- MUST: Check in headless Chrome or Playwright, never a visible window. Each width loaded fresh, fonts loaded, animations finished or frozen, scrolled to the bottom and back.

- MUST: Widths, both ends of each range:
  - mobile: 375 and 480
  - tablet: 768 and 1279
  - desktop: 1440 and 1920

- MUST: Also check:
  - landscape phone 844×390
  - heights: 844 phone, 1024 tablet, 800 desktop, 1080 at 1920
  - 200% zoom
  - every text about 40% longer
  - worst-case content

- MUST: At each width:
  - `scrollWidth - clientWidth` is 0
  - nothing clipped or overlapping
  - no line over ~70 characters, no orphan
  - the menu opened wherever a menu button shows
  - keyboard Tab through the page

- MUST: Compare each core page with its frame at the frame's width, side by side. "Gap is 12px, design is 16px" is a finding; "feels tight" is not. Never report a match you did not look at.

- MUST: Run Lighthouse (mobile and desktop) on each finished page and list, as bullets, each problem that lowers a score and where it comes from.

- MUST: Report in this order:
  1. Fidelity: each element, design value, built value, status (match, rounded, off by Npx, missing)
  2. Derived: each decision the design did not draw and the rule it came from; `Needs decision` items first
  3. Rounded and conflicts: values mapped to the nearest token; design values the system overruled
  4. Checks: widths, zoom, worst case, keyboard, Lighthouse issues
  5. Unverified: anything not looked at, by name

## App features (only when a site has them)

Account areas, dashboards, configurators, search and filters. A marketing page skips this section.

- MUST: The URL reflects state (filters, tabs, pagination, expanded panels); Back/Forward restores scroll.

- MUST: Warn on unsaved changes before navigation.

- SHOULD: Optimistic UI; reconcile on response; on failure, roll back or offer Undo.

- MUST: Mutations (`POST`/`PATCH`/`DELETE`) target under 500ms.

- MUST: Virtualize lists over 50 items.

- MUST: Skeletons mirror the final content (bars sized to the line height). No spinner or skeleton for loads under 300ms.

- MUST: Hydration-safe inputs (no lost focus or value): a controlled input that sets `value` also handles input events.

- SHOULD: Guard date and time rendering against hydration mismatch.

- MUST: Track and minimise re-renders; controlled inputs stay cheap per keystroke.

- SHOULD: Autofocus on desktop when there is a single primary input; rarely on mobile.

- MUST: During a drag, disable text selection and set `inert` on the dragged element.
