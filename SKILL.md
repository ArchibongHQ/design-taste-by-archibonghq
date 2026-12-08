---
name: design-taste
description: Design with taste — the skill for every mode a coding agent builds in, including Persuade. Names the mode first, researches highly-rated related designs, writes a five-line direction, builds to one token system with a motion budget that includes scroll-driven Persuade motion, and checks the result against seven gates. Built by Peter Archibong from named references; see references/provenance.md.
---

# Design Taste by ArchibongHQ

One skill for every design job. It does not matter whether the deliverable is a report, a landing page, a dashboard, a deck or a social asset: the run is the same, the tokens are the same, the gates are the same. What changes is the mode — and the mode decides what motion is allowed, not whether the skill applies.

## When to use it

**Mode routing (v2.0.0 — the Persuade exclusion is removed).** Name the mode first (§0). This skill applies to **all four modes: Persuade, Operate, Read and Experience**. The old routing — Persuade must NOT load this skill, minimal brief only — is removed by this rebuild. It was the suspect Peter identified on 7 Dec 2026: the Persuade pages are the ones that looked plain, and the routing deliberately removed the design skill from exactly those pages.

Why the old routing existed, stated honestly: a 4 Dec 2026 ablation (18 worker replicates, 2 blinded judges, gate /60 + stress /30 + judge /15, normalised /100, n=3 per cell, two synthetic briefs) reported medians A full (root + skill) 78.4 / B skill-only 74.0 / C minimal root only 82.0, with T1 Operate favouring A +8.3 and T2 Persuade favouring C +13.4. Those medians predate the enforcement pack. Three qualifiers the headline omitted: (1) the Persuade win came from gate scores while the blinded judge scored the C Persuade pages **lowest** of all T2 runs (10/15, 8/15, 7/15 — no hero visual, tautological offer, no booking action; C-r1 also had invented claims the gate never flagged); the automated suite and the judge disagreed about C on T2. (2) The mandated Dribbble/Behance/Awwwards/Mobbin research lookup was forbidden to workers, so the eval never tested it. (3) A re-score of all 18 runs with the landed v1.2.0 gate exists as a raw log (`ablation/rescore.log`, 4 Dec ~20:13–20:20 WAT) with no written verdict; medians computed from that log by the rebuild researcher are A 79.6 / B 76.2 / C 81.5 — **unverified, do not cite as settled** — under which C's lead over A (+1.9) falls below the pre-registered ≥2 prune threshold, so A would not have been dropped. The ablation does not prove the skill's prose is harmful in general, does not prove minimal briefs produce better Persuade pages, does not prove anything about motion done well (no Apple-grade scrubbed page was ever built or gated in any condition), and does not prove anything about the rebuilt skill. A rebuilt eval — new briefs, research step enabled, a judge score that can veto a gate win — is still owed.

The skill is never invoked on its own without the brief naming the mode and the design skills (§0, §2). Use this skill whenever a coding agent builds, redesigns, restyles, polishes or reviews anything visual in any mode — a page, a report, a dashboard, a deck, an image-led asset. It is the default for every mode. The installed reference skills (`design-taste-frontend`, `unslop`, `impeccable`, `baseline-ui`, `create-design-md`, `fixing-accessibility`, `fixing-metadata`, `fixing-motion-performance`, `improve-ui`, `ui-skills-root`, the installed motion skills, `gemini-frontend-design`, `smooth-scroll-operator`) stay available as references; they never replace this skill. If a reference skill and this skill disagree, this skill wins — its rules are the reconciled ones, and the reconciliation is recorded in `references/provenance.md`.

## 0. Name the mode

Every job starts here. The mode decides everything downstream; never borrow another mode's moves.

- **Persuade** — the visitor decides and acts (landing pages, marketing, pricing, campaigns). Full commitment: bold, distinct, one strong idea per screen is allowed here. Scroll-driven motion is the substance (§7b).
- **Operate** — the visitor completes a task (app UI, dashboards, admin, tools). Scanability, consistency, native expectations outrank expression. Brand lives in precise details. Density is a feature. No scroll-linked motion of any kind (§7c).
- **Read** — the visitor understands something (docs, articles, guides, changelogs). Structure for comprehension first. No scroll-linked motion of any kind (§7c).
- **Experience** — the visitor is inside the work (portfolios, galleries, showcases). The artifact leads; the interface recedes. Follows the Persuade motion rules (§7b), and must still pass the Persuade quality checks.

A tool's landing page is Persuade; the same tool's console is Operate. Choose from the requested surface, not the product.

Persuade and Experience jobs may take the image-first route (§2a) — generate one reference image per section, analyse it, then build to it. User-supplied reference images are accepted in all four modes.

**The boundary, in one sentence: motion belongs where the page's job is to persuade; it is poison where the page's job is to operate.**

