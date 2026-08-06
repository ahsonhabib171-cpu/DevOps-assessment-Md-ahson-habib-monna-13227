#!/usr/bin/env bash
# Regenerates git_history_export.txt from the live repository.
# The file is evidence, not a source of truth: it is always derived, never typed.
set -euo pipefail

OUT="git_history_export.txt"

{
  echo "CloudScale SaaS API - Git history evidence export"
  echo "Generated: $(date -u '+%Y-%m-%d %H:%M UTC')"
  echo "Repository HEAD: $(git rev-parse HEAD)"
  echo
  echo "=== Commit graph (all branches) ==="
  git log --graph --oneline --decorate --all
  echo
  echo "=== Branches ==="
  git branch -a
  echo
  echo "=== Annotated release tags ==="
  git tag -n1
  echo
  echo "=== Merge commits (pull-request integrations) ==="
  git log --merges --pretty=format:'%h  %ad  %s' --date=short
  echo
  echo
  echo "=== Contribution summary ==="
  git shortlog -sn --all
} > "$OUT"

echo "Wrote $OUT"
