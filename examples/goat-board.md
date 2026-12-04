# Worked example — the G.O.A.T. daily board (Operate)

**Mode:** Operate. **Source:** the 4 Dec 2026 revamp prototype (`~/workspace/scratch/peters-taste-2026-12-04/report-revamp/prototype.html`, 314 KB) — this example states the decisions the skill drives; the prototype is the reference build.

## Direction (five lines)
- **Product:** Every SportyBet Nigeria fixture, analysed, with the market most likely to win at honest odds — and the booked slip codes.
- **Character:** calm, exact, a little warm.
- **World:** a trading desk at 06:00 — night, instruments, amber lamps.
- **Moments:** (1) the slip cards with their codes; (2) the confidence histogram.
- **Signature:** the mono booking code, set large, with a copy button.

## Tokens
Dark ink ramp: page `#0B1120`, surfaces `#111827` / `#1A2233` / `#232F45`, text `#E5E7EB`, muted `#9AA4B2`. One accent: amber `#FFB800`. Good `#22C55E`, anomaly `#F87171`, link `#7AB8F5`. Two voices only: grotesk/sans for UI, mono tabular for numbers. Never a display face inside a table cell.

## Opening — no hero
Telemetry strip (36–40px, sticky): G.O.A.T. mark, date, fixtures / selections / mean confidence / verifier status. Then 5 KPI cards (fixtures, selections, mean confidence, positive edge, slip codes), value 28–32px tabular mono, label 11px caps. Top 5 by combined score expanded by default — the only section open on load.

## Slip cards
10 cards in a grid. Each: name, booked odds large in amber, booked-vs-intended legs, BOOKED SHORT / LOTTERY TICKET flags, code in large mono + Copy button, share link, est. hit rate only where the source has one (Overnight 31.4% — everything else "—"). Expandable leg list, first 12.

## Fixture list
Search (team/league) + block filter + market filter + positive-edge-only + on-a-slip-only, with a live count. Rows in kickoff order; each row is an expandable card: kickoff, teams, league/level, pick + odds + confidence bar + edge on the face. Expanded: badges (Selection / Thin data / Pivoted from Under / On slips), full rationale, Goal Verifier box. The 1 no-bet renders as a No bet card with its reason, never hidden.

## Charts (CSS bars, zero dependencies)
Confidence histogram, selections by market family (horizontal meters), fixtures by kickoff block. One main chart treatment; secondary data as lists.

## Motion
Transform/opacity only. 150ms value-change flash. 300ms expand/collapse at most. No scroll-linked animation anywhere; no WebGL; no autoplay. `prefers-reduced-motion` kills all transitions and smooth scrolling.

## Telegram / WhatsApp
Telegram: summary card (~600–900 chars) → 10 codes, one line each, from `codes.json` → HTML board as document (caption ≤1024 chars) → 3-row inline keyboard (Board / Slips / Top 5 / Fixtures / Copy code). WhatsApp: condensed summary + codes + document, in that order.

## Gates applied
Contrast targeted AA (measure before sign-off — not yet measured on the prototype). First paint <1s; 314 KB; zero external requests on load. Tap-to-copy and real-phone rendering still need a live check. Counts computed from data, never hardcoded; orphaned codes only in the footer audit note.
