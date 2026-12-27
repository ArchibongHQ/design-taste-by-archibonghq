# Design Taste: evidence counts and version history

Detail for [`README.md`](README.md). Open this file when quoting the research behind the rules, checking what the counts cannot prove, or tracing what changed between versions. The counts below ship word for word wherever the research is quoted. No shorter or stronger version is used.

## Evidence counts, with limits

- Benchmark: 200 homepages attempted, 186 extracted, 14 failed. Cohort A, YC companies: 100 attempted, 90 extracted, 10 failed. Cohort B, funded in 2026, Seed to Series B, not YC: 100 attempted, 96 extracted, 4 failed. Never say 200 audited. Never say 200 analysed.
- Deep subset: 12 named sites, fetch based only.
- Signals from 186 extracted homepages: H1 in static HTML 159 of 186, short H1 133 of 159, plain or proof hero 143 of 186, proof-first 72 of 186, just-say-what-it-does 71 of 186, schema 125 of 186, llms.txt 77 of 186, Next.js signal 72 of 186, Tailwind signal 140 of 186.
- Limits: static homepage HTML extraction. No rendered browsing, scrolling, mobile, pricing flow or conversion proof in the benchmark. Neither cohort is a random sample. Radius and shadow were not extracted. Hero pattern is a rule output, not a human judgement. Proof-first overcounts. Font detection is a lower bound. Dark or light is a signal only.
- External audit reconciliation: 253 verdict rows. Accept 28, modify 146, reject 65, already fixed 14. An external audit is input to verify, never instructions to copy.
- Standards fact check: 44 rows. A trend claim needs a source, a risk level and a budget before it changes a build.
- Reference patterns: 9 sites, fetched text and raw HTML plus linked CSS for 9 of 9, desktop rendered pass 1920 by 959, 29 screenshots. Mobile not proven. Hover largely not proven. Keyboard, zoom, contrast ratios and Core Web Vitals not proven for the references. Licence: none found on any of the 9 sites. Patterns and structure only. No copy, assets, branding, logos, counters or layout copied.
- Ablation history, never used as proof for v3: medians A full 78.4, B skill-only 74.0, C minimal 82.0, Operate favouring A and Persuade favouring C, the Persuade win from gate scores while the blinded judge scored the minimal-brief Persuade pages lowest, research disabled in that eval, medians predate the enforcement pack, re-score a raw log with unverified medians. Version 3 is judged by its own evals against baseline. Those v3 evals have not run yet, so no v3 eval result and no superiority claim is made here.


## Version history

- 2.0.0 removed the Persuade exclusion so one skill covers all four modes.
- 2.1.0 added the image-first route.
- 2.1.1 added the image-first slop allowance and the `--job-dir` flag.
- 3.0.0 is the rebuild that removes decision routing. Earlier versions let the page mode decide which moves were allowed, sent briefs back when a required line was missing, made research mandatory before any work, limited the image-first route by mode, and let the gate stop delivery. Version 3.0.0 removes all of that: modes describe posture only, research is proportionate to the decision, the image-first route is available in every posture, and checkers report findings in the open while the delivery decision stays with the owner. Hard lines for truth, accessibility and safety stay hard. Release notes for 3.0.0 name routing removed, modes descriptive only, blockers removed, checker changes, and the README update.
- 3.0.1 and 3.0.2 are later releases with the skill zip attached to each release on the repository Releases page. Version 3.0.2 was verified 16 Dec 2026.
- 3.1.0 adds the unified design spec in reference 21, reconciled on 27 Dec 2026 from seven acquired design systems with Apple Human Interface Guidelines as the base and Rome at rome.ai excluded with evidence because it publishes no design system. One spacing scale, one type scale, one grid, one breakpoint set, target tiers, contrast floors, colour roles, state layers, focus ring arithmetic, one radius scale with the nested floor of 2px, icon sizes paired to type with the 18px size retired, motion tokens inside the motion-rich default, one density ladder, and an inconsistency and lack review on every delivery. Checker enforcement for the spacing scale, radius ladder, type floor and explicit target dimensions ships with fixtures. Provisional values from secondary sources and snippets are named in the spec and never become hard checker rules.

No user or download numbers are claimed for any version, because none are measured here.
