#!/usr/bin/env bash
# ============================================================================
# Mutation harness for "Show my parent" (owner brief, Karl, 2026-11-30, "Proof": "Mutation
# plant: remove the auto-link and a named test goes red")
# ============================================================================
# @spec [that brief §2-§4] | @implemented [2026-11-30]
#
# Each plant removes one link in the chain that takes a student's shared code to the guardian's
# link step, and requires a NAMED test to go red. Same three rules as the other *.mutations.sh:
#   RULE 1 — APPLIED. An anchor not found exactly once is STALE: a hard failure, never a pass.
#   RULE 2 — NAMED RED. The check must fail AND its output must contain the declared test name.
#   RULE 3 — RESTORED. Every file is put back after each plant and the suite re-checked green.
# The PG plants are SKIPPED without Postgres (a skip, not a pass).
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
SHARE="packages/shared/src/parent-share.ts"
PARENT_PAGE="client/src/pages/parent.tsx"
HOME_PAGE="client/src/features/guardian/GuardianHome.tsx"
REDEEM="server/routes/guardian-routes.ts"
PASS=0; FAIL=0
BACKUPS="$(mktemp -d /tmp/parent-share-mut.XXXX)"
FILES=("$SHARE" "$PARENT_PAGE" "$HOME_PAGE" "$REDEEM")
for f in "${FILES[@]}"; do mkdir -p "$BACKUPS/$(dirname "$f")"; cp "$f" "$BACKUPS/$f"; done
restore() { for f in "${FILES[@]}"; do cp "$BACKUPS/$f" "$f"; done; }
trap 'restore; rm -rf "$BACKUPS"' EXIT

ok()  { echo "  PASS  $1"; PASS=$((PASS+1)); }
bad() { echo "  FAIL  $1"; FAIL=$((FAIL+1)); }

plant() {
  python3 - "$1" "$2" "$3" <<'PY'
import io, sys
p, old, new = sys.argv[1], sys.argv[2], sys.argv[3]
s = io.open(p, encoding="utf-8").read()
n = s.count(old)
if n != 1:
    sys.stderr.write("STALE: target found %d times in %s (expected exactly 1)\n" % (n, p))
    sys.exit(9)
io.open(p, "w", encoding="utf-8").write(s.replace(old, new))
PY
}

expect_red() {
  if [ "$4" = 0 ]; then bad "$1: check stayed GREEN (the plant was not caught)"; return; fi
  case "$3" in
    *"$2"*) ok "$1: red on \"$2\"" ;;
    *) bad "$1: red, but not on \"$2\""; echo "$3" | tail -25 ;;
  esac
}

ts_check() { pnpm exec vitest run "$@" 2>&1; }
PG_SUITE=tests/ci/parent-share.pg.ci.test.ts
HOME_SUITE=client/src/features/guardian/share-link.test.tsx
PAGE_SUITE=client/src/pages/parent.test.tsx

plant_check() {
  local name="$1" file="$2" old="$3" new="$4" expect="$5"; shift 5
  plant "$file" "$old" "$new" || { bad "$name STALE"; restore; return; }
  OUT="$(ts_check "$@")"; RC=$?
  expect_red "$name" "$expect" "$OUT" "$RC"
  restore
}

HAVE_PG=0
if [ -n "${PGHOST:-}" ] && pg_isready -q -h "$PGHOST" -p "${PGPORT:-5432}" 2>/dev/null; then HAVE_PG=1; fi

echo "=== (0) GREEN BASELINE ==="
OUT="$(ts_check "$HOME_SUITE" "$PAGE_SUITE")"; RC=$?
[ "$RC" = 0 ] && ok "client suites green" || { bad "client baseline not green"; echo "$OUT" | tail -30; }
if [ "$HAVE_PG" = 1 ]; then
  OUT="$(ts_check "$PG_SUITE")"; RC=$?
  [ "$RC" = 0 ] && ok "parent share PG suite green" || { bad "PG baseline not green"; echo "$OUT" | tail -30; }
fi
if [ "$FAIL" -gt 0 ]; then echo "PARENT SHARE MUTATIONS: BASELINE NOT GREEN"; exit 1; fi

echo "=== the auto-link removed ==="
plant_check "M1 the guardian's return path drops the code" "$SHARE" \
  "    [PARENT_SHARE_CODE_PARAM]: code,"$'\n'"    [PARENT_SHARE_FROM_PARAM]: PARENT_SHARE_FROM_VALUE," \
  "    [PARENT_SHARE_FROM_PARAM]: PARENT_SHARE_FROM_VALUE," \
  "with a shared code, every Sign up and Sign in carry it to /guardian" "$PAGE_SUITE"
plant_check "M2 /parent ignores the shared code" "$PARENT_PAGE" \
  "  const sharedCode = parentShareCodeFromSearch(useLocationSearch());" \
  "  const sharedCode: string | null = (useLocationSearch(), null);" \
  "with a shared code, every Sign up and Sign in carry it to /guardian" "$PAGE_SUITE"
plant_check "M3 guardian home does not open the link step with the code" "$HOME_PAGE" \
  "        initialCode={prefill}" \
  "        initialCode=\"\"" \
  "SL1 the shared code is in the field and the redeem carries it" "$HOME_SUITE"
if [ "$HAVE_PG" = 1 ]; then
  plant_check "M4 the code is dropped on the way back from onboarding" "$SHARE" \
    "  return \`/guardian?\${params.toString()}\`;" \
    "  return \"/guardian\";" \
    "PS1 the code survives /parent, sign-up, OAuth and onboarding" "$PG_SUITE"
  plant_check "M5 the share is not reported once the link exists" "$REDEEM" \
    "      if (parsed.data.from === \"student_share\") {" \
    "      if (false) {" \
    "PS2 redeeming the shared code links guardian to student" "$PG_SUITE"
else
  echo "  SKIP  M4-M5 (Postgres) — no Postgres (a skip, not a pass)"
fi

echo "=== RESTORED: re-check green ==="
OUT="$(ts_check "$HOME_SUITE" "$PAGE_SUITE")"; RC=$?
[ "$RC" = 0 ] && ok "green after restore" || bad "not green after restore"

echo "PARENT SHARE MUTATIONS: $PASS passed, $FAIL failed"
[ "$FAIL" = 0 ] || exit 1