- **The test that decides the mode is the page's job, not its file name:** if a visitor's next action is to decide (buy, sign up, book, believe), it is Persuade. If a visitor's next action is to read a number and act on it (check a row, compare a figure, find an anomaly), it is Operate. A page that does both is split: the Persuade hero may move; the data section below it may not.
- **Operate allowlist — the only motion allowed on Operate/Read surfaces:** (a) a 150 ms value-change flash on a number that changed; (b) instant state changes (hover, focus, active) with no transition longer than 150 ms; (c) a loading skeleton that resolves to content. Everything else is a defect, and the gate fails it.
- **Sticky elements in Operate are a defect class, not a feature:** any `position: sticky` on `thead th` must be paired with a `scroll-margin-top` / caption offset that keeps row 1 visible (gate: `rows.mjs`). Any element with `overflow-x: auto/scroll` below 400 px viewport must wrap or stack instead (gate: `inner-overflow.mjs`).

## 1. The brief in one line

What is sold or shown, for whom, the one main action. If the brief names a real brand — a logo, a colour, a typeface — keep it and build around it. The brief wins over taste: redirecting a clear brief toward a preferred look is failure.

**Every design/build brief names the design skills.** A brief that does not name Design Taste (and Smooth-Scroll Operator where the mode earns it) is incomplete — send it back for the line to be added before building. This is the guardrail that failed on the planners and the admin dashboard: plans were written with no design skill named, no mode classified, no lookup, no gate, and the builds came out plain by default.

## 2. Research first — never design from memory alone

**This step happens FIRST, before any direction, token, or line of code, and it is mandatory, not advice.** Look up highly-rated related designs on Dribbble, Behance, Awwwards and Mobbin. Record the verbatim URLs, the scores or appreciation counts where given, and what transfers — one line per transfer — in the job's research log (kept beside the build, in the same format as `references/research.md`). If a source is paywalled or bot-walled, record the block plainly and use what is openly readable. Never guess a URL. Never quote a like/appreciation count that was not openly readable.

What to steal, and what not to: steal layout, hierarchy, token discipline, and interaction patterns. Do not steal cinematic marketing moves for an ops surface — scrollytelling, full-screen WebGL heroes, one-idea-per-screen, autoplay, and colour as decoration are poison in a tool people use every day.

