# Components — Design Taste by ArchibongHQ

One of each, reused everywhere. A component that appears twice with two different looks is a defect — fix it to one.

## Telemetry strip
36–40px, sticky, monospace numerals, never re-flows on update. Contents: product mark, date/period, the 3–5 numbers that say whether the system is alive, status dot, live clock where it matters. Values update in place; only the delta animates (150ms flash).

## KPI card
Value 28–32px, tabular mono, weight 500. Label 11px caps beneath. One-line delta beneath that ("+12% vs last month", "3 fewer vs last month"). Max 4–6 cards above the fold. A sparkline is allowed only on Operate surfaces, only when it carries the number's trend, 60×20px max — never as decoration. (v2.0.0 reconciliation, audit §4: Unslop and Impeccable ban sparklines outright. This skill keeps the narrow Operate-only allowance deliberately — a trend line on an ops surface is data, not decoration — and the 60×20px cap plus the trend-only condition are the reconciled boundary. Outside Operate, the ban stands.) No mini-bars, tallies or icons added to fill a stat card; a card may hold a real object when it is the very thing its number counts.

## Record card
The key facts sit on the face: title, the one number or status that matters, a short label. Detail is collapsed: rationale, evidence, related records. Badges on the face only for facts that change the read. A record with nothing to show renders as an empty card with its reason — never hidden.

## Status pill
Fixed semantic palette (ok / degraded / down / pending / blocked — 4–5 states, one colour each). Colour + text label, never colour alone. Red is reserved for genuine anomalies.

## Dense table
36px rows, 12–13px type, sticky header, right-aligned tabular numerals, row hover + keyboard navigation, multi-column filter + sort, bulk-select with a floating action bar. Numbers align right in one column; labels start on one line.

## Filter / search + chips
Search (text) + filter chips + a live count ("N shown"). Chips are controls, not decoration.

## Expandable row
The static analogue of a bottom sheet: a row that opens into its detail without leaving the page. Expand/collapse at most 300ms, transform/opacity only.

## Checklist section
Count cards first (pass/fail/warn), then the items. Counts are computed from data, never hardcoded. A stale hardcoded expectation is a defect — the checker prints what it measured.

## Empty state
Headline + reason + next action ("No records yet — add one to get started"). An empty state is a designed state, not a blank.

## Skeleton loader
Mirrors the final layout. No generic spinners on content panels.
