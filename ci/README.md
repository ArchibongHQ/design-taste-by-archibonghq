# CI checks

Read-only checks that live outside the 16 checkers. Run from anywhere; each script takes the tree to check as an argument.

- `ci-checks.sh <tree> [...]`: public-repo rules for a tree: no forbidden-term mentions (case-insensitive), no deployment workflow file, no affirmative hosting-platform mention or hosting URL in Markdown docs. Negated mentions are not violations, and rule text in this file and in `ci-checks.sh` is exempt by a narrow scoped rule with fixtures proving both sides: rule text passes, an affirmative violation fails. Exit 1 on any flag.
- `frontmatter-check.mjs [root...]`: every `SKILL.md` under the roots has a `description:` field in frontmatter.
- `duplicate-pack.sh <dir1> <dir2> [...]`: byte-compare vendored skill-pack copies across directories.
- `lint-parity.sh <project-dir> [...]`: planner-style repos carry their lint config and test, lint and build scripts.

The repository workflow is test-only: pull requests and pushes to main run the test suite and these checks. It publishes nothing. A release zip attached to a GitHub Release is distribution, handled as a release step, never as a workflow deployment.

Commands:

```bash
node tests/run.mjs
bash ci/ci-checks.sh .
python3 scripts/design_signal_extract.py --self-check
```
