#!/usr/bin/env bash
# Static export for the workerd-hosted deploy. Output: out/.
# - app/(keystatic): API routes cannot be exported - stashed for the build.
# - app/(viewer)/scrapers/[spider]: stashed only when data/scrapers holds no
#   output; scraper JSON is dev-only until Production mode ships.
set -euo pipefail
cd "$(dirname "$0")/.."

STASH=".export-stash"
declare -a MOVED=()
move() { mkdir -p "$STASH/$(dirname "$1")"; mv "$1" "$STASH/$1"; MOVED+=("$1"); }

restore() {
  for p in "${MOVED[@]:-}"; do [ -n "$p" ] || continue; mv "$STASH/$p" "$p"; done
  rm -rf "$STASH"
}
trap restore EXIT

move "app/(keystatic)"
ls data/scrapers/*.json >/dev/null 2>&1 || move "app/(viewer)/scrapers/[spider]"

NEXT_STATIC_EXPORT=1 pnpm build
