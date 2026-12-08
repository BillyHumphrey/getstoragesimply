#!/usr/bin/env bash
# Publish an approved draft: rebase on main, rebuild, re-check, move the backlog item to Published,
# fast-forward merge into main, push (which triggers the GitHub Pages deploy), clean up the branch,
# then wait for the deploy and confirm the live URL.
#   scripts/approve.sh <slug>
# Env: SKIP_DEPLOY_CHECK=1 skips the GitHub Actions wait and the live-site curl (used for local tests).
source "$(dirname "$0")/_common.sh"
SLUG="${1:-}"; need_slug "$SLUG"
BRANCH="${PREFIX}${SLUG}"
git diff --quiet && git diff --cached --quiet || die "working tree has uncommitted changes"
git fetch origin --prune --quiet
git show-ref --quiet "refs/remotes/origin/${BRANCH}" || die "origin/${BRANCH} does not exist. Nothing to approve."
ensure_deps

git checkout --quiet -B "$BRANCH" "origin/${BRANCH}"
git rebase --quiet "origin/${BASE}" || { git rebase --abort || true; die "rebase onto ${BASE} conflicts. Resolve on ${BRANCH} by hand, then re-run."; }

echo "== Rebuild and re-check on top of current ${BASE} =="
npm run build --silent
node scripts/check-page.mjs "$SLUG" || die "quality checks fail. Not publishing. Fix on ${BRANCH} and re-run scripts/publish-draft.sh ${SLUG}."

URL_PATH="$(node scripts/page-info.mjs "$SLUG" permalink)"
TITLE="$(node scripts/page-info.mjs "$SLUG" title)"
node scripts/backlog.mjs publish --slug "$SLUG" --url "${SITE_URL}${URL_PATH}"
git add -A
git commit --quiet -m "Publish guide: ${TITLE}"

git checkout --quiet "$BASE"
git merge --ff-only --quiet "origin/${BASE}"
git merge --ff-only --quiet "$BRANCH" || die "cannot fast-forward ${BASE}. Re-run approve.sh."
git push --quiet origin "$BASE"
SHA="$(git rev-parse HEAD)"
git push --quiet origin --delete "$BRANCH" || true
git branch -D "$BRANCH" --quiet || true
echo "Merged ${BRANCH} into ${BASE} at ${SHA:0:7} and pushed."

if [ "${SKIP_DEPLOY_CHECK:-0}" = "1" ]; then echo "(deploy check skipped)"; exit 0; fi

echo "== Waiting for the GitHub Pages deploy =="
RUN=""
for _ in $(seq 1 20); do
  RUN="$(gh run list --workflow deploy-pages.yml --branch "$BASE" --json databaseId,headSha --jq ".[] | select(.headSha==\"$SHA\") | .databaseId" | head -1)"
  [ -n "$RUN" ] && break; sleep 3
done
[ -n "$RUN" ] || die "no deploy run found for ${SHA:0:7}. Check the Actions tab."
gh run watch "$RUN" --exit-status >/dev/null || die "deploy run $RUN failed. See: gh run view $RUN --log-failed"
for _ in $(seq 1 20); do
  code="$(curl -s -o /dev/null -w '%{http_code}' "${SITE_URL}${URL_PATH}")"
  [ "$code" = "200" ] && break; sleep 5
done
[ "$code" = "200" ] || die "${SITE_URL}${URL_PATH} returned HTTP $code after deploy"
home="$(curl -s -o /dev/null -w '%{http_code}' "${SITE_URL}/")"
curl -s "${SITE_URL}/sitemap.xml" | grep -q "${URL_PATH}" || die "page is live but missing from the live sitemap.xml"
echo "LIVE: ${SITE_URL}${URL_PATH} (HTTP $code, homepage HTTP $home, in sitemap)"

# Optional: tell IndexNow (Bing, and through it DuckDuckGo and Yahoo) about the new guide,
# the homepage and /guides/. Never fails the publish: any problem is only a warning.
if node scripts/indexnow-ping.mjs "${SITE_URL}${URL_PATH}" "${SITE_URL}/" "${SITE_URL}/guides/"; then :; else
  echo "WARNING: IndexNow ping did not succeed. The page is still live; nothing to fix for publishing."
fi
