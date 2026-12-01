# Sourced by the other scripts. Not meant to be run directly.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
export TZ=America/New_York

cfg() { node -e 'const c=JSON.parse(require("fs").readFileSync("publishing-config.json","utf8"));const v=c[process.argv[1]];console.log(v===undefined?"":v)' "$1"; }
BASE="$(cfg base_branch)"; BASE="${BASE:-main}"
PREFIX="$(cfg draft_branch_prefix)"; PREFIX="${PREFIX:-draft/}"
SITE_URL="$(cfg site_url)"; SITE_URL="${SITE_URL:-https://getstoragesimply.com}"

die() { echo "ERROR: $*" >&2; exit 1; }
need_slug() { [[ "${1:-}" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || die "slug must be lowercase-with-dashes (got '${1:-}')"; }
ensure_deps() { [ -d node_modules ] || npm ci --silent; }
open_drafts() { git for-each-ref --format='%(refname:short)' "refs/remotes/origin/${PREFIX}" | sed 's#^origin/##'; }

# A fresh clone has no git identity. Commit as Billy, the site owner, with his GitHub no-reply address.
git config user.email >/dev/null 2>&1 || git config user.email "BillyHumphrey@users.noreply.github.com"
git config user.name  >/dev/null 2>&1 || git config user.name  "Billy Humphrey"
