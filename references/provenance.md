# Provenance and reconciliation — Design Taste by ArchibongHQ (v2.0.0)

The v1 skill presented as "built from scratch" while carrying near-verbatim rules from its references with no reconciliation record (audit §11). This file is the correction: what came from where, what was changed and why, and how each known conflict was resolved. The skill is an original implementation (hand-written checkers, own structure, own house ramp and values) built from named sources — not a from-scratch derivation of the rules, and it no longer claims to be one.

## Per-section provenance

| Skill section | Source | What was carried | What was changed and why |
|---|---|---|---|
| §0 modes | Impeccable (`reference/` mode files) | Four modes, chosen from the requested surface not the product; tool landing page vs tool console example | Persuade exclusion removed in v2.0.0 (the rebuild order); the boundary sentence and the Operate allowlist are new, from research §7 |
| §3 five-line direction | Unslop (Direction) | Product / Character / World / Moments / Signature; banned words clean, modern, minimal, premium, sleek; violet-gradient-is-not-brand | Kept near-verbatim; the ban list is retained because it forces concrete character words |
| §4 copy | Unslop §4 + TasteSkill `copy.md` | Hype list, greeting/exclaim/period rules, verb+object buttons, "change says what it compares to" | Added: verb allowlist shape + banned-button list ("Learn more" etc.), h1 2–8 words, action-count limits, `elevate` / `reimagined` / `AI-powered` (Gemini, audit §8), ask-and-list-unverified-claims step |
| §6 tokens | Unslop `references/tokens.md` | Spacing scale, app layout numbers, neutral ramp hex values, type table, radius table, depth values | Ink page `#0b0d14` → house `#0B1120`; house ramp paragraph (surfaces `#111827` / `#1A2233` / `#232F45`, muted `#9AA4B2`) added as the house variant of the ink column — v2.0.0 states which wins (house ramp on house work); semantic colours replaced with house values (good `#22C55E`, anomaly `#F87171`, link `#7AB8F5`); type-family table restored from Unslop; house accent amber `#FFB800` added |
| §6/§7 motion tables | Emil Kowalski `review-animations/STANDARDS.md` (shared core) + TasteSkill `references/motion.md` | Ten standards, frequency table, purpose list, never `ease-in`, `scale(0.9–0.97)` rule, origin rule, interruptibility, asymmetric timing, frame budget 16.7ms/8ms | Fourth curve added in v1; fifth curve (TasteSkill `cubic-bezier(0.2, 0.8, 0.2, 1)`) added in v2.0.0 — v1's own curve set rejected TasteSkill's UI curve. Duration tables reconciled to one source of truth in v2.0.0 |
| §7b scroll rules | Apple product pages (Wensity, qfqu), Awwwards 2026 winners, research §8 | Pinned-scene geometry, canvas sequences, scrub smoothing, parallax rates, peak moments, theme morph, reduced-motion still | New in v2.0.0; transferred from the rebuild's fresh research, not from the v1 references |
| §8 gates / checkers | TasteSkill `gate.md` + enforcement pack (4 Dec 2026) | Waiver-in-writing, checker structure, persuade checker (staged), rows/inner-overflow checkers | New in v2.0.0: `scroll.mjs`, `a11y.mjs`, `meta.mjs`; 15 checkers mapped to the seven gates; gate rounds capped at 3 |
| §9 filing | learn-taste | Collect corrections, filter by stated why, generalise, file where it lives | Added in v2.0.0: never-invent-why (mark inferred, confirm first), propose-then-stop + approval gate, date + exact words, check-beats-sentence |
| Accessibility | TasteSkill consistency basics + fixing-accessibility | `a11y-name`, `img-alt`, `field-label`, `heading-order`, `tabindex`, `skip-link`, `focus-ring`, `lang` | Dropped in v1, restored as `a11y.mjs` in v2.0.0 (audit §13.2 — the largest functional hole) |
| Metadata | fixing-metadata + TasteSkill `page-meta` / `share-meta` | Title, description, canonical, OG/Twitter, favicon, `theme-color`, `lang` | Dropped in v1, restored as `meta.mjs` in v2.0.0 (title + lang FAIL; the rest WARN) |

## Reconciliation log — every audit §12 contradiction, resolved

