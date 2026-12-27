---
name: design-taste
description: "Master design skill for taste, posture, copy standards and proof discipline. Use on tasks that touch how a product looks, reads, moves or converts, even if nobody says design or copy: design, website, landing page, marketing page, pricing page, hero, UI, UX, dashboard visual, app screen, copywriting, brand, typography, colour, layout, bento, glass, motion, animation, microinteraction, ticker, marquee, testimonial, proof, conversion, SEO, AEO, schema, llms.txt, design audit, redesign, mockup, prototype, banner, deck visual, social asset, report visual, image-first design, and retro-applying standards when any older project is next touched. Applies to all page postures, Persuade, Operate, Read and Experience. Specialist skills win for execution mechanics, for example animation implementation, slide and document file mechanics, and image generation; the routing paragraph in section 2 names the split. Evidence proportionate to the decision, tokens before code by default, outcome-first copy, motion-rich by default in every posture, unified design spec in reference 21 with one spacing scale and an inconsistency and lack review on every delivery, proof discipline, 16 checkers that measure and report, written waivers, skills line in every report. When a specialist owns the surface, load that specialist first and apply these standards through it."
version: 3.1.0
licence: MIT
---

# Design Taste

## 1. Plain answer first

Design Taste is one master design skill with taste, copy, motion, proof, tokens, checkers and a lessons loop in one place. Every design task can load it, whatever the page job is. Checkers measure and report, hard lines protect safety, accessibility and truth, and the delivery decision stays with the owner.

## 2. When it applies

Use this skill on every task that touches how a product looks, reads, moves or converts: design, website, landing page, pricing page, hero, UI, UX, dashboard visual, app screen, copywriting, brand, typography, colour, layout, motion, animation, microinteraction, ticker, marquee, testimonial, proof, conversion, SEO, AEO, schema, llms.txt, design audit, redesign, mockup, prototype, banner, deck visual, social asset, report visual, image-first design, and retro-applying standards when any older project is next touched. It applies to current, past and future projects, in all four postures. The only non-triggers are tasks with no visual, copy, motion or conversion surface at all. No exclusion list removes a page type. A brief missing the skill or posture line is completed by the agent, never sent back. A thin brief is a reason to ask one short question alongside the work, never to stop it.

Routing: this skill sets taste, posture, copy standards, and proof discipline, and it does not replace a specialist skill that owns the mechanics of a task. When a specialist skill covers the work directly, that specialist wins for execution and this skill supplies the standards it is judged against: animation and motion implementation go to the GSAP and animation skills, slide, document, and spreadsheet file mechanics go to the pptx, docx, and spreadsheet skills, image generation and editing go to the media skills, and framework or platform build mechanics go to that platform skill. Load this skill alone only when no specialist owns the surface, and name the specialist chosen in the report skills line.

## 3. Precedence and ordered forms

Precedence, highest first: a recorded owner decision for that project; truth and safety floors in reporting; this skill as the reconciled home for rules; the playbook and knowledge base; reference skills and external audits as leads to verify; unsourced trend claims, which change nothing. There is no supremacy claim. Where a specialist skill is deeper, use it and record the choice. Disagreements are reconciled in `references/provenance.md` with reasons, not settled by rank.

Ordered forms are per project, asked and recorded, never assumed from a past project: final-state copy with no added beta, preview, placeholder or design-example labels and no launch-readiness caveats in site copy; hash hrefs for not-ready payment, signup and login links with final wording and no page jump; full animation even with Reduce Motion on; protected signature surfaces. The order is applied exactly. Internal reporting still states the true stage and any accessibility exception plainly, and compliance that was not achieved is never claimed. A manual pause control, default playing, is added where full animation is ordered and it helps reading.

Hard lines always report at full strength, never hidden, never reported as a pass. Delivery with a hard line open needs a written waiver plus plain disclosure. Two lines cannot be waived into a false claim: reporting honesty and licence.

## 4. Modes as posture

Name the posture first, because posture sets density and emphasis. It never sets a motion ceiling. **Motion-rich default, core rule and gate (owner global rule, 16 Dec 2026 04:07 WAT).** All designs default motion-rich in every posture. Bring back and reintroduce all animations, effects, animated and moving items from prior work, made better. Never strip or calm animations in a redesign without the owner explicit say for that project. Restore prior motion, enhance it, and prove it on mobile. Guardrails, not minimisation: content never gated on motion, pause control default playing, offscreen pause, transform and opacity discipline, mobile proof. This supersedes calm-motion and loop-minimisation guidance where they conflict. A calm or stripped result without that explicit say is a gate finding, not a taste choice.

