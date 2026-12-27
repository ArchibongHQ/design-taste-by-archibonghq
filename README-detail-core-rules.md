# Design Taste: core rules in full

Detail for [`README.md`](README.md). Open this file before a redesign or motion change, when deciding whether a finding is a hard line or waivable, when writing a waiver, when running the image-first route, or when rules conflict. The README states these rules in short; this file holds them in full.

## Modes and the readability guardrail

A mode never blocks, excludes, converts or reroutes a task. Naming the posture (Persuade, Operate, Read, Experience) sets density and emphasis. It never sets a motion ceiling and never decides whether the skill loads; the skill always loads on a design or copy task.

A page that does both jobs is split by section: the hero may move while the data section below it follows Operate posture. The split is a design decision recorded in the job log, not a routing rule. Any technique may be proposed for any posture. A technique that harms the job, such as motion that moves, hides or gates data a person is reading or acting on, is reported as a usability finding with evidence. That readability guardrail replaces any blanket no-scroll-motion boundary.

Operate posture in full: dense where density helps, motion-rich by default inside the guardrails: animated state changes, live counters, skeletons that resolve, content never gated, pause default playing, offscreen pause, transform and opacity only, mobile proof. No blanket no-motion ban.

## Motion-rich default

Motion-rich default is a core rule and a gate. Before any redesign, replacement or motion change, inventory every existing animation, effect, loop, ticker, marquee and moving item; mark each restore, enhance, keep or remove; remove or calm only with the owner explicit say for that project, recorded beside the item; check each kept item against the guardrails (pause control default playing, offscreen pause, content never gated, transform and opacity only, mobile proof); name the signature motion and supporting hierarchy and fix hierarchy before touching count; then diff the inventory after the build. A missing item with no recorded owner decision is a defect.

The motion checker fails a page with no motion, motion stripped below the recorded prior inventory, a loop with no pause signal, and content gated behind motion, unless a recorded owner calm decision covers it. Reduced motion is gentler by default, never zero, and any per-project exception is recorded plainly with compliance never claimed where it was not achieved. There is no default loop cap or loop budget: loop counts are inventoried and judged on hierarchy, performance and readability, and a loop budget exists only where the job record sets one explicitly.

## Hard lines and findings

Hard lines are always reported at full strength, never hidden and never reported as a pass. Delivery with a hard line open needs a written waiver plus plain disclosure in the report. Two lines cannot be waived into a false claim at all: reporting honesty and licence.

- **Truth.** No invented proof, users, testimonials, counters, ratings, prices or counts. Placeholder domain, email, helpline, analytics ID or offer never ships as real.
- **Accessibility.** WCAG 2.1 AA minimum. Contrast computed, never asserted, in light, dark and increased contrast themes, glass against worst-case background: standard text 4.5 to 1 or better, large text (at least 24px regular, or at least 19px at weight 600 or heavier) and interface parts 3 to 1, essential text 7 to 1 in the increased contrast theme. Keyboard path, visible focus with a 2px ring offset 2px, accessible names, heading order without jumps, one H1, targets 48px preferred with a 44px floor and the fenced exceptions in reference 21 section 5, nothing interactive below 24 by 24px, no text below 11px, no horizontal overflow at 320px and 390px, a pause mechanism for moving content, and reduced motion supported by default.
- **Safety.** Secrets in a secure vault only, never in chat, files, logs or code. Licence checked before reuse of any download, font, image, code or text. Checkers never edit the target. Cannot-check is never a pass.

Everything else, such as slop devices, bento cap or font budget, is a finding with a clean waiver path. House rules and house gates are labelled as such, never presented as proven standards.

## Waivers

A waiver is a record, not a shrug. It names the checker and rule, the location, the finding in one line, the reason, who decided, the date, and what would close it. Waivers print in the report with their reason. A waived finding is never deleted, never counted as a pass, and never reused silently on the next project. A gate is never weakened quietly to go green.

## Image-first and the slop allowance

Image-first is an optional route in every posture. One reference image per section, a house cap of 12 section images that is waivable in writing, analysis recorded in `analysis.json`, provenance per image. The checker judges presence, count, cap and records, never visual fidelity. When a job does not declare image-first, the checker reports not applicable. It never fails a job for choosing another route. The full method is in the image-first reference under [`references/`](references/).

Eyebrow labels, uppercase tracked labels and decorative numbering are findings by default, because stacked together they read as unchosen. They become allowed when the job record names the devices, the source, and one line on what information each device carries. Allowed findings print as allowed with the reason, never deleted. Numbering that marks a real sequence is not slop and needs no allowance. No mode label is read.

## Precedence when rules conflict

1. A recorded owner decision for that project. It wins over this skill. The conflict and the decision are recorded.
2. Truth and safety floors in reporting: no invented proof, honest counts, stage words with evidence, licence checked before reuse, secrets in a secure vault only.
3. This skill, as the reconciled home for the rules.
4. The evidence layer under the skill: benchmark, reference patterns and research, with limits stated.
5. Reference skills and external audits, as leads to verify. Where a specialist is deeper, use it and record the choice. Disagreements are reconciled in `references/provenance.md` with reasons, not settled by rank.
6. Trend claims with no source, risk level or budget. These change nothing.

## Principles and where each is enforced

- A fail is reported, never hidden. Verdicts and exit codes in `scripts/gate.mjs`. Cannot-check is never reported as a pass.
- Checkers report; they never fix. No checker edits the target in place.
- No invented proof. Copy and proof rules in the skill, enforced in part by the copy and Persuade checkers. Count claims ship at the proven count.
- Posture describes; it never routes. Mode rules in `SKILL.md` and the modes reference. No checker reads a mode label to decide pass or fail.
- Accessibility is a hard line, not a wish. The accessibility checker runs on every page, and contrast is computed, never asserted.
- Corrections are filed with their why. The report and lessons steps in `SKILL.md`.

## Package contents in full

References (`references/`, `01-evidence-and-counts.md` to `21-unified-design-spec.md` plus `provenance.md`) cover evidence and counts, phase order, modes and posture, tokens and typography, copy, proof, motion, microinteractions, layout, ticker, accessibility and performance, schema, trend risk, benchmark patterns, reference patterns, gates and waivers, retro-apply, lessons, image-first, specialists and the unified design spec reconciled from seven acquired design systems with Apple Human Interface Guidelines as the base and Rome at rome.ai excluded with evidence. Examples (`examples/`) are `landing-dashboard.md`, `ops-dashboard.md`, `scroll-story.md`, `image-first-landing.md`, `before-after.md`, plus example `tokens.json` and `tokens.css`, with no product-specific colours, typefaces or names as defaults. The skill text goes into the agent context; `SKILL.md` stays short enough to load whole, and references are read by task type, not all at once.