The seeded corpus in `references/research.md` (Apple pinned scenes and canvas sequences, Awwwards 2026 winners, Dribbble Select 2026, Behance featured work, Mobbin's 1,460-flow onboarding study) is the starting point, not a substitute: every job still does its own lookup for its own subject and records it.

## 2a. Image-first — generate the design, then build to it

For Persuade and Experience jobs where the request is mainly about visual quality — a hero, a premium landing page, a creative site, a redesign, a more modern or more aesthetic site, a marketing or portfolio page, a multi-section concept — the work may run image-first instead of research-first (§2 stays the route for Operate/Read, and for any job where the user already supplies a precise design system or the work is mostly technical). User-supplied reference images are accepted in all four modes: a screenshot handed over to rebuild an existing dashboard is an input, not a mode change.

The route, in five stages (full method: [references/image-first.md](references/image-first.md)):

1. **Infer the sections.** From the brief, decide how many sections the page needs and name each one. Section packs are planning aids, not quotas: 4 sections (hero → features → social proof → CTA), 8 (hero → trust bar → features → product showcase → benefits/use cases → testimonials → pricing → CTA), 12 (hero → trust bar → feature grid → product preview → problem/solution → benefits → workflow → metrics/proof → testimonials → pricing → FAQ → CTA, with the footer as part of the CTA entry, not a separate section — the pack is 12 sections including footer-in-CTA, never 13).
2. **Generate one reference image per section, before any code.** Each image is a full, readable comp of that one section — large enough that its text, buttons, spacing and type are legible in the image itself. One image per section, never one compressed board for the whole site. Cap: one image per section, max 12 sections. If a section's text or components are too small to read, generate an extra detail image for that section (named `detail-*`).
3. **Analyse every image against a fixed list** — text, typography, spacing, colour, components, layout — treating the image as the design specification. Anything still unclear triggers a fresh image, not a guess.
4. **Record the extracted design system** as the job's analysis record (`analysis.json`, one entry per section: text, type, spacing, colour, plus a provenance note per image — generated fresh, supplied by the user, or a detail image). The images plus this record are the source of truth for the build. The planned sections live in `job.json` (a `sections` array); keep both records and the images at the top level of the job directory so the gate can check them.
5. **Implement to match the references as closely as reasonably possible.** Copy the layout logic, spacing rhythm, section order, text/image balance, type mood and component style. Do not drift into a different design while coding, and do not "improve" the references into a generic layout.

Rules that carry the route:

- **Enough images, not too few.** More images beats fewer whenever more would improve readability or extraction. Never cut image count for convenience.
- **Never crop an old image for a new need.** Cropping destroys spacing, type relationships, margins and button clarity. When a section or detail needs its own view, generate a fresh standalone image in the same visual language (same palette, type mood, button style, radius logic, image treatment). Regenerate unclear sections fresh the same way — larger text, clearer spacing, cleaner composition. A re-generation is the same design rendered more analysably, not a new design.
- **One coherent visual world across images.** The same brand world, type logic, spacing discipline, CTA styling, icon mood, image treatment and component family in every image. Before generating, commit to one option per axis and hold it across every image — theme, background character, type character, hero shape, section system, signature components, motion cues — written into the five-line direction (§3), reconciled with the motion budget: Persuade-only moves stay Persuade-only, parallax on text and scroll-jacking stay banned everywhere.
- **Images must be buildable references.** Every section image must communicate layout, hierarchy, spacing, type scale, CTA priority, component styling and image treatment clearly enough that a builder could implement from it. Vague abstract artwork is not a reference.
- **Anti-drift.** The finished page must still feel like the same site as the reference images: do not simplify distinctive sections into generic rows, compress generous spacing, flatten strong type, remove the page's visual identity, or merge section logic into repetitive patterns that were not in the images. When a detail is still unclear, the resolution order is: preserve visible language → layout/spacing logic → component family → mood/polish → generate a detail image → regenerate the section fresh → only then choose the most faithful buildable version. Never fill ambiguity with generic defaults first.
- **Hero rules.** One strong opening scene, one focal point, one action. Headline 1–3 lines (1 ideal); shorten the words rather than wrapping to 4+ lines. Supporting copy concise. No pills, fake stats, badges, tiny logos, micro-labels or pseudo-system text on the first screen. The first screen must read cleanly on a small laptop: headline, supporting text, CTA and focal visual all visible, nothing overfilled.
- **The gate wins over the references.** The extracted design system must still pass the token gate (one accent, 4px grid, type budgets). If the references violate the token system, the analysis record says so and the implementation follows the tokens — a waiver only with a written reason (§8).
- **Slop allowance for image-first Persuade/Experience jobs (v2.1.1).** Eyebrows, uppercase tracked labels and decorative step numbering are what the slop gate bans — and they are also standard Persuade craft when they carry real information. On an image-first Persuade or Experience job they are ALLOWED when, and only when, they come from the reference images: the job's `analysis.json` records a `slopAllowance` (`devices` drawn from `eyebrow`, `uppercase-label`, `numbering`; `source` exactly `"reference images"`; a `note` saying what information the devices carry). The checker reports each allowed finding as `ALLOWED`, never deletes it, so a pass shows why it passed. A Persuade page with no image-first records, a job with no `slopAllowance`, or any Operate/Read page still fails these rules exactly as before. The allowance softens the slop gate on the pages most prone to template looks — the mitigation is the visual check plus the analysis record, and the gate's `--job-dir` flag (Scripts section) is how the gate learns where the records live.
- **Fallback.** If no image tool is available, use a supplied image where there is one; otherwise take the research-first route (§2). The route is a route, not a replacement.
- **Check.** The `image-first` checker (Gate 6) judges presence, count, cap and records — one image per section, ≤12 sections, a complete analysis record, a provenance note per image — never visual fidelity, which stays judge-only. Before finalising, run the clarity check in [references/image-first.md](references/image-first.md): 21 questions answered from the images and the build; any "no" means refine before output.

## 3. Write the direction — five lines, before touching anything

Derive all five from the product in front of you, never from trends.

- **Product.** What it does and for whom, in one plain sentence.
- **Character.** Two or three concrete words, like `calm, exact, a little warm` or `fast, technical, playful`. The words clean, modern, minimal, premium and sleek are not allowed — they describe every template.
- **World.** The place or material the product naturally belongs to. A note app lives near paper and ink; a monitoring tool near instruments and night shifts. The World sets the neutral tint, the accent and the visual.
- **Moments.** One or two places where the screen gets rich colour, material and detail, chosen from what the product shows — a rendered object, a chart drawn with care, an image from the product's world.
- **Signature.** One small detail only this product would have, used consistently. A live status dot, a route line, a keycap. One detail, not five.

If the product already has a real brand, build the direction around it. A violet-to-blue gradient, sparkles and glow are slop even when they sit in the logo, so they do not count as brand unless the user says they do.

## 4. Write the copy first

Headlines say what the product does for whom, in plain words, so they could not fit another product. One hard fact on screen one. Buttons are a verb and an object — never "Learn more", "Discover", "Explore", "More", or "Click here". No hype words (supercharge, seamless, unlock, magic, revolutionize, game-changing, elevate, reimagined, AI-powered on everything), no unverified claims, no exclamation marks in interface text, no greeting headlines, no trailing periods on short strings. Sentence case everywhere. Do not invent facts, figures, reviews or data; assumed facts are marked as assumed, and unverified claims are quieted or removed — ask, and list them in the report. Mock data is plausible, never `[X]` or `123,456`. A change says what it compares to ("+12% vs last month", "3 fewer vs last month").

Headings name things (every heading has a noun). The `<h1>` names the category and the buyer in 2–8 words. At most 2 hero actions, at most 10 labels per page; the main action uses the same wording in nav, hero, close, and phone bar.

## 5. Plan the page

- **Persuade:** one section per screen; the hero alone on screen one. A hero only when earned: bold, full-width, at most 25 words of supporting copy + one action, no KPI strip at its foot. One dealt moment per page (two on a long page). The page is a film, not a document: one narrative arc — Reveal (0–20% scroll) → Features (20–70%) → Details (70–90%) → Action. A section that carries no argument is cut, not decorated.
- **Operate / Read:** density layers — telemetry strip → KPI row → tables → detail drawers. The opening is the live content, never a marketing hero. No hero, no one-idea-per-screen.

## 6. Build to one system

Full token tables live in [references/tokens.md](references/tokens.md). The rules that matter most:

- **Spacing:** 4px grid (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128). Space inside a group is smaller than space between groups. Same thing, same size. Cards 20–24 padding, page edges 24–32.
- **Colour as meaning:** one neutral ramp (graphite / warm / ink), one accent covering a few percent of the screen. Text on the accent reaches 4.5:1. Semantic colour only carries meaning (green = good, red = genuine anomaly, blue = link), and never colour alone — every status is colour + text label. No hue gradients, gradient text, glows, coloured shadows or colour blobs. The house ramp is dark ink with amber `#FFB800`.
- **Type:** max 2 families (one interface + at most one partner; mono for figures via tabular-nums — `font-variant-numeric: tabular-nums` on the body font is the default, a separate mono family is the partner within the 2). At most 3 body sizes (a 4th only for a dense dashboard the brief requests — declare it with `--dense` when running the gate; the checker fails a 4th size without it). Weights 400/500, 600 rare. No italic emphasis. Numbers in one format, tabular. Body measure 45–75ch (62ch default); display max 6rem.
- **Icons:** one set, 16/18px, 1.5 stroke, text-role colour. Emoji is never an icon. Icon-only buttons carry an `aria-label`.
- **Buttons:** at most one primary CTA per section; hero buttons 44–48 tall; tap targets ≥44px, ≥8px apart on mobile.
- **Radius:** nested — inner = outer − padding, never below 4. Controls 8–10, cards 12–16, panels 14–20.
- **Charts:** one main chart, the biggest thing on the screen; one accent per chart; type by data (trend = line, comparison = bars, share = stacked bar or list-with-bars, goal = progress bar).
- **Headings and space:** more space above a heading than below it. No kicker/eyebrow line above a heading. No caption under any image (credits go in one footer line). No decorative numbering (`01/02/03`) unless the sequence carries information. An image-first Persuade/Experience job claims this through the recorded `slopAllowance` (§2a); anything else still fails.
- **Browser surfaces are themed:** selection, caret, scrollbars, focus rings, underline offset. Focus is always visible; never remove a focus outline without a replacement.
- **Mobile feel:** `100dvh` for app height / `100svh` for heroes (never `h-screen`); `safe-area-inset` respected; input font-size ≥16px (never disable zoom to fix it — `user-scalable=no` / `maximum-scale=1` are accessibility failures); tap feedback on pointer-down; `text-wrap: balance` on headings, `pretty` on body.
- **Accessibility is a gate, not a wish** (see [references/a11y.md](references/a11y.md) and `scripts/a11y.mjs`): every control named, every input labelled, heading order intact, a skip link, `lang` set, images given alt text, dialogs trap focus and close on Escape, no `tabindex` above 0. A page can pass the old seven gates and still be unusable by keyboard; it cannot pass this skill.

Components (full specs in [references/components.md](references/components.md)): telemetry strip · KPI card · record card (the key facts on the face, detail collapsed) · status pill · dense table · filter/search + chips · expandable row · checklist section · empty state · skeleton loader.

## 7. Motion — only what earns its place

Full tables in [references/motion.md](references/motion.md). The single source of truth for durations and curves is the tables in `references/motion.md` as enforced by `scripts/motion.mjs` — SKILL.md §7 summarises them; where the two disagree, the tables + checker win.

### 7a. UI motion (all modes)

- **Properties:** transform / opacity only (+ clip-path; accordion height is the sole exception). Colour transitions (`color`, `background-color`, `border-color`, `outline-color`, `fill`, `stroke`) are allowed for hover/colour changes with `ease` — the old ban on them was a contradiction in the v1 skill and is resolved here in favour of the curve table. Name the properties; never `transition: all`.
- **Curves (from the tables — never invented):** general ease-out `cubic-bezier(0.22, 1, 0.36, 1)`; strong UI ease-out `cubic-bezier(0.23, 1, 0.32, 1)`; on-screen movement `cubic-bezier(0.77, 0, 0.175, 1)`; drawer/sheet `cubic-bezier(0.32, 0.72, 0, 1)`; TasteSkill UI curve `cubic-bezier(0.2, 0.8, 0.2, 1)`. Never `ease-in` on UI.
- **Durations:** feedback 100–180ms; menus/popovers 125–220ms; tooltips 125–200ms; dropdowns 150–250ms; entrances/sheets 200–500ms; value-change flash 150ms. UI stays under 300ms except modals/drawers/sheets/toasts. Stagger 30–80ms, max 6 items, total under ~480ms; never stagger on high-frequency or keyboard UI; never a uniform stagger (vary the treatment as well as the delay); exits are simultaneous, shorter, simpler — never reverse-staggered.
- **Justification:** every animation answers "why does this animate?" Frequency-appropriate: keyboard and 100+/day actions get no animation; tens/day get reduced; occasional gets standard; rare/first-time may delight. Interruptible by default — transitions retarget from the current on-screen value, never restart from zero; gesture-driven motion uses springs seeded with release velocity (configured springs are allowed for gestures/drag — the CSS overshoot-bezier ban is about bouncy UI springs, not gesture physics). Deliberate actions slower, system responses snap. Popovers scale from their trigger (`transform-origin`), modals stay centred, never animate from `scale(0)` — start `scale(0.9–0.97)` + opacity.
- **Frame budget:** 16.7ms @60fps, 8ms @120Hz. CSS for predetermined motion; JS only for dynamic/interruptible motion. `will-change` is a last step, temporary and surgical — never a standing declaration.
- **Reduced motion — gentler, not zero:** under `prefers-reduced-motion: reduce`, movement stops and opacity/colour changes may stay; nothing stays hidden; hover gated behind `@media (hover: hover) and (pointer: fine)`. Do NOT ship the old global kill (`* { transition: none !important; animation: none !important; }`) — it kills the opacity/colour changes this section keeps, and it is exactly what Impeccable's audit flags. On Persuade pages reduced motion is a full alternative (§7b), not a tweak.
- **Banned (all modes):** looping motion with no reason, `hover:scale` on cards, scroll-jacking, parallax on text, fade-in on every section, anything moving past 5s without a pause button, random blinking.

### 7b. Scroll-driven motion (Persuade and Experience only)

A flagship Persuade page with only static one-shot fades is a dead template. Motion IS the substance here: commit to the interaction inventory below. Every rule states its gate where one exists; rules marked **[judge-only]** need a human or rendered check.

- **One idea per full-bleed section; one narrative arc per page** (Reveal → Features → Details → Action, §5). **[judge-only]**
- **Hero is 100 vh, one product, one tagline, one action.** No hero may be text-only (gate: `persuade.mjs` P-HERO-VISUAL). Hero type is legible at rest — never stuck at `opacity: 0` in a screenshot.
- **A pinned scene = a tall parent + a sticky stage.** Parent height 150–400 vh; stage `height: 100vh; position: sticky; top: 0`. Without a tall parent and a sticky child, the sequence scrolls away unfinished. (Gate: `scroll.mjs` SC-SCENE.)
- **Scrub with a canvas image sequence, never a scrubbed MP4.** 100–200 WebP frames per sequence; frames exported at display size (e.g. 1200 px wide); canvas capped at device pixel ratio 2. Fewer than 100 frames looks steppy; more than 200 adds weight without looking smoother. (Gate: `scroll.mjs` SC-SCRUB — frame count/format from the sequence manifest; a sequence with no manifest is CANNOT-CHECK, never PASS.)
- **Scroll travel is the speed control.** Default travel 3 viewport heights per sequence. If the motion feels rushed, raise travel before adding frames. A sequence whose travel is under 2 vh FAILs. (Gate: `scroll.mjs` SC-TRAVEL.)
- **Scrub smoothing: 0.5 s catch-up.** Where a scrub is damped (GSAP `scrub: 0.5` or equivalent), the animation catches up to the scrollbar over half a second. Undamped 1:1 scrub is allowed only for frame sequences; all other scroll-linked transforms are damped. (Gate: `scroll.mjs` SC-SMOOTH.)
- **Parallax rates:** background layers 0.3–0.5× scroll speed; foreground (product) 1.0×; decorative mid-layers 0.6–0.8×. No layer moves faster than the scroll itself. Parallax is transform-only (`translate3d`), never `background-position` animation, and never on text. (Gate: `scroll.mjs` SC-PARALLAX, `slop.mjs` S-PARALLAX.)
- **Reveals:** at most 300 ms, `opacity` + `translateY(≤24 px)` only, `cubic-bezier(0.22, 1, 0.36, 1)`. Elements must be fully visible (opacity 1, transform none) by the time a screenshot is taken. A reveal that leaves content below full opacity after 300 ms FAILs. (Gate: `motion.mjs` M-REVEAL.)
- **One pinned object, many chapters.** A single object may stay on screen while the copy beside it changes through the chapters. Copy changes are stepped, never continuous — each chapter is a discrete state. **[judge-only]**
- **Theme morph marks a chapter change.** A light ↔ dark switch is allowed only at a section boundary and only to mark a change of argument (darker = promise, lighter = proof). At most one theme change per page, never mid-section. (Gate: `scroll.mjs` SC-THEME.)
- **Peak moments: at most two per page.** The single most important visual beat (e.g. a blur that performs "focus", a product rotation's final frame). A peak moment is a full stop: the scroll pauses the story, the visual performs the claim, then the story resumes. Everything else is supporting motion. (Gate: `scroll.mjs` SC-PEAK counts declared `data-peak` moments; undeclared peaks are judge-only.)
- **A scroll effect that performs the claim beats a claim written in copy.** At least one scene on the page must demonstrate the product doing its job rather than describing it. **[judge-only]**
- **Hover:** microinteractions only — scale ≤ 1.03, translate ≤ 4 px, 150–200 ms, ease-out. No hover effect may move layout. (Gate: `motion.mjs` M-HOVERGATE + duration tables.)
- **Reduced motion is a full alternative, not a tweak.** With `prefers-reduced-motion: reduce`: scrubbed sequences show the final frame as a still, download only that one frame, remove the extra scroll height, and never scrub; smooth-scroll libraries are switched off; all reveals render in their final state instantly; the canvas gets a text alternative (short caption describing the product). (Gate: `scroll.mjs` SC-REDUCED — a sequence with no still alternative FAILs; a page with no motion passes trivially, which is why the check looks for the still, not just for the media query.)
- **Performance budget (Persuade):** total frame-sequence payload ≤ 2 MB per sequence (WebP); no frame wider than 1200 px on desktop, 800 px on mobile; LCP ≤ 2.5 s on desktop (measured in a real browser — the static gate cannot measure it, so it is recorded in the report, never claimed from the static check); zero external requests (existing gate rule — kept); 60 fps during scrub on a mid-range phone, tested with fast reverse scroll in both directions. (Gate: `perf.mjs` P-IMAGE / P-FONT for the static part.)
- **Loader discipline:** if a loader or 3D scene delays the first word, it must resolve within 2 s on a fast connection; a returning visitor must be able to skip it. **[judge-only]**
- **Mobile is the primary canvas.** Frames are smaller on phones; frame count stays the same; fast scrolling in both directions is tested on a real phone viewport. No horizontal overflow at 320 px or 390 px — document or inner-container (gate: `inner-overflow.mjs`).
- **Typography and proof:** huge type with a monospaced layer beside it (system status, live figures, benchmarks — a second voice that reads like an instrument panel). Live numbers beat slogans: the first proof on the page is a working figure (holdings card, system-status list, cost calculator, benchmark chart). Emotion first, proof second: the logo grid / proof strip arrives immediately after the cinematic intro, never before it. One loud colour maximum, plus neutrals. Light-first: dark is one purposeful moment per page, never the default. **[judge-only]**
- **Conversion transfer (Mobbin):** get to value fast — the first interactive moment within a minute of arrival. One question per screen; at most 3–4 choices per screen. Reward before you ask: let the visitor do something real before any account or payment ask. Always offer a visible way out (Skip / Maybe later). Every ask is preceded by a reason in plain language; permissions are asked exactly when needed, never upfront. **[judge-only]**

### 7c. Operate / Read — the ban, kept

No scroll-linked motion of any kind. No parallax, no scrub, no pinned scenes, no scroll-triggered reveals on data, no sticky element that moves content. The Operate allowlist in §0 is the whole list. `slop.mjs` S-PARALLAX / S-SCROLLJACK and `motion.mjs` fail scroll-linked motion on Operate/Read surfaces; the mode is declared in the job record, and the gate is run with that mode in mind — a Persuade page failing the Operate ban is a misclassified job, not a gate bug.

## 8. Check — the seven gates

Full checklist in [references/checklist.md](references/checklist.md). **The gates run before delivery, and the gate output is recorded in the job report. No delivery on `GATE: OPEN`.** This is mandatory, not advice — the audit found zero gate runs across nine builds, including builds where the routing itself required the gate as measurement. Check in a real browser at 1440 / 1024 / 768 / 390, plus a 320 overflow walk. The gates: (1) contrast measured at WCAG AA; (2) performance budget — first paint <1s (measured in a real browser, never claimed from the static check), static page ≤~350 KB, zero external requests on load, no WebGL on Operate surfaces; (3) mobile check; (4) motion check; (5) copy check; (6) visual check — render at desktop + 390 and look, fix what one look shows before looking again; (7) template check — if you swapped the product name for another product's, would the screen still fit? If yes, push the direction harder.

Checker → gate map (16 checkers, 7 gates). Gate 1: `contrast`. Gate 2: `perf` (static weight, external requests, WebGL, image weight, font budget). Gate 3: `mobile`, `rows`, `inner-overflow`. Gate 4: `motion`, `scroll`. Gate 5: `copy-lint`, `persuade`. Gate 6: `visual`, `slop` (template patterns), `consistency` (one system), `image-first` (reference-set presence, count, cap and records — the reference set is part of what the visual check judges; fidelity stays judge-only). Gate 7: human judgement, supported by `slop`/`consistency` findings. Accessibility and metadata are cross-gate: `a11y` (names, keyboard, focus, semantics, forms, announcements, alt, `lang`, skip link) and `meta` (title, description, canonical, OG/Twitter, favicon, `theme-color`, `lang`) run on every page; a page that fails them does not pass, whatever the seven gates say.

Gate rounds: at most 3 rounds of fix-and-recheck per job. After the third round the job stops and the open items are reported with waivers or as undelivered — never a fourth silent round, never a weakened check to pass.

A fail judged false is waived in writing with its reason — never fixed by gaming the check. Kit-edited detection: if the gate scripts or fixtures were edited to make a page pass, the run is void — the scripts are checked against their own test suite (`node tests/run.mjs`) before a disputed run is trusted.

## Scripts — the automated check (v2.1.1)

Run the whole gate with one command over a directory holding the built page (`*.css`, `*.html`, `dom.json`, `screenshots/`):

`node scripts/check.mjs <target-dir> [--waivers <file>] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]`

**The `extracted.css` step, defined:** before the gate, collect the page's CSS into `extracted.css` in the target directory (concatenate the page's stylesheets in load order; inline `<style>` blocks appended after). The gate scores tokens on `extracted.css` when it exists, otherwise on all `*.css` in the target — never invoke tokens on `index.html` (it parses its input as CSS; fed HTML it produces parser noise). `--facts` is the Persuade brief's fact list (persuade FAQ coverage + claim exemption); `--allowlist` is the brief's proper-noun list (copy-lint sentence-case exemption); `--dense` declares the brief requested a dense dashboard, allowing the 4th body size in `tokens.mjs` — the same declaration can travel inside the CSS as a `/* dense-dashboard */` comment. All three are passed as arguments, never hardcoded; without them the checkers run without that input.

**The `--job-dir` flag, defined (v2.1.1, F7):** the gate learns where the image-first job records live from `--job-dir <dir>`. Resolution order: an explicit `--job-dir` wins; otherwise the target root itself when it holds `job.json`; otherwise exactly one immediate subdirectory of the target holding `job.json`; otherwise none. A sibling job dir (outside the target) must be passed explicitly — the gate never guesses a sibling. A `--job-dir` that does not exist or holds no `job.json`, and more than one subdirectory candidate, both fail loudly (`G-JOBDIR` CANNOT-CHECK, which blocks the verdict) so a job can never silently get zero image-first coverage because of a subdirectory/sibling layout. The resolved job dir is passed to `slop` (for the §2a allowance) and to `image-first` (as its input directory); with no job dir both checkers run exactly as before.

Exit codes: 0 pass, 1 fail, 2 cannot-check (a checker with no matching input reports CANNOT-CHECK, never PASS). The gate prints `GATE: PASS` (exit 0), `GATE: DONE` (every fail / cannot-check covered by a waiver, exit 0), or `GATE: OPEN` (exit 1). Checkers report; they never fix — nothing is edited in place.

- `check.mjs` — the single command; runs the gate and relays its output and exit code unchanged.
- `gate.mjs` — runs the 16 checkers over the target, applies waivers, prints the verdict.
- `contrast.mjs` — Gate 1: WCAG AA contrast on text/background pairs, resolving the effective parent background from the DOM before reporting no-pairs.
- `tokens.mjs` — the token system: font families, body sizes (4th size allowed only with `--dense`), spacing scale, radii, one accent (accent inferred from the colours actually used; no accent at all FAILs — exactly one accent, waivable in writing for a deliberate monochrome page).
- `copy-lint.mjs` — Gate 5: copy rules (hype, unverified claims, greetings, periods, sentence case). `--allowlist` exempts the brief's proper nouns from the sentence-case rule only.
- `slop.mjs` — generic/template patterns: emoji badges, gradient glow, motion slop, structure slop, kicker/eyebrow lines (S-KICKER), captions under images (S-CAPTION). S-KICKER, S-UPPERCASE and S-NUMBERING are allowed on a Persuade/Experience image-first job only when recorded in the job's `slopAllowance` (§2a) — the checker reports them `ALLOWED`, never deletes them, and anything unrecorded still fails.
- `motion.mjs` — Gate 4: motion properties (colour transitions allowed for hover/colour), curves (including TasteSkill's `cubic-bezier(0.2, 0.8, 0.2, 1)`), durations, reveals (M-REVEAL ≤300ms), entrances, reduced motion, popover origin (M-ORIGIN, WARN).
- `scroll.mjs` — Gate 4 (Persuade): pinned-scene geometry, scrub manifest and travel, scrub smoothing, parallax rates, theme-morph count, peak-moment count, reduced-motion still alternative.
- `perf.mjs` — Gate 2: static weight ≤ 350 KiB, zero external requests on load, WebGL limits, image weight (hero ≤ 400 KiB, other images ≤ 250 KiB), font budget (≤ 6 files, ≤ 320 KiB total). First paint / FCP / LCP / CLS are measured in a real browser and recorded in the report — the static checker does not claim them.
- `mobile.mjs` — Gate 3: mobile geometry from a DOM dump (tap targets, columns). Overflow at 320 is the inner-overflow checker's job, not mobile's — one defect, counted once.
- `visual.mjs` — Gate 6: screenshots exist at 1440 / 1024 / 768 / 390 at the right widths; the looking stays human. A blank canvas at the right width is a human fail, not a script pass — "every visual draws" is checked by looking.
- `consistency.mjs` — one system: button, card and link variants stay within their budgets.
- `rows.mjs` — table-row visibility: a row covered by another element (e.g. a sticky header) FAILs.
- `inner-overflow.mjs` — document + inner-container overflow at 320px and 390px, naming the clipping container.
- `persuade.mjs` — Persuade-mode quality: hero visual, offer CTA target, FAQ fact coverage, invented completion claims. A page with no offer and no FAQ is CANNOT-CHECK (not Persuade-mode), not a failure.
- `a11y.mjs` — accessibility basics: accessible names, keyboard reachability, focus, semantics, forms, announcements, alt text, `lang`, skip link. Ported from TasteSkill's consistency basics and fixing-accessibility's 9 categories.
- `meta.mjs` — head/metadata: title and `lang` are FAILs when missing; description, canonical, OG/Twitter cards, favicon, `theme-color` are WARNs when missing (a page ships without them only knowingly).
- `image-first.mjs` — Gate 6: image-first route records — one reference image per section, ≤12 sections, a complete analysis record, a provenance note per image. Judges presence, count, cap and records — never visual fidelity, which stays judge-only.

## 9. Report, then file the learning

Report: what changed, per pass; the research log (verbatim URLs + transfers); the gate output verbatim; every waiver with its reason; every open fail; what could not be checked; every assumed fact; the gate round count (max 3). Then file the learning — with the learn-taste discipline: corrections from the job are collected, filtered (keep only corrections with a stated why; a why that is inferred is marked inferred and confirmed before filing — never invent a why), generalised into a rule, and **proposed, then stopped** — a new rule is written only for what is approved, with the date and the exact words it came from, at the narrowest level that would have prevented the mistake, and filed where it lives — a token, a component, a gate, or this skill. Rules are never added without their why. A check beats a sentence: where a rule is code-matchable, it ships with a checker or a test, not just prose.

Before delivery, run the worst-case-content pass: feed the page long names, unbreakable emails, one-letter names, missing fields, huge counts, zero items, long labels, non-Latin text, emoji, and extreme numbers — change the data, not the component — and report what broke and the fix for each. And the slow/cold pass: Slow 4G, cache off, 390 + 1440, reserving space for every late-loading element (explicit dimensions, matched font metrics, fixed-width numbers, skeleton the same size as the content) — never hide, fade, or delay to mask a shift.

## Worked examples

- [examples/ops-dashboard.md](examples/ops-dashboard.md) — an operations dashboard (Operate).
- [examples/landing-dashboard.md](examples/landing-dashboard.md) — a generic landing page (Persuade) and a generic dashboard (Operate).
- [examples/persuade-scroll.md](examples/persuade-scroll.md) — a Persuade page built on the §7b scroll machinery: pinned canvas sequence, stepped chapters, one peak moment, reduced-motion still alternative.
