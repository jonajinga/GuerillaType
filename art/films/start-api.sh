#!/bin/bash
# The account service on this machine, as the gates start it: a local Worker with a
# throwaway local database. It never reaches the live service. The films use it for
# the race scene, with made-up accounts and generated codenames only.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="${GT_FILMS_OUT:-${TMPDIR:-/tmp}/gt-films}"
STATE="$OUT/api-state"
mkdir -p "$STATE"
cd "$HERE/../../workers/api"
export CI=1 WRANGLER_SEND_METRICS=false
node node_modules/wrangler/bin/wrangler.js d1 migrations apply guerillatype --local --persist-to "$STATE" > "$OUT/api-migrations.log" 2>&1
exec node node_modules/wrangler/bin/wrangler.js dev --port 8787 --persist-to "$STATE" --local-upstream localhost:8787 --upstream-protocol http --var APP_ORIGIN:http://localhost:8765 --var STATE_SECRET:local-gate-state-secret-0123456789 --var DEV_LINKS:1 --show-interactive-dev-session=false > "$OUT/api.log" 2>&1
