#!/usr/bin/env bash
# List draft branches that are waiting for approval.
source "$(dirname "$0")/_common.sh"
git fetch origin --prune --quiet
n=0
while read -r b; do
  [ -z "$b" ] && continue
  n=$((n+1))
  printf '%s  (%s)  %s\n' "$b" "$(git log -1 --format='%cd' --date=short "origin/$b")" "$(git log -1 --format='%s' "origin/$b")"
done < <(open_drafts)
echo "open drafts: $n (max_open_drafts: $(cfg max_open_drafts))"
