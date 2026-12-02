---
version: alpha
name: Skill Receipts
description: >
  An open-source benchmark that tests whether popular AI agent skills do what their
  READMEs claim, and publishes every result with the raw transcripts. The site's unit
  is the receipt: one page per skill, each claim itemised next to what was measured,
  with the verdict stamped on top.
colors:
  primary: "#181c21"
  primary-hover: "#292e34"
  on-primary: "#fafbfd"
  paper-0: "#fafbfd"
  paper-50: "#f1f4f7"
  paper-100: "#e7ebef"
  paper-150: "#dce0e5"
  paper-200: "#ced3d8"
  paper-300: "#acb2b8"
  paper-400: "#868d94"
  paper-500: "#6d747b"
  paper-600: "#555c63"
  paper-700: "#3d4349"
  paper-800: "#292e34"
  paper-900: "#181c21"
  green-100: "#dcf4e2"
  green-600: "#15733c"
  green-700: "#135c30"
  amber-100: "#ffeacf"
  amber-600: "#935a00"
  amber-700: "#794900"
  red-100: "#ffe8e3"
  red-600: "#c02d22"
  red-700: "#a02018"
  background: "#e7ebef"
  receipt: "#fafbfd"
  well: "#f1f4f7"
  on-surface: "#181c21"
  on-surface-muted: "#555c63"
  rule: "#ced3d8"
  rule-strong: "#181c21"
  input-edge: "#6d747b"
  link: "#181c21"
  focus-ring: "#181c21"
  verdict-holds: "#15733c"
  verdict-partial: "#935a00"
  verdict-not-supported: "#c02d22"
  verdict-inconclusive: "#555c63"
  verdict-harmful: "#181c21"
  sim-tint: "#ffeacf"
  on-sim-tint: "#794900"
typography:
  display:
    fontFamily: Archivo
    fontSize: 56px
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: -0.03em
    fontVariation: "'wdth' 75"
  headline:
    fontFamily: Archivo
    fontSize: 31px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.02em
    fontVariation: "'wdth' 75"
  title:
    fontFamily: Archivo
    fontSize: 20px
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: -0.01em
  body:
    fontFamily: Archivo
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Archivo
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
  figure:
    fontFamily: Martian Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 87.5"
  figure-strong:
    fontFamily: Martian Mono
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.5
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 87.5"
  stamp:
    fontFamily: Archivo
    fontSize: 15px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: 0.02em
    fontVariation: "'wdth' 62"
rounded:
  receipt: 2px
  control: 6px
  stamp: 6px
  well: 8px
  popover: 10px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 40px
  2xl: 64px
  3xl: 96px
  receipt-width: 760px
  rail-width: 280px
  target: 44px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.control}"
    height: 44px
    padding: 16px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.receipt}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.control}"
    height: 44px
    padding: 16px
  receipt:
    backgroundColor: "{colors.receipt}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.receipt}"
    padding: 40px
  well:
    backgroundColor: "{colors.well}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.well}"
    padding: 16px
  stamp-holds:
    textColor: "{colors.verdict-holds}"
    rounded: "{rounded.stamp}"
  stamp-partial:
    textColor: "{colors.verdict-partial}"
    rounded: "{rounded.stamp}"
  stamp-not-supported:
    textColor: "{colors.verdict-not-supported}"
    rounded: "{rounded.stamp}"
  stamp-inconclusive:
    textColor: "{colors.verdict-inconclusive}"
    rounded: "{rounded.stamp}"
  stamp-harmful:
    backgroundColor: "{colors.verdict-harmful}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.stamp}"
  sim-notice:
    backgroundColor: "{colors.sim-tint}"
    textColor: "{colors.on-sim-tint}"
    padding: 12px
  input:
    backgroundColor: "{colors.receipt}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.control}"
    height: 44px
---

# Skill Receipts design

## Overview

**Modes.** The receipt pages and the leaderboard are *Read* surfaces that hold data
you operate on (switch setups, open evidence, copy a badge). Methodology and the
changelog are *Read*. The home page is a light *Persuade*: it states the product and
lists the receipts, nothing else. Request a test is *Operate*.

**Scene.** A developer at a desk on a weekday afternoon, an agent busy in another
window, follows a badge from a skill's README (or a link in a thread) to find out
whether the claim on that README is real. They read sceptically, line by line,
comparing numbers, in a bright room on a laptop; sometimes on a phone in the
evening. That sentence decides light paper, dense but legible figures, and no
dark scheme (see Decisions).