- **Persuade**: landing pages, marketing, pricing, campaigns. One offer, one primary action per viewport, proof near claim, hero earned not assumed.
- **Operate**: dashboards, ops screens, tools, tables. Dense where density helps, motion-rich by default inside the guardrails: animated state changes, live counters, skeletons that resolve, content never gated, pause default playing, offscreen pause, transform and opacity only, mobile proof. No blanket no-motion ban.
- **Read**: docs, reports, explainers. Typography and wayfinding carry the page, section numbering where order is real.
- **Experience**: portfolios, stories, brand pieces. Signature moments and rich ambient motion inside performance guardrails.

A page that does both jobs is split by section as a recorded design decision. **A mode never blocks, excludes, converts or reroutes a task.** Any technique may be proposed for any posture. A technique that harms the job, such as scroll-linked motion inside a data table, is reported as a usability finding with evidence. It is never a routing rule. No checker reads a mode label to decide pass or fail.

## 5. Unified design spec and the seven sources

Spacing, grid, typography and responsive rules come from one consistent spec, `references/21-unified-design-spec.md`, built on 27 Dec 2026 from seven acquired design systems: Apple Human Interface Guidelines, Microsoft Fluent 2, Ant Design, Google Material 3, Atlassian Design System, IBM Carbon, and Rome at rome.ai. Apple Human Interface Guidelines is the base, and usability and accessibility come first where sources disagree. Six systems contributed rules. Rome at rome.ai contributed nothing: the site is a stealth artificial intelligence lab, formerly a trucking load board, and it publishes no spacing tokens, grid rules, type scale, colour tokens or motion rules, so it is excluded with that evidence recorded in reference 21 and in `references/provenance.md`. No rule is credited to Rome, and no value is invented for it.

There is one spacing scale, on a 4 pixel base: 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 and 96 pixels, named by value as `--dt-space-0` to `--dt-space-96`. Multiples of 8 are the layout rhythm inside that one scale, not a second scale. Spacing scales are never mixed. Off-scale margin, padding and gap values are banned, with the named exceptions in reference 21 section 1: a 1 pixel border or divider, a focus ring of 2 pixels with a 2 pixel offset, a declared optical adjustment of at most 2 pixels with the reason written beside it in code, and percentage widths. The same file carries one type scale, one grid, one breakpoint set with window size behaviour, target tiers, contrast floors, colour roles, state layers, the focus ring, one radius scale, elevation levels, icon sizes paired to type, motion tokens inside the motion-rich default, and one density ladder. Token names are this skill's own, prefixed `dt`. Each rule credits its source system, or says house decision where the sources disagreed or stayed silent. A value marked provisional rests on a secondary source or a search snippet and never becomes a hard checker rule until it is rechecked on an official page. Atlassian material is numbers and method only, under this skill's own names, because its licence limits design system use to products that work with or integrate with Atlassian software. No source system colour, font, icon set or brand identity ships as a house default. The machine-readable twin of reference 21 is `tokens.json` at the skill root: the same spacing, type, grid, breakpoint, target, contrast, radius and motion values as data, each group naming its source system, provisional values marked. Check a project CSS file or token JSON file against it with `node scripts/validate-tokens.mjs <file.css|file.json>`: exit 0 clean, 1 violations, 2 cannot-check present or usage error. Unresolvable values report cannot-check, never a pass, and provisional values warn only.

Every design delivery includes an inconsistency and lack review against reference 21, covering every page and component at proof widths 390, 768 and 1440, plus 320 for reflow, in each theme the product ships. The review names each inconsistency with its location, the rule and value required, the measured value shipped, the source system or house decision behind the rule, and a proposed improvement with its cost and risk. It also names lack: spec rules the delivery does not use yet where using them would improve the work, reported as proposed improvements, optimizations and enhancements grounded in these design systems, their elements, animations and standards. Each finding ends in a decision: fix now, waive in writing with reason, decider and date, or record as a proposed spec change for owner decision. A delivery without this review is incomplete, however good the design looks. Full method: reference 21 section 10.

Modes stay descriptive only. A posture sets density and emphasis, never a motion ceiling, and the motion-rich guardrails in section 4 are unchanged by this spec. Restraint guidance in any source system is read as a purpose test for each animation, never as a licence to strip a design calm.

## 6. Reading order by task type

Always first this file, then the row, then project instructions, brand guide and recorded owner decisions, which win.

