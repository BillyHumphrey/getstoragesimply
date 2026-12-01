#!/usr/bin/env bash
# Finish a night's page: build, run the quality checks, screenshot, commit, push the draft branch.
# approval_required=true (publishing-config.json) -> stops there. false -> runs approve.sh for you.
#   scripts/publish-draft.sh <slug>
# Safe to re-run after edits (revisions): it commits whatever changed and pushes again.
source "$(dirname "$0")/_common.sh"
SLUG="${1:-}"; need_slug "$SLUG"
BRANCH="${PREFIX}${SLUG}"
[ "$(git rev-parse --abbrev-ref HEAD)" = "$BRANCH" ] || die "check out $BRANCH first (scripts/start-page.sh creates it)"
[ -f "src/guides/${SLUG}.md" ] || die "src/guides/${SLUG}.md does not exist"
ensure_deps
N="$(node scripts/backlog.mjs item --slug "$SLUG")"
TITLE="$(node scripts/page-info.mjs "$SLUG" title)"
URL_PATH="$(node scripts/page-info.mjs "$SLUG" permalink)"

echo "== Build =="
npm run build --silent
echo "== Quality checklist =="
node scripts/check-page.mjs "$SLUG"
echo "== Preview =="
mkdir -p previews
node scripts/screenshot.mjs "$URL_PATH" "previews/${SLUG}" || echo "WARN: screenshot failed. The built HTML is still at _site${URL_PATH}index.html"

node scripts/backlog.mjs mark "$N" in-review --slug "$SLUG" >/dev/null
git add -A
if git diff --cached --quiet; then echo "(nothing new to commit)"; else git commit --quiet -m "Draft guide: ${TITLE}"; fi
git push --quiet -u origin "$BRANCH"
SHA="$(git rev-parse --short HEAD)"

if [ "$(cfg approval_required)" = "true" ]; then
  echo
  echo "=========== DRAFT READY (NOT PUBLISHED) ==========="
  echo "Title:    $TITLE"
  echo "Branch:   $BRANCH @ $SHA (pushed to origin, not merged)"
  echo "Live URL once approved: ${SITE_URL}${URL_PATH}"
  echo "Preview:  $ROOT/previews/${SLUG}.png  (mobile: $ROOT/previews/${SLUG}-mobile.png)"
  echo "Built HTML: $ROOT/_site${URL_PATH}index.html"
  echo "Changed files vs ${BASE}:"
  git diff --stat "origin/${BASE}...HEAD" | sed 's/^/  /'
  echo
  echo "To publish after Billy approves: scripts/approve.sh ${SLUG}"
  echo "To discard:                      scripts/reject.sh ${SLUG}"
  echo "==================================================="
else
  echo "approval_required is false: publishing now."
  exec "$ROOT/scripts/approve.sh" "$SLUG"
fi
