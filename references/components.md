# Components — Design Taste by ArchibongHQ

One of each, reused everywhere. A component that appears twice with two different looks is a defect — fix it to one.

## Telemetry strip
36–40px, sticky, monospace numerals, never re-flows on update. Contents: product mark, date/period, the 3–5 numbers that say whether the system is alive, status dot, live clock where it matters. Values update in place; only the delta animates (150ms flash).

## KPI card
Value 28–32px, tabular mono, weight 500. Label 11px caps beneath. One-line delta beneath that ("+12% vs last month", "3 fewer vs last month"). Max 4–6 cards above the fold. A sparkline is allowed only on Operate surfaces, only when it carries the number's trend, 60×20px max — never as decoration. No mini-bars, tallies or icons added to fill a stat card; a card may hold a real object when it is the very thing its number counts.

## Event / fixture card
The pick sits on the face: fixture, market + outcome, odds, confidence bar, value edge. Detail is collapsed: rationale, evidence, verifier box. Badges on the face only for facts that change the read (Selection / Thin data / Pivoted / On slips). The one no-bet renders as a No bet card with its reason — never hidden.

## Slip card
Name · booked odds large in the accent · booked-vs-intended legs · BOOKED SHORT / LOTTERY TICKET flags where true · code in large mono with a Copy button (clipboard + fallback, "Copied ✓" for 1.8s) · share link · est. hit rate only where the source has one, otherwise "—", never invented · expandable leg list (first 12). Booked legs/odds are the truth; intended are context.

## Status pill
Fixed semantic palette (ok / degraded / down / pending / blocked — 4–5 states, one colour each). Colour + text label, never colour alone. Red is reserved for genuine anomalies.

## Dense table
36px rows, 12–13px type, sticky header, right-aligned tabular numerals, row hover + keyboard navigation, multi-column filter + sort, bulk-select with a floating action bar. Numbers align right in one column; labels start on one line.

## Filter / search + chips
Search (team/league/text) + filter chips (block, market, positive-edge-only, on-a-slip-only) + a live count ("N shown"). Chips are controls, not decoration.

## Expandable row
The static analogue of a bottom sheet: a row that opens into its detail without leaving the page. Expand/collapse at most 300ms, transform/opacity only.

## Checklist section
Count cards first (pass/fail/warn), then the items. Counts are computed from data, never hardcoded. A stale hardcoded expectation is a defect — the checker prints what it measured.

## Empty state
Headline + reason + next action ("No fixtures yet — run the 06:00 sweep"). An empty state is a designed state, not a blank.

## Skeleton loader
Mirrors the final layout. No generic spinners on content panels.

## Telegram / WhatsApp companions (boards)
- **Telegram:** message 1 = summary card (~600–900 chars, plain text). Message 2 = codes, one line each, built from `codes.json`. Message 3 = the HTML board as a document, caption ≤1024 chars. Inline keyboard, 3 rows: Board / Slips / Top 5 / Fixtures / Copy code. Callback data is a short action token, never a code (64-byte limit). "Copy code" replies with the code formatted so a long-press copies it. No button ever stakes, books or re-books.
- **WhatsApp:** condensed summary + codes + document, in that order. No buttons that pretend to filter or copy.
- **Limits (hard):** text 4096 chars, caption 1024, document 50 MB, ~1 message per second per chat.
