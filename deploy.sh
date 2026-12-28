#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

current_branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$current_branch" != "main" ]; then
  echo "Error: current branch is '$current_branch'. Switch to 'main' before deploying." >&2
  exit 1
fi

has_changes=false
if [ -n "$(git status --porcelain)" ]; then
  has_changes=true
fi

unpushed=0
if git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
  unpushed=$(git rev-list --count '@{u}..HEAD')
fi

if [ "$has_changes" = false ] && [ "$unpushed" -eq 0 ]; then
  echo "Nothing to deploy — site is already up to date."
  exit 0
fi

if [ "$has_changes" = true ]; then
  echo "Changes to deploy:"
  git status --short
  read -r -p "Stage, commit, and push all changes above to main? [y/N] " reply
  if [[ ! "$reply" =~ ^[Yy]$ ]]; then
    echo "Aborted."
    exit 1
  fi
  git add -A
  commit_msg="${*:-Update site ($(date '+%Y-%m-%d %H:%M'))}"
  git commit -m "$commit_msg"
fi

git push origin main

echo ""
echo "Deployed to GitHub! Actions workflow:"
echo "  https://github.com/barjacks/barnabyskinner-com/actions"
echo "Live site:"
echo "  https://barnabyskinner.com"
