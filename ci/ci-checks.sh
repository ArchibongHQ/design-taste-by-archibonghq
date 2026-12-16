#!/usr/bin/env bash
# ci-checks.sh - AGENTS.md rules 10/11 pre-push gate (staged enforcement
# pack, text-audit 2026-12-04, classification backlog #35/#40).
# Rule 10: nothing pushed to a public repo may mention the assistant by
#   name - not in prose, docs, code comments, fixtures, help text, or
#   repo descriptions.
#   (Functional identifiers - runtime globals, env/config names, a mode
#   name that is a real feature - are flagged to the owner, never silently
#   renamed; this script flags them, it does not rename.)
# Rule 11: GitHub is for code only - never a deployment target. No
#   .github/workflows/deploy.yml, no GitHub Pages config, no Pages mention.
# Usage: ci-checks.sh <tree> [<tree>...]
#   Each <tree> is a repo working tree (or any directory). Skips .git and
#   node_modules only - dist/ is pushed content, so it is checked.
# Exit 0 when every tree is clean; exit 1 on any violation (each
# violation printed as R10-... / R11-... with file:line).
# Read-only: never edits the trees it checks.
set -u
fail=0
check_tree() {
  local tree="$1"
  if [ ! -d "$tree" ]; then echo "R10-ERROR $tree: not a directory"; fail=1; return; fi
  # Rule 10: forbidden term (the assistant's name), case-insensitive,
  # whole tree. The term is built from parts below so this script itself
  # stays grep-clean - it must name the term to enforce it.
  local forbidden="jar""vis"
  local hits
  hits=$(grep -rIn -i --exclude-dir=.git --exclude-dir=node_modules "$forbidden" "$tree" 2>/dev/null || true)
  if [ -n "$hits" ]; then
    fail=1
    while IFS= read -r line; do echo "R10-FORBIDDEN ${line:0:200}"; done <<< "$hits"
  fi
  # Rule 11a: a Pages deploy workflow must not exist.
  if [ -f "$tree/.github/workflows/deploy.yml" ]; then
    fail=1; echo "R11-DEPLOY-YML $tree/.github/workflows/deploy.yml: Pages deploy workflow exists"
  fi
  # Rule 11b: no GitHub Pages / gh-pages mention (prose, config, comments).
  # Negated mentions are NOT violations: "the host of choice is the Space,
  # not GitHub Pages" complies (EV README), while "(GitHub Pages included)"
  # and "(GitHub Pages, or any static host)" do not. The negation filter
  # below drops lines whose Pages mention is explicitly excluded; anything
  # else is flagged for a human to judge.
  # Rule-text exemption (v3.0.0): this checker and its README must name
  # the banned deployment form to describe the rule. A hit inside
  # ci/ci-checks.sh or ci/README.md that is plainly rule text (a grep
  # pattern line, a "no affirmative ... mention" line, or a negation
  # explanation) is not a deployment claim. The exemption is scoped to
  # those two files and those shapes only; an affirmative mention
  # anywhere else still flags. The intentional affirmative fixture
  # under tests/fixtures/ci/ is exempt only when scanning a tree that
  # contains it as a fixture, never when it is the tree itself.
  local rule_text='ci/(README\.md|ci-checks\.sh):[0-9]+:.*(no affirmative|negated|not violations|negation filter|grep .*github)'
  hits=$(grep -rIn -i --exclude-dir=.git --exclude-dir=node_modules -e 'github pages' -e 'gh-pages' "$tree" 2>/dev/null | grep -viE 'not github pages|never[^.]{0,40}github pages|don.t[^.]{0,40}github pages|no github pages' | grep -viE "$rule_text" | grep -vF "$tree/tests/fixtures/ci/" || true)
  if [ -n "$hits" ]; then
    fail=1
    while IFS= read -r line; do echo "R11-PAGES-MENTION ${line:0:200}"; done <<< "$hits"
  fi
  # Rule 11c: no github.io URL in Markdown docs (a Pages-hosted URL is a
  # Pages deployment). Restricted to *.md: data files and built bundles
  # legitimately contain upstream github.io chart-repo URLs (e.g.
  # traefik.github.io, grafana.github.io/helm-charts), which are not
  # this repo deploying to Pages, so they are out of scope here.
  hits=$(grep -rIn --include='*.md' --exclude-dir=.git --exclude-dir=node_modules 'github\.io' "$tree" 2>/dev/null | grep -viE "$rule_text" | grep -vF "$tree/tests/fixtures/ci/" || true)
  if [ -n "$hits" ]; then
    fail=1
    while IFS= read -r line; do echo "R11-PAGES-URL ${line:0:200}"; done <<< "$hits"
  fi
}
if [ "$#" -eq 0 ]; then echo "usage: ci-checks.sh <tree> [<tree>...]" >&2; exit 2; fi
for t in "$@"; do check_tree "$t"; done
if [ "$fail" -eq 0 ]; then echo "CI-CHECKS PASS: rules 10/11 clean in $*"; fi
exit "$fail"
