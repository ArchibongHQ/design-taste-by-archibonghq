#!/usr/bin/env bash
# duplicate-pack.sh — byte-compare vendored skill-pack copies (staged
# enforcement pack, text-audit 2026-12-04, classification §0.5).
# The GBrain skills pack (26 .md files) is vendored in DefterCode,
# goat-engine and smooth-scroll-operator; the SSO plugin mirror is a
# second copy of the operator skill. AGENTS.md says the mirror is
# regenerated at build time, never hand-edited — this is the CI
# byte-compare that proves it.
# Usage: duplicate-pack.sh <dir1> <dir2> [<dir3>...]
#   Compares the file sets by relative path + SHA-256. Reports:
#     IDENTICAL  — same relative path and same bytes in every dir
#     DIFFER     — same path, different bytes
#     ONLY-IN    — path present in some dirs but not others
# Exit 0 when every compared file is byte-identical in all dirs
# (the copies are true duplicates); exit 1 when any file differs or
# is missing from a dir; exit 2 on usage error.
# Read-only: never edits the dirs it compares.
set -u
if [ "$#" -lt 2 ]; then echo "usage: duplicate-pack.sh <dir1> <dir2> [<dir3>...]" >&2; exit 2; fi
for d in "$@"; do
  if [ ! -d "$d" ]; then echo "ERROR: not a directory: $d" >&2; exit 2; fi
done
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
i=0
for d in "$@"; do
  i=$((i + 1))
  (cd "$d" && find . -type f ! -path './.git/*' ! -path './node_modules/*' -print0 | sort -z | while IFS= read -r -d '' f; do sha256sum "$f"; done) > "$tmp/list.$i"
done
all_files=$(cat "$tmp"/list.* | awk '{print $2}' | sort -u)
fail=0
identical=0
while IFS= read -r f; do
  n=0; first=""; differ=0; present_in=""
  for j in $(seq 1 "$#"); do
    line=$(grep -F " $f" "$tmp/list.$j" | head -1 || true)
    if [ -n "$line" ]; then
      n=$((n + 1)); present_in="$present_in $j"
      h=$(echo "$line" | awk '{print $1}')
      if [ -z "$first" ]; then first="$h"; elif [ "$h" != "$first" ]; then differ=1; fi
    fi
  done
  if [ "$n" -lt "$#" ]; then
    fail=1; echo "ONLY-IN $f (present in dirs:$present_in, missing from $(( $# - n )) dir(s))"
  elif [ "$differ" -eq 1 ]; then
    fail=1; echo "DIFFER $f"
  else
    identical=$((identical + 1))
  fi
done <<< "$all_files"
total=$(echo "$all_files" | grep -c . || true)
echo "DUPLICATE-PACK $([ "$fail" -eq 0 ] && echo PASS || echo FAIL): $identical/$total files byte-identical across $# dirs"
exit "$fail"
