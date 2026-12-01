#!/usr/bin/env bash
# Start a night's page: fresh draft/<slug> branch from origin/main, item marked in-progress.
#   scripts/start-page.sh <slug> <backlog-number>
source "$(dirname "$0")/_common.sh"
SLUG="${1:-}"; N="${2:-}"
need_slug "$SLUG"; [ -n "$N" ] || die "usage: start-page.sh <slug> <backlog-number>"
git diff --quiet && git diff --cached --quiet || die "working tree has uncommitted changes. Stash or commit them first."
git fetch origin --prune --quiet
git checkout --quiet "$BASE"
git merge --ff-only --quiet "origin/$BASE" || die "local $BASE cannot fast-forward to origin/$BASE"
MAX="$(cfg max_open_drafts)"; MAX="${MAX:-3}"
COUNT="$(open_drafts | grep -c . || true)"
if [ "$COUNT" -ge "$MAX" ]; then
  echo "STOP: $COUNT drafts are already waiting for approval (max_open_drafts=$MAX):"
  open_drafts
  echo "Do not write another page. Remind Billy which drafts are waiting and end the run."
  exit 3
fi
if git show-ref --quiet "refs/remotes/origin/${PREFIX}${SLUG}"; then die "${PREFIX}${SLUG} already exists on origin. Check out that branch to revise it."; fi
ensure_deps
git checkout --quiet -B "${PREFIX}${SLUG}" "origin/$BASE"
node scripts/backlog.mjs mark "$N" in-progress --slug "$SLUG"
echo "On branch ${PREFIX}${SLUG}. Write src/guides/${SLUG}.md, then run scripts/publish-draft.sh ${SLUG}."
