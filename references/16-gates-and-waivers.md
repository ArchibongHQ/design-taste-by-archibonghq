# 16 Gates and waivers

Seven quality headings organise the report. They do not stop delivery.

1. Evidence: every major decision cites a benchmark pattern, a trend with risk level, or a conversion principle.
2. Tokens: design system and machine-readable tokens on the unified spec in reference 21, contrast computed in light, dark and increased contrast themes.
3. Accessibility: WCAG 2.1 AA, keyboard and screen reader checks, reduced-motion per-project owner decision as recorded, full-animation exception stated where ordered, compliance never claimed for an exception.
4. Performance: LCP, INP and CLS in budget on mobile, or stated not run.
5. Copy clarity: cold reader states product, audience and outcome after a five-second scan.
6. Machine readability: hero, pricing and proof in raw HTML, schema true and valid, llms.txt on the real domain.
7. Differentiation: fewer than three default template markers stacked together.

Standing checks beside them: prose scan zero on the named shipping surface, forbidden-term grep zero, placeholder grep, the 27-point pre-launch security checklist before anything is called done, launched or released with target 0 critical issues, tests green without weakening, desktop and mobile screenshots, console clean, device check where animation matters, section inventory diff before any replacement, claim-by-claim reconciliation for external audits. Prose scan: split hard bans from judgement rules, scan the exact shipping surface by code point where lookalikes confuse, define exempt zones in writing first, fix the source that emitted the marker, prove the scan can fail with a fixture, name the scan scope honestly.

## The 16 checkers

| Checker | Measures | Hard line |
|---|---|---|
| contrast | WCAG AA pairs, accent from tokens only | yes |
| tokens | one spacing scale, one radius ladder with nested floor, type floor, explicit target dimensions, accent inference, families, body sizes | target and type floors yes, spacing and radius no |
| copy-lint | banned words, placeholder facts, multiple H1, banned dash in prose, invented-proof markers | placeholder, invented, dash |
| slop | template patterns, mode-neutral allowance | no |
| motion | motion-rich default: motion inventory checklist before redesign, missing or stripped motion, content gating, curves including the exit-only accelerate curve, durations, loop counts, explicit job loop budget only, layout loops, pause control default playing, offscreen pause, reduced-motion presence, content never gated | missing or stripped motion without owner explicit calm say, layout loop without duties, moving content with no pause signal |
| scroll | declared scroll-driven motion only, otherwise NOT-APPLICABLE | no |
| perf | static weight against job budget, external requests, image and font weight | no |
| mobile | tap targets, column warning at 390 | tap targets |
| visual | screenshots at 1440, 1024, 768, 390 and 320, looking stays human | no |
| consistency | one button pair, one card style, one radius scale, one link look | no |
| rows | row covered by a sticky header | yes |
| inner-overflow | document and inner-container clipping at 320 and 390 | yes |
| persuade | conversion surface where declared, otherwise NOT-APPLICABLE | invented claims |
| a11y | names, labels, heading order, multiple H1, focus signal, marquee duplication, pause control, inline style target and type floors | yes |
| meta | title, lang, placeholder head values, schema facts against visible text, raw HTML facts, llms.txt presence | placeholder, title, lang |
| image-first | declared route records, otherwise NOT-APPLICABLE | provenance gaps |

Verdict and exit code: CLEAN, OPEN-WITH-FINDINGS, HARD-LINE-OPEN, WAIVED. Exit 0 for CLEAN, OPEN-WITH-FINDINGS and WAIVED. Exit 1 only for HARD-LINE-OPEN or a runner failure. Exit 2 for usage errors. Findings levels: FAIL, WARN, ALLOWED, WAIVED, CANNOT-CHECK, NOT-APPLICABLE, plus PASS records. WARN is advisory and printed; taste FAIL findings and cannot-checks make the verdict OPEN-WITH-FINDINGS. CANNOT-CHECK is never a pass and never blocks alone. A checker that has never refused a failing fixture is not proven. Never game the check, never weaken a checker to go green, never delete a fixture to make a run pass.

## Waivers

Each waiver names checker and rule, location, finding in one line, reason, who decided, date, and what would close it. Example waivers file:

```json
{"waivers": [{"checker": "copy-lint", "rule": "C-HYPE", "location": "index.html", "reason": "Quoted customer phrase, not our claim.", "decider": "owner", "date": "2026-12-16", "closes": "the quote is replaced"}]}
```

Waived findings print as WAIVED with decider, date and reason. Taste findings waive cleanly. Hard-line findings waive only as an owner decision with disclosure in plain words. Truth and licence lines do not waive into a claim: invented proof stays out or stays labelled as ordered form, and unlicensed material stays out.
