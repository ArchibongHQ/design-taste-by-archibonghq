<!-- master-readme-template: skill variant, with full-variant depth where the checkers need it | adopted for v3.0.0, 16 Dec 2026 -->

<div align="center">

# Design Taste by ArchibongHQ

**Design Taste by ArchibongHQ is an agent skill package to help developers building websites with a coding agent make visual decisions with judgement instead of default styling with taste rules, a research-first workflow and automated checkers for every build.**

Research-first in that pitch means evidence proportionate to the decision, recorded per job. It is not a mandatory research step before work may start. See [Core Concepts](#core-concepts).

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
[![Release: v3.0.2](https://img.shields.io/badge/release-v3.0.2-green.svg)](#download)
[![Status: active](https://img.shields.io/badge/status-active-brightgreen.svg)](#status)
[![Agent skill](https://img.shields.io/badge/agent-skill-blue.svg)](#agent-skill--mcp)

[Quick Start](#quick-start) · [Download](#download) · [Core Concepts](#core-concepts) · [Standard Procedure](#standard-procedure) · [Release Builds](#release-builds)

</div>

**Status:** version 3.0.2, active. A skill package (Markdown rules plus Node checkers), not a hosted service. Last verified: 16 Dec 2026, against the built v3.0.2 package (full fixture suite, repository checks, frontmatter check and extractor self-check; see [Development Commands](#development-commands)).

| Surface | State | Notes |
|---|---|---|
| Skill (`SKILL.md`) | Version 3.0.2 | Modes describe posture only. No mode blocks, excludes, converts or reroutes a task. |
| References (`references/`) | Version 3.0.2 | 20 numbered reference files (`01` to `20`) plus `provenance.md`. Read by task type, not all at once. |
| Checkers (`scripts/`) | 16 checkers, one gate command | Checkers measure and report. They never edit the page they check. |
| Tests (`tests/`) | 200 fixture cases | Full suite run 16 Dec 2026: 200 of 200 passed, 0 failed, 0 skipped. See [Development Commands](#development-commands). |
| Release asset | `design-taste-v3.0.2.zip` | Published on the v3.0.2 release page named in [Download](#download). No size or hash is stated here, so nothing in this file can go stale against the asset. |
| Licence | MIT | Full text in [Licence](#licence) and in [`LICENSE`](LICENSE). |

**Try it:**

```bash
git clone https://github.com/ArchibongHQ/design-taste-by-archibonghq.git
cd design-taste-by-archibonghq
node scripts/check.mjs tests/fixtures/check/pass/clean-target/target
```

The last command runs the gate over a clean fixture page. Run directly it prints `GATE: OPEN-WITH-FINDINGS` and exits 0: the fixture screenshots are stored encoded (`*.png.b64`) in the repository, so the visual checker reports cannot-check for the five widths until the test runner materialises them, under which the same fixture is expected to print `GATE: CLEAN`. Cannot-check is reported in the open, never counted as a pass. Verdicts are `CLEAN`, `OPEN-WITH-FINDINGS`, `HARD-LINE-OPEN` and `WAIVED`; exit codes are explained under [Standard Procedure](#standard-procedure). To use the skill itself, point your coding agent at [`SKILL.md`](SKILL.md), or copy this folder into the skills directory your agent loads from. The exact path varies by agent.

No account, API key or paid service is needed to run the checkers. The checkers only report. They never edit the page they check.

## Contents

- [Status](#status)
- [What It Does](#what-it-does)
- [Who It Is For, and Who It Is Not For](#who-it-is-for-and-who-it-is-not-for)
- [Why This Exists](#why-this-exists)
- [Visual Workflow](#visual-workflow)
- [Architecture](#architecture)
- [Core Concepts](#core-concepts)
- [Quick Start](#quick-start)
- [Standard Procedure](#standard-procedure)
- [Configuration and Privacy](#configuration-and-privacy)
- [Agent Skill + MCP](#agent-skill--mcp)
- [Repository Map](#repository-map)
- [Development Commands](#development-commands)
- [Download](#download)
- [Release Builds](#release-builds)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Legal and Privacy](#legal-and-privacy)
- [Licence](#licence)
- [Maintainer Note](#maintainer-note)

## Status

Last verified: 16 Dec 2026, against the built v3.0.2 package (full fixture suite, repository checks, frontmatter check and extractor self-check; see [Development Commands](#development-commands)).

Version 3.0.0 is the rebuild that removes decision routing from the skill. Earlier versions let the page mode decide which moves were allowed, sent briefs back when a required line was missing, made research mandatory before any work, limited the image-first route by mode, and let the gate stop delivery. Version 3.0.0 removes all of that. Modes now describe posture only, research is proportionate to the decision, the image-first route is available in every posture, and checkers report findings in the open while the delivery decision stays with the owner. Hard lines for truth, accessibility and safety stay hard, and are named in [Core Concepts](#core-concepts).

Stage words are used exactly in this project. Recorded is not built. Built is not merged. Merged is not published. Published is not installed. Installed is not invoked. The status table above states the surface, and the release sections below state what was published, with the asset named so it can be fetched and checked.

Recent versions: 2.1.1 added the image-first slop allowance and the `--job-dir` flag. 2.1.0 added the image-first route. 2.0.0 removed the Persuade exclusion so one skill covers all four modes. 3.0.0 removes the remaining routing, so no mode decides whether the skill applies or which techniques may be proposed.

## What It Does

Coding agents can build a page that works and still looks generic. This skill is the judgement layer that stops that: design rules the agent follows while it works, plus automated checkers that measure whether the result obeyed them.

- **Names the posture, then gets to work.** Every job is described as Persuade, Operate, Read or Experience. The label sets expectations for density and motion. It never decides whether the skill loads, and it never bans a technique by itself.
- **Evidence before opinion.** Research is proportionate to the decision. What was looked at, the exact URLs, what transfers and what was blocked are recorded when research happens. Skipping research on a small fix is recorded in one line, not treated as a defect.
- **Tokens before production code, by default.** One design system file plus machine-readable tokens, with contrast computed for every pair in every theme. A prototype may come first to answer a question. The order actually used is recorded.
- **Copy with proof discipline.** Short outcome headline, mechanism in the subhead, one primary call to action per viewport, proof beside the claim it supports, and no invented users, testimonials, counters or figures.
- **Motion-rich by default, in every posture.** All designs default motion-rich. Prior animations, effects and moving items are restored and enhanced in a redesign, never stripped or calmed without the owner explicit say for that project. One signature motion anchors the hierarchy with rich supporting motion around it. Guardrails, not minimisation: content never gated on motion, a pause control default playing, offscreen pause, transform and opacity discipline, and mobile proof. There is no default loop cap. Loop counts are inventoried and judged on hierarchy, performance and readability.
- **Seven gates, 16 checkers.** Evidence, tokens, accessibility, performance, copy clarity, machine readability and differentiation, measured by scripts where a script can judge and by looking where it cannot.
- **An optional image-first route, in every posture.** One reference image per section, analysed before building, with the extracted design system recorded and checked. No job needs generated images to proceed.
- **A lessons loop.** After every design or copy task, a dated lesson is appended with the failure, the proven fix and the check that now catches it. Gates are never weakened silently.

It covers websites, landing and pricing pages, dashboards and app screens, reports and explainers, decks, banners and social assets, and retro-applying the standards when an older project is next touched.

**What it does not do:** it is not a component library, a CSS framework or a design tool. It ships no UI components to import. It does not fix a failing page. The checkers report, and the agent or the owner fixes. It does not judge visual fidelity automatically. That stays a human or model judgement, and the skill says so wherever it matters.

## Who It Is For, and Who It Is Not For

**For:**

- Developers building websites with a coding agent who want the output to look designed rather than templated.
- Anyone using Claude, Codex or any coding agent that can load a Markdown skill and run Node scripts, on a landing page, a dashboard, a report or a deck.
- Maintainers who want the rules and the measurements in one package, so a design claim can be checked instead of argued.

**Not for:**

- A team that already has a mature design system and a design team enforcing it. You need this less, though the token, proof and gate ideas may still be useful.
- Anyone who wants components to import, a hosted service, or an automatic fix button. This package ships rules, references and checkers.
- Tasks with no visual, copy, motion or conversion surface at all. Those are the only non-triggers.

## Why This Exists

**Problem.** Agent-built pages kept coming out plain: correct, functional, and interchangeable with every other agent-built page. The rules that prevent that existed, but they lived as prose an agent could skim past, and nothing checked whether the finished page had actually followed them. A second problem grew alongside the first. Rules meant to protect quality hardened into routing: a mode label could keep the skill away from a page, send a brief back, or stop a delivery. That routing blocked exactly the pages that most needed judgement.

**Decisions.**

- *One skill for every posture, with no exclusion and no routing.* Version 2.0.0 removed the Persuade exclusion. Version 3.0.0 removes the rest: no brief send-back, no mandatory research first, no mode limit on image-first, no gate that decides delivery alone, and no claim that this skill outranks a deeper specialist.
- *Checkers, not just rules.* Where a rule can be measured, such as contrast ratios, overflow at 320px, motion durations or copy patterns, a script measures it. A fail is reported, never hidden. A checker with no matching input reports that it cannot check, never a pass.
- *Waivers in writing.* A finding judged acceptable is waived with the checker, rule, location, reason, decider and date recorded. Waived and allowed findings print with their reason. They are never deleted and never counted as passes. A gate is never weakened quietly to go green.
- *Honest counts, stated with their limits.* The research behind the rules is quoted at its proven count, with what it cannot prove stated beside it. See the evidence counts in [Core Concepts](#core-concepts).
- *Built clean-room from named references.* Patterns were reconciled from named sources recorded in [`references/provenance.md`](references/provenance.md). No third-party code, copy, assets, branding or layout is included in this repo. The `LICENSE` file retains the MIT copyright notices the licence requires. That is a licence requirement, not credits.

**Outcome.** Version 3.0.0 ships the skill (`SKILL.md`), numbered references, worked examples, and 16 checkers behind one gate command, with pass, fail and cannot-check fixtures under `tests/`. No user or download numbers are claimed, because none are measured here.

**What it taught.** Prose rules alone do not survive contact with a fast agent. The checkers and fixtures are what made the rules real. And a quality rule that can block work by label will eventually block the wrong work, so measurement and hard lines stay, and routing goes.

## Visual Workflow

```mermaid
flowchart TD
    A[Name the posture: Persuade, Operate, Read or Experience] --> B[Evidence, proportionate to the decision]
    B --> C[Synthesis: patterns, gaps, trend risk, motion inventory]
    C --> D[Tokens and copy draft]
    D --> E[Mockup core flows, desktop and mobile]
    E --> F[Build piece by piece]
    F --> G[Run the seven gates: 16 checkers plus looking]
    G -->|Findings open| H[Fix, or waive in writing with a reason]
    H --> G
    G -->|Findings closed or waived| I[Report with stage words, then file the lesson]
```

Text equivalent: name the posture, gather evidence in proportion to the decision, synthesise patterns and risks, inventory prior motion where a surface exists, set tokens and draft copy, mock up the core flows, build piece by piece, run the gates, fix findings or waive them in writing, then report the exact stage reached and file the lesson.

The order is a default that prevents rework, not a stop. A prototype may precede tokens to answer a question, and research may be one line on a small fix. The order actually used is recorded. For jobs where visual quality is the point, the evidence step may run image-first in any posture: infer the sections, generate or supply one reference image per section, analyse each image against a fixed list, record the extracted design system in `analysis.json` with provenance per image, then build to match and check fidelity by looking. The full method is in the image-first reference under [`references/`](references/).

## Architecture

| Part | What it owns |
|---|---|
| [`SKILL.md`](SKILL.md) | The skill itself: when it applies, posture, reading order, workflow, standing rules, gates, reporting and the lessons loop. This is what the agent loads. It stays short enough to load whole. |
| [`skill.yaml`](skill.yaml) | Package metadata: name, version, description, category. |
| [`references/`](references/) | Depth the skill points at, read by task type: evidence and counts, phase order, modes and posture, tokens and typography, copy, proof, motion, microinteractions, layout, ticker, accessibility and performance, schema, trend risk, benchmark patterns, reference patterns, gates and waivers, retro-apply, lessons, image-first, specialists, and `provenance.md`. |
| [`scripts/`](scripts/) | The 16 checkers, `check.mjs` as the one entry point, `gate.mjs` as the orchestrator that applies waivers and prints the verdict, and `design_signal_extract.py`, a reference signal extractor. |
| [`examples/`](examples/) | Generic worked examples: `landing-dashboard.md`, `ops-dashboard.md`, `scroll-story.md`, `image-first-landing.md`, `before-after.md`, plus example `tokens.json` and `tokens.css`. Examples carry no product-specific colours, typefaces or names as defaults. |
| [`tests/`](tests/) | Pass, fail and cannot-check fixtures per checker, each with its expected result. |
| [`ci/`](ci/) | Read-only repository checks that live outside the page gate. See [`ci/README.md`](ci/README.md). |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`SECURITY.md`](SECURITY.md) | How to propose a change, and how to report a security problem privately. |

**Stack choices.** Markdown for the skill, because every coding agent can read it and a human can review it in a diff. Node scripts (`.mjs`, standard library only) for the checkers, because the pages being checked are web pages and Node is already present wherever they are built. One Python standard-library extractor sits beside them. No runtime dependencies are declared for the gate command. It runs over files on disk.

**Data flow.** The skill text goes into the agent context. The checkers read a target directory holding the built page and print findings to the terminal. No script writes into the target directory. Nothing is uploaded by the checkers. The optional extractor prints JSON and, only when given a URL, fetches that page.

**Principles, and where each is enforced.**

- *A fail is reported, never hidden.* Verdicts and exit codes in `scripts/gate.mjs`. Cannot-check is never reported as a pass.
- *Checkers report; they never fix.* No checker edits the target in place.
- *No invented proof.* Copy and proof rules in the skill, enforced in part by the copy and Persuade checkers. Count claims ship at the proven count.
- *Posture describes; it never routes.* Mode rules in `SKILL.md` and the modes reference. No checker reads a mode label to decide pass or fail.
- *Accessibility is a hard line, not a wish.* The accessibility checker runs on every page, and contrast is computed, never asserted.
- *Corrections are filed with their why.* The report and lessons steps in `SKILL.md`.

## Core Concepts

### Modes are descriptive posture only

**A mode never blocks, excludes, converts or reroutes a task.** Naming the posture sets density and emphasis. It never sets a motion ceiling. It never decides whether the skill loads. The skill always loads on a design or copy task.

| Mode | Typical surface | Posture |
|---|---|---|
| Persuade | Landing pages, marketing, pricing, campaigns | One offer, one primary action per viewport, proof near claim, motion-rich by default inside the guardrails below. |
| Operate | Dashboards, ops screens, tools, tables | Dense where density helps, motion-rich by default inside the guardrails: animated state changes, live counters, skeletons that resolve, content never gated, pause default playing, offscreen pause, transform and opacity only, mobile proof. No blanket no-motion ban. |
| Read | Docs, reports, explainers | Typography and wayfinding carry the page, section numbering where order is real. |
| Experience | Portfolios, stories, brand pieces | Scroll-driven motion is the substance, one signature moment with rich ambient motion, inside the performance guardrails. |

A page that does both jobs is split by section. The hero may move while the data section below it follows Operate posture. The split is a design decision recorded in the job log, not a routing rule. Any technique may be proposed for any posture. A technique that harms the job, such as motion that moves, hides or gates data a person is reading or acting on, is reported as a usability finding with evidence. That readability guardrail replaces any blanket no-scroll-motion boundary.

**Motion-rich default is a core rule and a gate.** Before any redesign, replacement or motion change, inventory every existing animation, effect, loop, ticker, marquee and moving item; mark each restore, enhance, keep or remove; remove or calm only with the owner explicit say for that project, recorded beside the item; check each kept item against the guardrails (pause control default playing, offscreen pause, content never gated, transform and opacity only, mobile proof); name the signature motion and supporting hierarchy and fix hierarchy before touching count; then diff the inventory after the build. A missing item with no recorded owner decision is a defect. The motion checker fails a page with no motion, motion stripped below the recorded prior inventory, a loop with no pause signal, and content gated behind motion, unless a recorded owner calm decision covers it. Reduced motion is gentler by default, never zero, and any per-project exception is recorded plainly with compliance never claimed where it was not achieved.

### Hard lines and findings

Hard lines are always reported at full strength, never hidden and never reported as a pass. Delivery with a hard line open needs a written waiver plus plain disclosure in the report. Two lines cannot be waived into a false claim at all: reporting honesty and licence.

- **Truth.** No invented proof, users, testimonials, counters, ratings, prices or counts. Placeholder domain, email, helpline, analytics ID or offer never ships as real.
- **Accessibility.** WCAG 2.1 AA minimum. Text contrast 4.5 to 1 or better, large text 3 to 1, computed in both themes, glass against worst-case background. Keyboard path, visible focus, accessible names, heading order without jumps, one H1, touch targets at least 44px, no horizontal overflow at 320px and 390px, a pause mechanism for moving content, and reduced motion supported by default.
- **Safety.** Secrets in a secure vault only, never in chat, files, logs or code. Licence checked before reuse of any download, font, image, code or text. Checkers never edit the target. Cannot-check is never a pass.

Everything else, such as slop devices, bento cap or font budget, is a finding with a clean waiver path. A loop budget exists only where the job record sets one explicitly; there is no default loop budget. House rules and house gates are labelled as such, never presented as proven standards.

### Waivers

A waiver is a record, not a shrug. It names the checker and rule, the location, the finding in one line, the reason, who decided, the date, and what would close it. Waivers print in the report with their reason. A waived finding is never deleted, never counted as a pass, and never reused silently on the next project.

### Image-first and the slop allowance

Image-first is an optional route in every posture. One reference image per section, a house cap of 12 section images that is waivable in writing, analysis recorded in `analysis.json`, provenance per image. The checker judges presence, count, cap and records, never visual fidelity. When a job does not declare image-first, the checker reports not applicable. It never fails a job for choosing another route.

Eyebrow labels, uppercase tracked labels and decorative numbering are findings by default, because stacked together they read as unchosen. They become allowed when the job record names the devices, the source, and one line on what information each device carries. Allowed findings print as allowed with the reason, never deleted. Numbering that marks a real sequence is not slop and needs no allowance. No mode label is read.

### Evidence counts, with limits

These counts ship word for word wherever the research is quoted. No shorter or stronger version is used.

- Benchmark: 200 homepages attempted, 186 extracted, 14 failed. Cohort A, YC companies: 100 attempted, 90 extracted, 10 failed. Cohort B, funded in 2026, Seed to Series B, not YC: 100 attempted, 96 extracted, 4 failed. Never say 200 audited. Never say 200 analysed.
- Deep subset: 12 named sites, fetch based only.
- Signals from 186 extracted homepages: H1 in static HTML 159 of 186, short H1 133 of 159, plain or proof hero 143 of 186, proof-first 72 of 186, just-say-what-it-does 71 of 186, schema 125 of 186, llms.txt 77 of 186, Next.js signal 72 of 186, Tailwind signal 140 of 186.
- Limits: static homepage HTML extraction. No rendered browsing, scrolling, mobile, pricing flow or conversion proof in the benchmark. Neither cohort is a random sample. Radius and shadow were not extracted. Hero pattern is a rule output, not a human judgement. Proof-first overcounts. Font detection is a lower bound. Dark or light is a signal only.
- External audit reconciliation: 253 verdict rows. Accept 28, modify 146, reject 65, already fixed 14. An external audit is input to verify, never instructions to copy.
- Standards fact check: 44 rows. A trend claim needs a source, a risk level and a budget before it changes a build.
- Reference patterns: 9 sites, fetched text and raw HTML plus linked CSS for 9 of 9, desktop rendered pass 1920 by 959, 29 screenshots. Mobile not proven. Hover largely not proven. Keyboard, zoom, contrast ratios and Core Web Vitals not proven for the references. Licence: none found on any of the 9 sites. Patterns and structure only. No copy, assets, branding, logos, counters or layout copied.
- Ablation history, never used as proof for v3: medians A full 78.4, B skill-only 74.0, C minimal 82.0, Operate favouring A and Persuade favouring C, the Persuade win from gate scores while the blinded judge scored the minimal-brief Persuade pages lowest, research disabled in that eval, medians predate the enforcement pack, re-score a raw log with unverified medians. Version 3 is judged by its own evals against baseline. Those v3 evals have not run yet, so no v3 eval result and no superiority claim is made here.

### Precedence when rules conflict

1. A recorded owner decision for that project. It wins over this skill. The conflict and the decision are recorded.
2. Truth and safety floors in reporting: no invented proof, honest counts, stage words with evidence, licence checked before reuse, secrets in a secure vault only.
3. This skill, as the reconciled home for the rules.
4. The evidence layer under the skill: benchmark, reference patterns and research, with limits stated.
5. Reference skills and external audits, as leads to verify. Where a specialist is deeper, use it and record the choice. Disagreements are reconciled in `references/provenance.md` with reasons, not settled by rank.
6. Trend claims with no source, risk level or budget. These change nothing.

## Quick Start

**Prerequisites:** Git, and Node.js to run the checkers. A coding agent (Claude, Codex or any coding agent that can load a Markdown skill) to use the skill itself.

```bash
git clone https://github.com/ArchibongHQ/design-taste-by-archibonghq.git
cd design-taste-by-archibonghq
node scripts/check.mjs tests/fixtures/check/pass/clean-target/target
```

Expected result: the gate prints a verdict line first (`GATE: OPEN-WITH-FINDINGS` for this fixture run directly, for the encoded-screenshot reason given at the top of this README), then one `CHECKER` line per checker and the findings in full. Exit code 0.

**Use the skill on a real job:** give your agent the task in plain words. Naming the posture helps. A thin brief is a reason for one short question alongside the work, never a reason to stop it.

```text
Build a landing page for <product> for <audience>. Posture: Persuade.
Use the Design Taste skill in design-taste-by-archibonghq/SKILL.md.
Gather evidence in proportion to the decision, set tokens, draft the copy,
build piece by piece, then run the gate and report the findings.
```

**First failure you are likely to hit:** running the gate over a directory that is missing the inputs a checker needs, for example no `screenshots/` or no `dom.json`. Those checkers report that they cannot check, and the verdict stays open. That is the gate working as designed. Build the page, capture screenshots at 1440, 1024, 768, 390 and 320, dump the DOM, then re-run. A `--job-dir` that does not exist or holds no `job.json` fails loudly for the same reason.

**Verify it loaded:** ask your agent which posture the job is and which reference file it read first for the task type. You should get a named posture and a named reference, with no claim that the posture limits what may be built.

## Standard Procedure

A typical run:

1. **Brief in plain words.** What is sold or shown, for whom, the one main action. Name the posture if you know it. If the brief is thin, the agent adds the missing line, names the posture, and starts.
2. **Evidence.** Current-state audit where a surface exists, plus research proportionate to the decision. Record exact URLs, what transfers, and blocked sources. Record a one-line skip on a small fix.
3. **Synthesis.** Patterns, anti-patterns, the differentiation gap, and a trend risk register with a risk level and budget per trend.
4. **Tokens and copy.** Design system file plus machine-readable tokens, contrast computed in both themes, then a copy draft with a before and after table and one-line rationale per change.
5. **Mockup.** Core flows and hero, desktop and mobile, iterated until it feels right.
6. **Build piece by piece.** Hero and conversion path first, then pricing, then body sections in page order, motion hierarchy and guardrails, head facts last.
7. **Check.** `node scripts/check.mjs <target-dir>` plus looking at the page in a real browser at 1440, 1024, 768, 390 and 320, with a 320px overflow walk and mobile motion proof. Fix findings, or waive them in writing. After repeated failure, options with downsides are presented and the owner decides delivery with the findings in front of them. The gate never decides alone.
8. **Report, then file the lesson.** Done, running and pending with stage words and evidence, the research log, the gate output, every waiver with its reason, what could not be checked, and a dated lesson appended.

Gate options: `[--waivers <file>] [--json] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]`. `--waivers` passes the written waiver records. `--json` prints machine-readable findings. `--facts` is the brief fact list. `--allowlist` exempts proper nouns from the sentence-case copy rule. `--dense` declares a brief-requested dense dashboard, allowing a fourth body size. `--job-dir` tells the gate where the image-first job records (`job.json`, `analysis.json`) live, and the gate also reads job-record budgets (`perfBudgetKiB`, `loopBudget`) and the recorded prior motion count and owner calm decision from `job.json` where present. An unknown flag is a usage error naming the flag, never silently ignored.

Verdicts: `CLEAN` (no open findings), `OPEN-WITH-FINDINGS` (taste findings or cannot-checks open), `HARD-LINE-OPEN` (a hard line open without a written waiver), `WAIVED` (every open finding covered by a written waiver, printed with its reason, never counted as a pass). Advisory `WARN` findings print and do not change the verdict. A checker with no matching surface reports `NOT-APPLICABLE`; a checker that cannot judge reports cannot-check, never a pass.

Exit codes: 0 for `CLEAN`, `OPEN-WITH-FINDINGS` and `WAIVED`; 1 only for `HARD-LINE-OPEN` or a runner failure; 2 for usage errors such as an unknown flag or a missing target.

## Configuration and Privacy

- **Configuration:** there is no config file to fill in. Behaviour is set by the brief and the gate flags listed under [Standard Procedure](#standard-procedure).
- **Reads:** the target directory you point the gate at, plus any waivers, facts or allowlist file you pass in. The optional signal extractor (`scripts/design_signal_extract.py`) reads one local HTML file, or one URL you name explicitly.
- **Writes:** nothing inside the target directory. Gate output is printed to the terminal.
- **Executes:** local Node scripts from `scripts/`, standard library only, when you run the gate command. Two checkers (rows and inner-overflow) drive a locally installed headless Chrome where present and report cannot-check where it is absent. The optional extractor is Python standard library only.
- **Network:** none from the checkers. They need no account, key or network access. The only network path in the package is the optional extractor when you pass it a URL: it fetches that page and its `llms.txt` over http or https only (other schemes, embedded credentials and oversize responses are refused, with a 2 MiB cap on the page and 256 KiB on `llms.txt`), and marks every item proven, signal only or not proven. Nothing else is fetched. If your agent uses an image tool for the image-first route, that tool account and cost are yours to manage. The fallback without an image tool is the evidence-led route.
- **Credentials:** none required, and none should ever be pasted into a brief, a file or a commit. Secrets belong in a secure vault.
- **Privacy:** the checkers read local files and print a report. They upload nothing and collect nothing. Research URLs the agent records live in your job log, under your control.
- **Safety:** the checkers are read-only toward the page they check. The hard lines are named in [Core Concepts](#core-concepts). Report a security problem privately through the repository security advisory form, as described in [`SECURITY.md`](SECURITY.md).

## Agent Skill + MCP

- **Name:** `design-taste` (see [`skill.yaml`](skill.yaml)).
- **Trigger:** every task that touches how a product looks, reads, moves or converts, even if nobody says design or copy: design, website, landing page, marketing page, pricing page, hero, UI, UX, dashboard visual, app screen, copywriting, brand, typography, colour, layout, motion, animation, microinteraction, ticker, marquee, testimonial, proof, conversion, SEO, AEO, schema, llms.txt, design audit, redesign, mockup, prototype, banner, deck visual, social asset, report visual, and retro-applying standards when an older project is next touched. All four postures, with no exclusion.
- **Install:** clone this repo and point the agent at `SKILL.md`, copy the folder into the skills directory your agent loads from, or download the release asset in [Download](#download) and install from that.
- **Reading order:** `SKILL.md` first, then the reference file for the task type, then project instructions, brand guide and recorded owner decisions for that project, which win over the skill.
- **Guardrails:** no invented facts or figures, contrast computed, proof beside claim, findings reported in the open, waivers written with reasons, rules never weakened silently to pass, and a skills line at the end of every report naming what was used, what each changed, and what was skipped with reasons.
- **MCP:** this package ships no MCP server. The automated surface is the gate command above.
- **Compatibility:** written agent-neutrally for Claude, Codex or any coding agent that loads Markdown skills. Host verification of the v3.0.0 package is still pending, so no tested-host claim is made here. Compatibility beyond the agent-neutral writing is stated only where it was tested, with the agent, version and date.

<details>
<summary>The 16 checkers</summary>

- `contrast.mjs`: WCAG AA contrast on text and background pairs, computed.
- `tokens.mjs`: the token system: font families, body sizes, spacing scale, radii, one accent.
- `copy-lint.mjs`, `persuade.mjs`: copy rules (including placeholder domain, email, helpline and analytics patterns, invented-proof markers, multiple H1 and the banned dash in shipping prose), and conversion quality wherever an offer, hero or FAQ surface is declared, in any posture: hero visual, call-to-action target, FAQ fact coverage and invented claims. Where no such surface is declared it reports not applicable. It does not read a mode label.
- `slop.mjs`: generic and template patterns, with the recorded allowance described in [Core Concepts](#core-concepts).
- `motion.mjs`, `scroll.mjs`: the motion-rich gate (missing or stripped motion, loop pause signal, content gated behind motion, layout-property loops), motion properties, curves and durations, pinned scenes, scrub, parallax and reduced motion, reported as findings with context. No scroll motion declared reports not applicable.
- `perf.mjs`: static weight against a job-record budget (default 350 KiB, labelled a house budget and waivable), external requests, WebGL and image and font budgets. LCP, INP and CLS are measured or reported not run, never inferred.
- `mobile.mjs`, `rows.mjs`, `inner-overflow.mjs`: mobile geometry, table-row visibility, overflow at 320px and 390px.
- `visual.mjs`, `consistency.mjs`: screenshots at five widths (1440, 1024, 768, 390, 320), and one-system consistency.
- `image-first.mjs`: image-first records where the route is declared, not applicable where it is not.
- `a11y.mjs`, `meta.mjs`: accessibility basics (including multiple H1, focus-visible signal, duplicated marquee tracks hidden from assistive tech, pause control where moving content is declared) and head and metadata (placeholder canonical, email and analytics, schema facts checked against visible text, llms.txt presence reported with no lift claim), on every page.

The seventh gate is human judgement: if you swapped the product name for another product name, would the screen still fit? If yes, push the direction harder.

No checker reads a mode label to decide pass or fail. That is checked in the fixture suite: the same allowance and conversion rules fire or report not applicable by declared surface, in any posture.

</details>

## Repository Map

```text
SKILL.md            the skill the agent loads
skill.yaml          package metadata (name, version, description)
README.md           this file
LICENSE             MIT, with retained third-party MIT notices
CONTRIBUTING.md     how to propose a change
SECURITY.md         how to report a security problem privately
references/         numbered references by task type, plus provenance.md
scripts/            check.mjs, gate.mjs, the 16 checkers, signal extractor
examples/           generic worked examples and example tokens
tests/              pass, fail and cannot-check fixtures with expected results
ci/                 read-only repository checks (see ci/README.md)
.github/workflows/  test-only CI workflow (tests, CI checks, extractor self-check)
```

`references/` holds 20 numbered files (`01-evidence-and-counts.md` to `20-specialists.md`) plus `provenance.md`. `examples/` holds the five worked examples and example tokens named under [Architecture](#architecture). `scripts/` holds the 16 checkers, `check.mjs`, `gate.mjs` and `design_signal_extract.py`.

## Development Commands

| Task | Command |
|---|---|
| Run the gate on the clean fixture | `node scripts/check.mjs tests/fixtures/check/pass/clean-target/target` |
| Run the gate on your page | `node scripts/check.mjs <target-dir>` |
| Run the fixture tests | `node tests/run.mjs` |
| Run the read-only repository checks | `bash ci/ci-checks.sh .` |
| Check skill frontmatter | `node ci/frontmatter-check.mjs .` |
| Run the extractor self-check | `python3 scripts/design_signal_extract.py --self-check` |

Fixtures under `tests/fixtures/` pair each checker scenario with an `expected.json`, so a checker change can be judged against known pass, fail and cannot-check pages. Any test case reported as skipped fails the test run by design. When a rule changes, the checker and its fixtures change with it. A rule that can be measured ships with the measurement. A checker that has never refused a failing fixture is not proven.

Proven on the built v3.0.0 package, 16 Dec 2026: the full fixture suite passed 200 of 200 with 0 failed and 0 skipped; `bash ci/ci-checks.sh .` passed; `node ci/frontmatter-check.mjs .` passed with 1 `SKILL.md` checked and 0 missing descriptions; the extractor self-check passed; and the clean-fixture gate command above printed `GATE: OPEN-WITH-FINDINGS` with exit 0 for the encoded-screenshot reason stated at the top. A test-only workflow ships at `.github/workflows/ci.yml` (pull requests and pushes to `main` run the suite, the repository checks and the extractor self-check, with read-only permissions and no deployment step). No claim is made here that it has run green on the repository; that state is proven only by a run on the repository itself, which is why this README carries no CI badge.

## Download

Download the skill package from the GitHub Release, then install from the downloaded asset so what you run is what was published.

The v3.0.2 package is the asset named `design-taste-v3.0.2.zip` on the v3.0.2 release page: https://github.com/ArchibongHQ/design-taste-by-archibonghq/releases/tag/v3.0.2

If that release page is not live yet, the source is available by cloning the repository as shown in [Quick Start](#quick-start), and earlier releases are on the repository Releases page. No asset size or hash is stated in this file, so nothing here can go stale against the published asset; check the asset name on the release page before installing.

Install from the download: unzip the asset, then point your agent at the `SKILL.md` inside it, or copy the folder into the skills directory your agent loads from. Verify the version reads 3.0.2 in `skill.yaml` before first use.

## Release Builds

| Version | State | Asset |
|---|---|---|
| 3.0.2 | Current version, verified 16 Dec 2026 (see [Development Commands](#development-commands)) | `design-taste-v3.0.2.zip`, attached to the [v3.0.2 release](https://github.com/ArchibongHQ/design-taste-by-archibonghq/releases/tag/v3.0.2) |
| 3.0.1 | Earlier release | Skill zip attached to that release on the repository Releases page. |
| 3.0.0 | Earlier release | Skill zip attached to that release on the repository Releases page. |
| 2.1.1 | Earlier release | Skill zip attached to that release on the repository Releases page. |

Releases are published on the repository Releases page with the skill zip attached as a downloadable asset. The asset is attached to the Release itself, never left as a build artefact alone, because build artefacts expire and need a login. Release notes name what changed and point at this README. For v3.0.0 that means: routing removed, modes descriptive only, blockers removed, checker changes named, and this README updated.

GitHub holds the code and the release asset only. Nothing is deployed to GitHub, and there is no GitHub Pages site for this package.

## Roadmap

Intentions, not promises. No dates are promised.

- Keep filing real-build corrections back into the skill as dated lessons, with the failure, the proven fix and the catching check.
- Extend checker coverage only where a new failure pattern can be measured, with pass, fail and cannot-check fixtures.
- Keep the fixtures honest as rules change, and keep the evidence counts at their proven numbers.
- Judge each version by its own evals against baseline, reported at the proven count.

## Contributing

Bug reports, checker false positives and false negatives, and worked examples are welcome. A useful report names the posture, the page or fixture, the checker and rule that fired, and what you expected instead. A false fail is valuable evidence. The fix is a better checker or a written waiver rule, never a quietly weakened gate.

Rules change with their why stated in plain words in the pull request. A rule that can be measured ships with its checker and fixtures. Keep commits small and descriptive, one logical change per commit. Do not weaken a checker or delete a fixture to make a run pass. Contributions need evidence and provenance: name the source, check its licence before any download, font, image, code or text enters the package, and record the reconciliation in `references/provenance.md`. Examples stay generic. One project never references another in this package.

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the full path, and [`SECURITY.md`](SECURITY.md) for private security reports.

## Legal and Privacy

Research sources named in the skill, such as design galleries and pattern libraries, remain their owners' property. The skill records URLs and what transfers, and does not republish their work. Reference patterns are structure only, with original execution. No copy, assets, branding, logos, counters or layout from a reference site is included in this package, and licence is checked before any download enters a deliverable.

Product and platform names mentioned are trademarks of their owners. This project is not affiliated with them. No third-party code or text is included in this repo. The retained MIT notices in `LICENSE` are a licence requirement, not credits, and are explained in full under [Licence](#licence).

Privacy is stated in [Configuration and Privacy](#configuration-and-privacy). In short: the checkers read local files, print a report, upload nothing and collect nothing, and need no account or key.

## Licence

Design Taste by ArchibongHQ is released under the **MIT Licence** (SPDX: `MIT`).

In plain English: you may use, copy, modify and distribute this skill, including commercially, provided the copyright and permission notices are kept. The software is provided as is, without warranty. The full, binding text is below and in [`LICENSE`](LICENSE).

```text
MIT License

Copyright (c) 2026 Peter Archibong

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Retained third-party MIT notices (licence requirement, not credits):

The following copyright lines are retained here because the MIT licence
requires the copyright notice to be kept in copies of MIT-licensed work.
They are a licence precaution, not credits: no third-party code or text is
included in this repo, which was written from scratch. The same permission
notice above applies to each line.

```text
Copyright (c) 2026 Leonxlnx
Copyright (c) 2026 Julien Thibeaut
Copyright (c) 2026 Emil Kowalski
```

Beyond those retained MIT lines, the built `LICENSE` file also retains an Apache-2.0 notice for the Apache-2.0 sources named there and in `references/provenance.md` (no copied files, so no NOTICE file is reproduced), and a CC BY 4.0 credit for unslop by Damir Sokolovsky, retained in `LICENSE` and in `references/provenance.md`. Sources with no licence stated contributed principles only; nothing from them is copied. The `LICENSE` file and `references/provenance.md` are the record; this section summarises them and never replaces them.

## Maintainer Note

Maintained by Peter Archibong (ArchibongHQ): https://github.com/ArchibongHQ

This skill exists so a page built by an agent looks chosen, not defaulted, and so every claim about it can be checked. If it saved you time, a star helps others find it.