| # | Contradiction (audit §12) | Resolution in v2.0.0 |
|---|---|---|
| 1 | Reduced motion: "gentler, not zero" prose vs global-kill snippet | Snippet replaced in `references/motion.md`: targeted duration-zeroing that keeps opacity/colour; the old snippet is shown as WRONG. Checker logic unchanged (it already required movement removal). |
| 2 | Duration tables disagree (SKILL §7 vs `motion.md` vs `motion.mjs`) | One source of truth: `references/motion.md` tables as enforced by `motion.mjs` (menus 125–220, entrances/sheets 200–500, button 100–180, tooltips 125–200). SKILL §7 defers to them in writing. |
| 3 | One easing curve (Unslop) vs four curves | Four curves kept (Emil/TasteSkill), plus the fifth TasteSkill curve. The "one curve" rule is recorded here as dropped, with the reason: the skill's curve set is the reconciled set, and Unslop's one-curve rule was its own house choice, not a universal law. |
| 4 | Colour transitions blessed by the curve table, failed by M-PROP | Resolved in favour of the curve table: colour props are allowed for hover/colour changes (`motion.mjs` ALLOWED_PROPS, `motion.md` standard 7). |
| 5 | 4th body size: prose allows, script forbids | `--dense` flag: the checker allows a 4th size only when the gate is run with `--dense`, i.e. the brief requested a dense dashboard. Prose and script now agree. |
| 6 | House ramp values disagree (table vs paragraph) | Stated in `references/tokens.md`: the table's ink column is the generic ink ramp; the paragraph is the house variant, and the house ramp wins on house work. |
| 7 | Checker numbering inconsistent ("2–12" vs "2–10" vs 12 checkers vs 7 gates) | 15 checkers, named in SKILL.md §8 with a checker→gate map. No numbering ranges are quoted anywhere. |
| 8 | Undefined "coordinator post-step" / `extracted.css` | Defined in SKILL.md §Scripts: collect the page's CSS into `extracted.css` before the gate; the gate prefers it for tokens. |
| 9 | Persuade forbidden yet shipped (example + checker + §5) | Exclusion removed. The Persuade example, §5 Persuade section, and `persuade.mjs` are now first-class parts of the skill. |
| 10 | Version mismatch (skill.yaml 1.1.1 vs SKILL "v1.2.0") | Both set to 2.0.0. |
| 11 | Checklist promises checks that don't exist (image weight, layout shift, captions) | Image weight and font budget now measured (`perf.mjs` P-IMAGE / P-FONT); captions now checked (`slop.mjs` S-CAPTION); layout shift (CLS) is explicitly browser-measured and recorded, never claimed from the static check. |
| 12 | Accent rule vs monochrome (waiver path only in script header) | Waiver path stated in SKILL.md §6 and §Scripts: no accent FAILs; a deliberate monochrome page waives T-ACCENT in writing. |

## Other audit reconciliations

- **KPI sparkline (audit §4):** Unslop/Impeccable ban sparklines; `components.md` allowed them on Operate. Kept as a narrow Operate-only, trend-only, 60×20px allowance, documented in `components.md` as a deliberate deviation with its boundary. Outside Operate the ban stands.
- **Springs (audit §7a):** Emil/Apple prescribe configured springs for gestures; v1 banned springs outright. v2.0.0: CSS overshoot beziers stay banned (S-SPRING); configured JS springs for gestures/drag are allowed and scoped (damping ~1.0 / response 0.3–0.4, bounce 0 default, 0.2 only after a flick).
- **Type families (audit §4):** the family table was dropped in v1; restored in `references/tokens.md` with the Inter-discouraged rule (Smooth-Scroll `taste.md`).
- **Credit (audit §11) — DECIDED 7 Dec 2026:** Unslop's tokens file carries "Part of unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. Keep this credit in copies and adaptations." The credit is RESTORED in v2.0.0: CC BY 4.0 requires attribution, so keeping the credit is the only correct option. The credit line now sits at the foot of `references/tokens.md`, where the values were carried from. The standing de-attribution rule (AGENTS.md rule 12) names the owner in the five owner spots; this provenance file is the internal record, not a public deliverable, and it names sources so the lineage is not lost.

## What was deliberately NOT ported (and why)

- **TasteSkill's build kit** (dealers, moment picker, photo/icon tooling, `starter.html`/`system.css`, layout checker, browser shooter): not ported. Design Taste is a check-and-guide skill, not a build kit; the kit is a separate concern and the skill now says so instead of implying the TasteSkill workflow. The dropped TasteSkill checks with no philosophical conflict were restored where checkable (section-height/edge rules remain judge-only; `hero-enter`/`moment-none` are covered by `persuade.mjs` P-HERO-VISUAL and the peak-moment rule).
- **Gate rounds / kit-edited / gaming detection (TasteSkill `gate.md`):** rounds capped at 3 in prose (§8); kit-edited detection is stated as voiding a run, enforced by re-running `node tests/run.mjs` before trusting a disputed run. Full gaming detection is not implemented — recorded as an open gap, not silently claimed.
- **RTL (`unslop/references/rtl.md`):** not ported. Scope decision: this skill covers LTR builds; an RTL job needs the RTL rules loaded alongside it, and the brief must say so. Recorded here rather than silently omitted.
- **Impeccable's PRODUCT.md/DESIGN.md workflow, audit 0–4 scoring, critique rubric:** not ported as a workflow; the audit's substance (contrast, reduced-motion alternative, keyboard, semantics) is covered by the checkers and the human passes. The 0–4 scoring is an open gap.
- **Prototype's variant picker, find-animation-opportunities' missing-motion hunt:** not ported as steps. The §9 filing discipline and the worst-case-content pass cover the nearest equivalents; a variant step is a future addition, not a silent absence.

