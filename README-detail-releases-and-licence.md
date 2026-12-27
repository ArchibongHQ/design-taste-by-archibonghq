# Design Taste: verification record, releases and licence notices

Detail for [`README.md`](README.md). Open this file when checking exactly what was proven on which build, what each release carries, or which licence notices are retained and why.

## Verification record, 27 Dec 2026

Proven on the built v3.1.0 package in staging, 27 Dec 2026: the full fixture suite passed 206 of 206 with 0 failed and 0 skipped (205 fixture cases plus the Chrome resolution unit case), including the new unified spec fixtures for off-scale spacing, sub-floor target, type floor, unresolvable target dimension, inline style floors and the exit easing curve. Repository checks, frontmatter check, writing scan and extractor self-check were run on the same tree; their results are recorded in the build report for this version. The 16 Dec 2026 record below is kept as recorded for the earlier package.

## Verification record, 16 Dec 2026

Proven on the built v3.0.0 package, 16 Dec 2026: the full fixture suite passed 200 of 200 with 0 failed and 0 skipped; `bash ci/ci-checks.sh .` passed; `node ci/frontmatter-check.mjs .` passed with 1 `SKILL.md` checked and 0 missing descriptions; the extractor self-check passed; and the clean-fixture gate command printed `GATE: OPEN-WITH-FINDINGS` with exit 0 for the encoded-screenshot reason stated in the README.

The README status line separately records v3.0.2 as last verified 16 Dec 2026 against the built v3.0.2 package (full fixture suite, repository checks, frontmatter check and extractor self-check). Both attributions are kept as recorded; neither is silently restated as the other.

A test-only workflow ships at `.github/workflows/ci.yml` (pull requests and pushes to `main` run the suite, the repository checks and the extractor self-check, with read-only permissions and no deployment step). No claim is made here that it has run green on the repository; that state is proven only by a run on the repository itself, which is why the README carries no CI badge.


## Release builds

| Version | State | Asset |
|---|---|---|
| 3.1.1 | Current version, verified 27 Dec 2026 | `design-taste-v3.1.1.zip`, attached to the [v3.1.1 release](https://github.com/ArchibongHQ/design-taste-by-archibonghq/releases/tag/v3.1.0) |
| 3.0.2 | Earlier release, verified 16 Dec 2026 | `design-taste-v3.0.2.zip`, attached to the [v3.0.2 release](https://github.com/ArchibongHQ/design-taste-by-archibonghq/releases/tag/v3.0.2) |
| 3.0.1 | Earlier release | Skill zip attached to that release on the repository Releases page. |
| 3.0.0 | Earlier release | Skill zip attached to that release on the repository Releases page. |
| 2.1.1 | Earlier release | Skill zip attached to that release on the repository Releases page. |

Releases are published on the repository Releases page with the skill zip attached as a downloadable asset. The asset is attached to the Release itself, never left as a build artefact alone, because build artefacts expire and need a login. Release notes name what changed and point at the README. No asset size or hash is stated in the README or here, so nothing can go stale against the published asset; check the asset name on the release page before installing.

GitHub holds the code and the release asset only. Nothing is deployed to GitHub, and there is no GitHub Pages site for this package.

## Legal and licence notices

Research sources named in the skill, such as design galleries and pattern libraries, remain their owners' property. The skill records URLs and what transfers, and does not republish their work. Reference patterns are structure only, with original execution. No copy, assets, branding, logos, counters or layout from a reference site is included in this package, and licence is checked before any download enters a deliverable. Patterns were reconciled from named sources recorded in [`references/provenance.md`](references/provenance.md). No third-party code, copy, assets, branding or layout is included in this repo.

Product and platform names mentioned are trademarks of their owners. This project is not affiliated with them.

Design Taste by ArchibongHQ is released under the MIT Licence (SPDX: `MIT`), copyright (c) 2026 Peter Archibong. In plain English: you may use, copy, modify and distribute this skill, including commercially, provided the copyright and permission notices are kept. The software is provided as is, without warranty. The full, binding text is in [`LICENSE`](LICENSE).

Retained third-party MIT notices (licence requirement, not credits): the following copyright lines are retained because the MIT licence requires the copyright notice to be kept in copies of MIT-licensed work. They are a licence precaution, not credits: no third-party code or text is included in this repo, which was written from scratch. The same MIT permission notice in `LICENSE` applies to each line.

```text
Copyright (c) 2026 Leonxlnx
Copyright (c) 2026 Julien Thibeaut
Copyright (c) 2026 Emil Kowalski
```

Beyond those retained MIT lines, the built `LICENSE` file also retains an Apache-2.0 notice for the Apache-2.0 sources named there and in `references/provenance.md` (no copied files, so no NOTICE file is reproduced), and a CC BY 4.0 credit for unslop by Damir Sokolovsky, retained in `LICENSE` and in `references/provenance.md`. Sources with no licence stated contributed principles only; nothing from them is copied. The `LICENSE` file and `references/provenance.md` are the record; this section summarises them and never replaces them.
