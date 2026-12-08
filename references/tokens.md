# Tokens — Design Taste by ArchibongHQ

Starting values. When the project already has a good system, keep its values and only fix how they are used. Let the direction move these numbers; never let habit set them.

## Spacing scale

4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128

- Inside a control: 4–12
- Between related items (rows in a list): 2–8
- Between groups (a label and its list, two cards): 12–24
- Between sections: 32–64; landing sections 80–128
- Row heights: 32 compact, 36 default, 40–44 touch
- Hero: 96–128 from navigation to headline on desktop, 48–64 on mobile

## App layout

- Sidebar 240–280 wide; content fluid with page padding 24–32, capped around 1440–1600
- Top bar / page header 56–64 tall
- Navigation rows 32–36, gap 2–4; section labels 24 above, 8 below
- Stat cards in a row share one height; 3–4 compact cards per row on desktop, numbers only
- Main chart spans at least two thirds of content width, 280–360 tall; a second data block beside it is a list or table, narrower — never a second chart of the same size

## Neutral ramps

Pick one ramp, tinted toward the World. Dark surfaces never read as a colour on their own.

### Dark

| Role | Graphite | Warm | Ink |
|---|---|---|---|
| Deepest surface (sidebar) | #0F0F10 | #12110F | #07080D |
| Page background | #141415 | #161513 | #0B1120 |
| Card | #19191B | #1C1A18 | #111827 |
| Raised (active row, input) | #232325 | #262421 | #1A1E28 |
| Hairline | primary text at 8% | primary text at 8% | primary text at 8% |
| Primary text | #EDEDED | #EFE9DE | #EEF0F5 |
| Secondary text | #A1A1A6 | #AAA398 | #A3A9B8 |
| Muted text and icons | #85858B | #8A847A | #7A8296 |

The house ramp is a variant of the ink column, tuned for the products this skill usually serves: page `#0B1120`, surfaces `#111827` / `#1A2233` / `#232F45`, muted `#9AA4B2`. The table's ink column (`#1A1E28` raised, `#7A8296` muted) is the generic ink ramp; the house ramp above is the one the house uses. Where the two disagree, the house ramp wins on house work. (v2.0.0 reconciliation of audit §12.6 — v1 stated both with no note on which wins.)

### Light

| Role | Graphite | Warm | Ink |
|---|---|---|---|
| Page background | #FAFAFA | #F7F4EE | #F5F7FA |
| Card | #FFFFFF | #FDFBF7 | #FFFFFF |
| Raised | #F4F4F5 | #EFE9DF | #ECEFF4 |
| Hairline | primary text at 8% | primary text at 8% | primary text at 8% |
| Primary text | #171717 | #1F1B16 | #111827 |
| Secondary text | #525252 | #5E554A | #4B5565 |
| Muted text and icons | #737373 | #7B7266 | #6B7487 |

Muted text is for meta and captions only and stays near 4.5:1 on its surface. Body text uses primary or secondary.

Semantic colours, toned to sit inside any ramp: positive #4CC38A dark / #16A34A light; negative #E5484D dark / #DC2626 light. House values: good #22C55E, anomaly #F87171, link #7AB8F5.

## Accent

- Keep a real brand colour. Without one, take it from the World: warm worlds suit amber, coral or ember orange; cool worlds suit cobalt, teal or clear sky blue; natural worlds suit moss or sage. Avoid the purple-to-blue family unless the brand really is purple. Never violet/lavender in the house palette.
- Text on the accent reaches 4.5:1. Darken it or use dark text when it does not.
- The accent covers a few percent of the screen: the primary action, the selection, one key figure. House accent: amber #FFB800.
- On dark themes the primary button can be an off-white from the ramp with dark text, with the accent living in a smaller place (selection, key figure).

## Buttons

- Hero buttons 44–48 tall; navigation buttons 32–36; side padding 16–20
- Primary on dark: off-white + dark text, or the accent. Primary on light: primary text fill + white text, or the accent
- Secondary: raised surface + hairline, primary text
- A soft top highlight (`inset 0 1px 0 rgba(255,255,255,0.12)`) on dark buttons gives depth without glow

## Type

Pick by the character in the direction. One interface family + at most one partner (mono for figures/meta, or a display face for large headlines only). Type-family starting points (from Unslop's table, restored in v2.0.0 — audit §4; pick by character, never by habit):

| Character | Interface | Partner |
|---|---|---|
| Neutral / technical | Geist, Inter, IBM Plex Sans | IBM Plex Mono, JetBrains Mono |
| Warm / editorial | Instrument Sans, DM Sans, Figtree | Newsreader, Instrument Serif, Fraunces |
| Expressive / display-led | Space Grotesk, Bricolage Grotesque | — (display face for large headlines only) |

Inter is a starting point, not a default: it is the most-used face in AI-generated pages and reads as a non-decision. Reach for Geist, Archivo, Outfit, Satoshi, or Cabinet Grotesk first, or the brand's own face. A serif is not a synonym for premium. `font-variant-numeric: tabular-nums` on the body font is the default for figures; a separate mono family is the partner within the 2, not a third family.

| Use | Size | Line height | Weight |
|---|---|---|---|
| Small labels, meta, counts | 12 | 16 | 400, mono welcome |
| Secondary text, captions | 13–14 | 20 | 400 |
| Body, nav items | 14–15 | 20–22 | 400–500 |

At most 3 body sizes; a 4th only for a dense dashboard the brief requests, declared with `--dense` when running the gate (v2.0.0, audit §12.5 — v1 prose allowed it and the checker failed it). Body measure 45–75ch (62ch default); display max 6rem. More space above a heading than below it.
| Logo wordmark | 16–18 | 1 | 500–600 |
| Hero subhead | 18–20 | 28–30 | 400, secondary colour, at most 36rem wide |
| Card figures | 28–32 | 1 | 500, tabular |
| Page title | 28–36 | 1.15 | 400–500 |
| Hero headline | 56–72 desktop, 36–44 mobile | 1.02–1.08 | 400–500 |

Letter spacing 0 for anything under 16px; display text from 40px may go to −0.02em, from 56px to −0.03em. A display serif belongs to large headlines only, never labels or buttons.

## Radius

| Element | Radius |
|---|---|
| Keycap, tag, small button | 4–6 |
| Row, input, button | 8–10 |
| Card | 12–16 |
| Panel or window | 14–20 |

Nested radius: inner = outer − padding, never below 4. A 16px card with 8px padding holds items with an 8px radius.

## Icons

One set, 16 or 18px, 1.5 stroke, colour of the muted or secondary text role, 8–10px gap to the label.

## Depth

- Dark: surface steps + hairline. An active row may carry `inset 0 1px 0 rgba(255,255,255,0.12)`.
- Light: `0 1px 2px rgba(0,0,0,0.05)` for small things, `0 8px 24px rgba(0,0,0,0.06)` for floating ones.

---

*Token values adapted from Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. Credit kept in copies and adaptations, as the licence requires.*
