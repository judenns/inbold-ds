# AGENTS.md

Canonical design guideline for building UI at inbold. Load this before designing, generating a layout from a core design, or reviewing a screen.

- **Framework-agnostic.** These rules apply whether the build is Astro, React, Webflow, Framer, Hydrogen, or vanilla HTML/CSS. Astro is used for our own demos.
- **How to read the levels:**
  - `MUST` — hard rule. Never break it; if you do, say why.
  - `SHOULD` — do it unless there is a concrete reason not to.
  - `NEVER` — never do this.

---

## Interactions

### Keyboard

- MUST: Full keyboard support per [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/)
- MUST: Visible, unobscured focus rings (`:focus-visible`; group with `:focus-within`). Sticky/fixed elements never cover focus
- MUST: Focus rings appear only on keyboard/AT focus, never on mouse click (`:focus-visible` already does this — don't hand-roll mouse-click outlines)
- MUST: Manage focus (trap, move, return) per APG patterns
- NEVER: `outline: none` without a visible focus replacement

### Targets & Input

- MUST: Hit target ≥24×24px (WCAG 2.5.8). On touch, aim ≥40px
- MUST: Mobile `<input>` font-size ≥16px to prevent iOS zoom
- NEVER: Disable browser zoom (`user-scalable=no`, `maximum-scale=1`)
- MUST: `touch-action: manipulation` to prevent double-tap zoom
- SHOULD: Set `-webkit-tap-highlight-color` to match design

### Forms

- MUST: Hydration-safe inputs (no lost focus/value)
- NEVER: Block paste in `<input>`/`<textarea>`
- MUST: Loading buttons show a spinner and keep their original label
- MUST: Enter submits the focused input; in a `<textarea>`, ⌘/Ctrl+Enter submits
- MUST: Keep submit enabled until the request starts; then disable with a spinner
- MUST: Accept free text; validate after — don't block typing
- MUST: Allow incomplete form submission so validation can surface
- MUST: Errors inline next to fields; on submit, move focus to the first error
- MUST: `autocomplete` + meaningful `name`; correct `type` and `inputmode`
- SHOULD: Disable spellcheck for emails, codes, and usernames
- SHOULD: Placeholders end with `…` and show an example pattern
- MUST: Warn on unsaved changes before navigation
- MUST: Compatible with password managers & 2FA; allow pasting codes
- MUST: Trim values to handle trailing spaces from text expansion
- MUST: No dead zones on checkboxes/radios; label and control share one hit target

### State & Navigation

- MUST: URL reflects state (deep-link filters/tabs/pagination/expanded panels)
- MUST: Back/Forward restores scroll position
- MUST: Links use `<a>`/`<Link>` for navigation (supports Cmd/Ctrl/middle-click)
- NEVER: Use `<div onClick>` for navigation

### Feedback

- SHOULD: Optimistic UI; reconcile on response; on failure, roll back or offer Undo
- MUST: Confirm destructive actions or provide an Undo window
- MUST: Polite `aria-live` for status toasts and inline validation; assertive (`role="alert"`) for blocking errors
- SHOULD: Ellipsis (`…`) for options that open a follow-up ("Rename…") and loading states ("Loading…")

### Touch & Drag

- MUST: Generous targets, clear affordances; avoid finicky interactions
- MUST: Delay the first tooltip; subsequent peers instant
- MUST: `overscroll-behavior: contain` in modals/drawers
- SHOULD: To suppress page rubber-band bounce, set `overscroll-behavior: none` on `<html>` inside `@media (pointer: fine)`; keep coarse-pointer page defaults for pull-to-refresh. Test hybrid touch devices: `pointer` describes the primary input, and `none` also disables scroll chaining and native swipe navigation
- MUST: During drag, disable text selection and set `inert` on dragged elements
- MUST: Drag/swipe/pinch/path gestures have a tap/click and keyboard alternative unless essential
- MUST: If it looks clickable, it must be clickable

### Autofocus

- SHOULD: Autofocus on desktop when there is a single primary input; rarely on mobile

---

## Animation

- MUST: Honor `prefers-reduced-motion` (provide a reduced variant or disable)
- SHOULD: Prefer CSS > Web Animations API > JS libraries
- MUST: Animate compositor-friendly properties (`transform`, `opacity`) only
- NEVER: Animate layout properties (`top`, `left`, `width`, `height`)
- NEVER: `transition: all` — list properties explicitly
- SHOULD: Animate only to clarify cause/effect or add deliberate delight
- SHOULD: Choose easing to match the change (size/distance/trigger)
- MUST: Animations interruptible and input-driven; autoplay only for muted, non-essential loops
- MUST: Autoplay motion >5s alongside other content has pause, stop, or hide controls (WCAG 2.2.2)
- MUST: Correct `transform-origin` (motion starts where it "physically" should)
- MUST: SVG transforms on a `<g>` wrapper with `transform-box: fill-box`
- SHOULD: Gate `scroll-behavior: smooth` on `prefers-reduced-motion`

---

## Content & Accessibility

- SHOULD: Inline help first; tooltips last resort
- MUST: Skeletons mirror final content to avoid layout shift
- MUST: `<title>` matches the current context
- MUST: No dead ends; always offer a next step/recovery
- MUST: Design empty/sparse/dense/error states
- SHOULD: Curly quotes (“ ”); avoid widows/orphans
- MUST: `font-variant-numeric: tabular-nums` for number comparisons
- MUST: Redundant status cues (not color-only); icons have text labels
- MUST: Accessible names exist even when visuals omit labels
- MUST: Use the `…` character (not `...`)
- MUST: `scroll-margin-top` on headings; a "Skip to content" link; hierarchical `<h1>`–`<h6>`
- MUST: Use semantic landmarks (`header`, `nav`, `main`, `footer`) and set `<html lang>`
- SHOULD: Consider RTL (`dir`) early; don't hard-code `left`/`right`
- MUST: Resilient to user-generated content (short/avg/very long)
- MUST: Locale-aware dates/times/numbers (`Intl.DateTimeFormat`, `Intl.NumberFormat`)
- SHOULD: `translate="no"` on brand names, code tokens, and identifiers to prevent garbled auto-translation
- MUST: Accurate `aria-label`; decorative elements `aria-hidden`
- MUST: Icon-only buttons have descriptive `aria-label`
- MUST: Prefer native semantics (`button`, `a`, `label`, `table`) before ARIA
- MUST: Media has captions/transcripts/descriptions as applicable; controls keyboard-operable; decorative media hidden from assistive tech
- MUST: Non-breaking spaces: `10&nbsp;MB`, `⌘&nbsp;K`, brand names

### Text overflow & wrapping

- MUST: Text containers handle long content (`truncate`, `line-clamp-*`, `overflow-wrap: break-word`)
- MUST: Flex children need `min-w-0` to allow truncation
- MUST: Handle empty states — no broken UI for empty strings/arrays
- SHOULD: `text-wrap: balance` for headings and short descriptions (Chromium caps at ~6 lines, Firefox ~10); never on paragraphs
- SHOULD: `text-wrap: pretty` to keep a lone word off the last line; safe on any paragraph, long-form included
- SHOULD: `overflow-wrap: break-word` where a long word, link, or ID could escape the container
- SHOULD: `white-space: nowrap` on labels and badges where a line break looks broken

---

## Performance

- SHOULD: Test iOS Low Power Mode and macOS Safari
- MUST: Measure reliably (disable extensions that skew runtime)
- MUST: Track and minimize re-renders (framework devtools)
- MUST: Profile with CPU/network throttling
- MUST: Batch layout reads/writes; avoid reflows/repaints
- MUST: Mutations (`POST`/`PATCH`/`DELETE`) target <500ms
- SHOULD: Prefer uncontrolled inputs; controlled inputs must be cheap per keystroke
- MUST: Virtualize large lists (>50 items)
- MUST: Preload above-fold images; lazy-load the rest
- MUST: Prevent CLS (explicit image dimensions)
- MUST: Use a fallback font whose metrics match the webfont (via `size-adjust`/metric-compatible fallback) to prevent text layout shift on slow connections
- SHOULD: `<link rel="preconnect">` for CDN domains
- SHOULD: Critical fonts: `<link rel="preload" as="font">` with `font-display: swap`
- SHOULD: `<video autoplay muted loop playsinline>` over animated GIF; provide a still/reduced-motion alternative
- SHOULD: Short non-essential loops: `<video>` with a Safari H.264 MP4 `<source type="video/mp4">`, a `prefers-reduced-motion` media condition, and a still fallback

---

## Hydration

- MUST: A controlled input that sets `value` must also handle input events (or use a default/uncontrolled value)
- SHOULD: Guard date/time rendering against hydration mismatch

---

## Design

- SHOULD: Layered shadows (ambient + direct)
- SHOULD: Crisp edges via semi-transparent borders + shadows
- SHOULD: Nested radii: child ≤ parent; concentric
- SHOULD: Hue consistency: tint borders/shadows/text toward the background hue
- SHOULD: Match icon stroke to text weight
- SHOULD: Kerning is built into the font and on by default; `font-kerning: none` is never a fix
- MUST: Accessible charts (color-blind-friendly palettes)
- MUST: Meet contrast — WCAG 2.x (4.5:1 normal text, 3:1 large text, 3:1 UI/graphics)
- SHOULD: Use [APCA](https://apcacontrast.com/) as an additional perceptual check (not a substitute for WCAG 2.x conformance)
- MUST: Increase contrast on `:hover`/`:active`/`:focus`
- SHOULD: Match browser UI (scrollbars, form controls) to the background
- MUST: Buttons and inputs match height; if multiple heights are needed, use named variants (e.g. `small`, `base`, `large`) — maximum 3 sizes
- SHOULD: Respect `prefers-contrast` / `forced-colors` where supported

---

## Layout

- SHOULD: Optical alignment; adjust ±1px when perception beats geometry
- MUST: Deliberate alignment to grid/baseline/edges — no accidental placement
- SHOULD: Balance icon/text lockups (weight/size/spacing/color)
- MUST: Verify mobile, laptop, and ultra-wide (simulate ultra-wide at 50% zoom)
- MUST: Respect safe areas (`env(safe-area-inset-*)`)
- MUST: Avoid unwanted scrollbars; fix overflows
- MUST: Long-form reading is centered horizontally on the viewport — max-width 720–860px on desktop (per the design), 80vw on tablet
- SHOULD: Flex/grid over JS measurement for layout
- SHOULD: Convert repeated spacing into semantic tokens/classes to reuse across layouts (e.g. section spacing)

---

## Interaction, UX behavior

- MUST: Buttons stay on a single line — never wrap to two lines

---

## Design system, Styleguide & Tokens

- MUST: Every color has a full shade range from 50–950 (11 primitives). Most of the time there is a neutral set and a brand set
- MUST: Text colors use 500–950; 700 is the default for text and brand in both the neutral and brand sets
- MUST: Use semantic naming for colors and typography, following this set:
  - **Color:** `text/default` (or `text/base`), `text/strong`, `text/muted`, `text/brand`, `text/brand-strong`, `text/brand-muted`, `bg/default`, `bg/brand`, `bg/white`, `bg/muted`, `bg/brand-strong`, `bg/brand-muted`, `border/default`, `border/strong`, `border/muted`
  - **Typography:** `display` (decorative/hero), `h1`–`h6`, `body` (default/small/large), `label`. Each body size has a default (400) and bold (500/600/700) weight
- MUST: Headings larger than 28px (24px on mobile) use tighter letter-spacing

---

## Responsive Behavior

Responsive rules apply at two layers — page layout and individual components.

### Page layout (viewports)

- SHOULD: Default viewports: desktop 1280px and up / tablet 1279–768px / mobile 767px and down
- SHOULD: Component spacing defaults to 16px; step down by 4px per breakpoint (mobile and tablet)

### Components (container queries)

- SHOULD: Components adapt to their own container width, not the page viewport. Keep the expanded layout until it stops fitting, then collapse. Prefer container queries for component-level adaptation, and test the smallest and largest supported sizes first

---

## Testing & Reporting

- MUST: On finished layout generation, read the Lighthouse score and list — with bullet points — each problem that lowers the score and where it comes from
- MUST: Check layout, fonts, and responsive behavior at 360, 375, 480, 768, 820, 1024, 1280, 1440, and 1920px using headless Chrome or Playwright if available
