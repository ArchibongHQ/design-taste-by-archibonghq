#!/usr/bin/env bash
# Rule: no GitHub Pages config, no Pages mention.
grep -rIn -e 'github pages' -e 'gh-pages' "$1"
grep -rIn --include='*.md' 'github\.io' "$1"