| Task type | Read first | Then |
|---|---|---|
| Website, landing, hero, conversion | 14, 05 | 04, 06, 16 |
| UI, UX, dashboard, app screen | 21, 04, 03 | 08, 09, 11 |
| Typography, brand, visual identity | 04, 13 | 14 |
| Motion, animation, ticker, marquee | 07, 10 | 08, 13 |
| Copywriting, pricing, FAQ | 05, 14 | 06 |
| Testimonials, proof, trust | 06, 05 | 15 |
| SEO, AEO, schema, llms.txt | 12, 13 | 16 |
| Design audit, redesign, parity | 01, 15, 21 | 17, 16 |
| Mockup, prototype, banner, deck visual | 04, 09 | 02, 14 |
| Forms, onboarding, auth screens | 08, 11 | 05 |
| Image-first job | 19, 04 | 16 |
| Reference sites supplied | 15, run the extractor | provenance rules |
| Spacing, grid, typography, responsive, targets, density | 21 | 04, 09, 11 |
| Specialist depth needed | 20 | the named specialist |
| Implementation plan, quality checks | 16, 02 | report format in this file |

Reference numbers are files in `references/`, for example `references/05-copy-system.md`. Read the specialists that bear on the task, record applied and not applicable with reasons, and name near-miss skills left out. Relevance decides. No skill is invoked to fill a list.

## 7. Workflow

Phase order is a default that prevents rework, recorded when varied, never a stop. Tokens first is the default; a prototype may precede tokens to answer a question.

1. **Evidence.** Current-state audit where a surface exists. Research proportionate to the decision. Exit evidence: counts, verbatim URLs where research happened, blocked sources recorded, licence checked before any download enters a deliverable. Starting points are offers with a reason: motionsites.ai, publikphigor.com/gift with all links probed, Dribbble, Behance, Awwwards, Mobbin. Skipping research on a small fix is recorded in one line.
2. **Synthesis.** Patterns, anti-patterns, differentiation gap, trend risk register. Exit evidence: one line per transfer, risk level and budget per trend.
3. **Tokens.** Design system file plus machine-readable tokens, contrast computed for every pair in every theme. Exit evidence: token values resolve to literal values in shipped CSS.
4. **Copy draft.** Before and after table with one-line rationale per change. Exit evidence: outcome headline, mechanism subhead, one primary action per viewport.
5. **Mockup.** Interactive mockup of core flows and hero, desktop and mobile, iterated until it feels right. Complex new projects: detailed spec, interview for clarity and out-of-scope coverage, mockups, build in pieces, restart only with explicit approval.
6. **Build piece by piece.** Hero and conversion path first, then pricing, then body sections, motion restoration and enhancement pass against the prior motion inventory, head facts last.
7. **Check.** Run the checkers, look at desktop and mobile screenshots, fix what one look shows, record findings and waivers in the open, and run the inconsistency and lack review against reference 21 with proposed improvements for every page and component.
8. **Publish once where that is the plan.** Local build, branch, pull request, CI, merge, live check, publish with approval. Recorded, built, merged, live, delivered, proven, installed and invoked are different claims. State the exact stage with evidence.

## 8. Standing rules

