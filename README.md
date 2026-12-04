# Design Taste by ArchibongHQ

One skill for every design job. It names the mode first, researches highly-rated related designs, writes a five-line direction, builds to one token system with a motion budget, and checks the result against eight gates. Built from scratch by Peter Archibong.

## What it is

`design-taste` is the default design skill for Jarvis, the personal agent of Peter Archibong. It covers reports, landing pages, dashboards, decks and social assets — including the G.O.A.T. daily board and its Telegram/WhatsApp companions.

It was built from scratch from a behaviour spec (`SPEC.md` in the build record, not shipped here). No upstream code or text is included in this repo.

## How Claude, Codex or any Coding Agents invokes it

1. **Name the mode** — Persuade, Operate, Read, or Experience. The mode decides everything downstream.
2. **Research first** — highly-rated related designs on Dribbble, Behance, Awwwards and Mobbin, with verbatim URLs and what transfers. Never design from memory alone.
3. **Write the direction** — Product / Character / World / Moments / Signature, five lines, before touching anything.
4. **Write the copy first**, then plan the page, then build to the tokens in `references/tokens.md` and the motion tables in `references/motion.md`.
5. **Check** — the eight gates in `references/checklist.md`, in a real browser at 1440 / 1024 / 768 / 390 plus a 320 overflow walk. A fail is reported, never hidden.
6. **Report, then file the learning** — corrections go back into the skill with their why.

Full procedure: [`SKILL.md`](SKILL.md). Worked examples: [`examples/goat-board.md`](examples/goat-board.md) (a daily picks board) and [`examples/landing-dashboard.md`](examples/landing-dashboard.md).

## House rules (the short version)

- One neutral ramp, one accent, colour as meaning — never colour alone.
- Max 2 font families, max 3 body sizes, tabular figures.
- Transform / opacity only; UI under 300ms; reduced motion honoured.
- Booked legs/odds are the truth; hit rates only where the source has one; counts computed from data, never hardcoded.

## Licence note

This skill is released under the MIT licence (see `LICENSE`). The `LICENSE` file also retains three third-party MIT copyright lines. Those lines are there because the MIT licence requires the copyright notice to be kept in copies of MIT-licensed work — they are a licence requirement, not credits, and no third-party code or text is included in this repo.
