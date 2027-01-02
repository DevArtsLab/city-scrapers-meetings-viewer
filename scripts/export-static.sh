#!/usr/bin/env bash
# Static export for the workerd-hosted deploy. Output: out/ (prod), or
# ./scripts/export-static.sh out-dev for the :8788 dev socket.
# - app/(keystatic): API routes cannot be exported - stashed for the build.
# - proxy.ts: Proxy is unsupported under output: export - stashed for the
#   build; the .md rewrite is served by the workerd layer instead.
# - app/(viewer)/scrapers/[spider]: stashed only when data/scrapers holds no
#   output; scraper JSON is dev-only until Production mode ships.
set -euo pipefail
cd "$(dirname "$0")/.."

OUT_DIR="${1:-out}"
while [[ "$OUT_DIR" == */ || "$OUT_DIR" == ./* ]]; do
  OUT_DIR="${OUT_DIR%/}"
  OUT_DIR="${OUT_DIR#./}"
done
on_main() {
  local branch; branch="$(git branch --show-current)"
  [ "$branch" = "main" ] || {
    [ -z "$branch" ] && {
      git merge-base --is-ancestor HEAD refs/heads/main 2>/dev/null ||
        git merge-base --is-ancestor HEAD refs/remotes/origin/main 2>/dev/null
    }
  }
}
if [ "$OUT_DIR" = "out" ] && ! on_main; then
  echo "refusing: out/ is the prod export and builds wipe it; run on main (or a main worktree), or use: $0 out-dev" >&2
  exit 1
fi

STASH=".export-stash"
declare -a MOVED=()
STASHED=0
move() { mkdir -p "$STASH/$(dirname "$1")"; mv "$1" "$STASH/$1"; MOVED+=("$1"); STASHED=1; }

restore() {
  if [ "$STASHED" -eq 0 ]; then return 0; fi
  for p in "${MOVED[@]:-}"; do [ -n "$p" ] || continue; mv "$STASH/$p" "$p"; done
  if [ -d "$STASH" ]; then
    # Recover files stranded by a crashed earlier run before removing the dir.
    find "$STASH" -type f -print0 | while IFS= read -r -d '' f; do
      p="${f#"$STASH"/}"
      mkdir -p "$(dirname "$p")" && mv -n "$f" "$p"
    done
    rm -rf "$STASH"
  fi
}
trap restore EXIT

move "app/(keystatic)"
move "proxy.ts"
ls data/scrapers/*.json >/dev/null 2>&1 || move "app/(viewer)/scrapers/[spider]"

NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://viewer.devartslab.com}" NEXT_STATIC_EXPORT=1 pnpm build

if [ "$OUT_DIR" != "out" ]; then rm -rf "$OUT_DIR" && mv out "$OUT_DIR"; fi
