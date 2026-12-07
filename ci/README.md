# CI checks — enforcement pack (landed 4 Dec 2026, prompt audit)

Enforceable rules from the audit that live outside the gate checkers.
All read-only toward the trees they check. Run from anywhere; each script
takes the tree(s) to check as arguments.

- `ci-checks.sh <tree> [...]` — AGENTS.md rules 10/11 for a public-repo
  tree: no forbidden-term mentions (case-insensitive, Rule 10), no
  `.github/workflows/deploy.yml`, no affirmative "GitHub Pages" /
  "gh-pages" mention or `github.io` URL in Markdown docs. Negated
  mentions ("the host is the Space, not GitHub Pages") are not violations.
  Exit 1 on any flag.
- `frontmatter-check.mjs [root ...]` — every `SKILL.md` under the roots
  has a `description:` field in frontmatter. Flags files with no
  frontmatter block at all.
- `duplicate-pack.sh <dir1> <dir2> [...]` — byte-compare vendored
  skill-pack copies across directories (relative path + SHA-256):
  IDENTICAL / DIFFER / ONLY-IN. Exit 0 only when all copies are
  byte-identical.
- `lint-parity.sh <project-dir> [...]` — every planner repo has
  `.oxlintrc.json` and `test` / `lint` / `build` npm scripts.

Wiring these into each repo's own CI is future work — the repos
currently have no CI; the checks run from here until then.
