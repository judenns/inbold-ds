---
name: Foreman Capital design system
description: The design system of the Foreman Capital site (Home, Portfolio and Case approved), for building its pages.
colors:
  'txt-strong': '#000000'
  'txt-default': '#3f3f45'
  'txt-brand': '#8d191d'
  'txt-white': '#ffffff'
  'bg-default': '#fafafa'
  'primary': '#8d191d'
  'bg-brand-strong': '#611c27'
  'bd-default': '#dbdbdb'
  'bd-strong': '#9f9fa7'
  'bd-brand': '#8d191d'
  'bd-white': '#ffffff'
  'bg-brand-hover': '#b82429'
  'bg-highlight': '#edeee1'
  'txt-muted': '#717179'
  'bg-brand-muted': '#fdf4f3'
  'bg-white': '#ffffff'
  'bg-brand-light': '#b82429'
  'txt-success': '#387c42'
typography:
  'display':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 75px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: -0.04em
  'h1':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 70px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.04em
  'h2':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 36px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.04em
  'h3':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 31px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.04em
  'h4':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.02em
  'h5':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.02em
  'h6':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: -0.02em
  'lg':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: -0.02em
  'base':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
  'sm':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
  'label':
    fontFamily: '"Switzer", Arial, Helvetica, sans-serif'
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.05em
rounded:
  none: 0px
  card: 8px
spacing:
  margin-mobile: 20px
  gutter-mobile: 16px
  margin-tablet: 34px
  gutter-tablet: 24px
  margin-desktop: 40px
  gutter-desktop: 16px
  container-max: 1720px
  section-gap: 160px
  section-gap-mobile: 80px
  band-y: 120px
  band-y-mobile: 80px
  subsection-gap: 100px
  subsection-gap-mobile: 60px
  head-gap: 100px
  head-gap-mobile: 60px
components:
  'page':
    backgroundColor: '{colors.bg-default}'
    textColor: '{colors.txt-default}'
  'band':
    backgroundColor: '{colors.bg-highlight}'
    textColor: '{colors.txt-default}'
  'nav':
    backgroundColor: '{colors.primary}'
    textColor: '{colors.txt-white}'
    typography: '{typography.label}'
    height: 84px
  'footer':
    backgroundColor: '{colors.bg-brand-strong}'
    textColor: '{colors.txt-white}'
  'eyebrow':
    textColor: '{colors.txt-strong}'
    typography: '{typography.label}'
  'button-primary':
    backgroundColor: '{colors.primary}'
    textColor: '{colors.txt-white}'
    typography: '{typography.label}'
    rounded: '{rounded.none}'
    height: 48px
    padding: 16px
  'button-primary-hover':
    backgroundColor: '{colors.bg-brand-hover}'
    textColor: '{colors.txt-white}'
  'button-outline':
    textColor: '{colors.txt-brand}'
    typography: '{typography.label}'
    rounded: '{rounded.none}'
    height: 48px
    padding: 16px
  'button-outline-hover':
    backgroundColor: '{colors.primary}'
    textColor: '{colors.txt-white}'
  'text-link':
    textColor: '{colors.txt-brand}'
    typography: '{typography.label}'
  'field':
    backgroundColor: '{colors.bg-white}'
    textColor: '{colors.txt-strong}'
    typography: '{typography.sm}'
    rounded: '{rounded.none}'
    height: 48px
    padding: 14px
  'number':
    textColor: '{colors.txt-brand}'
    typography: '{typography.display}'
  'photo-placeholder':
    backgroundColor: '{colors.bg-highlight}'
    rounded: '{rounded.none}'
  'audience-card':
    rounded: '{rounded.card}'
  'button-large':
    backgroundColor: '{colors.primary}'
    textColor: '{colors.txt-white}'
    typography: '{typography.label}'
    rounded: '{rounded.none}'
    height: 64px
    padding: 16px
  'field-large':
    backgroundColor: '{colors.bg-white}'
    textColor: '{colors.txt-strong}'
    typography: '{typography.base}'
    rounded: '{rounded.none}'
    height: 64px
    padding: 16px
  'field-example':
    textColor: '{colors.txt-muted}'
  'upload':
    backgroundColor: '{colors.bg-white}'
    textColor: '{colors.txt-brand}'
    typography: '{typography.base}'
    rounded: '{rounded.none}'
    height: 80px
  'upload-hover':
    backgroundColor: '{colors.bg-brand-muted}'
  'cta-card':
    textColor: '{colors.txt-white}'
    typography: '{typography.h3}'
    rounded: '{rounded.card}'
    padding: 40px
  'cta-card-hover':
    backgroundColor: '{colors.bg-default}'
    textColor: '{colors.txt-brand}'
  'fund-card':
    backgroundColor: '{colors.bg-white}'
    textColor: '{colors.txt-strong}'
    rounded: '{rounded.none}'
    padding: 20px
  'person-role':
    textColor: '{colors.txt-muted}'
    typography: '{typography.sm}'
  'download-row':
    textColor: '{colors.txt-brand}'
    typography: '{typography.h6}'
  'download-row-hover':
    backgroundColor: '{colors.bg-default}'
---

# Foreman Capital design system

The design system of the Foreman Capital site, for building its pages. It matches the staging site (https://inbold-a-s.github.io/foreman-staging/, checked 22 Dec 2026). Every rule comes from the three approved pages, **Home**, **Portfolio** (a listing) and **Case** (one company's story), and from the Figma frames that followed: Our approach, Investment criteria, ESG, Investor relations and Team.

A page needs only the stylesheet (`base.css`: Code) and the Switzer font (Regular 400 and Medium 500, with italics). Compose it from the parts below: a colour, size, radius, shadow or spacing this file has no token or role for does not exist.

## Overview

Foreman Capital gives growth capital and hands-on help to founder-led and family businesses in the Netherlands and Denmark, and puts its own money into every company. The site speaks to entrepreneurs first, then to advisors and investors.

The design is balanced, modern and trustworthy: precise rather than airy, square corners, no shadows and one burgundy accent. Real photographs and real numbers build trust; nothing is there only to decorate. Every section is full of content: an empty area looks unfinished.

**Words used in this file**

- **Section:** one full-width block of the page. **Band:** a section on `--bg-highlight`; every other section sits on the page (`--bg-default`).
- **Head:** a section's eyebrow, title and intro. **Eyebrow:** the short uppercase line above a title.
- **Pattern:** a named part from an approved page, written P-NAME, with its classes in Components.
- **Columns 1–6, 8–12:** desktop grid columns, counted from the start.
- **Sizes** are in px. "64rem" is a tablet held landscape (1024).

**How to build a page**

1. Read the wireframe for content and order only, never its layout. Keep the text word for word, in its order, in its sections.
2. Give each block a pattern (From a wireframe to a page), and name the pattern you picked.
3. Put the frame together (Layout), then the spacing: the base rhythm, then its exceptions (Spacing).
4. Check how each pattern stacks below desktop (Responsive), then go through Do's and Don'ts.

When two rules disagree, the stronger wins: an approved page beats a spacing exception, an exception beats a pattern, a pattern beats a base token. Ask only for facts you were not given (a photo, a number, where a link goes); decide everything else from this file.

## Colors

Seventeen colours and one hover fill. Use the tokens only: never a hex, an rgb or a ramp step (`--brand-700`). Figma's variables have the same names in words (Text Strong is `--txt-strong`, Border is `--bd-`); the front matter calls `--bg-brand` `primary`.

| Token               | Primitive   | Value   | Use                                                                                 |
| ------------------- | ----------- | ------- | ----------------------------------------------------------------------------------- |
| `--txt-strong`      | neutral-950 | #000000 | titles, eyebrows, a fact's value                                                    |
| `--txt-default`     | neutral-700 | #3F3F45 | running text, labels                                                                |
| `--txt-muted`       | neutral-500 | #717179 | a person's role, a fund's labels, a field's example text, the remove icon           |
| `--txt-brand`       | brand-700   | #8D191D | links, numbers, buttons on light                                                    |
| `--txt-white`       | white       | #FFFFFF | every text on red, on a photo or in the footer                                      |
| `--txt-success`     | –           | #387C42 | the upload's done check, the one green on the site                                  |
| `--bg-default`      | neutral-50  | #FAFAFA | the page, on every page; cards; a missing photo on a band                           |
| `--bg-highlight`    | neutral-100 | #EDEEE1 | a band; a filter's dropdown; a fact card on the page; a missing photo on the page   |
| `--bg-white`        | white       | #FFFFFF | a field, whatever its size, and the drop zone, a fund card, a fact card on a photo  |
| `--bg-brand`        | brand-700   | #8D191D | a red button, the nav                                                               |
| `--bg-brand-hover`  | brand-600   | #B82429 | the fill of a hovered red button                                                    |
| `--bg-brand-strong` | brand-950   | #611C27 | the footer                                                                          |
| `--bg-brand-muted`  | brand-50    | #FDF4F3 | the drop zone's tile and its hover, an upload's progress, a fund card's icon circle |
| `--bg-brand-light`  | brand-600   | #B82429 | an upload's file glyph                                                              |
| `--bd-default`      | neutral-300 | #DBDBDB | a divider, a fact's rule, a card's edge                                             |
| `--bd-strong`       | neutral-400 | #9F9FA7 | a field's edge                                                                      |
| `--bd-brand`        | brand-700   | #8D191D | focus on light, an error, a field's edge on hover and focus, a link's underline     |
| `--bd-white`        | white       | #FFFFFF | lines and focus on red or a photo                                                   |

**Primitives:** two ramps of 11 steps (`--brand-50` to `--brand-950`, `--neutral-50` to `--neutral-950`), only for a token to point at. A new token points at a step; white and `--txt-success` have none.

| Step | Brand   | Neutral |
| ---- | ------- | ------- |
| 50   | #FDF4F3 | #FAFAFA |
| 100  | #FCE0DD | #EDEEE1 |
| 200  | #FBC9C4 | #E4E4E6 |
| 300  | #F8A39B | #DBDBDB |
| 400  | #F6716A | #9F9FA7 |
| 500  | #E5383B | #717179 |
| 600  | #B82429 | #52525A |
| 700  | #8D191D | #3F3F45 |
| 800  | #7E1B23 | #27272A |
| 900  | #6F1C26 | #18181A |
| 950  | #611C27 | #000000 |

- **Filled red is for a call to action only** (Send, a next step). Everywhere else red is text: links and numbers.
- **A hover or a state adds no colour of its own.** A red button fills with `--bg-brand-hover`; an outline button fills with `--bg-brand` and its text turns `--txt-white`; on a card or tile that turns red every line is `--txt-white`; a link keeps its colour.
- **Colour is never the only signal.** An error has its message in words, the current page its underline and `aria-current="page"`.
- **A photo's hairline** is on every photo on a light surface, whatever its size (a quote's portrait too), never in a grey or brand colour; a photo that zooms on hover takes it from its frame, never from the moving image. A photo that bleeds, a logo and an illustration have none.
- **Text on a photo or a video** is measured where it is brightest (on a video, its brightest frame of the loop): the shade under it keeps white text at 4.5:1 there (3:1 for the `h1`).
- **Icon files with their own colour:** the footer's phone, mail and LinkedIn glyphs (white, `public/icons/`). Every other icon is inline and takes `currentColor`.

