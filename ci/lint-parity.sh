#!/usr/bin/env bash
# lint-parity.sh — lint/test/build parity across the planner repos (staged
# enforcement pack, text-audit 2026-12-04, classification flag #6).
# Solar + homelab ship .oxlintrc.json; EV has none — lint runs on
# defaults there, a parity gap. This check makes the gap fail loudly.
# Usage: lint-parity.sh <project-dir> [<project-dir>...]
#   For each dir: .oxlintrc.json must exist, and package.json must define
#   test, lint and build scripts. Exit 0 when every dir passes; exit 1
#   when any check fails (each gap printed as LINT-PARITY ...).
# Read-only: never edits the dirs it checks.
set -u
fail=0
if [ "$#" -eq 0 ]; then echo "usage: lint-parity.sh <project-dir> [<project-dir>...]" >&2; exit 2; fi
for d in "$@"; do
  if [ ! -d "$d" ]; then echo "LINT-PARITY $d: not a directory"; fail=1; continue; fi
  if [ ! -f "$d/.oxlintrc.json" ]; then
    echo "LINT-PARITY $d: missing .oxlintrc.json (lint runs on defaults)"; fail=1
  fi
  if [ ! -f "$d/package.json" ]; then
    echo "LINT-PARITY $d: missing package.json"; fail=1; continue
  fi
  for script in test lint build; do
    if ! grep -q "\"$script\"[[:space:]]*:" "$d/package.json"; then
      echo "LINT-PARITY $d: package.json has no \"$script\" script"; fail=1
    fi
  done
done
if [ "$fail" -eq 0 ]; then echo "LINT-PARITY PASS: $*"; fi
exit "$fail"