**Mechanism in one sentence.** Each skill's own advertised claim is re-run as a
paired experiment against no skill and a same-length placebo, and the measured
result is printed next to the quoted claim with a verdict stamped across it.

**The rut.** Benchmark sites in this category ship a near-black dashboard with a
neon accent, model logos, a ranked table with a gradient bar per row, and hero
metrics. Skill Receipts must not look like a leaderboard for models, because it
explicitly isn't one (PRD non-goal: ranking models or harnesses).

**The world: the audited receipt.** The PRD pins it in its own words: "the site's
unit is the receipt", "with the verdict stamped on top", "one verdict stamp per
claim". So the world wins outright and is rendered in every atom. Things from the
audience's own life it draws on, across three material families:

- *Paper:* a thermal till receipt (itemised lines, dotted leaders, a total, the
  torn zig-zag edge), and the Nutrition Facts panel (heavy black rules separating
  sections, figures right-aligned).
- *Ink:* the rubber stamp an auditor or customs officer presses on a document:
  uppercase condensed type in a rounded frame, slightly rotated, ink uneven.
- *Print figure:* the forest plot from a clinical-trial paper: one axis, a dot and
  a whisker per arm, a vertical line at zero. That is literally what the PRD's
  "interval chart per claim" is.

**Signature.** The receipt: each claim printed as a line item (claimed, then
measured with its interval, against no skill and the placebo), with the verdict
rubber-stamped across the item. On first view the stamps press down once.

## Colors

Posture: **restrained.** Paper and ink carry the whole interface; colour appears
only as stamp ink, and every stamp ink means exactly one verdict. There is no brand
accent: `primary` is the receipt's ink, because a colour that means nothing would
compete with the five that mean something.

- **Paper ramp** (hue 250, chroma 0.003–0.014): thermal paper is a blue-white
  (optical brighteners) printed in a cool near-black. `paper-0` is the receipt,
  `paper-100` the counter it lies on, `paper-50` a well, `paper-200` hairlines,
  `paper-500` input edges (4.58:1), `paper-600` muted text, `paper-900` ink.
- **Stamp inks** (status ramps, rendered by every verdict): green 152 *holds*,
  amber 68 *partial*, red 29 *not supported*, graphite (`paper-600`) *inconclusive*,
  and *harmful* is a solid black box, after the pharmaceutical black-box warning,
  the strongest label in print. A stamp always carries its word, so colour is never
  the only cue.
- **Simulated notice** uses the amber tint (`amber-100` with `amber-700` text):
  it is a caution, and it is never confused with a verdict because it is a band,
  not a stamp.
- Hovers on filled controls are a solid next step (`primary-hover` = `paper-800`).

**Measured pairs** (culori, `scripts/palette.mjs`; rendered pairs re-measured with
`contrast.mjs`, see below): ink on receipt 16.52, muted on receipt 6.59, muted on
counter 5.68, holds 5.72 / 4.93 (receipt / counter), partial 5.47 / 4.72,
not supported 5.60 / 4.83. **Lowest token pair: partial ink on the counter,
4.72:1.** The lowest rendered pair is recorded in the Verification section.

## Typography

- **Archivo** (variable, `wdth` 62–125, `wght` 100–900) for everything set in
  words. Its condensed black cut is the stamp face and the heading face, a
  grotesque in the lineage of the Nutrition Facts panel and of stamp type. Body at
  400, headings and stamps at 800: two weights, at the extremes.
- **Martian Mono** (`wdth` 87.5) for figures only: measured values, intervals,
  token counts, dollars, commit hashes. These are measurements, which is the one
  role mono has here; it is the till printer's voice. Tabular numerals everywhere
  a figure is compared.
- Scale 1.25 from 16px: 13 (labels), 16 (body), 20 (title), 25, 31 (headline),
  39, 49, 56 (display, fluid: `clamp(2.5rem, 1.6rem + 3.6vw, 3.5rem)`). Display
  tracking −0.03em, `text-wrap: balance` on headings, `pretty` on prose.
- Labels and table heads: Archivo, 13px, sentence case, untracked. No eyebrows.

## Layout