- **Copy.** Short outcome headline, mechanism plus limit in the subhead, proof near claim, one primary call to action per viewport, verb plus object. Banned hero words and placeholder facts are checker findings. Every claim carries a number, a date, a limit or a source. Detail: `references/05-copy-system.md`.
- **Proof.** Proof near claim, dated and sourced, limits shown where the record has them. Testimonial slots fill only from a permission log, empty slots do not render. Detail: `references/06-proof-and-testimonials.md`.
- **Tokens and type.** One design system file is the source of truth, plus machine-readable tokens. One accent job, chosen type voice, mono only where digits line up. One spacing scale only, 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 and 96 pixels on a 4 pixel base, never mixed with another scale, off-scale values banned with the named exceptions in reference 21. One type scale with named roles: Read body 17px on 26px, interface body 16px on 24px, Operate body 14px on 20px, no text below 11px and essential text never below 12px. One radius scale named by value, 0, 2, 4, 6, 8, 12, 16, 20 and full at 999px, nested radius as outer minus padding with a floor of 2px and 4px where padding meets or exceeds the outer radius. Icon sizes pair to type, 16px beside 14px text and 20px beside 16px text; the old 18px icon size is retired. Detail: `references/21-unified-design-spec.md` sections 1, 2 and 7, and `references/04-tokens-and-typography.md`.
- **Layout.** Calm default, one idea per viewport, hierarchy through scale, bento only where density earns it, glass only where it earns cost, borders mean state. One grid: 4 columns at compact width, 8 at medium, 12 at expanded width and wider, with the 24 half-column subdivision fenced to Operate dashboards at large width and wider. One breakpoint set by window width: compact 320 to 599px, medium 600 to 839px, expanded 840 to 1199px, large 1200 to 1599px, extra-large 1600px and wider, with pane counts and navigation per band. Fixed wide container at most 1296px including margins, fixed narrow at most 864px for Read pages, fluid only as a named exception. Detail: `references/21-unified-design-spec.md` sections 3, 4 and 9, and `references/09-layout-components.md`.
- **Motion.** Motion-rich by default in every posture. Restore and enhance prior animations, effects and moving items; never strip or calm them without the owner explicit say for that project. No default loop minimisation: loops are counted and reported, and a loop budget binds only where the job record sets one. Guardrails: content never gated and visible by default (reveal only enhances, load-time fallback shows everything within about a second, screenshot proof at rest state; decoration never fights a Read job), pause control default playing, offscreen pause, transform and opacity only, reduced motion is a per-project owner decision, asked and recorded, never assumed; house default gentler not zero, never a global kill switch; ordered full animation is a stated exception and compliance is never claimed for it, proof on mobile. Before any redesign or motion change, run the motion inventory checklist in `references/07-motion-budget.md`: list every animation, effect, loop, ticker and moving item with trigger and purpose, mark restore, enhance, keep, or remove only with the owner explicit say. Missing or stripped motion is a gate finding. Duration ladder and easing roles are named in reference 21 section 8, exit runs 50 to 100ms faster than entry, and the accelerate curve cubic-bezier(0.6, 0, 0.8, 0.6) is for elements leaving for good only, never for an entrance. Detail: `references/21-unified-design-spec.md` section 8 and `references/07-motion-budget.md`.
- **Microinteractions.** Feedback starts instantly, changed values flash once and announce, forms ask only what the purpose needs. Targets: 48px hit area preferred, 44px standard floor on touch-capable surfaces, compact and dense exceptions only inside the fenced conditions in reference 21 section 5, and nothing interactive below 24 by 24px. The hit area is what gets measured, and it may be larger than the visible element. Detail: `references/21-unified-design-spec.md` sections 5 and 9, and `references/08-microinteractions.md`.
- **Ticker.** Pinned lead chip, transform-only seamless track, pause on hover, touch hold and focus, duplicated track hidden from assistive tech, data generated from the source record and date stamped, items present in raw HTML (script duplicates and animates, never creates the sole copy; meta checker M-RAW-TICKER). A redesign hero carries a focal visual or live board, never a plain limits strip, with prior motion restored and enhanced. Detail: `references/10-ticker-and-marquee.md`.
- **Accessibility.** WCAG 2.1 AA minimum, contrast computed never asserted: 4.5 to 1 for standard text, 3 to 1 for large text (at least 24px regular, or at least 19px at weight 600 or heavier), interface parts and essential graphics, and 7 to 1 for essential text in the increased contrast theme. Keyboard path, visible focus with a 2px ring offset 2px and ring radius as element radius plus 2px, accessible names, one H1, no overflow or inner clipping at 320px and 390px, text enlarges to at least 200 percent, moving content has a pause mechanism. Colour alone never carries meaning. Detail: `references/21-unified-design-spec.md` sections 5, 6 and 7, and `references/11-accessibility-and-performance.md`.
- **Performance.** Mobile LCP at most 2.5s, INP at most 200ms, CLS at most 0.1 where measured, stated not run where not run. Static weight budget is a job-record value, house default 350 KiB, waivable.
- **Schema and analytics.** Schema and llms.txt carry true facts only, visible on the page, real domain only. No placeholder canonical, email, helpline, analytics ID or offer. Detail: `references/12-schema-aeo-analytics.md`.
- **Trend risk.** A trend claim needs a source, a risk level and a budget before it changes a build. Detail: `references/13-trend-risk-register.md`.

Direction in five lines, derived from the product, never from trends: product, character, world, moments, signature. The words clean, modern, minimal, premium and sleek are not character words, they describe every template. If the product has a real brand, build around it.

## 9. Image-first and slop allowance

