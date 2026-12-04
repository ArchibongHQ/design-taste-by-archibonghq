# Worked example — an operations dashboard (Operate)

**Mode:** Operate. This example states the decisions the skill drives for a live operations dashboard — one view of a system's health: what is up, what is degraded, what needs a human, right now.

## Direction (five lines)
- **Product:** One live view of a system's health, for the person on call — what is up, what is degraded, what needs a human.
- **Character:** calm, exact, a little warm.
- **World:** a control room at night — instruments, amber lamps.
- **Moments:** (1) the status pills and their colours; (2) the one main chart.
- **Signature:** the telemetry strip — mono numerals that never re-flow.

## Tokens
Dark ink ramp: page `#0B1120`, surfaces `#111827` / `#1A2233` / `#232F45`, text `#E5E7EB`, muted `#9AA4B2`. One accent: amber `#FFB800`. Good `#22C55E`, anomaly `#F87171`, link `#7AB8F5`. Two voices only: grotesk/sans for UI, mono tabular for numbers. Never a display face inside a table cell.

## Opening — no hero
Telemetry strip (36–40px, sticky): product mark, period, uptime / open incidents / degraded services / queue depth / last-checked time. Then 4–6 KPI cards (uptime, open incidents, degraded services, mean response time, queue depth), value 28–32px tabular mono, label 11px caps. The highest-severity section is expanded by default — the only section open on load.

## Record cards
One card per incident or degraded service, in a grid. Each: name, status pill, the one figure that matters large in amber, key facts on the face, detail collapsed (timeline, evidence, linked records). A record with nothing to show renders as an empty card with its reason — never hidden.

## Record list
Search (text) + status filter + period filter, with a live count. Rows in severity order, then most recent first; each row is an expandable card: title, status, key figure on the face. Expanded: full timeline, evidence, related records.

## Charts (CSS bars, zero dependencies)
One main chart treatment — incidents over the period. Secondary data as lists and meters. Never two charts of the same size.

## Motion
Transform/opacity only. 150ms value-change flash. 300ms expand/collapse at most. No scroll-linked animation anywhere; no WebGL; no autoplay. `prefers-reduced-motion` kills all transitions and smooth scrolling.

## Gates applied
Contrast measured AA before sign-off. First paint <1s; ≤350 KB; zero external requests on load. Tap targets checked on a real phone. Counts computed from data, never hardcoded.
