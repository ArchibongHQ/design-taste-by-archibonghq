# Design Taste by ArchibongHQ

**Design Taste by ArchibongHQ is an agent skill package to help developers building websites with a coding agent make visual decisions with judgement instead of default styling with taste rules, a research-first workflow and automated checkers for every build.**

**Status:** active · version 2.1.1 · MIT licence · a skill package (Markdown rules + Node checkers), not a hosted service.

![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)

**Try it:**

```bash
git clone https://github.com/ArchibongHQ/design-taste-by-archibonghq.git
cd design-taste-by-archibonghq
node scripts/check.mjs tests/fixtures/check/pass/clean-target/target
```

The last command runs the full gate over a known-clean fixture page. Exit code 0 means pass; the gate prints its verdict (`GATE: PASS`, `GATE: DONE` when every fail is waived in writing, or `GATE: OPEN`). To use the skill itself, point your coding agent at [`SKILL.md`](SKILL.md), or copy this folder into the skills directory your agent loads from — the exact path varies by agent.

No account, API key or paid service is needed to run the checkers. The checkers only report: they never edit the page they check.

## Contents

[What It Does](#what-it-does) · [Why I Built It](#why-i-built-it) · [Workflow](#workflow) · [Architecture](#architecture) · [Quick Start](#quick-start) · [Standard Procedure](#standard-procedure) · [Agent Skill](#agent-skill) · [Configuration, Privacy and Safety](#configuration-privacy-and-safety) · [Repository Map](#repository-map) · [Development](#development) · [Status and Roadmap](#status-and-roadmap) · [Contributing](#contributing) · [Licence](#licence)

## What It Does

Coding agents can build a page that works and still looks generic. This skill is the judgement layer that stops that: a set of design rules the agent must follow, plus automated checkers that prove the result obeyed them.

- **Names the mode first.** Every job is Persuade (visitor decides and acts), Operate (visitor completes a task), Read (visitor understands) or Experience (visitor is inside the work). The mode decides what motion, density and layout moves are allowed.
- **Research before design.** The agent studies highly-rated related designs first and records what transfers, instead of designing from memory.
- **A five-line direction.** Product, Character, World, Moments, Signature — written before any code, so the design has a point of view.
- **One token system.** One neutral ramp, one accent, a 4px spacing grid, at most two font families and three body sizes.
- **A motion budget.** Scroll-driven motion belongs on Persuade and Experience pages only; Operate and Read surfaces get almost none. Durations and curves come from fixed tables.
- **Seven gates, 16 checkers.** Contrast, performance, mobile geometry, motion, copy, visual/template patterns and human judgement, checked by scripts where a script can judge and by looking where it cannot.
- **An image-first route.** For Persuade and Experience work, one reference image per section is generated and analysed before building, and the extracted design system is recorded and checked.

It covers reports, landing pages, dashboards, decks and social assets.

**What it does not do:** it is not a component library, a CSS framework or a design tool. It ships no UI components to import. It does not fix a failing page — the checkers report, the agent (or you) fixes. It does not judge visual fidelity automatically; that stays a human or model judgement, and the README and skill say so wherever it matters.

**Who it is for:** anyone who builds visual work with a coding agent and wants the output to look designed rather than templated. If you already have a mature design system and a design team enforcing it, you need this less; the token and gate ideas may still be useful.

## Why I Built It

**Problem.** Agent-built pages kept coming out plain: correct, functional, and interchangeable with every other agent-built page. The rules that prevent that existed, but they lived as prose an agent could skim past, and nothing checked whether the finished page had actually followed them.

**Decisions.**

- *One skill for all four modes, instead of excluding Persuade.* An earlier routing kept the design skill away from Persuade pages; those were exactly the pages that looked plain. Version 2.0.0 removed the exclusion and made the mode decide the motion rules instead of deciding whether the skill applies.
- *Checkers, not just rules.* Where a rule can be measured — contrast ratios, overflow at 320px, motion durations, copy patterns — a script measures it. A fail is reported, never hidden, and a checker with no matching input reports CANNOT-CHECK rather than PASS.
- *Waivers in writing.* A fail judged false is waived with its reason recorded. The gate never gets weakened to go green, and allowed findings are reported as `ALLOWED`, never deleted.
- *Built from scratch from named references.* The rules were reconciled from named design references (recorded in [`references/provenance.md`](references/provenance.md)); no third-party code or text is included in this repo. The `LICENSE` file retains the MIT copyright notices the licence requires — a licence requirement, not credits.

**Outcome.** Version 2.1.1 ships the full skill (`SKILL.md`), eight reference files, worked examples, and 16 checkers behind one gate command, with pass/fail fixtures under `tests/`. It is a working, maintained skill package; no user or download numbers are claimed, because none are measured here.

**What it taught / what is next.** Prose rules alone do not survive contact with a fast agent; the enforcement pack (checkers plus fixtures) is what made the rules real. Next work is keeping the checkers honest as new failure patterns show up in real builds, and filing each correction back into the skill with its why.

## Workflow

```mermaid
flowchart TD
    A[Name the mode: Persuade, Operate, Read, Experience] --> B[Research highly-rated related designs]
    B --> C[Write the five-line direction]
    C --> D[Write the copy first]
    D --> E[Plan the page]
    E --> F[Build to one token system, within the motion budget]
    F --> G[Run the seven gates: 16 checkers plus looking]
    G -->|GATE: OPEN| F
    G -->|GATE: PASS or DONE with written waivers| H[Report, then file the learning]
```

Text equivalent: classify the job, research, set direction, write copy, plan, build to tokens, gate the result, fix and re-gate up to three rounds, then report with the gate output and every waiver.

For Persuade and Experience jobs where visual quality is the point, the research step may run image-first: infer the sections, generate one reference image per section (maximum 12), analyse each image against a fixed list, record the extracted design system in `analysis.json`, then build to match. The full method is in [`references/image-first.md`](references/image-first.md). User-supplied reference images are accepted in all four modes.

## Architecture

| Part | What it owns |
|---|---|
| [`SKILL.md`](SKILL.md) | The skill itself: mode routing, research, direction, copy, tokens, motion, gates, reporting. This is what the agent loads. |
| [`skill.yaml`](skill.yaml) | Package metadata: name, version, description, category. |
| [`references/`](references/) | Depth the skill points at: tokens, motion tables, components, accessibility, checklist, image-first method, research corpus, provenance. |
| [`scripts/`](scripts/) | The 16 checkers plus `check.mjs` (the one command) and `gate.mjs` (runs the checkers, applies waivers, prints the verdict). |
| [`examples/`](examples/) | Worked examples: an operations dashboard, landing/dashboard pair, a scroll-driven Persuade page, an image-first landing page. |
| [`tests/`](tests/) | Pass/fail fixtures per checker, each with its expected result. |
| [`ci/`](ci/) | Read-only repository checks that live outside the page gate. See [`ci/README.md`](ci/README.md). |

**Stack choices.** Markdown for the skill, because every coding agent can read it and a human can review it in a diff. Node scripts (`.mjs`) for the checkers, because the pages being checked are web pages and Node is already present wherever they are built. No runtime dependencies are declared for the gate command; it runs over files on disk.

**Data flow.** The skill text goes into the agent's context. The checkers read a target directory holding the built page (`*.html`, `*.css`, `dom.json`, `screenshots/`) and print findings. Nothing is uploaded by the checkers; they read local files and write only their report to the terminal.

**Principles, and where each is enforced.**

- *A fail is reported, never hidden* — gate verdicts and exit codes in `scripts/gate.mjs`; CANNOT-CHECK is never reported as PASS.
- *Checkers report; they never fix* — no checker edits the target in place.
- *No invented figures* — copy rules in the skill, enforced in part by `scripts/copy-lint.mjs` and `scripts/persuade.mjs`.
- *Motion belongs where the page persuades* — mode rules in `SKILL.md`, enforced by `scripts/motion.mjs` and `scripts/scroll.mjs`.
- *Accessibility is a gate, not a wish* — `scripts/a11y.mjs` runs on every page.
- *Corrections are filed with their why* — the report-and-learn step in `SKILL.md`.

## Quick Start

**Prerequisites:** Git, and Node.js to run the checkers. A coding agent (Claude, Codex or any coding agent that can load a Markdown skill) to use the skill itself.

```bash
git clone https://github.com/ArchibongHQ/design-taste-by-archibonghq.git
cd design-taste-by-archibonghq
node scripts/check.mjs tests/fixtures/check/pass/clean-target/target
```

Expected result: the gate prints its per-checker findings and a final verdict line, and exits 0 for the clean fixture.

**Use the skill on a real job:** give your agent a brief that names the mode and the skill, for example:

```text
Build a landing page for <product> for <audience>. Mode: Persuade.
Use the Design Taste skill in design-taste-by-archibonghq/SKILL.md.
Research first, write the five-line direction, then build and run the gate.
```

**First failure you are likely to hit:** running the gate over a directory that is missing the inputs a checker needs (for example no `screenshots/` or no `dom.json`). Those checkers report CANNOT-CHECK and the verdict stays open. That is the gate working as designed: build the page, capture screenshots at 1440 / 1024 / 768 / 390, dump the DOM, then re-run. A `--job-dir` that does not exist or holds no `job.json` fails loudly as `G-JOBDIR` for the same reason.

## Standard Procedure

A typical run:

1. **Brief in one line** — what is sold or shown, for whom, the one main action. The brief names the mode and the skill; a brief without them is sent back for the line to be added.
2. **Research** — highly-rated related designs, verbatim URLs, what transfers. Recorded in the job's research log.
3. **Direction** — the five lines, before touching anything.
4. **Copy first, then plan, then build** — to the tokens in [`references/tokens.md`](references/tokens.md) and the motion tables in [`references/motion.md`](references/motion.md).
5. **Gate** — `node scripts/check.mjs <target-dir>` plus looking at the page in a real browser at 1440 / 1024 / 768 / 390 and a 320px overflow walk. At most three fix-and-recheck rounds; after the third, open items are reported, never silently retried.
6. **Report, then file the learning** — what changed, the research log, the gate output, every waiver with its reason, what could not be checked.

Gate options: `[--waivers <file>] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]`. `--facts` is the Persuade brief's fact list; `--allowlist` exempts proper nouns from the sentence-case copy rule; `--dense` declares a brief-requested dense dashboard, allowing a fourth body size; `--job-dir` tells the gate where the image-first job records (`job.json`, `analysis.json`) live.

Exit codes: 0 pass, 1 fail, 2 cannot-check.

## Agent Skill

- **Name:** `design-taste` (see [`skill.yaml`](skill.yaml)).
- **Trigger:** any visual build, redesign, restyle, polish or review in any mode — a page, report, dashboard, deck or image-led asset. The brief names the mode and the skill; the skill is not invoked on its own without that line.
- **Install:** clone this repo and point the agent at `SKILL.md`, or copy the folder into the skills directory your agent loads from.
- **Guardrails:** research before design; no invented facts or figures; motion only where the mode earns it; the gate runs before delivery and no delivery happens on `GATE: OPEN`; waivers are written with reasons; rules are never weakened to pass.
- **MCP:** this package ships no MCP server. The automated surface is the gate command above.
- **Compatibility:** written agent-agnostically for Claude, Codex or any coding agent that loads Markdown skills. No single-vendor lock-in is intended.

<details>
<summary>The 16 checkers</summary>

- `contrast.mjs` — Gate 1: WCAG AA contrast on text/background pairs.
- `perf.mjs` — Gate 2: static weight, external requests, WebGL and image/font budgets.
- `mobile.mjs`, `rows.mjs`, `inner-overflow.mjs` — Gate 3: mobile geometry, table-row visibility, overflow at 320px and 390px.
- `motion.mjs`, `scroll.mjs` — Gate 4: motion properties, curves and durations; pinned scenes, scrub, parallax, reduced motion.
- `copy-lint.mjs`, `persuade.mjs` — Gate 5: copy rules; Persuade quality (hero visual, call-to-action target, FAQ fact coverage, invented claims).
- `visual.mjs`, `slop.mjs`, `consistency.mjs`, `image-first.mjs` — Gate 6: screenshots at the four widths; generic/template patterns; one-system consistency; image-first records.
- `tokens.mjs` — the token system: font families, body sizes, spacing scale, radii, one accent.
- `a11y.mjs`, `meta.mjs` — cross-gate: accessibility basics and head/metadata, on every page.

Gate 7 is human judgement: if you swapped the product name for another product's, would the screen still fit? If yes, push the direction harder.

</details>

## Configuration, Privacy and Safety

- **Configuration:** there is no config file to fill in. Behaviour is set by the brief (mode, facts, allowlist) and the gate flags listed under Standard Procedure.
- **Secrets:** none required. The skill and checkers need no API key, token or account. If your agent uses an image tool for the image-first route, that tool's own account and cost are yours to manage; the fallback without an image tool is the research-first route.
- **Privacy:** the checkers read local files and print a report. They upload nothing and collect nothing. Research URLs the agent records live in your job's research log, under your control.
- **Safety:** the checkers are read-only toward the page they check. The skill's hard lines are: never invent facts, figures or reviews; never hide a gate fail; never weaken a check to pass; at most three gate rounds before open items are reported as open.

## Repository Map

```text
SKILL.md          the skill the agent loads
skill.yaml        package metadata (name, version, description)
references/       tokens, motion, components, a11y, checklist,
                  image-first, research, provenance
scripts/          check.mjs + gate.mjs + the 16 checkers
examples/         worked examples per mode
tests/            pass/fail fixtures with expected results
ci/               read-only repository checks (see ci/README.md)
LICENSE           MIT, with retained third-party MIT notices
```

## Development

```bash
git clone https://github.com/ArchibongHQ/design-taste-by-archibonghq.git
cd design-taste-by-archibonghq
node scripts/check.mjs tests/fixtures/check/pass/clean-target/target
```

Fixtures under `tests/fixtures/` pair each checker scenario with an `expected.json`, so a checker change can be judged against known pass and fail pages. When a rule changes, the checker and its fixtures change with it — a rule that can be measured ships with the measurement. The read-only repository checks in [`ci/`](ci/) are documented in [`ci/README.md`](ci/README.md).

## Status and Roadmap

| Item | State |
|---|---|
| Version | 2.1.1 |
| State | Active, maintained |
| Package | Skill (Markdown) + Node checkers |
| Licence | MIT |
| Agents | Claude, Codex or any coding agent that loads Markdown skills |

Recent versions: 2.1.1 added the image-first slop allowance and the `--job-dir` flag; 2.1.0 added the image-first route; 2.0.0 removed the Persuade exclusion so one skill covers all four modes.

Roadmap, as intentions rather than promises: keep filing real-build corrections back into the skill with their why; extend checker coverage where a new failure pattern can be measured; keep the fixtures honest as rules change. No dates are promised.

Releases are published on the repo's Releases page; the version above and in `skill.yaml` is the current package version.

## Contributing

Bug reports, checker false positives and false negatives, and worked examples are welcome. A useful report names the mode, the page or fixture, the checker and rule that fired, and what you expected instead. A false fail is valuable evidence: the fix is a better checker or a written waiver rule, never a quietly weakened gate. Changes to rules should say why, in the pull request, in plain words.

## Legal

Research sources named in the skill (design galleries and pattern libraries) remain their owners' property; the skill records URLs and what transfers, and does not republish their work. Product and platform names mentioned are trademarks of their owners; this project is not affiliated with them. No third-party code or text is included in this repo; the retained MIT notices in `LICENSE` are a licence requirement, not credits.

## Licence

MIT. You may use, copy, modify and distribute this skill, including commercially, provided the copyright and permission notices are kept. The full text is in [`LICENSE`](LICENSE).

Maintained by Peter Archibong (ArchibongHQ) — https://github.com/ArchibongHQ

If this saved you time, a star helps others find it.