## Image-first route (v2.1.0) — REA record

Reverse-engineered 8 Dec 2026 from a public image-to-code skill (MIT
licence; source commit `de4359c6`), rebuilt from scratch in our own
words — no upstream text, code or licence notice is carried, because
nothing was copied. The full source identity (repository, author,
licence text, scan report) is recorded in the build record
(`REA-FINDINGS.md`, 8 Dec 2026), not in this tree. SkillSpector scan
gate on the source: **ALLOW** (exit 0, score 0/100, 0 findings, 8 Dec
2026). The source folder held only a skill file and a licence — no
scripts, no references, no tests — so there was no script half to
rebuild; the `image-first.mjs` checker is our own invention, not a
rebuild.

**What was taken:** the image-first workflow itself (generate →
analyse → extract → implement, with the image as the primary
art-direction source); the section-image rules (one image per section,
enough images, never crop, fresh re-generation, detail images); the
fixed extraction lists (text, type, spacing, colour, components,
layout); anti-drift and the missing-detail resolution order; the
variation engine, adapted into the five-line direction; the section
packs (4/8/12) as Persuade planning aids; the 21-question clarity
check; the hero rules (headline 1–3 lines, small-laptop first screen).

**What was left:** the nine numeric dials as a system (folded — their
intent, commit to one direction and keep it breathable, is expressed
through the direction + tokens); the source's tool-specific rules
(rewritten agent-neutral — "a coding agent", no tool as a rule
subject); the fake-brand name list (the idea, no invented brand
names, is already covered by the copy rules; no new list was added
for five names); the slop/copy/density lists that Design Taste's gate
already covers (only the new specifics were imported: headline 1–3
lines, small-laptop first screen).

**Why:** Design Taste had no image step at all — research-first was
the only route, so visually-led Persuade/Experience jobs had no way
to start from a picture. The image-first route fills that gap without
replacing research-first: Operate/Read stay research-first, and
user-supplied reference images are accepted in all modes. Where the
source conflicted with the skill (dials vs the five-line direction,
motion cues vs the motion budget, "generate first, always" vs
research-first, "implement to match" vs the token gate), the skill
wins and the resolution is recorded in `references/image-first.md`
and SKILL.md §2a.

## Slop allowance + --job-dir (v2.1.1) — decision record, 8 Dec 2026

**Decision (approved by the user, 8 Dec 2026 ~08:34 WAT — option (a)):
on Persuade image-first jobs, eyebrows, uppercase tracked labels and
decorative step numbering are ALLOWED when they come from the
reference images — a defined, recorded allowance, not a silent
weakening of the slop gate.**

**Why:** the image-first route (v2.1.0) generates exactly what the
slop gate bans. The Kiln smoke build gated OPEN on slop 14
(S-UPPERCASE x3, S-KICKER x3, S-NUMBERING x8) with no way to pass
without gutting its own references or waiving the fails — both bad
options. The devices are standard Persuade craft, not filler, when
they carry real information (section identity, label hierarchy, step
order).

**What was built:** a `slopAllowance` record in `analysis.json`
(`devices` from `eyebrow` / `uppercase-label` / `numbering`,
`source` exactly `"reference images"`, a `note` stating the
information carried); `slop.mjs` reports allowed findings as
`ALLOWED`, never deletes them; Persuade/Experience only, records
required, fail-closed on malformed records (`S-JOBDIR`
CANNOT-CHECK); Operate/Read never get it (devices still FAIL, plus a
`S-ALLOWANCE` WARN). The missing `--job-dir` gate flag (open item
F7) was decided and implemented alongside: explicit `--job-dir`
wins, then the target root, then exactly one immediate subdirectory
holding `job.json`; siblings must be passed explicitly; an
unresolvable job dir fails loudly as `G-JOBDIR` CANNOT-CHECK, so a
job can never silently get zero image-first coverage.

**Honest downside, preserved:** this softens the slop gate on the
pages most prone to template looks. The mitigation is the visual
check plus the analysis record — and the allowance is per-job and
recorded, so a page that never records it still fails.

**Verification:** full suite `node tests/run.mjs` (7 new cases:
slop allowance-granted / denied-no-records / denied-operate /
bad-record; gate job-dir-subdir / job-dir-sibling /
job-dir-no-records); Kiln smoke build re-gated after the fix —
slop PASS with 14 ALLOWED findings (was OPEN on slop 14); a
non-image-first Persuade control page still fails slop.
