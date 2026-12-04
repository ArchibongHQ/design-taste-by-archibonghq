---
name: design-taste
description: Design with taste — the Operate/Read/Experience skill for a coding agent. Names the mode first, researches highly-rated related designs, writes a five-line direction, builds to one token system with a motion budget, and checks the result against seven gates. Built from scratch by Peter Archibong. Persuade jobs do NOT use this skill — they follow the minimal root brief in AGENTS.md (mode-specific retention, ablation 4 Dec 2026).
---

# Design Taste by ArchibongHQ

One skill for every design job. It does not matter whether the deliverable is a report, a landing page, a dashboard, a deck or a social asset: the run is the same, the tokens are the same, the gates are the same. What changes is the mode.

## When to use it

**Mode routing (ablation 4 Dec 2026, medians A 78.4 / B 74.0 / C 82.0; T1 Operate favours A +8.3, T2 Persuade favours C +13.4).** Name the mode first (§0). If the mode is **Persuade**, stop: do NOT load this skill — not SKILL.md, not the references, not the examples. Follow the minimal Persuade brief in the root AGENTS.md instead, and run the gate scripts only as measurement. If the mode is **Operate, Read or Experience**, use this skill as below. The skill is never invoked on its own without root routing (skill-only use was the losing condition B in the ablation — beaten by A +4.4 and by C +8.0).

Use this skill whenever a coding agent builds, redesigns, restyles, polishes or reviews anything visual in Operate, Read or Experience mode — a page, a report, a dashboard, a deck, an image-led asset. It is the default for those modes. The installed reference skills (`design-taste-frontend`, `unslop`, `impeccable`, `baseline-ui`, `create-design-md`, `fixing-accessibility`, `fixing-metadata`, `fixing-motion-performance`, `improve-ui`, `ui-skills-root`, the installed motion skills, `gemini-frontend-design`) stay available as references; they never replace this skill. If a reference skill and this skill disagree, this skill wins — its rules are the reconciled ones.

## 0. Name the mode

Every job starts here. The mode decides everything downstream; never borrow another mode's moves.

- **Persuade** — the visitor decides and acts (landing pages, marketing, pricing, campaigns). Full commitment: bold, distinct, one strong idea per screen is allowed here.
- **Operate** — the visitor completes a task (app UI, dashboards, admin, tools). Scanability, consistency, native expectations outrank expression. Brand lives in precise details. Density is a feature.
- **Read** — the visitor understands something (docs, articles, guides, changelogs). Structure for comprehension first.
- **Experience** — the visitor is inside the work (portfolios, galleries, showcases). The artifact leads; the interface recedes.

A tool's landing page is Persuade; the same tool's console is Operate. Choose from the requested surface, not the product.

**Persuade stops here.** A Persuade job never proceeds to §1–§9 of this skill. Follow the minimal Persuade brief in the root AGENTS.md instead. (The Persuade worked example in `examples/landing-dashboard.md` is retained as reference only; Persuade runs do not load it.)

## 1. The brief in one line

What is sold or shown, for whom, the one main action. If the brief names a real brand — a logo, a colour, a typeface — keep it and build around it. The brief wins over taste: redirecting a clear brief toward a preferred look is failure.

## 2. Research first — never design from memory alone

Look up highly-rated related designs on Dribbble, Behance, Awwwards and Mobbin. Record the verbatim URLs, the scores or appreciation counts where given, and what transfers — one line per transfer. If a source is paywalled or bot-walled, record the block plainly and use what is openly readable. Never guess a URL.

What to steal, and what not to: steal layout, hierarchy, token discipline, and interaction patterns. Do not steal cinematic marketing moves for an ops surface — scrollytelling, full-screen WebGL heroes, one-idea-per-screen, autoplay, and colour as decoration are poison in a tool people use every day.

## 3. Write the direction — five lines, before touching anything

Derive all five from the product in front of you, never from trends.

- **Product.** What it does and for whom, in one plain sentence.
- **Character.** Two or three concrete words, like `calm, exact, a little warm` or `fast, technical, playful`. The words clean, modern, minimal, premium and sleek are not allowed — they describe every template.
- **World.** The place or material the product naturally belongs to. A note app lives near paper and ink; a monitoring tool near instruments and night shifts. The World sets the neutral tint, the accent and the visual.
- **Moments.** One or two places where the screen gets rich colour, material and detail, chosen from what the product shows — a rendered object, a chart drawn with care, an image from the product's world.
- **Signature.** One small detail only this product would have, used consistently. A live status dot, a route line, a keycap. One detail, not five.

