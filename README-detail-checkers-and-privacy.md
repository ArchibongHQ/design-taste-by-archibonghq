# Design Taste: checkers, gate flags, configuration and privacy

Detail for [`README.md`](README.md). Open this file when choosing gate flags, checking what a named checker judges, or verifying what the package reads, writes, executes and fetches.

## Gate flags

`node scripts/check.mjs <target-dir> [--waivers <file>] [--json] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]`

- `--waivers` passes the written waiver records.
- `--json` prints machine-readable findings.
- `--facts` is the brief fact list.
- `--allowlist` exempts proper nouns from the sentence-case copy rule.
- `--dense` declares a brief-requested dense dashboard, allowing a fourth body size and reporting dense-band target dimensions as a warning with the exception conditions unproven, never as a pass.
- `--job-dir` tells the gate where the image-first job records (`job.json`, `analysis.json`) live. The gate also reads job-record budgets (`perfBudgetKiB`, `loopBudget`) and the recorded prior motion count and owner calm decision from `job.json` where present. A `--job-dir` that does not exist or holds no `job.json` fails loudly.

An unknown flag is a usage error naming the flag, never silently ignored. Verdicts and exit codes are in the README standard procedure.

## The 16 checkers

- `contrast.mjs`: WCAG AA contrast on text and background pairs, computed.
- `tokens.mjs`: the token system and the measurable unified spec floors: font families, body sizes, the one spacing scale, the one radius ladder with nested floor, type floor, explicit target dimensions on interactive selectors, one accent. A dimension CSS does not state is not proven by this checker.
- `copy-lint.mjs`, `persuade.mjs`: copy rules (including placeholder domain, email, helpline and analytics patterns, invented-proof markers, multiple H1 and the banned dash in shipping prose), and conversion quality wherever an offer, hero or FAQ surface is declared, in any posture: hero visual, call-to-action target, FAQ fact coverage and invented claims. Where no such surface is declared it reports not applicable. It does not read a mode label.
- `slop.mjs`: generic and template patterns, with the recorded allowance described in the README core concepts.
- `motion.mjs`, `scroll.mjs`: the motion-rich gate (missing or stripped motion, loop pause signal, content gated behind motion, layout-property loops), motion properties, curves including the exit-only accelerate curve, and durations, pinned scenes, scrub, parallax and reduced motion, reported as findings with context. No scroll motion declared reports not applicable.
- `perf.mjs`: static weight against a job-record budget (default 350 KiB, labelled a house budget and waivable), external requests, WebGL and image and font budgets. LCP, INP and CLS are measured or reported not run, never inferred.
- `mobile.mjs`, `rows.mjs`, `inner-overflow.mjs`: mobile geometry, table-row visibility, overflow at 320px and 390px.
- `visual.mjs`, `consistency.mjs`: screenshots at five widths (1440, 1024, 768, 390, 320), and one-system consistency.
- `image-first.mjs`: image-first records where the route is declared, not applicable where it is not.
- `a11y.mjs`, `meta.mjs`: accessibility basics (including multiple H1, focus-visible signal, duplicated marquee tracks hidden from assistive tech, pause control where moving content is declared, and inline style target and type floors) and head and metadata (placeholder canonical, email and analytics, schema facts checked against visible text, llms.txt presence reported with no lift claim), on every page.

The seventh gate is human judgement: if you swapped the product name for another product name, would the screen still fit? If yes, push the direction harder.

No checker reads a mode label to decide pass or fail. That is checked in the fixture suite: the same allowance and conversion rules fire or report not applicable by declared surface, in any posture.

## Configuration and privacy

- **Configuration:** there is no config file to fill in. Behaviour is set by the brief and the gate flags above.
- **Reads:** the target directory you point the gate at, plus any waivers, facts or allowlist file you pass in. The optional signal extractor (`scripts/design_signal_extract.py`) reads one local HTML file, or one URL you name explicitly.
- **Writes:** nothing inside the target directory. Gate output is printed to the terminal.
- **Executes:** local Node scripts from `scripts/`, standard library only, when you run the gate command. Two checkers (rows and inner-overflow) drive a locally installed headless Chrome where present and report cannot-check where it is absent. The optional extractor is Python standard library only.
- **Network:** none from the checkers. They need no account, key or network access. The only network path in the package is the optional extractor when you pass it a URL: it fetches that page and its `llms.txt` over http or https only (other schemes, embedded credentials and oversize responses are refused, with a 2 MiB cap on the page and 256 KiB on `llms.txt`), and marks every item proven, signal only or not proven. Nothing else is fetched. If your agent uses an image tool for the image-first route, that tool account and cost are yours to manage. The fallback without an image tool is the evidence-led route.
- **Credentials:** none required, and none should ever be pasted into a brief, a file or a commit. Secrets belong in a secure vault.
- **Privacy:** the checkers read local files and print a report. They upload nothing and collect nothing. Research URLs the agent records live in your job log, under your control.
- **Safety:** the checkers are read-only toward the page they check. The hard lines are named in the README core concepts. Report a security problem privately through the repository security advisory form, as described in [`SECURITY.md`](SECURITY.md).
