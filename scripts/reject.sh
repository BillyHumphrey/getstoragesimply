#!/usr/bin/env bash
# Discard a draft. The backlog item goes back in the queue unless you pass --skip "reason".
#   scripts/reject.sh <slug>
#   scripts/reject.sh <slug> --skip "why this idea should not be written"   (marks it skipped on main)
source "$(dirname "$0")/_common.sh"
SLUG="${1:-}"; need_slug "$SLUG"
BRANCH="${PREFIX}${SLUG}"
git diff --quiet && git diff --cached --quiet || die "working tree has uncommitted changes"
git fetch origin --prune --quiet
git checkout --quiet "$BASE"; git merge --ff-only --quiet "origin/${BASE}"
N="$(git show "origin/${BRANCH}:BACKLOG.md" 2>/dev/null | node -e '
  const t=require("fs").readFileSync(0,"utf8"); const m=t.match(new RegExp("^(\\d+)\\. .*draft/'"$SLUG"'","m")); console.log(m?m[1]:"")')"
git push --quiet origin --delete "$BRANCH" 2>/dev/null || true
git branch -D "$BRANCH" --quiet 2>/dev/null || true
echo "Deleted ${BRANCH}."
if [ "${2:-}" = "--skip" ] && [ -n "$N" ]; then
  node scripts/backlog.mjs mark "$N" skipped --note "${3:-rejected}"
  git add BACKLOG.md && git commit --quiet -m "Backlog: skip item ${N}" && git push --quiet origin "$BASE"
  echo "Item ${N} marked skipped on ${BASE}."
else
  echo "Backlog item ${N:-?} is back in the queue."
fi