If the product already has a real brand, build the direction around it. A violet-to-blue gradient, sparkles and glow are slop even when they sit in the logo, so they do not count as brand unless the user says they do.

## 4. Write the copy first

Headlines say what the product does for whom, in plain words, so they could not fit another product. One hard fact on screen one. Buttons are a verb and an object. No hype words (supercharge, seamless, unlock, magic, revolutionize, game-changing), no unverified claims, no exclamation marks in interface text, no greeting headlines, no trailing periods on short strings. Sentence case everywhere. Do not invent facts, figures, reviews or data; assumed facts are marked as assumed.

## 5. Plan the page

- **Persuade:** one section per screen; the hero alone on screen one. A hero only when earned: bold, full-width, at most 25 words of supporting copy + one action, no KPI strip at its foot. One dealt moment per page (two on a long page).
- **Operate / Read:** density layers — telemetry strip → KPI row → tables → detail drawers. The opening is the live content, never a marketing hero. No hero, no one-idea-per-screen.

## 6. Build to one system

Full token tables live in [references/tokens.md](references/tokens.md). The rules that matter most:

- **Spacing:** 4px grid (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128). Space inside a group is smaller than space between groups. Same thing, same size. Cards 20–24 padding, page edges 24–32.
- **Colour as meaning:** one neutral ramp (graphite / warm / ink), one accent covering a few percent of the screen. Text on the accent reaches 4.5:1. Semantic colour only carries meaning (green = good, red = genuine anomaly, blue = link), and never colour alone — every status is colour + text label. No hue gradients, gradient text, glows, coloured shadows or colour blobs. The house ramp is dark ink with amber `#FFB800`.
- **Type:** max 2 families (one interface + at most one partner; mono for figures via tabular-nums). At most 3 body sizes (a 4th only for a dense dashboard the brief requests). Weights 400/500, 600 rare. No italic emphasis. Numbers in one format, tabular.
- **Icons:** one set, 16/18px, 1.5 stroke, text-role colour. Emoji is never an icon.
- **Buttons:** at most one primary CTA per section; hero buttons 44–48 tall; tap targets ≥44px, ≥8px apart on mobile.
- **Radius:** nested — inner = outer − padding, never below 4. Controls 8–10, cards 12–16, panels 14–20.
- **Charts:** one main chart, the biggest thing on the screen; one accent per chart; type by data (trend = line, comparison = bars, share = stacked bar or list-with-bars, goal = progress bar).

Components (full specs in [references/components.md](references/components.md)): telemetry strip · KPI card · record card (the key facts on the face, detail collapsed) · status pill · dense table · filter/search + chips · expandable row · checklist section · empty state · skeleton loader.

## 7. Motion — only what earns its place

Full tables in [references/motion.md](references/motion.md).

- **Properties:** transform / opacity only (+ clip-path; accordion height is the sole exception). Name the properties; never `transition: all`.
- **Curves (from the tables — never invented):** general ease-out `cubic-bezier(0.22, 1, 0.36, 1)`; strong UI ease-out `cubic-bezier(0.23, 1, 0.32, 1)`; on-screen movement `cubic-bezier(0.77, 0, 0.175, 1)`. Never `ease-in` on UI.
- **Durations:** feedback 100–180ms; menus/popovers 125–220ms; dropdowns 150–250ms; entrances/sheets 200–500ms; value-change flash 150ms. UI stays under 300ms except modals/drawers/sheets/toasts. Stagger 30–80ms, max 6 items.
- **Justification:** every animation answers "why does this animate?" Frequency-appropriate: keyboard and 100+/day actions get no animation; tens/day get reduced; occasional gets standard; rare/first-time may delight. Interruptible by default. Deliberate actions slower, system responses snap.
- **Frame budget:** 16.7ms @60fps, 8ms @120Hz. CSS for predetermined motion; JS only for dynamic/interruptible motion.
- **Reduced motion:** kill movement, keep opacity/colour; nothing stays hidden; hover gated behind `@media (hover: hover) and (pointer: fine)`.
- **Banned:** looping motion with no reason, bouncy springs, `hover:scale` on cards, scroll-jacking, parallax on text, fade-in on every section, scroll-linked motion on Operate/Read surfaces.