Image-first is an optional route in every posture: infer sections, generate or supply one reference image per section before code, analyse each image against a fixed list, record the extracted design system in `analysis.json` with provenance per image, implement to match, check fidelity by looking. Cap of 12 section images is a house cap, waivable in writing. Detail images never stand in for a section image. The checker judges presence, count, cap and records, never visual fidelity. When a job does not declare image-first, the checker reports NOT-APPLICABLE. No job needs generated images to proceed. Reference images are direction, not assets: nothing in them is copied into the deliverable without a licence check. A reference, a token budget and a checker finding are three inputs; the builder records which won and why. Hard lines still win over a reference. Taste budgets do not auto-win. Detail: `references/19-image-first.md`.

Slop allowance, mode-neutral: eyebrow labels, uppercase tracked labels and decorative numbering are findings by default because stacked they read as unchosen. They become ALLOWED when the job record names the devices, the source (reference images, supplied design, recorded direction, or owner order) and one line on what information each device carries. Allowed findings print as ALLOWED with the reason, never deleted. Unrecorded devices stay findings with the waiver path open. Numbering that marks a real sequence is not slop and needs no allowance.

## 10. Checkers and waivers

Sixteen checkers measure and report: contrast, tokens, copy-lint, slop, motion, scroll, perf, mobile, visual, consistency, rows, inner-overflow, persuade (reported as conversion), a11y, meta, image-first. One entry point:

`node scripts/check.mjs <target-dir> [--waivers <file>] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]`

Before the run, collect the page CSS into `extracted.css` in the target directory, stylesheets in load order with inline style blocks appended. Tokens scores `extracted.css` when it exists, otherwise all CSS in the target. The job directory holds `job.json` and `analysis.json`; an explicit `--job-dir` wins, otherwise the target root, then exactly one immediate subdirectory holding `job.json`. An unresolvable job directory is CANNOT-CHECK with the path named, never a silent pass and never a stop on its own. Job-record values travel in `job.json`: `perfBudgetKiB`, an explicit `loopBudget` only where that project sets one, `priorMotionCount` from the motion inventory, and `ownerCalmDecision` only where the owner explicitly said calm for that project. The tokens checker enforces the reference 21 spacing scale, radius ladder, nested radius floor, type floor and explicit target dimensions where CSS states them, and the a11y checker enforces the type and target floors where inline styles state them. A dimension CSS does not state is not proven by those checkers; rendered target size is measured by the mobile checker from the DOM dump. Provisional values from reference 21 section 11 are never hard checker rules.

Findings levels: FAIL, WARN, ALLOWED, WAIVED, CANNOT-CHECK, NOT-APPLICABLE, plus PASS records. CANNOT-CHECK is never a pass and never blocks alone; it is reported as not proven, with what would prove it. NOT-APPLICABLE means the surface the checker measures is absent by design, recorded in one line. WARN is advisory and printed; it does not change the verdict.

Verdict words: CLEAN (no open findings), OPEN-WITH-FINDINGS (taste findings or cannot-checks open), HARD-LINE-OPEN (an uncovered hard-line FAIL), WAIVED (findings covered by written waivers, listed). Exit 0 for CLEAN, OPEN-WITH-FINDINGS and WAIVED. Exit 1 only for HARD-LINE-OPEN or a runner failure. Exit 2 for usage errors. CI therefore fails on hard lines and broken checkers, and taste findings travel with the delivery in the open instead of stopping it. The report always prints the verdict and every open finding. Nobody claims a clean gate from an open verdict. Fix rounds are recommended; after repeated failure, present options with downsides and let the owner decide delivery with the findings in front of them.

A waiver is a record, not a shrug. Each waiver names checker and rule, location, finding in one line, reason, who decided, date, and what would close it. Waivers live in a waivers file passed to the checker and print as WAIVED with the reason, decider and date. A waived finding is never deleted, never counted as a pass, and never reused silently on the next project. Taste findings waive cleanly. Hard-line findings waive only as an owner decision with disclosure. Truth and licence lines do not waive into a claim.

Checkers never edit the target. Gate output goes outside the target. A checker with no usable JSON is CANNOT-CHECK G-RUNNER. Detail: `references/16-gates-and-waivers.md`.

## 11. Report format

Done, running, pending. Each item with context, numbers or file evidence, why it matters, next step, and the exact stage word. Every design delivery report carries the inconsistency and lack review from section 5, with proposed improvements and a decision per finding, or states plainly that the review was not run and the delivery is incomplete. Decisions in mass-approval format: recommendation, rationale, downside, one decision after another, ready for mass approval. Conflicts named with the decision that wins. Checker output recorded verbatim, every waiver with its reason, every open finding, what could not be checked, every assumed fact.