**Outside the tokens**, only these:

- Black shades on photos:
  - Home's hero: 10% at the top to 55% from 40% down
  - a page hero: 20% at the middle to 80% at the foot; on a phone 15% at the top to 80%
  - under a hero until its photo loads: solid
  - a case card's photo, under its logo: 15%
  - behind Home's audience rows, below desktop: 10% (on a phone their video's shade ends in solid black)
  - a photo band: 20% over the photo
  - the CTA cards' photo: its edges darkened to black (a radial shade, clear to 66%)
- Black elsewhere: a photo's hairline 10%, 1px, inside its edge; the soft shadow under Home's hero intro 30%; the audience and CTA cards 40%; behind the contact dialog 60%.
- White: the footer's icon rings 10%; the footer's and the menu's dividers and, on a phone, the audience rows' edges 20% (they must read on the black: never 10% there).
- Red: the nav over the hero, `--bg-brand` at 80% (`rgb(141 25 29 / .8)`); an upload's progress, 5%.

**Contrast** (WCAG 2.2: text 4.5:1, a control's edge or a focus ring 3:1). The pairs the pages use:

| Text or line                  | On, with its contrast                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| `--txt-strong`                | `--bg-default` 20.1:1                                                                      |
| `--txt-default`               | `--bg-default` 10.0:1, `--bg-highlight` 8.9:1                                              |
| `--txt-muted`                 | `--bg-default` 4.6:1, `--bg-white` 4.8:1                                                   |
| `--txt-brand`                 | `--bg-default` 8.8:1, `--bg-highlight` 7.8:1, `--bg-brand-muted` 8.5:1, `--bg-white` 9.2:1 |
| `--txt-white`                 | `--bg-brand` 9.2:1, `--bg-brand-hover` 6.3:1, `--bg-brand-strong` 12.3:1                   |
| `--bd-brand`, focus           | `--bg-default` 8.8:1                                                                       |
| `--bd-white`, focus           | `--bg-brand` 9.2:1                                                                         |
| `--bd-strong`, a field's edge | `--bg-white` 2.6:1 (under 3:1)                                                             |

A field is never known by its edge alone: its label sits above it, and its edge turns `--bd-brand` on focus. Never red text on red, or white on a light background.

## Typography

One family, Switzer. Each role sets the size at every width, the line height, the tracking and the weight: always a role, never a font size. Use `h1`…`h6`, or the class `text-<role>` on any element (`text-display`, `text-lg`, `text-label`…).

| Role    | Mobile | Desktop | Wide  | Line height | Tracking | Weight | Use                                                              |
| ------- | ------ | ------- | ----- | ----------- | -------- | ------ | ---------------------------------------------------------------- |
| display | 60px   | 75px    | 108px | 1           | -0.04em  | 400    | big numbers                                                      |
| h1      | 64px   | 70px    | 100px | 1           | -0.04em  | 500    | the page title on the hero, once per page                        |
| h2      | 36px   | 36px    | 52px  | 1.1         | -0.04em  | 500    | section titles                                                   |
| h3      | 32px   | 31px    | 44px  | 1.1         | -0.04em  | 500    | a quote; the title of a CTA band, of a row, in a pair of cards   |
| h4      | 30px   | 28px    | 32px  | 1.2         | -0.02em  | 500    | item and card titles                                             |
| h5      | 20px   | 20px    | 24px  | 1.2         | -0.02em  | 500    | office, contact and person names; a contact line's value         |
| h6      | 16px   | 18px    | 20px  | 1.4         | -0.02em  | 500    | a value card's number; the name of a tile, a download, a fund    |
| lg      | 20px   | 20px    | 24px  | 1.3         | -0.02em  | 400    | an intro under a title, a hero's intro, a fact's value           |
| base    | 16px   | 18px    | 20px  | 1.4         | 0em      | 400    | running text                                                     |
| sm      | 14px   | 16px    | 16px  | 1.4         | 0em      | 400    | labels of facts and numbers, captions, form labels, footer lines |
| label   | 14px   | 14px    | 16px  | 1           | 0.05em   | 500    | eyebrows, nav, buttons, text links, a fact card's label          |

Mobile is 390, Desktop 1280, Wide 1920; between them every role scales by itself, and above 1920 it holds. On mobile (under 768) the code also sets `h2` and `h3` to track -0.03em, `lg` to track 0, `base` to lead 1.5 and `sm` to lead 1.3.

- At most four roles in a section besides `label`; items of one kind always take the same role.
- Nothing people read is smaller than `base`: `sm` is for labels only. Medium (500) outside titles only for a short line, such as a fact's label.
- Never a smaller role to make text fit: give it more columns or a second row.
- **Headings scale with the layout** from 1280 to 1920: `display`, `h1`, `h2` and `h3` grow at the content's own rate (their 1280 size is their 1920 size times the content's width at 1280 over its width at 1920), so a heading breaks into the same lines as in the 1920 design on every laptop between (1280, 1366, 1440, 1512, 1536, 1600). Reading roles (`h4` and smaller, `lg`, `base`, `sm`, `label`) keep their sizes: text people read never shrinks to keep a proportion. The build checks it (`system/type.json`).
- **Measure:** running text is at most 70 characters a line, 65ch on tablet (Responsive). A part lifts the cap only where its columns keep the measure themselves (P-NARROW from desktop), never below.
- An `lg` intro that can wrap to three lines or more leads 1.4 (a hero's side text, a head's intro, a split head's intro), as a fact's value; `lg`'s 1.3 is for one or two lines.
- A number that changes in place (a count, a total) takes `tabular-nums`; a static figure stays proportional.
- A part that takes another role at a breakpoint uses that role's own size, line height and tracking, never a variable the system doesn't define (the build rejects one).
- **No orphan:** no line of a title, paragraph, list item, fact or quote ends with one word alone, at any width. `base.css` sets both wraps:
  - `text-wrap: balance`: titles, captions, quotes and text in a narrow column (a value card's text, a numbered list's items, a fact card's value below desktop)
  - `text-wrap: pretty`: paragraphs, list items and a fact's value, which fill their width (only their last lines move). Never `balance` there: it would leave a two-line paragraph half empty
  - never a `<br>`, a non-breaking space or a narrower width for one viewport: those break at the next width
- Copy is in sentence case; `label` sets the uppercase.

## Layout

Each section's content sits in `site-container` (the margins, the content at most 1720 wide), its columns in `site-grid`.

| Screen                  | Columns | Gutter | Margin                                      |
| ----------------------- | ------- | ------ | ------------------------------------------- |
| Mobile, designed at 390 | 4       | 16     | 20                                          |
| Tablet, 768 and up      | 8       | 24     | 20 → 40 at 1280                             |
| Desktop, 1280 and up    | 12      | 16     | 40 → 100 at 1920                            |
| Wider than 1920         | 12      | 16     | grows; the content stays 1720 wide, centred |

The design is drawn at 1920, where a column is 128.67. **Every part starts on a column and ends on one.** Photos and backgrounds run to the window's edges; text and controls stay inside the margins.

**The frame**, top to bottom: P-NAV; a hero; two to five sections alternating page and band (never two bands in a row); the next step (next steps, a CTA band, a form or Recent moves); P-FOOTER. The sections keep the wireframe's order: never move, merge or split one to make the alternation work. Change a background instead; two page sections in a row are fine (SP-2).

- **A column holds its longest unbroken string** (an email, a phone number, a long name) at the narrowest width of its breakpoint range: check the bottom of each range (768, 1024, 1280), not only its round widths.
- **A link stays on one line from desktop:** a button, a text link, a nav or footer link, the language and a contact line (a phone number, an email) never wrap and never break inside a word at 1280 and up (the parts set `white-space: nowrap`). Its column holds it whole at 1280, with its icon and gap (the footer's brand column takes 1–3 for its email); if it doesn't fit, give it more columns, never a smaller role or a shorter label. `overflow-wrap: anywhere` is a phone's last resort, never what makes a desktop layout fit.
- **Between rules, a line sits centred:** the rows' padding is the space, never a gap added on top of it. An anchored section lands below the sticky nav (the page sets `scroll-padding-block-start`).

## Spacing

**The base rhythm**, fixed from 1280 to 1920, shrinking smoothly to the mobile values at 390:

| Space                                                                          | Token              | Desktop | Mobile |
| ------------------------------------------------------------------------------ | ------------------ | ------- | ------ |
| Above and below a section on the page                                          | `--section-gap`    | 160     | 80     |
| Inside a band, top and bottom                                                  | `--band-y`         | 120     | 80     |
| A section's head to its content                                                | `--head-gap`       | 100     | 60     |
| A sub-section: a block under a section's text, or a divider between two blocks | `--subsection-gap` | 100     | 60     |

**Exceptions**, which win over the base rhythm:

- **SP-1 After the hero:** the first section has `--band-y` top and bottom, whatever its background; when the next section is on the page too, `--section-gap` between them (SP-2).
- **SP-2 Two page sections in a row** share one `--section-gap`: the second has no top padding.
- **SP-3 A story run** (P-STORY's splits) has `--subsection-gap` inside each of its sections, so it reads as one (`.section.story`); the band that closes it is a band like any other.
- **SP-4 A title that only names a row** (an `h3` without eyebrow or intro) sits 40 over the row (`.after-title` on the row).
- **SP-5 The footer** follows the last section directly, 60 inside at the top and 32 at the bottom.

**Inside a part**, only the steps 4, 8, 12, 16, 20, 24, 32, 40. The parts' own measured sizes in the code (a field's 14 side padding, a nav link's 6) belong to those parts: never copy them into a new one.

- Start from 16 inside a small part (a card, a step, a fact, a field, a button group).
- Tighter (4, 8, 12) for the pieces of one unit: 4 a number to its label, 8 a label to its value or field, 12 between buttons side by side.
- Looser (20 to 40) for separate groups or a step down (text to its action, item to item): 20 a fact's rule to its label; 24 eyebrow to title, title to intro, paragraph to paragraph, between text links; 32 an eyebrow alone over a row; 40 between rows of items and inside a card.

**Balance**

- **Group with space first.** The gap between groups is at least twice the gap inside one.
- **A rule separates or aligns, nothing else.** A 1px `--bd-default` rule goes between the items of a set (facts, steps, value cards) or lines a row up; never over a single item, a lone block in a column or where space already makes the break. Rows stacked with no gap draw each line once: 1px between rows, as the outer edge.
- **No dead space.** A short block beside a taller one centres on it; a head and its one action stay together (stacked, centred in a band), never at the two ends of the container; no column hangs over an empty area. If a layout leaves a hole, change the pattern, not the spacing.
- **Side by side,** the shorter block is at least half the other's height (a head beside its form is exempt).
- **Even rows:** six items go 3 + 3 or 2 + 2 + 2, never 4 + 2; items in a row share their photo shape, text parts and action.

## Responsive

Mobile is designed at 390, desktop from 1280; between them type, margins and section spacing scale by themselves, so never set a size per breakpoint. Write styles mobile first: tablet `@media (min-width: 48rem)`, desktop `@media (min-width: 80rem)`.

**Hold a layout until it no longer fits.** From 64rem two blocks side by side stay side by side, 4 and 4 of the 8 columns (By pattern says which): stacked there, a text stops at its measure and leaves a third of the screen empty. Below 64rem they stack in the order of the text: never `order`, `row-reverse` or hiding to rearrange two blocks. The one exception is a reorder a Figma Mobile frame draws (a case card's photo first, the footer's groups), set by the parts below desktop.

### Rules

- **Mobile follows the Figma Mobile frames** (Homepage, Portfolio, Case detail) at 390: check a page against them, a block's sizes and gaps within 2px. Where a frame draws a colour outside the palette or a margin off the grid (the nav padded 10, the footer 16), the system's value holds.
- **A row's count divides the screen's columns,** so each item takes whole columns: on desktop (12) 2, 3, 4 or 6 a row; on tablet (8) 2 or 4, never 3 (P-PEOPLE is the exception); on mobile (4) 1 or 2. A row of 3 on desktop goes 2 a row on tablet. A count that would leave one item beside an empty half goes 1 a row, or its last item full width.
- **Tablet** (768 to 1279, 8 columns):
  - **Text keeps its measure when it stacks:** running text, a head's intro, a step's line, a hero's intro and a split head's intro stop at 65ch (Switzer's `ch` is wide: about 90 characters). On desktop the columns are the measure. The one exception is a stacked P-SPLIT's paragraph.
  - **Short items share a line.** A featured case's plain facts sit in one row under its photo (as many as fit, at least 10rem each), never a column of three beside an empty half; contact lines go 2 a row over their form.
  - **No photo across the page in a list.** An odd count of cards that falls to one a row keeps a photo of its own size: people go 2 or 3 a row; a card list never shows a 4:5 or square photo 8 columns wide.
  - **Side by side before tall.** Two cards that would each run 360 tall across the page (the CTA cards) sit 4 and 4 instead.
  - **What a part hides on a phone stays on tablet unless the part says so:** a rule for one part's narrow layout (the audience rows' hidden label and small arrow) is scoped to that part, never to the pieces it lends (the CTA cards reuse its foot and keep their label).
  - **Rows of cards line up:** value cards share their rows (subgrid) from tablet, so the cases' rules sit level 2 a row too; the illustration 24 over its number.
- **Targets:** every control has 24 × 24 at least. Buttons and fields have their two sizes (Actions and forms); a menu's links are 48 tall, the nav's buttons and the language 44 at every width, a listing's dropdowns 44 on a phone.
- **In code:** `min-width: 0` on a flex child holding text and `minmax(0, 1fr)` tracks; `flex-shrink: 0` on icons; `max-width` and `min-height`, never a fixed width or height, on a box of text; a title breaks a word longer than its column (`overflow-wrap: break-word`); logical properties (`margin-inline-start`, `padding-block-end`, `text-align: start`); `width: 100%`, never `100vw`; nothing transformed or scaled past its column. Dutch and German run long: let rows wrap and each button's width come from its label.
- **Check every page** at 320, 390, 768, 834, 900, 1024, 1280, 1440 and 1920 wide (links on one line at 1366 and 1536 too), at 200% zoom and with every text about 40% longer: no sideways scroll, nothing clipped or overlapping, no line past its measure, no orphan, no lone block.

### By pattern

Mobile lines are `Designed` (Figma's Mobile frames). A Tablet line marked **Approved** was set by Ludens in review on 21 Dec 2026 (what it replaced and why: Decisions); one with no mark is `Derived` (worked out by an agent, not reviewed yet). Review in UI debug: `pnpm ui-debug foreman tablet`.

- **P-NAV**
  - Tablet: a 64 tall bar: logo, Investor login, menu button.
  - Mobile: the same; Investor login padded 12 all round (144 wide), on one line: it never wraps and the buttons never shrink, the logo gives way under 390.
- **P-HERO-PAGE**
  - Tablet: title and side text stacked; side by side (4 and 4) from 64rem.
  - Mobile: a photo at least 2:3 under the bar, every text inside it at its foot, over the darker shade: the title, then 32 under it the eyebrow and the intro (at `base`). With `.hero-fade` the photo fades into a black block: the title over its foot, the intro on the black.
- **P-HERO-HOME**
  - Tablet: the title, then the intro (side by side from 64rem); the audience cards as rows, one a row: the title (`h5`) and a small arrow. Below 64rem the three are one block at the video's foot: the side text 32 under the title, its line 8 over the intro, the rows 32 under it, 40 under the rows. **Approved**
  - Mobile: the video 4:5 under the bar, the title at its top and the intro at its foot; the audience rows under it, on black.
- **P-SPLIT, P-SPLIT-HEAD, P-NEXT-STEPS**
  - Tablet, below 64rem: stacked in their HTML order; the photo keeps its ratio (but 1:1 and 16:15, which go 3:2); a P-SPLIT's paragraph across the whole content width, like the photo over it; the paragraph and the documents 40 under what is over them. **Approved**
  - Tablet, from 64rem: side by side (4 and 4). A P-SPLIT's photo is square and its text a column as tall: the paragraph 32 under the head, documents 64 under the paragraph, figures (P-NUMBERS) at the column's foot, level with the photo's bottom and at least 32 under the head. **Approved**
  - Mobile: stacked.
- **P-CENTRED-HEAD, P-CTA-BAND**
  - Tablet: centred.
  - Mobile: starts at the margin.
- **P-ROW**
  - Tablet: 2 a row (an odd count: 1 a row).
  - Mobile: 1 a row.
- **P-VALUE-CARDS**
  - Tablet: 2 a row, the rows of cards `--subsection-gap` apart, 24 on each side of a card's rule; from 64rem 4 a row (2 columns each), the illustration 8 over its number, a case's photo over its line and link, 16 apart. **Approved**
  - Mobile: 1 a row: number and title beside the illustration, drawn at 130 (the founder's at 168) and cropped to 110 tall, a rule between cards.
- **P-CARDS**
  - Tablet: 2 a row, a case card already as on a phone.
  - Mobile: 1 a row, as its Figma frame: the photo first, 12 under it the year, 8 the name, 8 the sector, 20 the text link without its arrow (Home's value cards' links too).
- **P-TILES**
  - Tablet: 2 a row.
  - Mobile: 1 a row, 48 between tiles: the name at `h5` (Medium), 4 over its sub-line, the arrow 32 from the text (no room kept for the hover bar).
- **P-FEATURE**
  - Tablet: the photo over the text.
  - Mobile: a 4:3 photo 24 over the text, the eyebrow 8 over the name, the facts a plain list (no rules, label `--txt-default`, value `base`, on one baseline).
- **P-NARROW, P-STORY**
  - Tablet: one column; from 64rem a case's content (overview, story, last band) on columns 2–7, a story's text and photo 3 and 3. **Approved**
  - Mobile: 40 between blocks in a chapter, 80 between chapters; the facts list's bottom rule is the chapter rule (never a second); a numbered list has no rule on top, rows 16 apart, the number at `h5` in a 74 column, 18 to its text.
- **P-LISTING**
  - Tablet: the filters under the title, in a row.
  - Mobile: the filters 2 a row (the last of an odd count across), a filter's choice at `base`; Show more across the page.
- **P-NUMBERS**
  - Tablet: 2 a row, a gutter apart, 32 between rows; from 64rem 24 between rows (**Approved**) and 4 a row (an odd count: 1 a row).
  - Mobile: 2 a row.
- **P-FACTS**
  - Tablet: 2 a row; from 64rem too, an odd count's last fact taking the row. **Approved**
  - Mobile: a list: label beside value, both `sm` (label Medium, `--txt-strong`), 12 apart, a rule above and below, 32 inside; fact cards stay cards, one a row, padded 24.
- **P-FORM**
  - Tablet: 2 fields a row.
  - Mobile: 1 a row; Send under the note.
- **Large form**
  - Tablet: 2 fields a row (the upload and a field left alone before it across).
  - Mobile: 1 a row.
- **P-CONTACT**
  - Tablet: the head and its contact lines over the form, 60 apart; side by side from 64rem.
  - Mobile: stacked, 60 apart, the lines 24 apart.
- **P-PHOTO-BAND**
  - Tablet: the head over its text in two columns, fact cards 2 a row.
  - Mobile: one column, fact cards 1 a row, 80 over and under.
- **P-CTA-CARDS**
  - Tablet: stacked, 8 apart, under 160 of the photo, padded 32 24, the icon 32.
  - Mobile: the same, the photo zoomed over them and fading to black.
- **P-DOWNLOADS**
  - Tablet and mobile: as desktop, the glyph 24 and the icon 20.
- **P-PEOPLE**
  - Tablet: Team: 2 a row as cards, 3 a row from 64rem. Beside a head (Investors): the head goes above and the three sit 3 a row across the page. **Approved**
  - Mobile, Team: rows: the photo 148 wide at 390, growing to half the page at 480, 20 to the text, 40 between rows; the name and role at the photo's top, the links and arrow at its foot. From 480, 2 a row as cards.
  - Mobile, Investors: a card a row, the photo across the page; from 480 rows, the photo on half the columns.
  - From 391 up, both Mobile lines are `Derived` (22 Dec 2026).
- **P-PERSON**
  - Tablet: the back link over the rest, the portrait on half the width; from 64rem on columns 2–7.
  - Mobile: one column, the portrait across the page, 60 on each side of a rule.
- **P-FUND**
  - Tablet: 2 a row.
  - Mobile: 1 a row.
- **P-FOOTER**
  - Tablet: the three lists in a row (3, 3 and 2 columns: the brand column holds the email whole), the two offices under them (4 and 4).
  - Mobile: one column, an office's photo square (120) beside its address, a 20% `--bd-white` rule between groups; contact circles 40, the lists' links 24 apart, an office's photo 6 under its name's top, the language at `base` 12 under the legal links.

## Elevation & Depth

Flat: no shadows on a surface (the one shadow is under Home's hero intro, over the moving video). Depth comes from photos only: a hero's shade under its text, and the nav at 80% over the hero (values: Colors, Outside the tokens).

## Shapes

- **Corners** are square, except the audience cards (Home; black at 40% with a 3px blur), the CTA cards on a photo (black at 40%) and an upload's file card: radius 8. Circles are an icon's ring (the audience and CTA arrows, a contact line, a fund's glyph, the footer's contact).
- **Photos** are landscape and fill their frame, cropped and never stretched:
  - 3:2 beside text; 16:15 beside the track record's text and 1:1 beside a case's story, both 3:2 again when the split stacks on tablet
  - 16:9 in a pair of cards, a featured case or a case's overview
  - 850:562 in P-CARDS, 421:240 in P-TILES
  - 309:163 for an office (square on a phone)
- **Icons:** interface icons and content icons are two kinds (Actions and forms; Rows and items).

## Motion

The four tables make the design system's Motion page. The rules name their times from them: "Card" is 360ms in and 280ms out.

### Easing

| Token          | Curve                                 | Use                 |
| -------------- | ------------------------------------- | ------------------- |
| `--ease-hover` | `cubic-bezier(0.215, 0.61, 0.355, 1)` | Hover               |
| `--ease-out`   | `cubic-bezier(0.23, 1, 0.32, 1)`      | Press, opening      |
| `ease`         | `cubic-bezier(0.25, 0.1, 0.25, 1)`    | A colour on its own |

### Duration

| Name      | In    | Out     | Easing         |
| --------- | ----- | ------- | -------------- |
| Press     | 150ms | 150ms   | `--ease-out`   |
| Colour    | 150ms | 150ms   | `ease`         |
| Button    | 260ms | 200ms   | `--ease-hover` |
| Card      | 360ms | 280ms   | `--ease-hover` |
| Nav link  | 360ms | 280ms   | `--ease-hover` |
| Text link | 500ms | 380ms   | `--ease-hover` |
| Photo     | 500ms | 380ms   | `--ease-hover` |
| List      | 150ms | 100ms   | `--ease-out`   |
| Menu      | 250ms | at once | `--ease-out`   |

### Examples

| Element           | Selector         | Page            | Background      | Duration      | Rule          |
| ----------------- | ---------------- | --------------- | --------------- | ------------- | ------------- |
| Primary button    | `.btn-primary`   | `/`             |                 | Button, Press | Button        |
| Outline button    | `.btn-outline`   | `/portfolio`    |                 | Button, Press | Button        |
| Text link         | `.link`          | `/`             |                 | Text link     | Text link     |
| Hero card         | `.audience`      | `/`             | `--neutral-900` | Card          | Audience card |
| Our approach card | `.audience.path` | `/our-approach` | `--neutral-900` | Card          | Audience card |

### On scroll

| Element       | Selector         | Page                 | Speed                                | Travel                  | Fade   | Range                                                 | Easing                       |
| ------------- | ---------------- | -------------------- | ------------------------------------ | ----------------------- | ------ | ----------------------------------------------------- | ---------------------------- |
| Hero parallax | `.hero-parallax` | `/examples/parallax` | The photo at 70% of the page's speed | 30% of its height, down | To 60% | The hero's top at the window's top, to its foot there | `linear`, tied to the scroll |

### Rules

- **What moves:** every link and control answers a hover, a press and its opening, each visible on its own and none the only cue (a colour, a fill or an underline stays). Only a link or a control reacts: a fact card, a value card, a photo without a link have no hover and no pointer cursor. Nothing else moves: no scroll animation (but the nav's), no entrance on load, no parallax (Hero parallax is an example, on no page yet); the contact dialog opens at once.
- **A hover moves on, never back:** the fill of a button or a card, and a link's underline, comes in from the start and, when the pointer leaves, goes on out at the end, on the same curve. Each way runs to its end before the other starts: a pointer that turns round half way waits for the rest of it (at most the times above), and one that comes and goes faster than that adds no moves. The part's text, arrow and photo wait with it, so they always match the fill. What rests in one place goes back to it: a text that slides in, a photo that zooms, a colour.
- **Three hover times**, each 1.4 times the one before, by the way to go: Button, for a footer link too; Card, for a card, a row or a line that crosses once and is all that moves (a nav link); Text link, for a line that leaves and comes in again (two moves), and a photo's zoom. An exit is shorter than its enter. The words' colour, a text that slides and the arrow keep the fill's time, so they read as one move.
- **Easing:** press and opening on `--ease-out`; a fill, and all that changes with it, on `--ease-hover`; a colour on its own on `ease`; never `ease-in`.
- **In code:**
  - one rule for every fill (`foreman.css`, "the hover fill"): a new part joins its lists and sets `--fill`; `--wipe` holds the time
  - `site.js` holds a part on or off until its fill is through (`data-hold`, from the start of each way): a new part joins its list (`PARTS`), and its hover is written `:is(:hover, [data-hold='on']):where(:not([data-hold='off']))`, never `:hover` alone. Without the script the fill turns round where it is
  - each part declares its `transition` once, with every property it animates (press included), never `transition: all`
  - only transform, clip-path, opacity and colour: a fill moves by `clip-path`, a bar or a size change by `transform` or `scale`, never by `width`, `height` or padding
  - states use transitions, never keyframes (they snap when the pointer leaves); a loop only while something works (an upload)
  - a part that turns with a popover (a chevron) takes the popover's curve and times; a part described as "like" another reuses that part's properties, times and curves exactly
- **Hover is desktop only,** on a device that hovers: `@media (hover: hover) and (min-width: 80rem)`. Whatever hover reveals shows on focus too, and without hover on a phone.
- **Reduced motion** is gentler, not nothing: colours and fades stay (150ms), a fill fades in where it would cross, an underline is there at once; no slide, zoom, scale, press or loop, and the nav hides and shows at once.

**By part**

- **Press:** a button, a nav button, the language, the menu button, the dialog's close and the upload's bin scale to 0.96 (`:active`), at every width (a tap too); never a disabled one, a link in text, a card or a tile. A disabled button (Send while sending) runs none of its hover motion (fill, arrow, colour) and no press, and looks disabled without the cursor: a solid button shows its fill at half strength (`opacity: .5`) with its new label (Uploading…, Sending…).
- **Button** (and the nav's buttons and the language), at Button: the fill crosses. The arrow moves on with it: it leaves to the end and the next one comes in from the start, on hover and again on leaving.
- **Text link**, at Text link: on hover the underline leaves at the end and the next one comes in from the start, once; when the pointer leaves, the same again. At rest it runs under the text and its arrow. A case card's link does it with the card.
- **Nav links** and the languages in their list, at Nav link, and **footer links** (its pages and legal links), at Button: a 2px underline crosses; the current page's stays drawn in the bar.
- **Other links:** the footer's contact lines: the icon's circle turns `--bg-brand-hover`; a website in a value: its underline 2px; a pair's link: underlined.
- **Linked photo** (a card's, a tile's, one that is a link alone), at Photo: zooms to 1.05: slower than the fill, it is the background of the move.
- **Tile**, at Card: a red bar grows from the start, from the photo's foot to the tile's, under the text; the text and the arrow turn white, the text slides 12 in and the arrow 16; the photo zooms to 1.075, at Photo.
- **Person card**, at Card: a red bar grows from the start under the text, the text turns white and slides 8 in; the photo zooms as a linked photo.
- **Audience card and CTA card**, at Card: white (`--bg-default`) fills from the start; the text turns `--txt-brand`, the arrow's circle fills red and grows by a twelfth.
- **Download row**, at Card: `--bg-default` grows from the start behind the row, 16 past the list on each side.
- **Contact line**, at Colour: its circle fills `--bg-brand` and the glyph turns white; the value is underlined (1px).
- **Field and dropdown**, at Colour: hovered or focused, the edge turns `--bd-brand`. The file field's button fills `--bg-brand` from the start with white text on hover, and out at the end, like the outline button (`background-size` and `background-position`, at Button: it has no `::before`).
- **Drop zone**, at Colour: fills `--bg-brand-muted`; the remove icon turns red.
- **Upload:** the card rises 8 and fades in over 240ms; while it uploads the wash fills it (`clip-path`), a sheen crosses the wash and the status breathes; done, the wash fades out and the check comes in from 0.25 with a fade and a 4px blur (300ms, no bounce). The card, the check and the bin come in on `--ease-out`; no movement under reduced motion.
- **Language list**, at List: opens from its button, 8px and a fade (down in the bar, up in the footer and the menu); its chevron turns over while it is open.
- **Menu** (below desktop), at Menu: opens with a fade and 8px down from the bar.
- **Hero parallax** (`.hero-parallax`; an example, not approved for a page: **Needs decision**): as the hero leaves the window, its photo follows at 70% of the page's speed (30% of its height by the time the hero is gone) and darkens to 60%, so its bright top stays readable behind the title; the title, the shade and the next section move with the page. At rest the photo is at its page's crop.
  - tied to the scroll itself (`animation-timeline`, `linear`): no duration, it stops and turns with the page. No script; a browser without it, and reduced motion, show the photo moving with the page
  - the photo is an `<img>` in a `<picture class="hero-img">`, the frame that cuts it
- **Nav:** scrolling down, it slides up out of view in 250ms on `--ease-out`; scrolling up, it slides back; past the hero its fill turns solid in 150ms (P-NAV).

## Components

Every pattern comes from an approved page and looks the same on every page: reuse it before anything else. Make a different version only when no pattern fits, on the same tokens, and say which pattern you changed and why; if nothing comes close, ask (Known gaps). Each pattern's classes follow its description.

### Frame

- **P-NAV.** Sticky, 84 tall, `--bg-brand` at 80% over the hero and solid once the page scrolls past it (below desktop, solid always). It hides on the way down and slides back on the way up (Motion); it stays while the page is at the top, a menu or the language list is open, or focus is in it. On it: the logo, five links (the current one underlined, 2px white), the language (a dropdown: Language), Contact (outline on red) and Investor login (white). Below desktop a menu button opens a `--bg-brand` panel: the bar with a close button, the links as 48 tall rows with a 20% `--bd-white` rule between them, Contact and Investor login full width, the language at the foot.
  `<header class="nav"><div class="site-container nav-inner">`: `<img class="nav-logo">`, `<nav class="nav-links text-label">` of `<a class="nav-link">` (`aria-current="page"` on the current one), `<div class="nav-util text-label">` with the language, `<a class="nav-btn nav-btn-line">Contact</a>`, `<a class="nav-btn nav-btn-white">Investor login</a>` and `<button class="nav-menu-btn" popovertarget="site-menu" aria-label="Open the menu">`. After the bar, `<div class="nav-menu" id="site-menu" popover>`: `.nav-menu-bar` (the logo, a `.nav-menu-btn` with `popovertargetaction="hide"`), `<nav class="nav-menu-links text-label">` of `<a>`, `<div class="nav-menu-actions text-label">` (the two `.nav-btn`), the language. The site script sets `data-solid` (past the hero) and `data-hidden` (scrolling down) on the `.nav`.
- **Site script.** `src/scripts/site.js`, on every page (`src/layouts/Page.astro`): the nav's scroll states (P-NAV), the contact dialog, the language lists, the hovers that move on (Motion) and the upload's states. The pointer press (States: a control clicked shows no ring) is in `src/layouts/Base.astro`.
- **Contact dialog.** Every element with `data-open-contact` (the nav's and the menu's Contact, "Start a conversation") opens it: a `<dialog>` at most 1216 wide on `--bg-default`, black at 60% behind it, padded 80 60 60 on desktop, a 44 close button in its corner, holding P-CONTACT's block. Escape or a click outside closes it.
  `<dialog class="contact-dialog" id="contact">` (`src/components/ContactDialog.astro`).
- **Language.** EN and a chevron, a button opening the other languages (NL, DE, DA) in a list that hangs from it: red with white `label` links (underlined on hover), under the button in the bar, over it in the footer and the menu; in the menu, which is red, the list is white with red links. Each copy has its own id. A click outside or Escape closes it (the site script sets `aria-expanded` and `hidden`).
  `<div class="lang-dd"><button class="lang text-label" type="button" aria-expanded="false" aria-controls="lang-bar" aria-label="EN: choose a language">EN` + the chevron `</button><div class="lang-list text-label" id="lang-bar" hidden>` of `<a hreflang="nl" lang="nl">NL</a>`… `</div></div>` (`text-sm` in the footer).
- **P-HERO-PAGE** (every page but Home). A shaded photo under the nav, 480 tall at 1280 growing to 600 at 1920; the `h1` at its foot on 1–6; optional side text on 9–12 (a `label` eyebrow over an `lg` intro, `--txt-white`), lined up with the title's foot. Crop a photo with faces from the top (`.top`). On a phone the photo fades into black (`.hero-fade`: Our approach, Investors, Team, a case; Responsive). On Portfolio and a case the photo starts under the bar (`.hero-below`). Each page's own class sets its crop and shade (`.hero-ap`, `.hero-ic`, `.hero-inv`, `.hero-team`, `.hero-pf`, `.hero-case`, `.hero-esg`).
  `<section class="hero">`: `<img class="hero-img">`, `<div class="site-container site-grid">` with `<h1 data-col="1-6" class="end">` and `<div class="hero-side end" data-col="9-12">`.
- **P-HERO-HOME** (Home only). A full-height video, the `h1` at the bottom on 1–6, a line of `sm` text and the intro (`lg`, a soft shadow over the video) on 9–12, and three audience cards of 4 columns linking to each reader's page: the title (`h3`) and, at the foot, the destination (`label`) and an arrow in a circle. The video's still sits under it, shown while it loads and instead of it under reduced motion.
  `<section class="hero hero-home">`: `<img class="hero-img">` (the still), `<video class="hero-img hero-video" autoplay muted loop playsinline aria-hidden="true">`, `<div class="site-container">` with the `.site-grid` of P-HERO-PAGE, then `<nav class="row audiences" data-per-row="3">` of `<a class="audience">` (`<span class="text-h3 audience-title">`, `<span class="audience-foot">` with the `label` and `<span class="audience-arrow">` around the arrow).
- **P-FOOTER.** `--bg-brand-strong`, the same on every page: on 1–3 the logo, 32 under it the contact lines (phone, email, LinkedIn: each an icon in a 36 red circle, 12 before its `base` text) and the language at the foot; the pages on 4–5, the legal links on 6–7 (`label`, 20 apart); two offices on 9–10 and 11–12 (a photo, 16 under it an `h5` name, 4 under that an `sm` address).
  `<footer class="footer">`: a `.site-container` holding a `.site-grid` of `<div class="ft-brand">` (`<img class="ft-logo">`, `<ul class="ft-contact text-base">` of `<li><a><span class="ft-icon"><img alt=""></span>Text</a></li>`, the language), two `<ul class="ft-list text-label">`, two `.ft-office` (`img`, `<p class="text-h5">`, `<address class="text-sm">`).

### Sections

- **Section and band.** `<section class="section">` on the page, `<section class="section band">` a band; inside, `.site-container` and, for columns, `.site-grid`. A child of `.site-grid` takes `data-col="1-3"`, `1-5`, `1-6`, `3-10` (a centred head whose title runs past 4–9), `4-9`, `5-12`, `7-12`, `8-12` or `9-12` from desktop, and for the approved pages' layouts `2-5`, `2-6`, `2-11`, `7-11` or `8-11` (below it spans the row); `.center` and `.end` align it. `<hr class="rule">` is a rule with `--subsection-gap` on each side (between a head and its grid). `.after-head` puts a body `--head-gap` under its head, `.sub` starts a sub-section, `.after-eyebrow` sits 32 under an eyebrow alone.
- **Head.** `<div class="head">`: `<p class="text-label eyebrow">`, `<h2>`, an intro `<p class="text-lg">`. Running text: `<div class="prose">` (paragraphs 24 apart; they wrap pretty by themselves). `.strong` gives a short lede `--txt-strong`; `.medium` the Medium weight for a short emphasised line, never a paragraph.
- **P-SPLIT.** A 3:2 photo on 1–6 and the text on 8–11 (8–12 for documents), or the text on 1–5 and the photo on 7–12, centred on each other; two splits in a row switch sides. For text with one photo; not when the text is half again as tall as the photo (P-NARROW, then the photo), never text alone (a placeholder).
- **P-SPLIT-HEAD.** Eyebrow and `h2` on 1–6, an `lg` intro on 8–12 at the title's foot, over a full-width body (a grid of cards).
- **P-CENTRED-HEAD.** Eyebrow, `h2`, an optional intro and button, centred on 4–9, over value cards or alone in a band (Recent moves); never over a list or tiles (`.head.centred`; with a button, `<div class="cta" data-col="4-9">` around the head and the button, 40 apart).
- **P-NARROW.** One column on 4–9 for three paragraphs or more: an `h2` and paragraphs, with P-FACTS, P-QUOTE and a photo as wide as the column between them, 80 apart; between chapters a rule with 80 on each side.
  Its P-NUMBERS each take their figure's width, spread across the column. `<div class="narrow" data-col="4-9">` of the blocks: `.prose` (an `<h2 class="text-h4">` and its paragraphs), P-FACTS, `<hr class="rule">`, P-QUOTE, `.photo.r-16-9`.
- **P-STORY** (Case). P-SPLITs alternating band and page and switching sides, ending in a band with an `h2`, P-NUMBERS and a large P-QUOTE on 2–11. The splits (SP-3): the text on 2–6 and a square photo on 8–11, then the photo on 2–5 and the text on 7–11; the text the period (`base`, `--txt-strong`) 12 over an `h2` at `h4` size, a paragraph 20 under it, then 40 under them a numbered list or label-value lines.
  Each split `<section class="section band story">` or `<section class="section story">`, its text `<div class="story-text" data-col="…">`: the `.head` (`<p class="text-base strong">2018</p>`, the `h2`, the paragraph), then `<ol class="numbered text-base">` of `<li><span class="num">01</span>…</li>` (a rule on top, the numbers red), `<dl class="pairs text-sm">` of `<div><dt>…</dt><dd>…</dd></div>` (label and value on one line, 16 apart with a rule between; a link in a value red, with the arrow). The last band, `<section class="section band">`: `<div class="story-end" data-col="2-11">` (the `h2`, the P-NUMBERS row, `<hr class="rule">`, the quote).
- **P-NEXT-STEPS.** The head on 1–5; on 7–12 one to three steps 40 apart, each a rule on top, 20 to an `h4`, a `base` line and its arrow button (12, 12, 24 apart). One step alone has no rule and no icon and centres on the head. Use it for actions that lead elsewhere; the conversation invitation is a P-CTA-BAND, never a step.
  `<div class="site-container site-grid">`: the `.head` on `data-col="1-5"`, `<div class="steps" data-col="7-12">` of `<div class="step">` (`<h3 class="text-h4">`, `<p>`, the button).
- **P-PHOTO-BAND** (Our approach: How we invest). A section on a full-bleed photo, `--section-gap` over and `--band-y` under its content (80 on a phone), a 20% shade over the photo: its head in white (the eyebrow too) on 1–4, its text in two columns 24 apart on 7–12 (one on a phone), then fact cards on white, 100 under them. For a block that has a photo of its subject and four or more facts.
  `<section class="section band ap-invest">`: `<img class="ap-invest-img" alt="">`, the `.site-container` (a `.site-grid` with the `.head` and `<div class="ap-invest-text" data-col="7-12">`, then `<dl class="row ap-facts">` of fact cards).
- **P-CTA-CARDS** (Our approach's close). Two linked cards stacked at the end of a full-bleed photo, 850 tall on desktop, 16 apart: Home's audience card, larger, padded 40, at least 360 tall; a 48 line icon 24 over an `h3`, at the foot the destination (`label`) and the arrow in a 48 circle; the whole card is the link (hover: Motion). For the page's two closing actions (one to a page, one to the contact dialog) where the page ends on a photo; one action alone is a P-CTA-BAND.
  `<section class="ap-paths">`: `<img class="ap-paths-img" alt="">`, in the grid `<div class="ap-paths-cards">` of `<a class="audience path">` (`<span class="path-top">` with the icon `<svg class="path-ic">` and `<span class="text-h3 audience-title">`, then `<span class="audience-foot">` with the `<span class="text-label">` and `<span class="audience-arrow">` around the arrow).
- **P-CONTACT** (Investment criteria, the contact dialog). A deal form beside its contact block: on 1–5 an `h2` (no eyebrow, at most 565 wide) 80 over the contact lines (60 on a phone), each a 48 circle (a 0.5px `--bd-brand` ring, a 16 glyph), 20 to an `sm` Medium label over the value in `h5` `--txt-brand`, 32 apart (24); on 7–12 the large form.
  `<ContactForm id="…" />` (`src/components/ContactForm.astro`): `<div class="site-grid ct-block">` with `<div class="ct-side" data-col="1-5">` (`<h2 class="ct-title">`, `<ul class="ct-list">` of `<li><a href="mailto:…"><span class="ct-ic">` + the glyph `</span><span class="ct-line"><span class="text-sm bold">Email Address</span><span class="text-h5">info@…</span></span></a></li>`) and the form. On a page a `<hr class="rule ct-rule">` sits `--section-gap` over it.
- **P-DOWNLOADS** (ESG). Documents to download under a split's head: one row each, 16 inside, a `--bd-default` rule between rows (none under the last): the file glyph (32, 24 below desktop), 16 to the name (`h6`, `--txt-brand`, "Download …"), the download icon (24; 20) at the end. The whole row is the link. A single document is a button with the download icon (`.btn` with the icon in place of the arrow).
  `<ul class="docs">` of `<li><a class="doc" href="…"><svg class="doc-file">…</svg><span class="text-h6">Download PAI statement</span><svg class="doc-dl">…</svg></a></li>`.
- **P-CTA-BAND.** The page's last section, a band like any other: a centred eyebrow, an `h2` at `h3` size and one `lg` line, the arrow button 32 under them, centred too. Never the text at one end and the button at the other.
  `<section class="section band"><div class="site-container cta">`: `<div class="head centred">` (`<p class="text-label eyebrow">`, `<h2 class="text-h3">`, `<p class="text-lg">`), then the button.

### Rows and items

- **P-ROW.** Equal items across the columns: 2 of 6, 3 of 4 or 4 of 3, the head at column 1. `<div class="row" data-per-row="3">` (2, 3 or 4).
- **P-VALUE-CARDS** (Home). 4 cards of 3 columns under P-CENTRED-HEAD: an illustration (200), a number (`h6`), a title (`h4`), a text, then over a rule a `label` line and a text link; the feet line up. For three or four parallel ideas, each with its call to action.
  `<ol class="row sub" data-per-row="4">` of `<li class="value-card">`: `<img class="ill">` (`.founder` for the founder drawing), `<div class="value-head"><p class="text-h6 num">01</p><h3 class="text-h4">`, `<p class="value-text">`, `<div class="value-case">`. Home's cards end on the text link alone, straight under the text (no rule, no `label` line).
- **P-CARDS** (Home's portfolio). 2 cards of 6 columns, `--subsection-gap` between rows: the name (`h4`), 12 under it the year and sector (`base`, 24 apart) and View case (a text link, at the end on desktop), then 24 under them a photo with the company's logo on it; the whole card is the link. Under P-SPLIT-HEAD and a rule, a centred button 80 below.
  `<div class="row" data-per-row="2">` of `<a class="case-card">`: `<div class="case-card-body">` (`<div class="case-card-text">` with `<h3 class="text-h4">` and two `<p class="text-base">`, then `<span class="link text-label">`), `<div class="case-card-media">` (`<img class="photo">`, `<img class="case-card-logo" alt="">`). The button: `<div class="more">`.
- **Pair of cards.** 2 cards of 6 columns, a 16:9 photo, then eyebrow, an `h3`, text and the same arrow button at each foot. On a band the card is `--bg-default` (text padded 40); on the page it has no fill.
  `<div class="row" data-per-row="2">` of `<div class="card has-media">`: `.photo.r-16-9`, `<div class="card-body">` (…, `<div class="action">` with the button).
- **P-TILES** (Portfolio, Case). Tiles of 3 columns: a photo, 8 under it the name (`h6`, `--txt-brand`) over an `sm` sub-line, an arrow at the end; 48 between rows. The whole tile is the link (L-5; hover: Motion).
  `<ul class="row" data-per-row="4">` of `<li><a class="tile">`: `<span class="tile-media"><img class="photo"></span>`, `<span class="tile-body">` (`<span class="tile-text">` with `<span class="text-h6 tile-name">` and `<span class="text-sm">`, then the arrow).
- **P-LISTING** (Portfolio). The listing bar (L-1), P-TILES, then Show more (L-4). For more than 8 items, or a list the reader filters.
  `<div class="listing-bar"><div class="site-container listing-head">`: `<h2 class="text-h3">All investments<span class="count">52</span></h2>`, `<form class="filters">` of `.field`s (`<label class="text-sm">`, `<span class="select text-sm"><select>`); then, in a `.site-container`, the tiles and `<div class="more">` with `<button class="btn btn-outline text-label">`.
- **P-FEATURE** (Portfolio). One item above its list: the photo (16:9, a link) on 1–6; on 8–11 an eyebrow (`label`, `--txt-strong`) 16 over the name (`h2`, `--txt-brand`), then three plain facts in a row (`sm` label, `base` value in `--txt-strong`) and a text link, 40 apart.
  `<a data-col="1-6" class="center"><img class="photo r-16-9" alt="the name"></a>`, `<div class="feature center" data-col="8-11">` (the `.head`, P-FACTS, the `.link`).
- **P-FACTS.** An `sm` Medium label over an `lg` value (line height 1.4), a rule on top: 3 a row (2 when long), never beside a photo (except in P-FEATURE). Use it for a label and a value; a key figure is P-NUMBERS.
  `<dl class="row" data-per-row="3">` of `<div class="fact"><dt class="text-sm">Label</dt><dd class="text-lg">Value</dd></div>`; a content icon goes in the `dt`. Plain facts (the approved pages': a featured case, a case's overview) have no rule, the label 4 over its value and rows 32 apart: `<div class="fact plain">`, the text set by the classes on the `dt` and `dd` (a case's: `<dt class="text-sm medium strong">`, `<dd class="text-sm">`). A website in a value is an underlined red `<a>` with the external-link icon.
  **Fact cards:** four facts or more that make a section's or sub-section's whole body (not inside P-NARROW, P-FEATURE or a case's overview) are cards, never bare text under rules: each fact a card padded 48 60 (60 all round on a photo band, 32 on a phone), at least 320 tall from tablet, `--bg-highlight` on the page, `--bg-default` on a band and `--bg-white` on a photo band, 16 apart, square and flat, its 64 content icon on top, 40 over the label (32 on a phone), the label (`label`, black) 16 over the value (8 on a phone). They keep their cards on a phone (one a row) and never become the compact list. `<div class="fact boxed"><dt class="text-label">` + the content icon + `Label</dt><dd class="text-lg">Value</dd></div>`; every fact of the set has its icon, one for what it says (the same label, the same icon on every page).
- **P-NUMBERS.** A `display` number in `--txt-brand` over its `sm` label (at most 182 wide), 4 apart, no rule, 2 to 4 a row, 60 between rows; real figures only.
  `<div class="row" data-per-row="4">` of `<div class="stat"><p class="text-display">26</p><p class="text-sm">Label</p></div>`.
- **P-PEOPLE** (Team, Investors). Person cards of 3 columns, 20 apart, rows 100 apart: a 4:5 photo, 16 under it the name (`h5`), 8 the role line (`sm`, `--txt-muted`, uppercase), 16 Email and LinkedIn (`label`, underlined), and at the end a 24 arrow, 40 in from the card's edge. The whole card is the link to the person's page (hover: Motion). Four a row on a page of their own (Team); three a row on 5–12 beside a head with its text and button on 1–3 (Investors: Who to call). On a phone each person is a row (Responsive).
  `<div class="tm-grid">` (or `<div class="inv-cards" data-col="5-12">`, its cards also `.inv-card`) of `<a class="tm-card" href="…">`: `<span class="media"><img class="photo"></span>`, `<span class="tm-text">` (`<span class="tm-bar">`, `<span class="tm-info">` with `<span class="tm-id">` (`<span class="text-h5">Name</span><span class="text-sm tm-role"><span>Role</span>…</span>`) and `<span class="ct-links text-label"><span>Email</span><span>LinkedIn</span></span>`, then `<svg class="icon tm-arrow">`).
- **P-PERSON** (a team member's page). No hero: a back link on 1–3, on 4–9 the 4:5 portrait on half the columns, 64 to the name (`h3`) 8 over the office line and 32 over Email and LinkedIn, centred on the portrait; then, a rule with 80 on each side, Background (`h4`, 20 to the text) and Deals they lead (rows padded 16, a hairline between them).
  `<section class="section member">`: `<a class="link link-back text-label">`, `<div class="tmd-body">` (`.tmd-profile` with `.tmd-photo` and `.tmd-info`, `<hr class="tmd-rule">`, `.tmd-sec.tmd-bg`, `.tmd-sec.tmd-deals` with `.tmd-deal` links).
- **P-FUND** (Investors). Fund cards of 3 columns, 4 a row under a centred head on a band, a gutter apart: white, a 1px `--bd-default` edge, square, padded 20 (16 on a phone); a 44 `--bg-brand-muted` circle with its 24 glyph, 12 to the name (`h6`); 24 under them the facts (`sm` Medium label in `--txt-muted` over a `base` value in `--txt-strong`), the first on a row of its own, then two a row, 24 apart.
  `<div class="row after-head" data-per-row="4">` of `<div class="fund-card">`: `<div class="fund-head"><span class="fund-ic">` + the glyph `</span><h3 class="text-h6">Fund name</h3></div>`, `<dl class="fund-facts">` of `<div class="fund-fact"><dt class="text-sm bold">Size</dt><dd class="text-base">…</dd></div>` (the first also `.fund-wide`).
- **Value card with a case** (Our approach). P-VALUE-CARDS whose case has a photo: 40 under the text a rule (none on a phone), 40 under it a 96 square photo, 20 to its line and 12 to the text link. `<div class="value-case ap-case"><img class="ap-thumb" alt="" width="96" height="96"><div class="ap-case-text"><p>…</p><a class="link text-label">View Xomnia</a></div></div>`.
- **P-QUOTE.** The words in `h3`, the speaker 32 under them (48 in a story's last band, 24 on a phone): an 80 square photo (60 on a phone) beside the name (`--txt-strong`) and role in `sm`.
  `<figure class="quote"><blockquote class="text-h3"><p>“…”</p></blockquote><figcaption class="quote-by text-sm"><img alt=""><span><span class="strong">Name</span><br>Role</span></figcaption></figure>`.
- **Photo.** `<img class="photo">` (3:2), `.photo.r-16-9`, `.photo.r-1-1`, `.photo.r-16-15`, `.photo.r-4-5` (a person); where each goes: Shapes. A photo to come: `<Photo class="photo" width={…} height={…} alt="…" />` without a `src` (`src/components/Photo.astro`: a grey box in the photo's own ratio). Always `width`, `height` and `alt` on an `img`.
- **Content icon.** Shows what an item is about (a criterion, a fact): Home's illustrations (How we build value) drawn small, 64 square, never a line icon from an icon set. One per item of a set, all from one set, over the item's label (24 in a fact card, 16 in a plain fact or a step and in a fact card on a phone); a single item gets none. Isometric blocks (a cube, a slab, a column, a stack, a globe, a dial) seen from the front corner at 30°, their faces filled in the colour of the surface they sit on (`--bg-default` on the page and on a white card, `--bg-highlight` on a band and on a beige card: the drawing reads by its edges, never a beige shape on white), their edges `--txt-strong` at 1.25 with round ends and joins, the edges inside a shape at 35%; one object, the one that tells the idea, outlined in `--txt-brand`. One to four objects, no text, no gradient, no shadow; the same meaning, the same icon on every page. Its stroke keeps its drawn width at every size (`vector-effect: non-scaling-stroke`, set by the parts: never resize a drawing to change its weight), and its drawing starts at the box's left edge and sits on its bottom (the viewBox cropped to it), so it lines up with the label under it.
  `<svg class="content-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`: a shape's outline `<path class="face">`, its inner edges `<path class="inner">`, the accent object in `<g class="accent">`. Home's illustrations follow the same rule, inline (never an `<img>`, whose colours can't follow the surface): `<svg class="ill">` with the same classes.

### Actions and forms

- **Button:** one component, `.btn`, a style and a size; the `label` role. A new look is a style or a size here, never a new component or a height set by its place (`.form .btn`).
  - Styles: **primary** (`.btn-primary`: `--bg-brand`, `--txt-white`, the arrow 8 after the label) for a section's or a form's call to action; **outline** (`.btn-outline`: `--txt-brand` with a `--bd-brand` edge and no fill, the page shows through, a `<button>` too: never the browser's grey; no arrow) for a secondary action (Show more).
  - Sizes, for either style: **base** (no class) 48 tall from 1280, shrinking to 44 at 390; **large** (`.btn-lg`) 64 from 1280, shrinking to 56 at 390, for the large form's Submit. A field has the same two heights (`.input`, `.input-lg`). No small size.
    `<a class="btn btn-primary text-label" href="…">Label<span class="arrow" aria-hidden="true"><span>` + the arrow twice + `</span></span></a>` (a `<button>` for Send), `<button class="btn btn-outline text-label">`. The arrow: `<svg class="icon" viewBox="0 0 16 16" fill="none"><path d="M9.333 12.667 14 8 9.333 3.333M14 8H1.333" stroke="currentColor" stroke-width="1.5"/></svg>`.
- **Text link:** `label` in `--txt-brand` and an arrow, with a 2px `--bd-brand` underline under both (the text and the arrow, never the text alone), 4 under them. Without its arrow where several sit in a row (a person's Email and LinkedIn, 16 apart) or below desktop in a card. For a name or place inside content (a case, a company); an action that leads on is a button. `<a class="link text-label" href="…">Xomnia ` + the arrow `</a>`.
- **Interface icons** (the arrow, the chevrons, menu, close, the external link) are lines of one weight: 1.5 on screen at every size they are drawn (16 in a button or a link, 24 on a tile, 13 on a phone's audience row), round ends and joins. The parts set it (`vector-effect: non-scaling-stroke`): never a weight other than 1.5 in an icon's markup, never an icon scaled up to look bolder. A filled glyph (the footer's phone, email, LinkedIn) is no line icon.
- **Eyebrow:** black (`--txt-strong`), plain and always `label` size, on every page and in every part (a featured case's, a value card's "Featured case" line); a link is red with its underline and arrow, so an eyebrow never looks clickable.
- One call to action per section.
- **P-FORM.** A head, the fields 2 a row (24 between columns, 20 between rows, never the row's own gaps; every input of the base size and the inputs of a row on one line, whatever their labels wrap to; a file field on a row of its own, so its file name stays readable, and a field left alone before it on a full row too), the note (`sm`) and Send; in a page, beside a photo on a band (P-SPLIT), or in the contact dialog.
  `<div class="row" data-per-row="2">` of `<div class="field"><label class="text-sm" for="…">Name <span class="req">*</span></label><input class="input text-sm" id="…" name="…" required></div>`, then `<div class="form-foot after-eyebrow">` with the note `<p class="text-sm">` and the button.
- **Large form** (the deal form, P-CONTACT): the same parts at the large size (`.input-lg`, `.btn-lg`). Fields on white with a 1px `--bd-default` edge, padded 16, their text at `base`; the label `base` Medium in `--txt-strong`, 4 over its field; 16 between columns, 40 between rows (24 on a phone); Submit the primary button across the form, with the arrow, the note (`sm`) centred 16 under it. An example in a field (`placeholder`, `--txt-muted`) shows what to enter; the label stays above.
  `<form class="ct-form">`: `<div class="ct-fields">` of `<div class="field"><label class="text-base bold" for="…">Your Name</label><input class="input input-lg text-base" …></div>` (`.ct-wide` across both columns), then `<div class="ct-submit">` with `<button class="btn btn-primary btn-lg text-label">` and `<p class="text-sm">`.
- **File upload** (the large form): a drop zone 80 tall (72 on a phone), a dashed 1px `--bd-brand` edge on white: a 56 `--bg-brand-muted` tile with the add glyph (48 on a phone), 16 to "Upload new file" (`base` Medium, `--txt-brand`) over its hint (`sm`: the types and the size it takes). The file input covers the zone (a click or a drop). Once a file is chosen a card takes its place: a `--bd-default` edge, radius 8, padded 16, the file's glyph 12 before its name (`sm` Medium, `--txt-brand`, cut with … when long) over its size and status. `data-state="uploading"`: a 5% red fill grows across it, the status says "Uploading..." and Submit is disabled; `done`: a `--txt-success` check after the size and a remove button (32) at the end. Not a PDF or DOCX, or over 10 MB: a message under the zone.
  `<div class="field ct-wide upload" data-upload>`: the `<label>`, `<div class="up-zone">` (`<input class="up-input" type="file">`, `<span class="up-plus">`, `<span class="up-text">`), `<div class="up-card" hidden>` (`.up-fill`, `.up-doc`, `.up-meta`, `.up-remove`), `<p class="text-sm field-error up-error" hidden>`.
- **Field and button on one line** (a search, a sign-up): one height, so both in one size (never a base button beside a large field); 8 apart, the field taking the room left.
  `<div class="inline">` of the `.input` (or the `.select`) and the `.btn`; its label above, as for any field.
- **Field:** `.input`, the base size (**large**, `.input-lg`: Large form), `--bg-white` in both, a 1px `--bd-strong` edge, `--bd-brand` on focus (and the focus ring from the keyboard, none on a click), its text at least 16px. The `sm` Medium label sits 8 above, joined by `for`; never a placeholder as a label. A required field has `required` and a `--txt-brand` \*; personal fields take `autocomplete` (`name`, `email`, `tel`, `organization`). An error: the edge `--bd-brand` and, 8 under the field, an `sm` `--txt-brand` message saying what to enter (`<p class="text-sm field-error" id="…">`, joined by `aria-describedby`), styled with `:user-invalid`, never `:invalid`.
- **States:** every control has a hover, a press and a keyboard focus, each visible on its own. Focus is `:focus-visible`, a 2px outline 3px off the control, in the line colour of the surface it is drawn on, not the section around it: `--bd-brand` on light (the white language list inside the red menu too), `--bd-white` on red or a photo (the parts set it); inset inside a popover; never `:focus` for a ring, never `outline: none` without it. The ring shows from the keyboard only (Tab, Escape, arrows): a control clicked or tapped has none, a field and a dropdown (`select`) included. Browsers count a click into a field or a select as `:focus-visible`, so the site script marks a pointer press (`data-pointer` on `<html>`, cleared by a key that moves focus, not by typing) and the parts drop the ring then; a field clicked shows its focus by its `--bd-brand` edge alone. A button keeps a transparent border, so its edge shows in a high contrast mode, and its hover fill covers that border (`inset: -1px`), so no ring of the resting colour stays around it.

## From a wireframe to a page

Pick each block's pattern by what its content is, never by how the wireframe draws it.

| The block holds                                  | Pattern                                                                                  |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| The page title, with or without an intro         | P-HERO-PAGE                                                                              |
| Text and one image                               | P-SPLIT                                                                                  |
| Three paragraphs or more, a story                | P-NARROW                                                                                 |
| A title with a short intro, then a grid          | P-SPLIT-HEAD over the grid                                                               |
| A title, then three or four parallel ideas       | P-CENTRED-HEAD over P-VALUE-CARDS (four) or a P-ROW of 3                                 |
| Key figures                                      | P-NUMBERS (in a split's text, or a full-width row)                                       |
| Label and value pairs                            | P-FACTS (four or more as a block of their own: fact cards)                               |
| A quote                                          | P-QUOTE                                                                                  |
| A list of companies or cases                     | P-TILES; with filters or more than 8 items, P-LISTING                                    |
| One item highlighted over its list               | P-FEATURE                                                                                |
| Two large linked items with photos               | P-CARDS, or a pair of cards (three or more: P-TILES)                                     |
| One to three actions that lead elsewhere         | P-NEXT-STEPS                                                                             |
| An invitation to get in touch                    | P-CTA-BAND                                                                               |
| A form                                           | P-FORM (a deal form with an upload, beside its contact lines: P-CONTACT, the large form) |
| Documents to download                            | P-DOWNLOADS (one: a button with the download icon)                                       |
| People                                           | P-PEOPLE                                                                                 |
| Funds or other records with a few facts each     | P-FUND                                                                                   |
| A photo and four or more facts about one subject | P-PHOTO-BAND                                                                             |
| Two closing actions on a photo                   | P-CTA-CARDS                                                                              |
| Anything else                                    | Known gaps: ask                                                                          |

- **Same content, same layout:** content already on an approved page (the audiences, the track record, a case, Recent moves) keeps the pattern and background it has there.
- **Text alone gets a photo:** a text section without an image becomes a P-SPLIT with a placeholder.
- **No text-heavy page:** at least every second section has a photo or a visual block (cards with photos, P-NUMBERS, fact cards, P-VALUE-CARDS); a block of many short texts (label and value pairs, parallel points) is a set of cards with an icon each, never rows of bare text; no more than three paragraphs without one beside or under them.
- **Read a text-only section for a visual:** a photo of its subject, a content icon per parallel item, or a figure as P-NUMBERS; only what the text says, never decoration.
- **Add nothing else:** no extra sections, buttons, dividers or decoration. Photos, placeholders and content icons are the only additions.

**The approved pages**, section by section (a new listing or detail page follows the same order):

- **Home:** P-HERO-HOME; Track record (page, P-SPLIT with P-NUMBERS, SP-1); How we build value (band, P-VALUE-CARDS); Portfolio (page, P-SPLIT-HEAD, a rule, P-CARDS, a button); Recent moves (band, P-CENTRED-HEAD over the news: the LinkedIn feed's embed in `<div class="feed">`, `--head-gap` under the head, its own `elfsight-app-…` class the one outside `base.css`); P-FOOTER.
- **Portfolio:** P-HERO-PAGE with the title only; the featured case (page, P-FEATURE, SP-1); All investments (page, P-LISTING, SP-2); P-FOOTER.
- **Case:** P-HERO-PAGE with side text; the overview (page, P-NARROW: the situation, P-FACTS, the outcome, P-QUOTE, a photo, the story, SP-1); P-STORY; related companies (page, SP-4 over 4 P-TILES); Recent moves (band); P-FOOTER.

## UX rules

**Listings**

- **L-1** A listing's head is one bar between two `--bd-default` rules, 24 inside: the `h2` (at `h3` size) and the count ("All investments 52") centred beside the filters on 7–12 (below desktop under the title); the grid starts 40 under the bar.
- **L-2** One dropdown per filter, each starting on "All …", its label 4 over it; the list follows the filters as they change (no Show results button).
- **L-3** The count is the number of results.
- **L-4** 12 items show; **Show more** (an outline button, centred, 80 under the grid, full width on a phone) adds 12 and goes once all are shown. No page numbers.
- **L-5** The whole tile is the link.

**Forms**

- **F-1** Fields are checked when the form is sent; a field in error is checked again as you type (its look: Field).
- **F-2** Send stays in place and is disabled while sending.

**Writing:** buttons start with a verb or name their destination ("See our investment criteria", "Send"); links name where they go, never "Click here".

## Known gaps

If a page needs one of these, stop and ask; never fill a gap with a guess.

- Pages with no pattern yet: a news listing, an article, a contact page with offices or a map, the investor login, legal pages, the not-found page.
- Navigation beyond the bar and its menu: back links, breadcrumbs, filters saved in the address.
- A filter's open panel (use the browser's own select until it is designed).
- Empty and done states: a listing with no results, a form after it is sent (its file upload's states are designed: File upload).
- Photos for new content: none exist yet; each is a placeholder in its pattern's shape.

## Do's and Don'ts

The last check, for every block; the full rule is in the section named.

- Do read the page against the wireframe line by line: its text word for word, its sections in their order, nothing added (From a wireframe to a page).
- Do give every block a pattern, every colour a token, every text a role, every gap a spacing token or step.
- Do put every part on whole columns, a row's count dividing them, no line past its measure (Layout, Responsive, Typography).
- Do keep every link, button and contact line on one line from desktop (Layout).
- Do alternate page and band, with one `--section-gap` between two page sections (Layout, SP-2).
- Do give every control a focus ring from the keyboard and a 24px target, every field a label above it, and a field and a button on one line one height (Actions and forms).
- Don't add a shadow, a gradient, motion on scroll, a radius (Shapes) or a colour for a hover or a state (Colors).
- Don't put a rule over a single item, leave a block alone beside an empty half of a row, or push a head and its action to the two ends of the container (Spacing, Balance).
- Don't show a state by colour alone or use a placeholder as a label.
- Don't drop a missing photo: show its placeholder.
- Don't crop, squash or recolour a logo: it shows whole, at its own ratio (set its width, never its height too).

## Decisions

Choices a rule did not settle, newest first: date · not X, use Y · why · who. An agent follows them like a pattern's own rule.

- **24 Dec 2026 · footer links at a button's time, not on staging yet** (Ludens): not a nav link's 360 (280 out), use 260 (200 out). Why: the links are stacked 10 apart, so a pointer going down the list lights them all, and at 360 they lagged behind it. The nav keeps 360.
- **24 Dec 2026 · a hero's parallax is an example, not on staging** (Ludens): not on every page's hero, use one example on the design system's Motion page, with a photo from staging (Investment criteria's Munttoren). It lives in `src/pages/examples/`, which UI debug and the design system's parts leave out.
- **24 Dec 2026 · a colour points at a step, not on staging yet** (Ludens): not a token with a hex of its own (`--txt-muted: #717178`), use a step of the ramp (neutral 500, #717179); not brand 50 at #F8EEEE, use Figma's #FDF4F3; not the brand red at #8D1B1D, as Figma's Text, BG and Border Brand have it, use brand 700, #8D191D. Why: Figma's Colors page has the two full ramps, and the CSS had only six of the brand's steps.
- **24 Dec 2026 · links move on too, and reduced motion keeps its fades, not on staging yet** (motion review): not an underline redrawn in a loop while a text link is hovered (keyframes: it snapped when the pointer left), nor one that runs back (nav, footer), use the hover rule of the buttons. Not a language list that pops open, use its 8px and fade, lost when it became a dropdown. Not every transition off under `prefers-reduced-motion`, use fades.
- **24 Dec 2026 · a hover moves on, not on staging yet** (Ludens), on buttons, the nav's buttons, the language, the audience and CTA cards, tiles, person cards and download rows:
  - Not a fill, a bar or an arrow that runs back to where it started when the pointer leaves, use one that goes on out at the end.
  - Not a fill that turns round when the pointer does, use one that finishes its way first. Why: with the pointer going in and out fast it ran back, came in from the right or started in the middle.
  - Not a fill at one speed (`linear`), nor a card at 300, 312 or 520ms by its kind, use `--ease-hover` and three times, a button's, a card's and a text link's, each shorter on the way out.
  - Not 200 and 280ms (160 and 220 out) for a button and a card, use 260 and 360 (200 and 280 out). Why: they felt a bit fast.
  - Not a text link at a card's 360, use 500 (380 out), nor a nav link at a button's 260, use a card's. Why: a thin line that moves alone felt far too fast beside the fills.
- **24 Dec 2026 · sizes are variants, not on staging yet** (Ludens): not a button or a field with its own height set by where it sits (`.ct-submit .btn`, `.ct-form .input`), use one component in two sizes, base and large (the Submit too: 56 at 390, not its 44). No small size at any width: Show more, 40 in Figma, is the base. Not a base field on `--bg-default` beside a large one on white, use `--bg-white` for both. The red button is called primary, not solid (`.btn-primary`). Why: the design system showed them as different components, or missed them. The nav's two buttons (`.nav-btn`, 44) stay apart, a piece of P-NAV.
- **22 Dec 2026 · the demo matches the staging site** (Ludens): not a grey wireframe of the first Figma round, use staging's own markup, CSS, colours, icons and motion. Photos, the hero's video, logos and the LinkedIn feed stay placeholders for now. The tablet layouts below are on staging (its `site.css`, section 9); where one names an older class or count, staging holds.
- **22 Dec 2026 · P-PEOPLE on a wide phone (391 to 767), not on staging yet:** not the photo 148 wide at every phone width, use a photo that grows with the page, then cards or half the columns from 480 (Responsive). Why: at 720 the row's right half was empty. Ludens asked for the photo to scale; the 2 a row is derived from the tablet layout.
- **21 Dec 2026 · tablet layouts decided in review** (Ludens; waiting for foreman-ds). What to use is each pattern's Tablet line in Responsive; here is what it replaced, and why:
  - **Running text and intros:** not 58ch (70 characters). Stacked across 8 columns, it left a third of the row empty. 65ch is a Foreman exception to the 70–75 of AGENTS.md.
  - **P-SPLIT, stacked** (below 64rem):
    - not its paragraph at 65ch: the designer wants the text as wide as the photo over it (about 105 characters a line at 834, 125 at 1023). Past AGENTS.md's measure and Foreman's own 90, for this paragraph only
    - not `--head-gap` and `--subsection-gap` before the paragraph and the documents: the full gaps split the text from what follows it
  - **P-SPLIT, side by side** (from 64rem):
    - not the photo's desktop ratio (3:2 or 16:15): beside a 4-column text the square photo balances it
    - not the text centred on the photo with the figures `--subsection-gap` under the head: the head and the figures line up with the photo's top and bottom
    - not `--head-gap` and `--subsection-gap` in the text: balance beside the square photo
  - **P-HERO-HOME,** below 64rem: not the side text 40 under the title, its line 20 over the intro, the rows 48 under it and 60 under them. The title, the intro and the rows read as one block at the video's foot.
  - **P-NUMBERS,** from 64rem: not 40 between rows of figures. Two a row in a 4-column text, they read as one set.
  - **P-FACTS,** from 64rem: not 1 a row for an odd count. A column of five short facts left half the column empty.
  - **P-VALUE-CARDS:**
    - from 64rem, not 2 a row with the illustration 24 over its number: four cards fit at 1024; 2 a row ran 800 tall
    - from 64rem, not a case's 96 photo beside its line (Our approach): in a card 220 wide the line ran 100 wide and the link broke onto two lines
    - below 64rem, not 40 between the rows of cards: a card's case ran into the illustration under it
    - at every tablet width, not 32 over a card's rule and 40 under it: the case read as apart from its card
  - **P-NARROW and P-STORY,** from 64rem: not the whole 8 columns: a case's content shares one inset column. Asked for as 80px of padding; folded on the grid (712 wide at 1024, 796 with the padding).
  - **P-PEOPLE beside a head** (Investor relations): not rows one a row, beside the head from 64rem: they ran 830 tall and left the row's right half empty; three cards fit from 768 (about 224 wide). 3 does not divide the 8 columns: accepted for this row only.
  - **Dropped, no effect on the page:** `flex-direction` on a grid (P-CONTACT's contact block and lines, P-SPLIT's grid, P-HERO-HOME's container), `height: 100%` and `width: 100%` on blocks already that size (P-HERO-HOME's grid, P-NARROW's head, P-QUOTE, P-STORY's list items, P-FACTS), P-PEOPLE's `.person` as a flex column, P-NARROW's `justify-items: center` (it also shrank the rule between chapters to nothing).

## Code

The CSS is the staging site's: `src/styles/foreman.css` (its `base.css`: the colour, type, grid and spacing tokens, and the parts as classes), then `src/styles/site.css` (its `site.css`, without the font files). `src/styles/patterns.css` holds the layouts decided in this project that staging does not have yet, in the `patterns` layer over them. `src/styles/placeholders.css` draws what has no file yet: photos, logos, the LinkedIn feed.