## 8. Check — the seven gates

Full checklist in [references/checklist.md](references/checklist.md). Check in a real browser at 1440 / 1024 / 768 / 390, plus a 320 overflow walk. The gates: (1) contrast measured at WCAG AA; (2) performance budget — first paint <1s, static page ≤~350 KB, zero external requests on load, no WebGL on Operate surfaces; (3) mobile check; (4) motion check; (5) copy check; (6) visual check — render at desktop + 390 and look, fix what one look shows before looking again; (7) template check — if you swapped the product name for another product's, would the screen still fit? If yes, push the direction harder.

A fail judged false is waived in writing with its reason — never fixed by gaming the check.

## Scripts — the automated check (v1.2.0, enforcement pack landed 4 Dec 2026)

Run the whole gate with one command over a directory holding the built page (`*.css`, `*.html`, `dom.json`, `screenshots/`):

`node scripts/check.mjs <target-dir> [--waivers <file>] [--facts <facts.json>] [--allowlist <allowlist.json>]`

Run the coordinator post-step before the gate, and score tokens on the post-step `extracted.css` — never invoke tokens on `index.html`. `--facts` is the Persuade brief's fact list (persuade FAQ coverage + claim exemption); `--allowlist` is the brief's proper-noun list (copy-lint sentence-case exemption). Both are passed as arguments, never hardcoded; without them the checkers run without that input.

Exit codes: 0 pass, 1 fail, 2 cannot-check (a checker with no matching input reports CANNOT-CHECK, never PASS). The gate prints `GATE: PASS` (exit 0), `GATE: DONE` (every fail / cannot-check covered by a waiver, exit 0), or `GATE: OPEN` (exit 1). Checkers report; they never fix — nothing is edited in place.

- `check.mjs` — the single command; runs the gate and relays its output and exit code unchanged.
- `gate.mjs` — runs checkers 2–12 over the target, applies waivers, prints the verdict.
- `contrast.mjs` — Gate 1: WCAG AA contrast on text/background pairs, resolving the effective parent background from the DOM before reporting no-pairs.
- `tokens.mjs` — the token system: font families, body sizes, spacing scale, radii, one accent (accent inferred from the colours actually used; no accent at all FAILs — exactly one accent, waivable in writing for a deliberate monochrome page).
- `copy-lint.mjs` — Gate 5: copy rules (hype, unverified claims, greetings, periods, sentence case). `--allowlist` exempts the brief's proper nouns from the sentence-case rule only.
- `slop.mjs` — generic/template patterns: emoji badges, gradient glow, motion slop, structure slop.
- `motion.mjs` — Gate 4: motion properties, curves, durations, entrances, reduced motion.
- `perf.mjs` — Gate 2: static weight ≤ 350 KiB, zero external requests on load, WebGL limits.
- `mobile.mjs` — Gate 3: mobile geometry from a DOM dump (tap targets, columns). Overflow at 320 is the inner-overflow checker's job, not mobile's — one defect, counted once.
- `visual.mjs` — Gate 6: screenshots exist at 1440 / 1024 / 768 / 390 at the right widths; the looking stays human.
- `consistency.mjs` — one system: button, card and link variants stay within their budgets.
- `rows.mjs` — table-row visibility: a row covered by another element (e.g. a sticky header) FAILs.
- `inner-overflow.mjs` — document + inner-container overflow at 320px and 390px, naming the clipping container.
- `persuade.mjs` — Persuade-mode quality: hero visual, offer CTA target, FAQ fact coverage, invented completion claims. A page with no offer and no FAQ is CANNOT-CHECK (not Persuade-mode), not a failure.

## 9. Report, then file the learning

Report: what changed, per pass; every waiver with its reason; every open fail; what could not be checked; every assumed fact. Then file the learning: corrections from the job are collected, filtered (keep only corrections with a stated why), generalised into a rule, and filed where it lives — a token, a component, a gate, or this skill. Rules are never added without their why.

## Worked examples

- [examples/ops-dashboard.md](examples/ops-dashboard.md) — an operations dashboard (Operate).
- [examples/landing-dashboard.md](examples/landing-dashboard.md) — a generic landing page (Persuade) and a generic dashboard (Operate).