Every report ends with a skills line: skills used, what each one changed, skills skipped or not checked with reasons, and risk. A report with no skills line is incomplete. Plain simple language: short sentences, everyday words, jargon explained in one line, a concrete example for any mechanism. The banned dash character count is zero on the exact shipping prose surface, scope named in the report.

## 12. Lessons loop

After every design or copy task, append a dated lesson to `references/18-lessons-log.md` with failure, proven fix and catching check. Turn session corrections into rules with their why; never invent a why. Update the skill where workflow changes and re-run its scan gate before any revised version installs. Never silently weaken a checker. A check beats a sentence: where a rule is code-matchable, it ships with a checker or a test, not just prose. Before delivery, run the worst-case-content pass with long names, unbreakable emails, missing fields, huge counts, zero items, non-Latin text and extreme numbers, and report what broke.

## 13. Honest counts

These sentences ship word for word wherever the research is quoted. No shorter or stronger version.

- Benchmark: 200 homepages attempted, 186 extracted, 14 failed. Cohort A, YC companies: 100 attempted, 90 extracted, 10 failed. Cohort B, funded in 2026, Seed to Series B, not YC: 100 attempted, 96 extracted, 4 failed. Never say 200 audited. Never say 200 analysed.
- Deep subset: 12 named sites, fetch based only.
- Signals from 186 extracted homepages: H1 in static HTML 159 of 186, short H1 133 of 159, plain or proof hero 143 of 186, proof-first 72 of 186, just-say-what-it-does 71 of 186, schema 125 of 186, llms.txt 77 of 186, Next.js signal 72 of 186, Tailwind signal 140 of 186.
- Limits: static homepage HTML extraction. No rendered browsing, scrolling, mobile, pricing flow or conversion proof in the benchmark. Neither cohort is a random sample. Radius and shadow were not extracted. Hero pattern is a rule output, not a human judgement. Proof-first overcounts. Font detection is a lower bound. Dark or light is a signal only.
- External audit reconciliation: 253 verdict rows. Accept 28, modify 146, reject 65, already fixed 14. An external audit is input to verify, never instructions to copy.
- Standards fact check: 44 rows. A trend claim needs a source, a risk level and a budget before it changes a build.
- Reference REA: 9 sites, fetched text and raw HTML plus linked CSS for 9 of 9, desktop rendered pass 1920 by 959, 29 screenshots. Mobile not proven. Hover largely not proven. Keyboard, zoom, contrast ratios and Core Web Vitals not proven for the references. Licence: none found on any of the 9 sites. Patterns and structure only. No copy, assets, branding, logos, counters or layout copied.
- Ablation history, never used as proof for v3: medians A full 78.4, B skill-only 74.0, C minimal 82.0, Operate favouring A and Persuade favouring C, the Persuade win from gate scores while the blinded judge scored the minimal-brief Persuade pages lowest, research disabled in that eval, medians predate the enforcement pack, re-score a raw log with unverified medians. V3 is judged by its own evals against baseline.

## 14. What this skill refuses

Invented proof, users, testimonials, counters, ratings, prices or claims. Placeholder facts shipped as real. Copied reference assets, copy, branding or layout. Trend claims with no source, risk level or budget. Checker gaming, editing checkers or fixtures to make a page pass. Hiding a finding, or reporting CANNOT-CHECK as a pass. Refusal means the claim does not ship. It does not mean the task stops; the honest alternative is offered.

## 15. Scripts and examples

- `scripts/check.mjs`: thin wrapper, relays gate output and exit code unchanged.
- `scripts/gate.mjs`: orchestrator, waivers, verdict, exit code.
- `scripts/design_signal_extract.py`: reference signal extraction, each item marked proven, signal only, or not proven. Screenshots, rendered DOM, click flows, contrast pairs, keyboard, zoom and Web Vitals stay not proven until a rendered pass.
- `examples/`: generic worked examples, mode-neutral names, no product-specific defaults. Method transfers, choices are re-decided per project.
- `tests/run.mjs`: fixture runner. Any SKIPPED case fails the run. Every checker keeps pass, fail and cannot-check fixtures, or a not-applicable fixture where absence is the measured result.
- `ci/ci-checks.sh`: public-repo hygiene checks, including the rule that the checker must not flag its own rule text.

Worked examples: `examples/ops-dashboard.md`, `examples/landing-dashboard.md`, `examples/scroll-story.md`, `examples/image-first-landing.md`, `examples/before-after.md`, `examples/tokens.json`, `examples/tokens.css`.