- The page is a counter (`paper-100`); the receipt is a paper strip on it, 760px
  max, with a two-layer shadow and a torn zig-zag bottom edge. On desktop a 280px
  rail beside it holds the setup switch, badge and evidence links.
- Nutrition-panel rules organise the receipt: an 8px ink rule under the header, a
  3px rule between claims, hairlines between lines inside a claim. Rules are real
  borders (they are dividers), so they're allowed.
- Rows, not cards. The home page lists receipts as ledger lines; the leaderboard is
  a table. No card grid anywhere.
- At 390px the rail drops below the receipt, the receipt loses its margins and
  the zig-zag edge stays; forest plots keep their full axis and shrink labels.

## Elevation & Depth

- The receipt floats: `0 18px 40px oklch(0.225 0.011 250 / .14), 0 4px 10px
  oklch(0.225 0.011 250 / .08)`, the two-layer float shadow from craft §4.
- Popovers and the badge panel use the ring (`--shadow-border`) over
  `border: 1px solid transparent`.
- No other shadows. Stamps are ink, so they have none.

## Shapes

- Receipt: 2px (cut paper). Controls and stamps: 6px. Wells: 8px. Popovers: 10px.
- Inside the receipt nothing is nested with padding, so no concentric pair occurs
  except the badge popover (10px outer, 4px code block inside 6px padding = 10px).

## Components

- **Stamp.** Archivo 800 at `wdth` 62, uppercase (it is the stamp's text, not a
  label), 2px ink frame, rotated −2° to −4° by a hash of the claim id so a page of
  stamps doesn't look cloned, ink unevenness from a static SVG `feTurbulence` mask.
  Harmful inverts into a black box with paper text. Set at 18px with 0.03em
  tracking (receipt header) and 16px with 0.02em (ledger rows), so the uppercase
  stays inside the tracked-caps floor. Simulated stamps carry a "simulated" line
  inside the frame in sentence case, 12px, untracked.
- **Forest plot.** One horizontal axis per claim in "change vs. no skill". Baseline
  is the zero line with its own noise band, the placebo a hollow dot with whiskers,
  the skill a solid dot with whiskers, the claimed size a dashed ink tick labelled
  "claimed". Hand-drawn SVG; shadcn's chart (recharts) has no forest plot.
- **Line item.** Label left, dotted leader, figure right: the till receipt line.
- **Setup switch.** Two links styled as a segmented control (`aria-current`),
  because switching setups navigates to a shareable URL.
- **Buttons, inputs, popover, tooltip, tabs, select, toast:** shadcn on Base UI,
  re-themed to these tokens. Primary is an ink fill; secondary is receipt paper
  with a ring.
- **Form fields** show focus as a 2px ink edge instead of the site-wide outline.
  An invalid field keeps that 2px ink edge at rest, so when it has focus it also
  gets the site's 2px outline at a 2px offset. Otherwise the field a failed submit
  moves focus to looks unfocused.

## Motion

- Easing `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`; press 150ms to 0.96 under
  `motion-safe` and never when disabled; hover colour 150ms on `background-color`.
- **The authored moment** is the stamp press on a receipt page: each stamp enters
  from `scale(1.18)` and `opacity: 0` to its resting rotation over 360ms on
  `--ease-out`, the claim stamps 100ms apart, once. Under reduced motion it is an
  opacity fade only. The hidden state lives only in the `from` keyframe with
  `animation-fill-mode: both`, so with animation off the stamps are simply there.
  360ms exceeds the 300ms UI cap on purpose: it's the page's one entrance moment.
- Nothing else animates on load. Popovers scale from their trigger (Base UI's
  `--transform-origin`), 200ms in, 150ms out, through Base UI's
  `data-starting-style` / `data-ending-style` attributes.
- The select has no open animation on purpose: it opens aligned over its trigger
  (`alignItemWithTrigger`), like a native menu, and a scale from that position
  reads as a jump. It's keyboard-heavy too, which rules motion out on its own.

## Do's and Don'ts

- Do print every number with its interval, its unit and its comparison.
- Do mark simulated data on every surface it reaches: a banner, a line inside every
  stamp, the badge text, the OG image, and `noindex` on the whole site.
- Do quote claims verbatim from the source the PRD cites, and link that source.
- Don't give any colour a second meaning. Don't use colour for decoration at all.
- Don't print a number the PRD or the stats engine didn't produce. A missing fact
  is a visibly marked slot.
