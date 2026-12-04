# Design Taste by ArchibongHQ

Version: 1.1.0

One skill for every design job. It names the mode first, researches highly-rated related designs, writes a five-line direction, builds to one token system with a motion budget, and checks the result against seven gates. Built from scratch by Peter Archibong.

## What it is

`design-taste` is the default design skill for Jarvis, the personal agent of Peter Archibong. It covers reports, landing pages, dashboards, decks and social assets.

It was built from scratch from a behaviour spec (`SPEC.md` in the build record, not shipped here). No upstream code or text is included in this repo.

## How Claude, Codex or any Coding Agents invokes it

1. **Name the mode** — Persuade, Operate, Read, or Experience. The mode decides everything downstream.
2. **Research first** — highly-rated related designs on Dribbble, Behance, Awwwards and Mobbin, with verbatim URLs and what transfers. Never design from memory alone.
3. **Write the direction** — Product / Character / World / Moments / Signature, five lines, before touching anything.
4. **Write the copy first**, then plan the page, then build to the tokens in `references/tokens.md` and the motion tables in `references/motion.md`.
5. **Check** — the seven gates in `references/checklist.md`, in a real browser at 1440 / 1024 / 768 / 390 plus a 320 overflow walk. A fail is reported, never hidden.
6. **Report, then file the learning** — corrections go back into the skill with their why.

Full procedure: [`SKILL.md`](SKILL.md). Worked examples: [`examples/ops-dashboard.md`](examples/ops-dashboard.md) (an operations dashboard) and [`examples/landing-dashboard.md`](examples/landing-dashboard.md).

## Scripts — the automated check (v1.1.0)

Run the whole gate with one command over a directory holding the built page (`*.css`, `*.html`, `dom.json`, `screenshots/`):

`node scripts/check.mjs <target-dir> [--waivers <file>]`

Exit codes: 0 pass, 1 fail, 2 cannot-check (a checker with no matching input reports CANNOT-CHECK, never PASS). The gate prints `GATE: PASS` (exit 0), `GATE: DONE` (every fail / cannot-check covered by a waiver, exit 0), or `GATE: OPEN` (exit 1). Checkers report; they never fix — nothing is edited in place.

- `check.mjs` — the single command; runs the gate and relays its output and exit code unchanged.
- `gate.mjs` — runs checkers 2–10 over the target, applies waivers, prints the verdict.
- `contrast.mjs` — Gate 1: WCAG AA contrast on text/background pairs.
- `tokens.mjs` — the token system: font families, body sizes, spacing scale, radii, one accent.
- `copy-lint.mjs` — Gate 5: copy rules (hype, unverified claims, greetings, periods, sentence case).
- `slop.mjs` — generic/template patterns: emoji badges, gradient glow, motion slop, structure slop.
- `motion.mjs` — Gate 4: motion properties, curves, durations, entrances, reduced motion.
- `perf.mjs` — Gate 2: static weight ≤ 350 KiB, zero external requests on load, WebGL limits.
- `mobile.mjs` — Gate 3: mobile geometry from a DOM dump (overflow, tap targets, columns).
- `visual.mjs` — Gate 6: screenshots exist at 1440 / 1024 / 768 / 390 at the right widths; the looking stays human.
- `consistency.mjs` — one system: button, card and link variants stay within their budgets.

## House rules (the short version)

- One neutral ramp, one accent, colour as meaning — never colour alone.
- Max 2 font families, max 3 body sizes, tabular figures.
- Transform / opacity only; UI under 300ms; reduced motion honoured.
- No invented figures; numbers shown are computed from the data, never hardcoded.

## Licence note

This skill is released under the MIT licence (see `LICENSE`). The `LICENSE` file also retains three third-party MIT copyright lines. Those lines are there because the MIT licence requires the copyright notice to be kept in copies of MIT-licensed work — they are a licence requirement, not credits, and no third-party code or text is included in this repo.
