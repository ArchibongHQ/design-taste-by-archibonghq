<!-- master-readme-template: skill variant, with full-variant depth where the checkers need it | adopted for v3.0.0, 16 Dec 2026 -->

<div align="center">

# Design Taste by ArchibongHQ

**Design Taste by ArchibongHQ is an agent skill package to help developers building websites with a coding agent make visual decisions with judgement instead of default styling with taste rules, a research-first workflow and automated checkers for every build.**

Research-first means evidence proportionate to the decision, recorded per job. It is not a mandatory research step before work may start.

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
[![Release: v3.1.1](https://img.shields.io/badge/release-v3.1.1-green.svg)](#download)
[![Status: active](https://img.shields.io/badge/status-active-brightgreen.svg)](#status)
[![Agent skill](https://img.shields.io/badge/agent-skill-blue.svg)](#agent-skill--mcp)

[Quick Start](#quick-start) · [Core Concepts](#core-concepts) · [Standard Procedure](#standard-procedure) · [Download](#download) · [Detail Files](#detail-files)

</div>

## Status

Version 3.1.1, active. A skill package (Markdown rules plus Node checkers), not a hosted service. Last verified 27 Dec 2026 against the built v3.1.1 package (full fixture suite, repository checks, frontmatter check, extractor self-check).

| Surface | State | Notes |
|---|---|---|
| Skill (`SKILL.md`) | 3.1.1 | Modes describe posture only. No mode blocks, excludes, converts or reroutes a task. Unified design spec in reference 21. |
| References (`references/`) | 3.1.1 | 21 numbered files (`01` to `21`) plus `provenance.md`, read by task type. Reference 21 is the unified design spec. |
| Checkers (`scripts/`) | 16, one gate command | Measure and report. Never edit the page checked. |
| Tests (`tests/`) | 214 test cases | 27 Dec 2026: 214 of 214 passed, 0 failed, 0 skipped. That is 212 fixture cases plus the Chrome resolution unit case and the tokens agreement unit case. |
| Release asset | `design-taste-v3.1.1.zip` | On the [v3.1.1 release page](#download). No size or hash stated, so nothing here can go stale against it. |
| Licence | MIT | Summary below, full text in [`LICENSE`](LICENSE). |

Stage words are exact: recorded, built, merged, published, installed, invoked differ. Version 3.0.0 removed routing; hard lines stay. History: [README-detail-evidence.md](README-detail-evidence.md).

## Quick Start

Prerequisites: Git, Node.js for the checkers, and a coding agent (Claude, Codex or any agent that loads a Markdown skill). No account, API key or paid service is needed for the checkers.

```bash
git clone https://github.com/ArchibongHQ/design-taste-by-archibonghq.git
cd design-taste-by-archibonghq
node scripts/check.mjs tests/fixtures/check/pass/clean-target/target
```

Run directly this prints `GATE: OPEN-WITH-FINDINGS` and exits 0: fixture screenshots are stored encoded (`*.png.b64`), so the visual checker reports cannot-check for the five widths until the test runner materialises them, under which the fixture is expected to print `GATE: CLEAN`. Cannot-check is never counted as a pass. Output is a verdict line, one `CHECKER` line per checker, then findings in full.

Use the skill by pointing your agent at [`SKILL.md`](SKILL.md) or copying this folder into its skills directory (path varies by agent). A thin brief gets one short question alongside the work, never a stop:

```text
Build a landing page for <product> for <audience>. Posture: Persuade.
Use the Design Taste skill in design-taste-by-archibonghq/SKILL.md.
Gather evidence in proportion to the decision, set tokens, draft the copy,
build piece by piece, then run the gate and report the findings.
```

First likely failure: a target missing `screenshots/` or `dom.json` reports cannot-check and stays open, as designed. Capture screenshots at 1440, 1024, 768, 390 and 320, dump the DOM, re-run. A bad `--job-dir` fails loudly. Verify loading: the agent should name its posture and first reference, with no claim the posture limits the build.

## What It Does

Agents build pages that work and still look generic. This is the judgement layer: rules followed while building, plus checkers measuring whether the result obeyed them.

- **Posture first, then work.** Persuade, Operate, Read or Experience sets density and motion expectations. It never decides whether the skill loads or bans a technique.
- **Evidence before opinion,** proportionate to the decision. URLs, what transfers and blocked sources are recorded; a small-fix skip is one line, not a defect.
- **Tokens before production code by default:** one design system file plus machine-readable tokens, contrast computed for every pair in every theme. A prototype may come first; the order used is recorded.
- **One unified design spec:** spacing, grid, typography and responsive rules reconciled from seven acquired design systems into one consistent spec with real numbers, Apple Human Interface Guidelines as the base, one spacing scale that is never mixed with another, and an inconsistency and lack review with proposed improvements on every delivery. Detail in the unified design spec section below.
- **Copy with proof discipline:** short outcome headline, mechanism in the subhead, one primary call to action per viewport, proof beside its claim, no invented users, testimonials, counters or figures.
- **Motion-rich by default in every posture.** Prior motion is restored and enhanced, never stripped or calmed without the owner explicit say for that project. One signature motion, rich supporting motion, guardrails not minimisation (content never gated, pause default playing, offscreen pause, transform and opacity, mobile proof), no default loop cap.
- **Seven gates, 16 checkers:** evidence, tokens, accessibility, performance, copy clarity, machine readability, differentiation. Scripts judge what scripts can; looking judges the rest.
- **Optional image-first route in every posture:** one reference image per section, analysed before building, extracted system recorded and checked. Never required.
- **Lessons loop:** a dated lesson after every design or copy task (failure, proven fix, catching check). Gates are never weakened silently.

Covers websites, landing and pricing pages, dashboards, app screens, reports, explainers, decks, banners, social assets, and retro-applying standards. Not a component library, framework or design tool; ships no UI components; does not fix pages or judge visual fidelity automatically (human or model judgement).

**For** developers building with a coding agent who want designed, not templated, output, and maintainers who want claims checked instead of argued. **Not for** teams with a mature enforced design system (less need, though token, proof and gate ideas may help), anyone wanting components, hosting or an auto-fix button, or tasks with no visual, copy, motion or conversion surface. Those are the only non-triggers.

## Why This Exists

Agent pages came out plain and interchangeable. The preventing rules were prose an agent could skim, with nothing checking the result. Then quality rules hardened into routing: a mode label could keep the skill away, send a brief back, or stop delivery, blocking the pages most needing judgement.

So: one skill, no exclusion, no routing. Checkers where a rule can be measured; fails reported, never hidden; no matching input means cannot-check, never a pass. Written waivers, honest counts with limits, clean-room from named references in [`references/provenance.md`](references/provenance.md) with no third-party code, copy, assets, branding or layout included.

No user or download numbers are claimed; none are measured. Lesson: prose alone does not survive a fast agent, and a rule that can block by label will block the wrong work.

## Visual Workflow

```mermaid
flowchart TD
    A[Name the posture] --> B[Evidence, proportionate to the decision]
    B --> C[Synthesis: patterns, gaps, trend risk, motion inventory]
    C --> D[Tokens and copy draft]
    D --> E[Mockup core flows, desktop and mobile]
    E --> F[Build piece by piece]
    F --> G[Seven gates: 16 checkers plus looking]
    G -->|Findings open| H[Fix, or waive in writing]
    H --> G
    G -->|Closed or waived| I[Report with stage words, file the lesson]
```

Order is a default, not a stop; the order used is recorded. Image-first method: infer sections, one image each, analyse on a fixed list, record in `analysis.json` with provenance, build, check fidelity by looking. Full method under [`references/`](references/).

## Architecture

```text
SKILL.md            skill the agent loads: posture, reading order, workflow, rules, gates, reporting, lessons
skill.yaml          package metadata (name, version, description, category)
README.md           this file; README-detail-*.md hold the depth linked at the end
LICENSE             MIT, with retained third-party notices
CONTRIBUTING.md     how to propose a change
SECURITY.md         private security reports
references/         01-evidence-and-counts.md to 21-unified-design-spec.md, plus provenance.md
tokens.json         machine-readable twin of reference 21 (spacing, type, grid, breakpoints, targets, contrast, radius, motion)
scripts/            check.mjs (entry point), gate.mjs (orchestrator), 16 checkers, validate-tokens.mjs, signal extractor
examples/           five worked examples plus example tokens, no product defaults
tests/              pass, fail and cannot-check fixtures with expected results
ci/                 read-only repository checks (see ci/README.md)
.github/workflows/  test-only CI: suite, repository checks, extractor self-check
```

Markdown because any agent reads it and humans review it in a diff. Node `.mjs` standard library only, plus one Python extractor; no gate dependencies. Checkers read a target, print findings, write nothing into it, upload nothing.

## Unified Design Spec

Version 3.1.0 adds one consistent spec for spacing, grid, typography, responsive behaviour, targets, contrast, colour roles, states, focus, radius, elevation, icons, motion and density, in [`references/21-unified-design-spec.md`](references/21-unified-design-spec.md). It was built on 27 Dec 2026 from seven acquired design systems: Apple Human Interface Guidelines, Microsoft Fluent 2, Ant Design, Google Material 3, Atlassian Design System, IBM Carbon, and Rome at rome.ai. Apple Human Interface Guidelines is the base, and usability and accessibility come first where sources disagree. Six systems contributed rules, each rule credits its source system or says house decision, and token names are this skill's own. Atlassian material is numbers and method only, under this skill's own names, because its licence limits design system use to products that work with or integrate with Atlassian software. No source system colour, font, icon set or brand identity ships as a house default, and no guideline prose or assets are copied.

Rome at rome.ai contributed nothing, stated plainly: the site is a stealth artificial intelligence lab, formerly a trucking load board, and it publishes no spacing tokens, grid rules, type scale, colour tokens or motion rules. It is excluded from the spec with that evidence recorded in reference 21 and in [`references/provenance.md`](references/provenance.md). No rule is credited to Rome and no value is invented for it. If a different Rome product was meant, it needs its own acquisition pass under its correct address.

The load-bearing numbers: one spacing scale on a 4 pixel base, 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 and 96 pixels, with multiples of 8 as the layout rhythm inside that one scale and off-scale values banned with named exceptions. One type scale: Read body 17px, interface body 16px, Operate body 14px, no text below 11px and essential text never below 12px. One grid: 4 columns at compact width, 8 at medium, 12 at expanded width and wider, with the 24 half-column subdivision fenced to Operate dashboards. One breakpoint set by window width, compact 320 to 599px through extra-large at 1600px and wider, with pane counts per band. Targets: 48px hit area preferred, 44px standard floor, fenced compact and dense exceptions, nothing interactive below 24 by 24px. Contrast: 4.5 to 1 for standard text, 3 to 1 for large text and interface parts, 7 to 1 for essential text in the increased contrast theme, computed never asserted. One radius scale named by value with a nested floor of 2px, icon sizes paired to type with the old 18px icon size retired, motion tokens inside the motion-rich default, and one density ladder shared by controls and rows. Values marked provisional in the spec rest on secondary sources or snippets and never become hard checker rules.

The same numbers ship as data in [`tokens.json`](tokens.json) at the skill root, beside `SKILL.md`, so a project can copy one file and a script can read it without parsing prose. It carries the spacing steps with their exceptions, the type ladder, grid columns with gutters and margins, the breakpoint bands with proof widths 390, 768 and 1440, target preference and floors with the dense exception conditions, contrast floors with their scopes, the radius ladder and the motion durations and easing curves. Each group names its source system, the version field reads 3.1.0, and a value reference 21 marks provisional carries `"provisional": true`. A test parses the named values out of reference 21 and fails if the two files disagree, so the data cannot drift from the spec silently. The example file in `examples/tokens.json` stays an example with project colours; the root file is the spec itself.

To check a project file against those tokens, run the validator. It reads a CSS file or a token JSON file, checks stated spacing, radius, font-size and interactive target dimensions, and names the allowed values beside every violation with its file and line. A value it cannot resolve, such as `var()`, `calc()` or a percentage, is reported cannot-check and never passes. Provisional values, the motion duration ladder today, warn and never hard-fail.

```bash
node scripts/validate-tokens.mjs path/to/style.css
node scripts/validate-tokens.mjs path/to/tokens.json
```

Exit codes: 0 means clean, with warnings allowed. 1 means violations were found, and it wins when cannot-check findings are also present. 2 means cannot-check findings are present with no violations, or the command was used wrongly.

Every design delivery includes an inconsistency and lack review against the spec, covering every page and component at proof widths 390, 768 and 1440 plus 320 for reflow. Each finding names its location, the rule and value required, the measured value shipped, the source behind the rule, and a proposed improvement with its cost and risk, ending in a decision: fix now, waive in writing, or record as a proposed spec change. Lack is named too: spec rules the delivery does not use yet where using them would improve the work, reported as proposed improvements grounded in these systems. A delivery without the review is incomplete. The tokens checker enforces the spacing scale, radius ladder, nested radius floor, type floor and explicit target dimensions where CSS states them, and the a11y checker enforces the type and target floors where inline styles state them. A dimension that CSS or markup does not state is not proven by those checkers, and cannot-check is never a pass.

## Core Concepts

**A mode never blocks, excludes, converts or reroutes a task,** sets no motion ceiling, and never decides whether the skill loads. Mixed pages split by section (moving hero, Operate data below), recorded as a design decision. Any technique may be proposed for any posture; one that moves, hides or gates data being read or acted on is a usability finding with evidence.

| Mode | Surface | Posture |
|---|---|---|
| Persuade | Landing, marketing, pricing | One offer, one primary action per viewport, proof near claim, motion-rich in guardrails. |
| Operate | Dashboards, ops, tables | Dense where density helps, motion-rich in guardrails (animated state, live counters, resolving skeletons). No no-motion ban. |
| Read | Docs, reports, explainers | Typography and wayfinding carry it; numbering where order is real. |
| Experience | Portfolios, stories, brand | Scroll motion is the substance; one signature moment, rich ambient motion, performance guardrails. |

**Motion-rich is a gate.** Before any redesign, inventory every animation, effect, loop, ticker and marquee; mark restore, enhance, keep or remove; remove or calm only on recorded owner say; check guardrails; fix hierarchy before count; diff after. A missing item without a recorded owner decision is a defect. The checker fails no motion, motion stripped below the prior inventory, loops with no pause signal, and content gated behind motion, unless an owner calm decision covers it. Reduced motion is gentler, never zero; exceptions recorded, compliance never claimed where not achieved.

**Hard lines** print at full strength, never hidden or passed; delivery with one open needs a written waiver plus disclosure, and reporting honesty and licence cannot be waived into a false claim. Truth: no invented proof or counts, placeholders never real. Accessibility: WCAG 2.1 AA, computed contrast (4.5 to 1 standard text, 3 to 1 large text and interface parts, 7 to 1 essential text in the increased contrast theme), keyboard and focus with a 2px ring offset 2px, one H1, 48px targets preferred with a 44px floor and fenced exceptions, no text below 11px, no 320px or 390px overflow, pause and reduced motion. Safety: secrets in a vault only, licence before reuse, checkers never edit, cannot-check never passes. Everything else is a waivable finding; house rules are labelled, never sold as proven standards. A waiver names checker, rule, location, finding, reason, decider, date and what closes it; it never counts as a pass or carries to the next project. Full text in [README-detail-core-rules.md](README-detail-core-rules.md).

**Image-first** is optional in every posture (cap 12 section images, waivable; checker judges records, never fidelity; undeclared means not applicable, never a fail). Eyebrow labels, uppercase tracked labels and decorative numbering are slop findings unless the job record names the devices, source and information each carries; allowed findings print as allowed. Real-sequence numbering is not slop.

**Evidence counts** ship word for word with limits, never stronger: benchmark 200 homepages attempted, 186 extracted, 14 failed, never "200 audited". Full counts and precedence rules (owner decision, then truth and safety floors, then this skill, then evidence, then reference skills and audits as leads, then unsourced trends changing nothing) are in the detail files below. Version 3 evals have not run yet, so no v3 result or superiority claim is made.

## Standard Procedure

1. **Brief:** what is shown, for whom, the one main action, posture if known. Thin briefs get the missing line added and work starts.
2. **Evidence:** current-state audit where a surface exists, research proportionate to the decision, URLs and blocked sources recorded.
3. **Synthesis:** patterns, anti-patterns, differentiation gap, trend risks with level and budget each.
4. **Tokens and copy:** contrast in both themes; copy draft with before-and-after table and one-line rationale per change.
5. **Mockup** core flows and hero, desktop and mobile, iterated until it feels right.
6. **Build** hero and conversion path first, then pricing, body in page order, motion, head facts last.
7. **Check:** `node scripts/check.mjs <target-dir>` plus a real browser at 1440, 1024, 768, 390, 320, 320px overflow walk, mobile motion proof, and the inconsistency and lack review against reference 21 with proposed improvements for every page and component. Fix or waive in writing. After repeated failure the owner decides delivery with findings in front of them; the gate never decides alone.
8. **Report and lesson:** done, running, pending with stage words and evidence, research log, gate output, waivers, cannot-checks, dated lesson.

Verdicts: `CLEAN`, `OPEN-WITH-FINDINGS`, `HARD-LINE-OPEN`, `WAIVED` (waivers printed, never passes). Advisory `WARN` does not change the verdict; no matching surface is `NOT-APPLICABLE`; cannot judge is cannot-check, never a pass. Exit 0 for `CLEAN`, `OPEN-WITH-FINDINGS`, `WAIVED`; 1 for `HARD-LINE-OPEN` or runner failure; 2 for usage errors. Flags (`--waivers`, `--json`, `--facts`, `--allowlist`, `--dense`, `--job-dir`) are defined in [README-detail-checkers-and-privacy.md](README-detail-checkers-and-privacy.md).

## How Claude, Codex or any Coding Agents invokes it

- **Name:** `design-taste` ([`skill.yaml`](skill.yaml)). **No MCP server;** the gate command is the automated surface.
- **Trigger:** every task touching how a product looks, reads, moves or converts, even if nobody says design: website, landing, marketing and pricing pages, hero, UI, UX, dashboard visual, app screen, copywriting, brand, typography, colour, layout, motion, animation, microinteraction, ticker, marquee, testimonial, proof, conversion, SEO, AEO, schema, llms.txt, audit, redesign, mockup, prototype, banner, deck visual, social asset, report visual, retro-apply. All four postures, no exclusion.
- **Install:** clone and point at `SKILL.md`, copy into your agent skills directory, or install from the release asset.
- **Reading order:** `SKILL.md`, the reference for the task type, then project instructions, brand guide and recorded owner decisions, which win.
- **Guardrails:** no invented facts, contrast computed, proof beside claim, findings in the open, written waivers, no silent weakening, and a closing skills line (used, what each changed, skipped with reasons).
- **Compatibility:** agent-neutral for Claude, Codex or any Markdown-skill agent. Host verification of v3.0.0 is pending, so no tested-host claim; compatibility is stated only where tested, with agent, version and date.
- **Privacy:** no config file; checkers read local files, print a report, write nothing in the target, upload and collect nothing, need no account, key or network. Only the optional extractor fetches a URL you name. Detail in the checkers file below.

## Development Commands

| Task | Command |
|---|---|
| Gate on clean fixture | `node scripts/check.mjs tests/fixtures/check/pass/clean-target/target` |
| Gate on your page | `node scripts/check.mjs <target-dir>` |
| Fixture tests | `node tests/run.mjs` |
| Validate tokens | `node scripts/validate-tokens.mjs <file.css\|file.json>` (exit 0 clean, 1 violations, 2 cannot-check or usage error) |
| Repository checks | `bash ci/ci-checks.sh .` |
| Frontmatter | `node ci/frontmatter-check.mjs .` |
| Extractor self-check | `python3 scripts/design_signal_extract.py --self-check` |

Fixtures pair each scenario with `expected.json`; a skipped case fails the run by design. A rule change ships with its checker and fixtures; a checker that has never refused a failing fixture is not proven. The dated verification record and why there is no CI badge: [README-detail-releases-and-licence.md](README-detail-releases-and-licence.md).

## Download

Install from the published asset so what you run is what was published: `design-taste-v3.1.1.zip` at https://github.com/ArchibongHQ/design-taste-by-archibonghq/releases/tag/v3.1.1

Unzip, point your agent at the `SKILL.md` inside or copy the folder into its skills directory, and verify `skill.yaml` reads 3.1.1. Check the asset name on the release page first. Cloning is the source fallback; earlier releases are on the Releases page. The zip is attached to the Release itself, never left as a build artefact alone (artefacts expire and need a login). GitHub holds code and release asset only: no deployment, no GitHub Pages. Full release table in the detail file below.

## Roadmap and Contributing

Intentions, no dates promised: file real-build corrections as dated lessons; extend checkers only where a failure pattern can be measured, with fixtures; keep fixtures honest and counts proven; judge each version by its own evals against baseline.

Bug reports, checker false positives and negatives, and worked examples are welcome: name posture, page or fixture, checker and rule, and what you expected. Fix the checker or waiver rule, never weaken the gate quietly. Rules change with their why, measurable rules ship with checker and fixtures, commits stay small, fixtures are never deleted to go green. Name sources, check licences first, record reconciliation in `references/provenance.md`, keep examples generic, never reference another project here. See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`SECURITY.md`](SECURITY.md).

## Licence

MIT Licence (SPDX: `MIT`), copyright (c) 2026 Peter Archibong. Use, copy, modify and distribute, including commercially, keeping the copyright and permission notices; provided as is, without warranty. Full binding text: [`LICENSE`](LICENSE). Named research sources remain their owners' property and are not republished; product names are their owners' trademarks, with no affiliation. Retained notices in `LICENSE` (MIT lines, Apache-2.0, CC BY 4.0) are a licence requirement, not credits; no third-party code or text is included. `LICENSE` and `references/provenance.md` are the record; summaries never replace them.

Maintained by Peter Archibong (ArchibongHQ): https://github.com/ArchibongHQ. This skill exists so an agent-built page looks chosen, not defaulted, and every claim about it can be checked. If it saved you time, a star helps others find it.

## Detail Files

- [`README-detail-core-rules.md`](README-detail-core-rules.md): modes, motion inventory, hard lines, waivers, image-first, slop allowance and precedence in full. Open with `muse.read` before a redesign, a waiver, or a rule conflict.
- [`README-detail-evidence.md`](README-detail-evidence.md): exact evidence counts with limits, audit and ablation history, version history. Open with `muse.read` before quoting any research count.
- [`README-detail-checkers-and-privacy.md`](README-detail-checkers-and-privacy.md): gate flags, each of the 16 checkers, and configuration, reads, writes, execution, network and privacy. Open with `muse.read` before running the gate with flags or answering what the package accesses.
- [`README-detail-releases-and-licence.md`](README-detail-releases-and-licence.md): verification record, release table, legal and retained licence notices. Open with `muse.read` before stating what was proven on which build or why a notice is retained.