- Don't use cards, eyebrows, hero metrics, gradients, glows or emoji.

## Decisions

- **No dark scheme.** The world is paper; a dark receipt is a costume change, not a
  theme. `color-scheme: light`.
- **No WebGL.** Paper and ink is a material world, so `glsl-studies.md` was read.
  Its print studies (letterpress, halftone) would be decoration on a Read/Operate
  surface, which that reference itself rules out. Stamp ink unevenness is a static
  SVG filter mask, computed once.
- **Mirror test.** A neighbouring benchmark PRD lands on a dark dashboard with
  model logos and a neon bar chart. Nothing here survives that swap: paper, stamps
  and forest plots come from this product's name and its paired-arm mechanism.
- **Known lint exceptions** are recorded in the Verification section with reasons.

## Verification

From the render pass on the dev server (build §5), at 1440, 768 and 390px with
reduced motion, plus the open select.

- **sloplint** (`app components --scope app`): 1 FAIL, 0 REFLEX, 0 WARN. The FAIL
  is gate 20 ("no Hallmark stamp"), which is hallmark's own bookkeeping and a known
  false positive outside its flow. Floor gates 63 (no middle dots) and 67 (tracked
  caps) pass: stamps were resized for 67, and the separators rewritten for 63.
- **Motion scan** (transitions-agent 0.11.2): 84/100. Its two findings are popover
  and select "no transition". Popover does transition, via Tailwind
  `data-starting-style` / `data-ending-style` variants the scanner doesn't read; the
  select has no motion on purpose (see Motion).
- **Contrast** (`contrast.mjs`, 11 routes × 1440 and 390): 0 failing pairs. Lowest
  rendered pair: **Partial stamp ink `#935a00` on the counter `#e7ebef`, 4.73:1**
  (the 404 and home OG use the stamp on the counter). Lowest on receipt paper:
  Partial ink on `#fafbfd`, 5.47:1. Lowest body text: muted `#555c63` on the
  counter, 5.65:1. The open select's highlighted item (ink on `muted`) was checked
  by eye; contrast.mjs can't drive a trusted click. Its one "unmeasured" item was a
  stray "▼" text node inside the select chevron (Base UI's default Icon child
  leaking through `render`), which also polluted the combobox's name; fixed.
- **Keyboard:** Tab walks on home, a receipt and the request form. Every stop has
  a visible ring and a name; the skip link is first. Escape closes the open select
  and returns focus to its trigger.
- **Request form, re-checked 2026-12-02** after requests moved to GitHub issues.
  Production build, reduced motion, 1440 and 390; states covered: empty,
  validation errors, an over-long claim and an open select.
  - Contrast: 0 failing pairs in every state. The lowest pair on the form card is
    muted `#555c63` on `#fafbfd`, 6.54:1.
  - Tab order: skip link, notice, nav, the repo link, the six fields, the button,
    the aside. Every stop has a ring and a name.
  - Both selects open with Enter, Space or ArrowDown, pick with Enter, and close on
    Escape with the value unchanged and focus back on the trigger.
  - A keyboard-only submit opens the issue link with `& # % +`, quotes, a line
    break and non-Latin text intact. With scripts off, the server action returns
    the errors, or redirects to the same link.
  - The pass found the invisible focus on invalid fields (see Components), now
    fixed. sloplint is unchanged.
  - No fresh-eyes review this time: the dispatching worker setup doesn't allow
    subagents.
- **Reviewer:** two fresh-eyes rounds, both `fix`. Round 1 raised one HIGH (guard lines gave no reason) and eight others: red reused outside verdicts, home stamps unnamed for screen readers, the harmful stamp's ink filter, the cost table at 390, the setup switch hidden below lg, run-index labels, unpinned versions and a one-row rank column. All were applied. Round 2 confirmed those and raised one HIGH (a failed guard printed as "−5.0", inside the limit) and two MEDIUMs (the chip and label running together for screen readers; the select's 1px error edge). Fixing the HIGH showed it was a float artefact: the drop was exactly 5.000000000000003, so the guard now compares past a 1e-9 tolerance, Caveman's compression claim on setup B holds, and guard values print extra digits only near an edge. These were applied after the final round, inside the two-round cap, so they were not re-reviewed.
