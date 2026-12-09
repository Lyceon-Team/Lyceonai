#!/usr/bin/env bash
# Review UI mutation gate — proves every U-test is load-bearing.
#
# @spec [brief R4 §3 ("Every assertion is planted"), U1-U9] | @implemented [2026-09-22]
#
# A gate counts only after its plant has turned THAT SPECIFIC test red and been
# reverted byte-identically. This script does that for U1-U9: it snapshots every
# product source file it will touch, applies one plant at a time, asserts the named
# test file FAILS, restores the snapshot, and `cmp`s the restore.
#
# PLANTS MUTATE PRODUCT SOURCE, NEVER A TEST FILE. A plant that edits the test proves
# only that the test can be broken, which was never in doubt.
#
# Usage:  bash scripts/ci/review-ui-gate.mutations.sh
# Exit 0 only if every plant produced a failure and every revert was byte-identical.
#
# Sharding (CI-minutes brief 2026-10-07): CI runs this through review-ui-gate.parallel.sh, which
# sets REVIEW_UI_GATE_SHARD=<i>/<n> so this copy runs only plants k with k mod n == i, in its own
# worktree, and REVIEW_UI_GATE_SKIP_FINAL_SUITE=1 because the driver proves the restored tree is
# byte-identical to HEAD instead. Unset, both behave as before: every plant, then the suite.
# vitest is started with node directly, not through `pnpm exec` (same binary and config, ~0.7 s
# less per plant).
#
# Selection (owner decision 2026-10-07, CI audit item 3): with REVIEW_UI_GATE_ONLY_CHANGED=<file>
# naming a list of changed paths (one per line), only the plants whose target file or one of
# whose test paths the change touches are run; every other plant is counted but not applied.
# Pull requests into integration branches run that subset; the full tier (ci-full.yml) runs
# every plant. A plant whose target or test changed is exactly the plant whose proof the change
# can break, so the subset is the part of the gate a given change can affect.

set -uo pipefail
cd "$(dirname "$0")/../.."
REPO="$PWD"

SNAP="$(mktemp -d)"
trap 'restore_all; rm -rf "$SNAP"' EXIT

FILES=(
  "client/src/lib/engine-config.ts"
  "client/src/lib/review-session-picker.ts"
  "client/src/hooks/useReview.ts"
  "client/src/pages/review.tsx"
  "client/src/components/review/review-landing-model.ts"
  "client/src/lib/route-shells.ts"
  "client/src/pages/resume-review.tsx"
  "client/src/pages/resume-practice.tsx"
  "client/src/components/practice/CanonicalPracticePage.tsx"
  "client/src/components/question-renderer.tsx"
  "client/src/hooks/useCanonicalPractice.ts"
  "client/src/hooks/useKeyboardShortcuts.ts"
  "client/src/components/layout/app-shell.tsx"
  "client/src/components/layout/HeaderUserMenu.tsx"
  "client/src/components/home/PaidHome.tsx"
  "client/src/components/home/FreeHome.tsx"
  "client/src/components/home/DiagnosticCard.tsx"
  "packages/shared/src/return-path.ts"
  "client/src/features/exam/lib/tests-home-model.ts"
  "client/src/features/exam/pages/TestsHomePage.tsx"
  "client/src/features/exam/pages/ExamReportPage.tsx"
  "client/src/features/exam/components/DisclosedScore.tsx"
  "client/src/features/exam/components/DomainSegments.tsx"
  "client/src/features/exam/lib/domain-weights.ts"
  "client/src/features/exam/components/ExamHeader.tsx"
  "client/src/pages/calendar.tsx"
  "client/src/features/calendar/components/StudentChrome.tsx"
  "client/src/features/calendar/components/WeekGrid.tsx"
  "client/src/features/calendar/api/queries.ts"
  "client/src/features/calendar/CalendarView.tsx"
  "client/src/features/calendar/components/FreeCalendar.tsx"
  "client/src/pages/chat.tsx"
  "client/src/hooks/useTutorTurn.ts"
  "client/src/components/tutor/TutorThreadParts.tsx"
  "client/src/hooks/tutor-client.ts"
  "client/src/styles/student-tokens.css"
  "client/src/pages/mastery.tsx"
  "client/src/components/mastery/MasteryRow.tsx"
  "client/src/components/settings/settings-sections.ts"
  "client/src/pages/settings.tsx"
  "client/src/components/settings/ProfileSection.tsx"
  "client/src/components/settings/AccountSection.tsx"
  "client/src/components/settings/BillingSection.tsx"
  "client/src/components/settings/LinkSection.tsx"
  "client/src/lib/guardian-visibility-copy.ts"
  "client/src/components/settings/AppearanceSection.tsx"
  "client/src/lib/settings-api.ts"
  "client/src/hooks/useProfileQuery.ts"
  "client/src/components/account-deletion/DeleteAccountCard.tsx"
  "client/src/components/student/StudentGuardiansPanel.tsx"
  "client/src/components/student/StudentLinkCodePanel.tsx"
  "client/src/components/layout/LegalFooter.tsx"
  "client/src/pages/help.tsx"
  "client/src/pages/upgrade.tsx"
  "client/src/pages/notifications.tsx"
  "client/src/App.tsx"
  "client/src/pages/not-found.tsx"
  "client/src/components/auth/SupabaseAuthForm.tsx"
  "client/src/pages/login.tsx"
  "client/src/components/auth/PasswordField.tsx"
  "client/src/components/ui/input.tsx"
  "client/src/components/ui/checkbox.tsx"
  "client/src/components/ui/select.tsx"
  "client/src/pages/profile-complete.tsx"
  # The three-field birthday input the date of birth moved into (2026-11-04). It MUST be
  # here: `snapshot_all` only copies files in this list and `restore_all` skips anything it
  # did not snapshot, so a plant aimed at a file missing from it mutates the working tree
  # and never puts it back — the next run then finds no anchor and reports a dead plant.
  "client/src/components/profile/BirthdayFields.tsx"
  "client/src/pages/update-password.tsx"
  "client/src/pages/account-recover.tsx"
  "client/src/pages/guardian-required.tsx"
  "client/src/components/account-deletion/PendingDeletionScreen.tsx"
  "client/src/lib/plan-copy.ts"
  "client/src/components/auth/RequireRole.tsx"
  "client/src/components/layout/BareCardShell.tsx"
  "client/src/components/tutor/ScopedTutorPanel.tsx"
  "client/src/components/tutor/TutorConversationBody.tsx"
  "client/src/components/tutor/ChatDock.tsx"
  "client/src/components/tutor/LisaLauncher.tsx"
  "client/src/components/math/calculator-layout.ts"
  "client/src/components/tutor/LisaUpgradeCard.tsx"
  "client/src/components/layout/FocusShell.tsx"
  "client/src/features/exam/lib/phone-notice.ts"
  "client/src/features/exam/lib/useFullLengthPhonePrecheck.tsx"
  "client/src/features/exam/pages/ExamSessionPage.tsx"
  "client/src/features/calendar/calendar-student.css"
  "client/src/features/exam/components/ExamStatus.tsx"
  "client/src/features/calendar/components/FullLengthFields.tsx"
  "packages/shared/src/exam-form-display.ts"
  "client/src/features/calendar/components/BlockSheet.tsx"
  "client/src/features/calendar/lib/members.ts"
  "client/src/components/math/MathReferenceSheet.tsx"
  "client/src/components/math/DesmosCalculator.tsx"
  "client/src/components/practice/NumericEntryInput.tsx"
  "client/src/components/notifications/NotificationBell.tsx"
  "client/src/components/layout/StudentRouteFrame.tsx"
  "client/src/components/layout/RouteSkeleton.tsx"
  "client/src/lib/format-date.ts"
  "client/src/lib/in-app-history.ts"
  "client/src/lib/route-scroll-reset.ts"
  "client/src/components/ui/button.tsx"
  "client/src/pages/practice.tsx"
  "client/src/lib/session-reads.ts"
  "client/src/components/home/HomePanel.tsx"
  "client/src/components/student-ui/filter-bar/FilterBar.tsx"
  "client/src/components/MathRenderer.tsx"
  "client/src/features/calendar/lib/dates.ts"
  "client/src/pages/score-report.tsx"
  "client/src/features/calendar/lib/blocks.ts"
  "client/src/features/calendar/components/BlockCard.tsx"
  "client/src/features/calendar/components/MonthGrid.tsx"
  "client/src/lib/theme.ts"
  "client/src/components/home/HomeLoading.tsx"
  "client/src/components/billing/PremiumUpgradePrompt.tsx"
  "client/src/components/home/home-model.ts"
  "client/src/components/math/FloatingPanel.tsx"
  "client/src/components/legal/ReconsentModal.tsx"
  "server/routes/legacy/progress.ts"
  "client/src/features/exam/pages/ExamModulePage.tsx"
  "client/src/hooks/usePracticeQuota.ts"
  "server/lib/practice-quota.ts"
  "client/src/components/practice/QuestionMetaHeader.tsx"
  "packages/shared/src/question-difficulty.ts"
  "packages/shared/src/exam-runtime-schema.ts"
  "client/src/components/student-ui/Pill.tsx"
  "packages/shared/src/tutor-guided-choices.ts"
  "server/services/tutor-guided-choices.ts"
)

snapshot_all() {
  for f in "${FILES[@]}"; do
    mkdir -p "$SNAP/$(dirname "$f")"
    cp "$REPO/$f" "$SNAP/$f"
  done
}

restore_all() {
  for f in "${FILES[@]}"; do
    [ -f "$SNAP/$f" ] && cp "$SNAP/$f" "$REPO/$f"
  done
}

verify_clean_revert() {
  local bad=0
  for f in "${FILES[@]}"; do
    if ! cmp -s "$SNAP/$f" "$REPO/$f"; then
      echo "  !! REVERT NOT BYTE-IDENTICAL: $f"
      bad=1
    fi
  done
  return $bad
}

PASS=0
FAIL=0
VITEST=(node "$REPO/node_modules/vitest/vitest.mjs")

SHARD_SPEC="${REVIEW_UI_GATE_SHARD:-0/1}"
SHARD_I="${SHARD_SPEC%/*}"
SHARD_N="${SHARD_SPEC#*/}"
if ! [[ "$SHARD_I" =~ ^[0-9]+$ && "$SHARD_N" =~ ^[1-9][0-9]*$ ]] || [ "$SHARD_I" -ge "$SHARD_N" ]; then
  echo "!! bad REVIEW_UI_GATE_SHARD=$SHARD_SPEC (want <index>/<count>, index < count)"
  exit 2
fi
PLANT_NO=0
SELECTED=0
RAN=0
ONLY_CHANGED="${REVIEW_UI_GATE_ONLY_CHANGED:-}"
if [ -n "$ONLY_CHANGED" ] && [ ! -f "$ONLY_CHANGED" ]; then
  echo "!! REVIEW_UI_GATE_ONLY_CHANGED=$ONLY_CHANGED is not a file"
  exit 2
fi

# selected <file> <test-paths>: true when no selection is set, or the change touches the plant's
# target file or any of its test paths (a test path may be a directory).
selected() {
  [ -z "$ONLY_CHANGED" ] && return 0
  local target="$1" t
  grep -qxF "$target" "$ONLY_CHANGED" && return 0
  for t in $2; do
    grep -qxF "$t" "$ONLY_CHANGED" && return 0
    awk -v p="${t%/}/" 'index($0, p) == 1 { found = 1 } END { exit !found }' "$ONLY_CHANGED" && return 0
  done
  return 1
}

# plant <id> <description> <test-path> <file> <python-mutation>
plant() {
  local id="$1" desc="$2" tests="$3" file="$4" mutation="$5"

  PLANT_NO=$((PLANT_NO + 1))
  if ! selected "$file" "$tests"; then return; fi
  SELECTED=$((SELECTED + 1))
  if [ $(((SELECTED - 1) % SHARD_N)) -ne "$SHARD_I" ]; then return; fi
  RAN=$((RAN + 1))

  printf '\n── %s ── %s\n' "$id" "$desc"

  if ! python3 - "$REPO/$file" <<PY
import sys
p = sys.argv[1]
s = open(p).read()
$mutation
open(p, "w").write(s)
PY
  then
    echo "  !! PLANT DID NOT APPLY (anchor missed) — $id"
    FAIL=$((FAIL + 1)); restore_all; return
  fi

  if "${VITEST[@]}" run $tests >/dev/null 2>&1; then
    echo "  !! NO-OP PLANT: $tests still GREEN with $id applied"
    FAIL=$((FAIL + 1))
  else
    echo "  ✓ red on plant"
    PASS=$((PASS + 1))
  fi

  restore_all
  if ! verify_clean_revert; then FAIL=$((FAIL + 1)); fi
}

snapshot_all
echo "Snapshot: $SNAP"

# ── U1 — practice's existing UI tests pass unchanged with the engine config ──────────
plant "U1" "point practice's create endpoint at a wrong URL" \
  "client/src/components/practice client/src/pages/resume-practice.test.tsx" \
  "client/src/lib/engine-config.ts" \
  'a = "    create: () => \"/api/practice/sessions\","
assert s.count(a) == 1
s = s.replace(a, "    create: () => \"/api/practice/sessions-WRONG\",", 1)'

# ── U2 — no reveal before submit ─────────────────────────────────────────────────────
# Re-pointed 2026-10-03 (student UI UI-53): the runner was rebuilt and its QuestionRenderer
# call is indented two levels less; same prop, same plant.
plant "U2" "render the reveal pre-submit (force showResult in the loop)" \
  "client/src/pages/resume-review.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "        showResult={showResult}"
assert s.count(a) == 1
s = s.replace(a, "        showResult={true}", 1)'

# ── U2b — no practice copy on a review session ───────────────────────────────────────
# Re-pointed 2026-10-03 (student UI UI-53): the shell eyebrow (`eyebrow={engine.labels.
# shellEyebrow}`) is gone with the old runner chrome. The review runner is now named by its
# criteria in resume-review.tsx; the plant names it the practice way instead ("Practice").
plant "U2b" "name the review runner with practice's wording" \
  "client/src/pages/resume-review.test.tsx" \
  "client/src/pages/resume-review.tsx" \
  'a = "      title={sessionTitle(\"review\", session.criteria, null)}"
assert s.count(a) == 1
s = s.replace(a, "      title={sessionTitle(\"practice\", session.criteria, null)}", 1)'

# ── U3 — the session id lives in the URL ─────────────────────────────────────────────
plant "U3" "keep the id out of the URL (component-local only)" \
  "client/src/pages/resume-review.test.tsx" \
  "client/src/pages/resume-review.tsx" \
  'a = "  const sessionId = params?.sessionId;"
assert s.count(a) == 1
s = s.replace(a, "  const sessionId: string | undefined = undefined;", 1)'

# ── R4.1a, R4.2 — retired 2026-10-03 (student UI UI-53) ─────────────────────────────
# Both planted wrong wording into the session-guidance card's copy (engine-config.ts
# `labels.sessionGuidance`). UI-53 removed the card (DESIGN.md §4 draws none) and its copy, so
# neither anchor exists. What the two tests guarded (no "twice", no engineering jargon on the
# runner) is now asserted as absence by resume-review.test.tsx "R4.1 / UI-53" and the runner
# test's "no old chrome"; plant UI53-CH2 below puts a guidance card back and reddens both.

# ── R4.1b — Review by topic sits above the past-sessions picker ──────────────────────
# Re-pointed 2026-10-03 (student UI UI-52): the PageCard comment markers are gone; the plant
# swaps the two JSX blocks of the rebuilt page (ReviewByTopic, then PastSessions).
plant "R4.1b" "swap the topic picker back below the past-sessions picker" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'topic_i = s.index("          {total > 0 && topics.data !== undefined ? (")
past_i = s.index("          {total > 0 ? (\n            <PastSessions")
end_i = s.index("        </>\n      )}", past_i)
assert s.count("          {total > 0 && topics.data !== undefined ? (") == 1
topic = s[topic_i:past_i]
past = s[past_i:end_i]
s = s[:topic_i] + past + "\n" + topic.rstrip("\n") + "\n" + s[end_i:]'

# ── U4 — all three entry modes render ────────────────────────────────────────────────
# Re-pointed 2026-10-03 (student UI UI-52): the topic section's test id moved to the
# rebuilt ReviewByTopic section.
plant "U4" "drop the topic section from the landing" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "      data-testid=\"review-topic-picker\""
assert s.count(a) == 1
s = s.replace(a, "      data-testid=\"review-topic-picker-REMOVED\"", 1)'

# ── U5 — day grouping uses the BROWSER timezone ──────────────────────────────────────
plant "U5" "compute today in UTC instead of the browser timezone" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "    () => localDateKey(new Date(), browserTimeZone()),"
assert s.count(a) == 1
s = s.replace(a, "    () => localDateKey(new Date(), \"UTC\"),", 1)'

# ── U6 — an empty pool is not an error ───────────────────────────────────────────────
plant "U6" "render the error component for an empty pool" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "      data-testid=\"review-empty-state\""
assert s.count(a) == 1
s = s.replace(a, "      data-testid=\"review-pool-error\"", 1)'

# ── U7 — abandoned sessions appear in no open list, in either engine ─────────────────
plant "U7a" "review: stop dropping closed rows before the parse" \
  "client/src/hooks/useReview.test.tsx" \
  "client/src/hooks/useReview.ts" \
  'a = "export function dropClosedSessions(raw: unknown): unknown {"
assert s.count(a) == 1
s = s.replace(a, "export function dropClosedSessions(raw: unknown): unknown {\n  return raw;", 1)'

plant "U7b" "practice: remove the read-only guard from the resume shell" \
  "client/src/pages/resume-practice.readonly.test.tsx" \
  "client/src/pages/resume-practice.tsx" \
  'a = "  if (session.readOnly) {"
assert s.count(a) == 1
s = s.replace(a, "  if (false) {", 1)'

# ── U8 — review is reachable from the global nav ─────────────────────────────────────
# Re-pointed 2026-10-03 (student UI UI-41): the top-nav `navItems` array became the rail's
# `RAIL_ITEMS`, so the plant removes the whole Review rail entry. Re-anchored 2026-10-05: the
# rail item lost #1108's `inTabBar` flag (the tab bar has its own `TAB_BAR_KEYS`).
plant "U8" "remove the Review entry from the live global nav" \
  "client/src/review-entry-points.test.ts" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "  {\n    key: \"review\",\n    label: \"Review\",\n    href: \"/review\",\n    icon: RotateCcw,\n    lock: null,\n  },\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# ── U9 — /review is in RETURN_PATH_ALLOWLIST ─────────────────────────────────────────
# Re-pointed 2026-09-29 (student UI UI-03): the allowlist is now derived from
# RETURN_PATH_ROUTE_ROLES, so the plant removes the `/review` entry from that map.
plant "U9" "remove /review from RETURN_PATH_ALLOWLIST" \
  "client/src/review-entry-points.test.ts" \
  "packages/shared/src/return-path.ts" \
  'a = "  \"/review\": [\"student\", \"admin\"],\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# ── UI-52 — the rebuilt Review page (student UI, 2026-10-03) ─────────────────────────
# @spec [student-UI register UI-52; DESIGN.md §4 Review; OQ-22, OQ-24, UI-16, SCL-110]
# Each plant mutates one site of the page or its model; review.test.tsx must go red.
# `\x24` and `\x60` stand for "$" and a backtick inside this unquoted heredoc.

plant "UI52-Q1" "queue card: say 0 questions whatever the pool total" \
  "client/src/pages/review.test.tsx" \
  "client/src/components/review/review-landing-model.ts" \
  'a = "  return \x60\x24{total} \x24{total === 1 ? \"question\" : \"questions\"} to review\x60;"
assert s.count(a) == 1
s = s.replace(a, "  return \x60\x24{0} questions to review\x60;", 1)'

plant "UI52-Q2" "Start reviewing sends filter mode instead of queue" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "onClick={() => void start({ mode: \"queue\" })}"
assert s.count(a) == 1
s = s.replace(a, "onClick={() => void start({ mode: \"filter\", filters: {} })}", 1)'

# Re-pointed 2026-10-08 (QA2-A): the runner path comes from `reviewSessionHref` (useReview.ts).
plant "UI52-Q3" "a started session stays on /review instead of the runner" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "      navigate(reviewSessionHref(result.sessionId));"
assert s.count(a) == 1
s = s.replace(a, "      navigate(\"/review\");", 1)'

plant "UI52-Q4" "an empty pool draws the error notice's test id" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "{pool.isError ? ("
assert s.count(a) == 1
s = s.replace(a, "{pool.isError || (pool.pool?.total ?? 1) === 0 ? (", 1)'

plant "UI52-Q5" "drop the UTC fallback line" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "{pool.pool?.timezoneFallback === true ? ("
assert s.count(a) == 1
s = s.replace(a, "{false ? (", 1)'

plant "UI52-Q6" "a second filled primary action (the topic button)" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "            variant=\"lyc-outline\"\n            disabled={!canStart || count === 0}"
assert s.count(a) == 1
s = s.replace(a, "            variant=\"lyc-primary\"\n            disabled={!canStart || count === 0}", 1)'

plant "UI52-O1" "open sessions lose their criteria name" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "const title = sessionTitle(\"review\", s.criteria, s.section);"
assert s.count(a) == 1
s = s.replace(a, "const title = \"Review session\";", 1)'

plant "UI52-O2" "End confirms but never terminates" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "if (confirming !== null) onEnd(confirming.id);"
assert s.count(a) == 1
s = s.replace(a, "void onEnd;", 1)'

# UI52-O3 retired 2026-10-08 (QA2-A, owner re-test item A): Review no longer disables its starts
# at the open-session limit (the `atLimit` line it mutated is gone); the server's refusal is shown
# at the pressed start instead. Its replacement is QA2A-R3, which plants the disabling back.

plant "UI52-T1" "domain chips lose their own-queue count" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "{domainChipLabel(d.label, own)}"
assert s.count(a) == 1
s = s.replace(a, "{d.label}", 1)'

plant "UI52-T2" "domain chips become single-select" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = ": [...prev, d.value],"
assert s.count(a) == 1
s = s.replace(a, ": [d.value],", 1)'

plant "UI52-T3" "the section switch keeps the old section's chosen domains" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "                    setChosen([]);\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "UI52-T4" "the topic start drops the section" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "? { sections: [section], domains: chosen }"
assert s.count(a) == 1
s = s.replace(a, "? { domains: chosen }", 1)'

plant "UI52-P1" "the past-session list starts expanded" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "const [expanded, setExpanded] = useState(false);"
assert s.count(a) == 1
s = s.replace(a, "const [expanded, setExpanded] = useState(true);", 1)'

plant "UI52-P2" "the toggle shows a past-session count (OQ-24 says none)" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "<span>Past sessions</span>"
assert s.count(a) == 1
s = s.replace(a, "<span>Past sessions ({rows.length})</span>", 1)'

plant "UI52-P3" "show a whole server page at once instead of five" \
  "client/src/pages/review.test.tsx" \
  "client/src/components/review/review-landing-model.ts" \
  'a = "export const PAST_SESSIONS_STEP = 5;"
assert s.count(a) == 1
s = s.replace(a, "export const PAST_SESSIONS_STEP = 20;", 1)'

plant "UI52-P4" "Load more never asks the server for its next page" \
  "client/src/pages/review.test.tsx" \
  "client/src/components/review/review-landing-model.ts" \
  'a = "  return nextShown > loaded && serverHasMore;"
assert s.count(a) == 1
s = s.replace(a, "  return false;", 1)'

plant "UI52-P5" "Redo names the wrong source session" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "source_session_id: row.source_session_id,"
assert s.count(a) == 1
s = s.replace(a, "source_session_id: row.source_engine,", 1)'

plant "UI52-R1" "the panel's by-section counts read zero" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "{bySection.get(s) ?? 0}</span>"
assert s.count(a) == 1
s = s.replace(a, "{0}</span>", 1)'

plant "UI52-R2" "paid: no mastery rows" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "{masteryGranted && mastery.data !== undefined ? ("
assert s.count(a) == 1
s = s.replace(a, "{false ? (", 1)'

plant "UI52-R3" "free: read mastery anyway (a gated read)" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "enabled: masteryGranted && studentId.length > 0,"
assert s.count(a) == 1
s = s.replace(a, "enabled: studentId.length > 0,", 1)'

plant "UI52-R4" "free: the locked card opens nothing" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "upgrade.open(\"mastery_detail\", masteryAccess.reason)"
assert s.count(a) == 1
s = s.replace(a, "void masteryAccess.reason", 1)'

plant "UI52-F1" "free: gate review behind the upgrade modal" \
  "client/src/pages/review.test.tsx" \
  "client/src/pages/review.tsx" \
  'a = "    setStartFailure(null);\n    const result = await create.startSession(spec);"
assert s.count(a) == 1
s = s.replace(a, "    setStartFailure(null);\n    if (!masteryGranted) {\n      upgrade.open(\"mastery_detail\", \"plan\");\n      return;\n    }\n    const result = await create.startSession(spec);", 1)'

plant "UI52-S1" "put /review back on the light lock" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/review\": app(360, true, \"column\", null),"
assert s.count(a) == 1
s = s.replace(a, "  \"/review\": app(360, true),", 1)'


# ── UI-53 — practice and review runners on the Focus shell (2026-10-03) ───────────────
# DESIGN.md §4 Question runner, Runner.dc.html; register UI-53, OQ-35, F-53, F-64. Each plant
# mutates product source at an anchor that occurs exactly once; the line each one lands on is
# recorded in docs/plans/student-ui/evidence/wave5/UI-53/plants.log.

plant "UI53-L1" "letters by reverse position" \
  "client/src/components/question-renderer.display-letters.test.tsx client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "const letter = DISPLAY_LETTERS[index] ?? null;"
assert s.count(a) == 1
s = s.replace(a, "const letter = DISPLAY_LETTERS[options.length - 1 - index] ?? null;", 1)'

plant "UI53-A1" "feedback panel rendered before submit" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "      {showResult ? (\n        <section"
assert s.count(a) == 1
s = s.replace(a, "      {true ? (\n        <section", 1)'

plant "UI53-A2" "the hook reveals a leaking /next payload's explanation" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "        resetPerQuestionState();\n        return data;"
assert s.count(a) == 1
s = s.replace(a, "        resetPerQuestionState();\n      setShowResult(true);\n      setExplanation(String((data.question as unknown as Record<string, unknown> | null)?.explanation ?? \"\"));\n        return data;", 1)'

plant "UI53-A3" "a pre-submit mapping marks a choice as correct" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "              : picked\n                ? \"picked\"\n                : \"idle\";"
assert s.count(a) == 1
s = s.replace(a, "              : opt.id === (options[1]?.id ?? \"\")\n                ? \"correct\"\n                : picked\n                  ? \"picked\"\n                  : \"idle\";", 1)'

plant "UI53-S1" "Submit enabled with no choice" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "disabled={runnerBusy || !canSubmit}"
assert s.count(a) == 1
s = s.replace(a, "disabled={runnerBusy}", 1)'

plant "UI53-S2" "Skip submits instead of skipping" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "onClick={() => void submitAnswer({ skipped: true })}"
assert s.count(a) == 1
s = s.replace(a, "onClick={() => void submitAnswer({ skipped: false })}", 1)'

plant "UI53-F1" "a miss titled Correct" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "{isCorrect ? \"Correct\" : \"Not quite\"}"
assert s.count(a) == 1
s = s.replace(a, "{isCorrect ? \"Correct\" : \"Correct\"}", 1)'

plant "UI53-F2" "no 'Your answer' tag on the wrong pick" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "                  ? \"Your answer\""
assert s.count(a) == 1
s = s.replace(a, "                  ? \"\"", 1)'

plant "UI53-F3" "no review-queue note on a practice miss" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "{!isCorrect && missNote ? ("
assert s.count(a) == 1
s = s.replace(a, "{false ? (", 1)'

plant "UI53-F4" "review shows the review-queue note on a miss" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/lib/engine-config.ts" \
  'a = "    tutor: true,\n    missNote: false,"
assert s.count(a) == 1
s = s.replace(a, "    tutor: true,\n    missNote: true,", 1)'

plant "UI53-F5" "the explanation is not shown after submit" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "            {shownExplanation.length > 0 ? ("
assert s.count(a) == 1
s = s.replace(a, "            {false ? (", 1)'

plant "UI53-K1" "→ / Enter after feedback do nothing" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx client/src/components/practice/CanonicalPracticePage.keyboard.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "      onNext: goNext,"
assert s.count(a) == 1
s = s.replace(a, "      onNext: () => undefined,", 1)'

plant "UI53-K2" "↓ ignored on a focused choice" \
  "client/src/components/practice/CanonicalPracticePage.keyboard.test.tsx" \
  "client/src/hooks/useKeyboardShortcuts.ts" \
  'a = "    {\n      key: \"ArrowDown\",\n      allowOnControls: isRunnerSubmitControl,"
assert s.count(a) == 1
s = s.replace(a, "    {\n      key: \"ArrowDown\",", 1)'

plant "UI53-P1" "Question N of M off by one" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "  return `Question ${index + 1} of ${total}`;"
assert s.count(a) == 1
s = s.replace(a, "  return `Question ${index} of ${total}`;", 1)'

plant "UI53-P2" "progress strip fills the wrong side" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "    i < index ? \"done\" : i === index ? \"current\" : \"todo\","
assert s.count(a) == 1
s = s.replace(a, "    i < index ? \"todo\" : i === index ? \"current\" : \"done\",", 1)'

plant "UI53-B1" "back goes to /dashboard" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "\"/practice/session/:sessionId\": focus(\"Practice\", \"/practice\", false, null)"
assert s.count(a) == 1
s = s.replace(a, "\"/practice/session/:sessionId\": focus(\"Practice\", \"/dashboard\", false, null)", 1)'

plant "UI53-TL1" "practice runner put back on the light lock" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "\"/practice/session/:sessionId\": focus(\"Practice\", \"/practice\", false, null)"
assert s.count(a) == 1
s = s.replace(a, "\"/practice/session/:sessionId\": focus(\"Practice\", \"/practice\")", 1)'

# Re-pointed 2026-10-27 (owner ruling on #1349: the phone's LISA strip also takes
# `sessionItemId={sessionItemId}`): anchored on the phone panel's own props, so it hits that call.
plant "UI53-T1" "LISA handed the choices" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "        sourceSurface={tutorSurface}\n        sessionItemId={sessionItemId}\n"
assert s.count(a) == 1
s = s.replace(a, "        sourceSurface={tutorSurface}\n        sessionItemId={sessionItemId}\n        {...{ choices: question?.options }}\n", 1)'

# 2026-10-22 (#1300): from 768px up LISA is the chat dock, handed a scope object instead of panel
# props. The same rule (LISA is handed the item id and the label, never the choices) on its scope.
# Re-pointed 2026-10-23 (owner brief "LISA launcher"): the scope's last field is now `submitted`.
plant "UI53-T2" "the dock's scope handed the choices" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "            submitted: showResult,\n          }}\n"
assert s.count(a) == 1
s = s.replace(a, "            submitted: showResult,\n            ...{ choices: question?.options },\n          }}\n", 1)'

plant "UI53-O1" "no shorter-session note" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "{props.shortened === true && currentIndex === 0 ? ("
assert s.count(a) == 1
s = s.replace(a, "{false ? (", 1)'

plant "UI53-N1" "StrictMode double /next" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "    if (pending) return pending;"
assert s.count(a) == 1
s = s.replace(a, "    if (pending && false) return pending;", 1)'

plant "UI53-C1" "session_closed treated as an error (F-53)" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "nextPayloadBody.error === \"session_closed\""
assert s.count(a) == 1
s = s.replace(a, "nextPayloadBody.error === \"session_closed_X\"", 1)'

plant "UI53-C2" "a closed session never leaves" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx client/src/components/practice/CanonicalPracticePage.diagnostic.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "    if (sessionClosed) navigate(completionDest);"
assert s.count(a) == 1
s = s.replace(a, "    if (sessionClosed) void completionDest;", 1)'

plant "UI53-D1" "diagnostic shows Skip" \
  "client/src/components/practice/CanonicalPracticePage.diagnostic.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "            {!isDiagnostic ? ("
assert s.count(a) == 1
s = s.replace(a, "            {true ? (", 1)'

plant "UI53-CH1" "old End Session chrome back" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx client/src/components/practice/CanonicalPracticePage.diagnostic.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "      <div className=\"flex items-center gap-3\">\n        {!showResult ? ("
assert s.count(a) == 1
s = s.replace(a, "      <div className=\"flex items-center gap-3\">\n        <span>End Session</span>\n        {!showResult ? (", 1)'

plant "UI53-RP1" "practice runner not named by criteria" \
  "client/src/pages/resume-practice.test.tsx" \
  "client/src/pages/resume-practice.tsx" \
  'a = "      title={sessionTitle(\"practice\", session.criteria, session.section)}"
assert s.count(a) == 1
s = s.replace(a, "      title=\"Practice\"", 1)'

plant "UI53-RP2" "shortened not passed to the runner" \
  "client/src/pages/resume-practice.test.tsx" \
  "client/src/pages/resume-practice.tsx" \
  'a = "      shortened={session.shortened}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "UI53-RR1" "review runner named with practice wording (U2b)" \
  "client/src/pages/resume-review.test.tsx" \
  "client/src/pages/resume-review.tsx" \
  'a = "title={sessionTitle(\"review\", session.criteria, null)}"
assert s.count(a) == 1
s = s.replace(a, "title={sessionTitle(\"practice\", session.criteria, null)}", 1)'

plant "UI53-O3" "the shorter-session note on every session" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "{props.shortened === true && currentIndex === 0 ? ("
assert s.count(a) == 1
s = s.replace(a, "{currentIndex === 0 ? (", 1)'

plant "UI53-NM1" "the bar ignores the session name" \
  "client/src/components/practice/CanonicalPracticePage.diagnostic.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "        {props.title}\n"
assert s.count(a) == 1
s = s.replace(a, "        {\"Practice\"}\n", 1)'

plant "UI53-DN1" "Done on the last question does nothing" \
  "client/src/components/practice/CanonicalPracticePage.diagnostic.test.tsx client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "  const goNext = (): void => {\n    void nextQuestion();\n  };"
assert s.count(a) == 1
s = s.replace(a, "  const goNext = (): void => {\n    if (!isLastQuestion) void nextQuestion();\n  };", 1)'

plant "UI53-C3" "an open session navigates away" \
  "client/src/components/practice/CanonicalPracticePage.diagnostic.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "    if (sessionClosed) navigate(completionDest);"
assert s.count(a) == 1
s = s.replace(a, "    if (!sessionClosed) navigate(completionDest);", 1)'

plant "UI53-CH2" "the guidance card is back" \
  "client/src/pages/resume-review.test.tsx client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "      {error ? <Notice tone=\"danger\" title={String(error)} /> : null}"
assert s.count(a) == 1
s = s.replace(a, "      <p>Session Guidance</p>\n      {error ? <Notice tone=\"danger\" title={String(error)} /> : null}", 1)'

# Re-pointed 2026-10-08 (OQ-68 (c)): the KPI-invalidation comment the anchor ended on is gone with
# the invalidation; the anchor now ends on the blank line before the stats merge. Same plant.
plant "UI53-C4" "the last answer closes the runner before its feedback is read" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "        if (data.state) setSessionState(data.state);\n\n        if (data.stats) {\n"
assert s.count(a) == 1
s = s.replace(a, "        if (data.state) setSessionState(data.state);\n        if (data.state === \"completed\") setSessionClosed(true);\n\n        if (data.stats) {\n", 1)'


# ── UI-53 / OQ-54 (a), OQ-57 (f) — the review runner's LISA panel on the student tokens ──
# Owner ruling 2026-10-05: "Move the review runner's LISA panel onto student tokens in #1073
# now". The review runner leaves the light lock; ScopedTutorPanel and LisaUpgradeCard draw with
# the `lyc-*` tokens only, and the card shows approved copy only (OQ-44). Each plant mutates
# product source at a single occurrence (asserted count == 1) and must redden the named test.
T54L="client/src/components/tutor/ScopedTutorPanel.contract.test.tsx"

plant "OQ54-TL1" "review runner put back on the light lock" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "focus(\"Review\", \"/review\", false, null)"
assert s.count(a) == 1
s = s.replace(a, "focus(\"Review\", \"/review\")", 1)'

plant "OQ54-K1" "panel frame back on the app-wide tokens" \
  "$T54L" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "overflow-hidden rounded-lg border border-lyc-rule bg-lyc-sheet\""
assert s.count(a) == 1
s = s.replace(a, "overflow-hidden rounded-2xl border border-border/60 bg-card\"", 1)'

# Re-pointed 2026-10-13 (#1225, owner ruling: one shared pill): the chip's classes moved from
# ScopedTutorPanel into student-ui/Pill.tsx, which the chip now renders.
plant "OQ54-K2" "question chip back to 12px legacy text" \
  "$T54L" \
  "client/src/components/student-ui/Pill.tsx" \
  'a = "px-2.5 py-0.5 text-lyc-meta font-semibold text-lyc-ink\";"
assert s.count(a) == 1
s = s.replace(a, "px-2.5 py-0.5 text-xs font-medium text-lyc-ink\";", 1)'

# Re-pointed 2026-10-22 (owner brief "LISA chat dock", #1300): the panel's body moved verbatim from
# ScopedTutorPanel into TutorConversationBody (drawn by the phone panel and the chat dock), so
# this plant now mutates the body's copy of the same line.
plant "OQ54-K3" "opener body back on the legacy muted colour" \
  "$T54L" \
  "client/src/components/tutor/TutorConversationBody.tsx" \
  'a = "className={`m-0 text-lyc-body text-lyc-muted ${copy.title !== null ? \"mt-1\" : \"\"}`}"
assert s.count(a) == 1
s = s.replace(a, "className={`m-0 text-lyc-body text-muted-foreground ${copy.title !== null ? \"mt-1\" : \"\"}`}", 1)'

plant "OQ54-K4" "Hide LISA falls back to the base 14px shadcn size" \
  "$T54L" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "className=\"shrink-0 text-lyc-body\""
assert s.count(a) == 1
s = s.replace(a, "className=\"shrink-0\"", 1)'

# Re-pointed 2026-10-22 (owner brief "LISA chat dock", #1300): the panel's body moved verbatim from
# ScopedTutorPanel into TutorConversationBody (drawn by the phone panel and the chat dock), so
# this plant now mutates the body's copy of the same line.
plant "OQ54-K5" "opener title drawn with a raw hex colour" \
  "$T54L" \
  "client/src/components/tutor/TutorConversationBody.tsx" \
  'a = "<p className=\"m-0 text-lyc-body font-semibold text-lyc-ink-strong\">"
assert s.count(a) == 1
s = s.replace(a, "<p className=\"m-0 text-lyc-body font-semibold text-[#1a1a1a]\">", 1)'

# Re-pointed 2026-10-22 (owner brief "LISA chat dock", #1300): the panel's body moved verbatim from
# ScopedTutorPanel into TutorConversationBody (drawn by the phone panel and the chat dock), so
# this plant now mutates the body's copy of the same line.
plant "OQ54-K6" "the first-message composer loses the panel inset" \
  "$T54L" \
  "client/src/components/tutor/TutorConversationBody.tsx" \
  'a = "pendingMessage ? \"LISA is responding...\" : copy.placeholder\n        }\n        inset=\"panel\"\n"
assert s.count(a) == 1
s = s.replace(a, "pendingMessage ? \"LISA is responding...\" : copy.placeholder\n        }\n", 1)'

plant "OQ54-K7" "a thread turn label back to 12px legacy text" \
  "$T54L" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "<span className=\"text-lyc-meta font-semibold text-lyc-muted\">\n        {isStudent"
assert s.count(a) == 1
s = s.replace(a, "<span className=\"text-xs font-semibold text-lyc-muted\">\n        {isStudent", 1)'

# OQ-61 (h): the W4-11 draft body is deleted, so this plant draws an unapproved body that still
# exists — the billing resolver's generic sentence — in place of the approved one.
plant "OQ54-C1" "the LISA card shows an unapproved body" \
  "$T54L" \
  "client/src/components/tutor/LisaUpgradeCard.tsx" \
  'a = "<p className=\"m-0 text-lyc-body text-lyc-ink\">{copy.body}</p>"
assert s.count(a) == 1
s = s.replace(a, "<p className=\"m-0 text-lyc-body text-lyc-ink\">Choose a plan to unlock LISA.</p>", 1)'

plant "OQ54-C2" "Unlock LISA opens the wrong feature's modal" \
  "$T54L" \
  "client/src/components/tutor/LisaUpgradeCard.tsx" \
  'a = "upgrade.open(\"tutor_access\", \"plan\")"
assert s.count(a) == 1
s = s.replace(a, "upgrade.open(\"mastery_detail\", \"plan\")", 1)'

plant "OQ54-C3" "the LISA card back on the app-wide tokens" \
  "$T54L" \
  "client/src/components/tutor/LisaUpgradeCard.tsx" \
  'a = "rounded-lg border border-lyc-rule bg-lyc-paper p-5"
assert s.count(a) == 1
s = s.replace(a, "rounded-lg border border-border bg-card p-5", 1)'

plant "OQ54-C4" "the LISA card adds words beyond the approved copy" \
  "$T54L" \
  "client/src/components/tutor/LisaUpgradeCard.tsx" \
  'a = "{copy.body}</p>"
assert s.count(a) == 1
s = s.replace(a, "{copy.body} Upgrade today.</p>", 1)'

# ── UI-54 — Full-Length home, exam session and report on the student tokens (2026-10-03) ─
# DESIGN.md §4 Full-Length home and Exam report, FullLength.dc.html, Report.dc.html; register
# UI-54, ruling 7, OQ-30..OQ-34, OQ-49. Each plant mutates product source at a single
# occurrence (asserted count == 1) and must redden the named UI-54 test.
T54_HOME="client/src/features/exam/pages/TestsHomePage.test.tsx"
T54_REPORT="client/src/features/exam/pages/ExamReportPage.test.tsx"

plant "UI54-P1" "Start outranks Resume as the one primary action" \
  "$T54_HOME" \
  "client/src/features/exam/lib/tests-home-model.ts" \
  'a = "  return pick(\"resume\") ?? pick(\"start\") ?? pick(\"take-again\");"
assert s.count(a) == 1
s = s.replace(a, "  return pick(\"start\") ?? pick(\"resume\") ?? pick(\"take-again\");", 1)'

plant "UI54-S1" "OQ-31: the completed card drops its score" \
  "$T54_HOME" \
  "client/src/features/exam/lib/tests-home-model.ts" \
  'a = "  return `Completed ${dayMonth(row.completed_at)}. Score ${row.total_scaled}.`;"
assert s.count(a) == 1
s = s.replace(a, "  return `Completed ${dayMonth(row.completed_at)}.`;", 1)'

plant "UI54-S2" "§15.1: the card score loses its disclosure" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "          <DisclosureNote disclosure={row.scored.disclosure} className={NOTE} />"
assert s.count(a) == 1
s = s.replace(a, "          null", 1)'

plant "UI54-IP1" "OQ-32: the in-progress card ignores /state" \
  "$T54_HOME" \
  "client/src/features/exam/lib/tests-home-model.ts" \
  'a = "    return `In progress: ${sectionDisplayLabel(position.section) ?? \"\"}, Module ${position.module}`;"
assert s.count(a) == 1
s = s.replace(a, "    return \"In progress\";", 1)'

plant "UI54-H1" "OQ-30: a history row links to the session, not its report" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "              href={reportPath(row.session_id)}"
assert s.count(a) == 1
s = s.replace(a, "              href={sessionPath(row.session_id)}", 1)'

plant "UI54-F1" "free plan: the forms read fires anyway" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "    queryFn: fetchExamForms,\n    staleTime: 0,\n    enabled: examGranted,"
assert s.count(a) == 1
s = s.replace(a, "    queryFn: fetchExamForms,\n    staleTime: 0,\n    enabled: true,", 1)'

plant "UI54-F2" "free plan: no in-page upgrade card" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "      {examLocked !== null ? ("
assert s.count(a) == 1
s = s.replace(a, "      {examLocked === undefined ? (", 1)'

plant "UI54-ST1" "Start lands somewhere other than the exam session route" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "      navigate(sessionPath(session.session_id));"
assert s.count(a) == 1
s = s.replace(a, "      navigate(\"/tests\");", 1)'

plant "UI54-R1" "§15.1: the report score card loses its disclosure" \
  "$T54_REPORT" \
  "client/src/features/exam/pages/ExamReportPage.tsx" \
  'a = "                <TimingFact mode={payload.mode} />\n              </div>\n              <div className=\"border-t border-lyc-rule pt-4\">\n                <DisclosureNote\n                  disclosure={payload.disclosure}\n                  className={NOTE}\n                />\n              </div>\n            </section>\n          </DisclosedScore>\n          <KnowledgeAndSkills payload={payload} />\n        </div>\n      );\n    case \"partial_scored\":"
assert s.count(a) == 1
s = s.replace(a, "                <TimingFact mode={payload.mode} />\n              </div>\n            </section>\n          </DisclosedScore>\n          <KnowledgeAndSkills payload={payload} />\n        </div>\n      );\n    case \"partial_scored\":", 1)'

plant "UI54-R2" "the disclosure gate lets a score through without its disclosure" \
  "$T54_REPORT" \
  "client/src/features/exam/components/DisclosedScore.tsx" \
  'a = "  if (!examDisclosureSchema.safeParse(disclosure).success) {"
assert s.count(a) == 1
s = s.replace(a, "  if (disclosure === \"never\") {", 1)'

plant "UI54-R3" "OQ-33: Review your answers is back" \
  "$T54_REPORT" \
  "client/src/features/exam/pages/ExamReportPage.tsx" \
  'a = "                Total score\n              </h2>"
assert s.count(a) == 1
s = s.replace(a, "                Total score\n              </h2>\n              <button type=\"button\">Review your answers</button>", 1)'

plant "UI54-R4" "OQ-34: the lapsed report does not open the upgrade modal" \
  "$T54_REPORT" \
  "client/src/features/exam/pages/ExamReportPage.tsx" \
  'a = "    opened.current = true;\n    open(\"exam_full_length\", \"plan\");"
assert s.count(a) == 1
s = s.replace(a, "    opened.current = true;", 1)'

# Re-pointed 2026-10-05 (form names, owner ruling): the title now renders
# `displayFormName(payload.test_form_name)`; same plant, drops " report".
plant "UI54-R5" "the report top bar drops 'report'" \
  "$T54_REPORT" \
  "client/src/features/exam/pages/ExamReportPage.tsx" \
  'a = "            {displayFormName(payload.test_form_name)} report"
assert s.count(a) == 1
s = s.replace(a, "            {displayFormName(payload.test_form_name)}", 1)'

plant "UI54-K1" "ruling 7: segments drawn in a mastery colour" \
  "$T54_REPORT" \
  "client/src/features/exam/components/DomainSegments.tsx" \
  'a = "? \"border-lyc-ink-strong bg-lyc-ink-strong\""
assert s.count(a) == 1
s = s.replace(a, "? \"border-lyc-lv4-fill bg-lyc-lv4-fill\"", 1)'

plant "UI54-K2" "ruling 7: one segment more than segments_filled" \
  "$T54_REPORT" \
  "client/src/features/exam/components/DomainSegments.tsx" \
  'a = "i < r.segments_filled ? \"true\" : \"false\""
assert s.count(a) == 1
s = s.replace(a, "i <= r.segments_filled ? \"true\" : \"false\"", 1)'

plant "UI54-K3" "ruling 7: an N-of-M count beside a domain" \
  "$T54_REPORT" \
  "client/src/features/exam/components/DomainSegments.tsx" \
  'a = "                        {r.domain}\n                      </span>"
assert s.count(a) == 1
s = s.replace(a, "                        {r.domain} {r.segments_filled} of 7\n                      </span>", 1)'

plant "UI54-K4" "a total = 0 domain is omitted without its reason" \
  "$T54_REPORT" \
  "client/src/features/exam/components/DomainSegments.tsx" \
  'a = "    \"no_items_served\",\n  ];"
assert s.count(a) == 1
s = s.replace(a, "  ];", 1)'

plant "UI54-K5" "a College Board weight line drifts" \
  "$T54_REPORT" \
  "client/src/features/exam/lib/domain-weights.ts" \
  'a = "26% of the section, 12 to 14 questions"
assert s.count(a) == 1
s = s.replace(a, "27% of the section, 12 to 14 questions", 1)'

plant "UI54-TL1" "/tests put back on the light lock" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/tests\": app(360, true, \"column\", null),"
assert s.count(a) == 1
s = s.replace(a, "  \"/tests\": app(360, true),", 1)'

plant "UI54-TL2" "the timed module follows the device theme" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "    themeLock: timed ? \"light\" : themeLock,"
assert s.count(a) == 1
s = s.replace(a, "    themeLock: timed ? null : themeLock,", 1)'

plant "UI54-TY1" "the timed module header drops below 14px" \
  "client/src/features/exam/exam-module-typography.test.ts" \
  "client/src/features/exam/components/ExamHeader.tsx" \
  'a = "          className=\"m-0 text-lyc-meta text-[var(--exam-muted)]\""
assert s.count(a) == 1
s = s.replace(a, "          className=\"m-0 text-[13px] text-[var(--exam-muted)]\"", 1)'

# ── UI-55: the student calendar (client/src/pages/calendar.ui55.test.tsx) ──

T55="client/src/pages/calendar.ui55.test.tsx"

plant "UI55-TL1" "/calendar put back on the light lock" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/calendar\": app(340, false, \"full\", null),"
assert s.count(a) == 1
s = s.replace(a, "  \"/calendar\": app(340, false, \"full\"),", 1)'

plant "UI55-R1" "Regenerate plan calls nothing" \
  "$T55" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "              onClick={regenerate.onClick}"
assert s.count(a) == 1
s = s.replace(a, "              onClick={() => undefined}", 1)'

plant "UI55-M1" "the calendar read drops the inline-denial meta (the modal auto-opens)" \
  "$T55" \
  "client/src/features/calendar/api/queries.ts" \
  'a = "    meta: ENTITLEMENT_DENIAL_INLINE_META,\n    queryKey: calendarKeys.range(from, to, timezone),"
assert s.count(a) == 1
s = s.replace(a, "    queryKey: calendarKeys.range(from, to, timezone),", 1)'

plant "UI55-S1" "the week stops starring the test day" \
  "$T55" \
  "client/src/features/calendar/components/WeekGrid.tsx" \
  'a = "          isTestDay={testDate !== null && date === testDate}"
assert s.count(a) == 1
s = s.replace(a, "          isTestDay={false}", 1)'

plant "UI55-F1" "a free first save drops the schedule the route requires on create" \
  "$T55" \
  "client/src/pages/calendar.tsx" \
  'a = "              ? { ...openingSchedule(setupDefaults), ...goal }"
assert s.count(a) == 1
s = s.replace(a, "              ? goal", 1)'

# ── SCL-211 / OQ-56 (2026-10-05): no streak line, no facts strip; the free form is read-only
# after the first save, with "Edit goals in Settings" ──

plant "UI55-NF1" "the student calendar draws the facts strip again" \
  "$T55" \
  "client/src/features/calendar/CalendarView.tsx" \
  'a = "      {viewer === \"guardian\" && model !== null ? ("
assert s.count(a) == 1
s = s.replace(a, "      {model !== null ? (", 1)'

# `StreakFact` is module-private to Chrome.tsx (knip, Codex finding 4), so the plant draws
# the streak line's own markup inline rather than importing a component it cannot reach.
plant "UI55-NS1" "the student header draws the streak line again" \
  "$T55" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'b = "          {title}\n        </h1>\n      </div>"
assert s.count(b) == 1
s = s.replace(b, "          {title}\n        </h1>\n        <div className=\"item\" data-item=\"streak\"><div className=\"streakline\">🔥 <b>4</b> day streak</div></div>\n      </div>", 1)'

# OQ-61 (a) / SCL-212: §15's standalone streak route is retired and the retired-endpoints gate
# refuses its old path anywhere in the tree, so this plant reintroduces a streak read under a
# NEW path — the one the gate cannot see and only the page test's `streakReads()` can.
plant "UI55-NS2" "the student page reads a streak again, under a new path" \
  "$T55" \
  "client/src/pages/calendar.tsx" \
  'a = "  // No streak read: the student calendar draws no streak line (SCL-211, OQ-56).\n"
assert s.count(a) == 1
s = s.replace(a, "  void apiRequest(\"/api/calendar/streak\").catch(() => undefined);\n", 1)
b = "import { toUserFacingMessage } from \"@/lib/api-error\";\n"
assert s.count(b) == 1
s = s.replace(b, b + "import { apiRequest } from \"@/lib/queryClient\";\n", 1)'

plant "UI55-RO1" "the free form stays editable after the first save" \
  "$T55" \
  "client/src/features/calendar/components/FreeCalendar.tsx" \
  'a = "        {profile === null ? ("
assert s.count(a) == 1
s = s.replace(a, "        {true ? (", 1)'

plant "UI55-RO2" "Edit goals in Settings goes somewhere the goal card's Edit goals does not" \
  "$T55" \
  "client/src/features/calendar/components/FreeCalendar.tsx" \
  'a = "        href={EDIT_GOALS_HREF}"
assert s.count(a) == 1
s = s.replace(a, "        href=\"/profile?tab=account\"", 1)'

plant "UI55-RO3" "the saved test date reads raw, not as the goal card's date" \
  "$T55" \
  "client/src/features/calendar/components/FreeCalendar.tsx" \
  'a = "              : weekdayDayMonth(profile.target_exam_date)"
assert s.count(a) == 1
s = s.replace(a, "              : profile.target_exam_date", 1)'

plant "UI55-RO4" "a saved profile with no test date reads blank" \
  "$T55" \
  "client/src/features/calendar/components/FreeCalendar.tsx" \
  'a = "          absent={ABSENT_COPY.student.testDate}"
assert s.count(a) == 1
s = s.replace(a, "          absent=\"\"", 1)'

plant "UI55-RO5" "a saved profile with no target reads blank" \
  "$T55" \
  "client/src/features/calendar/components/FreeCalendar.tsx" \
  'a = "          absent={ABSENT_COPY.student.target}"
assert s.count(a) == 1
s = s.replace(a, "          absent=\"\"", 1)'

plant "UI55-RO6" "the pre-save form reports itself as saved" \
  "$T55" \
  "client/src/features/calendar/components/FreeCalendar.tsx" \
  'a = "      data-state=\"editing\""
assert s.count(a) == 1
s = s.replace(a, "      data-state=\"saved\"", 1)'

# ── UI-56: LISA (client/src/pages/chat.ui56.test.tsx) ──────────────────────────────────

T56="client/src/pages/chat.ui56.test.tsx"

plant "UI56-TL1" "/chat put back on the light lock" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/chat\": app(320, false, \"full\", null),"
assert s.count(a) == 1
s = s.replace(a, "  \"/chat\": app(320, false, \"full\"),", 1)'

plant "UI56-K1" "Enter in the LISA composer sends nothing" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "      onSend: onSubmit,"
assert s.count(a) == 1
s = s.replace(a, "      onSend: () => undefined,", 1)'

plant "UI56-K2" "Shift+Enter matches the Enter binding (sends, no new line)" \
  "$T56" \
  "client/src/hooks/useKeyboardShortcuts.ts" \
  'a = "    event.shiftKey === (binding.shift ?? false) &&"
assert s.count(a) == 1
s = s.replace(a, "    true &&", 1)'

plant "UI56-S1" "the student bubble loses its You label" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "        {isStudent ? \"You\" : \"LISA\"}"
assert s.count(a) == 1
s = s.replace(a, "        {isStudent ? \"\" : \"LISA\"}", 1)'

# Re-pointed 2026-10-07 (QA-5): Send's `disabled` is now `blocked` (disabled or pending).
# Re-pointed 2026-10-23 (ruling 4 on #1300): the composer's one Send button now takes its
# variant, size and label from `iconSend` (the outline icon in the panel, the labelled button on
# /chat), so the anchor follows the new spelling of the same line.
plant "UI56-T1" "Send stays enabled while LISA is thinking" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "            disabled={blocked}\n            className={`h-[50px] shrink-0 ${"
assert s.count(a) == 1
s = s.replace(a, "            disabled={false}\n            className={`h-[50px] shrink-0 ${", 1)'

plant "UI56-T2" "the typing bubble loses its LISA label" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "      <span className=\"text-lyc-meta font-semibold text-lyc-muted\">LISA</span>"
assert s.count(a) == 1
s = s.replace(a, "      <span className=\"text-lyc-meta font-semibold text-lyc-muted\">Tutor</span>", 1)'

plant "UI56-T3" "the dots bounce with a Tailwind animation, not the reduced-motion-aware .lyc-dot" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "        <span className=\"lyc-dot\" />\n        <span className=\"lyc-dot\" />\n        <span className=\"lyc-dot\" />"
assert s.count(a) == 1
b = "        <span className=\"h-2 w-2 animate-bounce rounded-full\" />\n" * 3
s = s.replace(a, b.rstrip("\n"), 1)'

plant "UI56-T4" "the thinking sentence comes back beside the dots" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "        <span className=\"lyc-dot\" />\n      </span>"
assert s.count(a) == 1
s = s.replace(a, "        <span className=\"lyc-dot\" />\n        LISA is thinking...\n      </span>", 1)'

plant "UI56-M1" "reduced motion keeps the pulse" \
  "$T56" \
  "client/src/styles/student-tokens.css" \
  'a = "  .lyc-dot {\n    animation: none;\n    opacity: 0.6;"
assert s.count(a) == 1
s = s.replace(a, "  .lyc-dot {\n    animation: lyc-dot 1.2s infinite ease-in-out;\n    opacity: 0.6;", 1)'

plant "UI56-D1" "the disclaimer is the old two-sentence copy" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "  \"LISA can make mistakes; your practice results are the source of truth.\";"
assert s.count(a) == 1
s = s.replace(a, "  \"LISA can make mistakes. Your practice results are the source of truth.\";", 1)'

# Re-pointed 2026-10-22 (#1300): LISA_COMPOSER_PLACEHOLDER moved from pages/chat.tsx into
# TutorThreadParts, so /chat and the chat dock share one string; the plant follows it.
plant "UI56-D2" "the composer placeholder is the old one" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "export const LISA_COMPOSER_PLACEHOLDER = \"Ask LISA about a question or a skill\";"
assert s.count(a) == 1
s = s.replace(a, "export const LISA_COMPOSER_PLACEHOLDER = \"Message LISA...\";", 1)'

plant "UI56-H1" "Show older does not send the server's cursor" \
  "$T56" \
  "client/src/hooks/tutor-client.ts" \
  'a = "      if (pageParam) params.set(\"cursor\", pageParam);\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# Re-pointed 2026-10-23 (F-91, ruling 1 on #1300): the history lists every surface now, so its
# query has no `surface` filter to add `status` to; the plant adds the status filter alone.
plant "UI56-H2" "history filtered to active sessions again (OQ-39 (f))" \
  "$T56" \
  "client/src/hooks/tutor-client.ts" \
  'a = "      const params = new URLSearchParams();\n"
assert s.count(a) == 1
s = s.replace(a, "      const params = new URLSearchParams({ status: \"active\" });\n", 1)'

plant "UI56-H3" "Show older never drawn" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "      {hasMore ? ("
assert s.count(a) == 1
s = s.replace(a, "      {false ? (", 1)'

# Re-pointed 2026-10-07 (QA-9): New session no longer creates; it opens the empty column.
plant "UI56-N1" "New session does not open the empty column" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  const handleNewSession = useCallback(() => {\n    navigateToConversation(\"\");\n"
assert s.count(a) == 1
s = s.replace(a, "  const handleNewSession = useCallback(() => {\n    void navigateToConversation;\n", 1)'

plant "UI56-F1" "a first message with no conversation open is never sent" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "    void send(queued.text);"
assert s.count(a) == 1
s = s.replace(a, "    void queued.text;", 1)'

plant "UI56-E1" "an ended conversation keeps its composer" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "      ) : isEnded ? null : ("
assert s.count(a) == 1
s = s.replace(a, "      ) : false ? null : (", 1)'

plant "UI56-P1" "the page logs the student's message" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "    if (!text) return;\n    setDraft(\"\");"
assert s.count(a) == 1
s = s.replace(a, "    if (!text) return;\n    console.info(\"lisa send\", text);\n    setDraft(\"\");", 1)'

plant "UI56-L1" "the map is ignored: a locked student gets the conversation (and its tutor requests)" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  if (tutor?.access === \"locked\") return <LisaLocked reason={tutor.reason} />;"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "UI56-L2" "the lock reason is ignored: under 13 gets the plan pitch" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  if (tutor?.access === \"locked\") return <LisaLocked reason={tutor.reason} />;"
assert s.count(a) == 1
s = s.replace(a, "  if (tutor?.access === \"locked\") return <LisaLocked reason=\"plan\" />;", 1)'

plant "UI56-L3" "Unlock LISA opens the age message instead of the plans modal" \
  "$T56 tests/ci/feedback-ux.contract.test.ts" \
  "client/src/pages/chat.tsx" \
  'a = "upgrade.open(\"tutor_access\", \"plan\")"
assert s.count(a) == 1
s = s.replace(a, "upgrade.open(\"tutor_access\", \"age\")", 1)'

plant "UI56-L4" "the age card shows the plan body" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  const copy = UPGRADE_MODAL_COPY.tutor_access[reason];"
assert s.count(a) == 1
s = s.replace(a, "  const copy = UPGRADE_MODAL_COPY.tutor_access.plan;", 1)'

plant "UI56-L5" "the age card offers Unlock LISA" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "        {reason === \"plan\" ? ("
assert s.count(a) == 1
s = s.replace(a, "        {true ? (", 1)'

plant "UI56-W1" "a server refusal no longer draws the locked state (W4-11)" \
  "client/src/pages/chat.upgrade.contract.test.tsx tests/ci/feedback-ux.contract.test.ts" \
  "client/src/pages/chat.tsx" \
  'a = "  if (denied) return <LisaLocked reason=\"plan\" />;"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# ── QA 2026-10-07 (LISA): Send pending (5), Show LISA on a phone (8), New session (9), crisis
# titles (item 1, UI part), the empty prompt and the picked session in view (15) ───────────
TQA_PANEL="client/src/components/tutor/ScopedTutorPanel.contract.test.tsx"
TQA_RUNNER="client/src/components/practice/CanonicalPracticePage.runner.test.tsx"

# Re-pointed 2026-10-23 (ruling 4 on #1300): the composer's one Send button now takes its
# variant, size and label from `iconSend` (the outline icon in the panel, the labelled button on
# /chat), so the anchor follows the new spelling of the same line.
plant "QA5-L1" "Send reads Send, not Sending…, while a message is on its way" \
  "$T56 $TQA_PANEL" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "  const sendLabel = pending ? LISA_SEND_PENDING_LABEL : \"Send\";"
assert s.count(a) == 1
s = s.replace(a, "  const sendLabel = \"Send\";", 1)'

plant "QA5-O1" "a pending Send is faded like an unavailable one (the Button's disabled fade)" \
  "$T56" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "\"disabled:cursor-progress disabled:opacity-100\""
assert s.count(a) == 1
s = s.replace(a, "\"disabled:cursor-progress\"", 1)'

plant "QA5-F1" "a first message (no conversation open) is not pending while its conversation is created" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  const composerPending = isThinking || firstMessage !== null;"
assert s.count(a) == 1
s = s.replace(a, "  const composerPending = isThinking;", 1)'

# Re-pointed 2026-10-22 (owner brief "LISA chat dock", #1300): the panel's body moved verbatim from
# ScopedTutorPanel into TutorConversationBody (drawn by the phone panel and the chat dock), so
# this plant now mutates the body's copy of the same line.
plant "QA5-P1" "the panel thread draws Send enabled before it sends the first message" \
  "$TQA_PANEL" \
  "client/src/components/tutor/TutorConversationBody.tsx" \
  'a = "pending={isThinking || firstAwaiting}"
assert s.count(a) == 1
s = s.replace(a, "pending={isThinking}", 1)'

# Re-pointed 2026-10-22 (owner brief "LISA chat dock", #1300): the panel's body moved verbatim from
# ScopedTutorPanel into TutorConversationBody (drawn by the phone panel and the chat dock), so
# this plant now mutates the body's copy of the same line.
plant "QA5-P2" "the panel opener is not pending while the conversation is created" \
  "$TQA_PANEL" \
  "client/src/components/tutor/TutorConversationBody.tsx" \
  'a = "pending={!!pendingMessage}"
assert s.count(a) == 1
s = s.replace(a, "pending={false}", 1)'

plant "QA8-R1" "the panel ignores revealOnOpen (Show LISA on a phone stays out of view)" \
  "$TQA_PANEL" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "    if (!revealOnOpen || !el) return;"
assert s.count(a) == 1
s = s.replace(a, "    return;", 1)'

plant "QA8-R4" "the panel reveals itself whenever it mounts (LISA on load scrolls the runner)" \
  "$TQA_PANEL" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "    if (!revealOnOpen || !el) return;"
assert s.count(a) == 1
s = s.replace(a, "    if (!el) return;", 1)'

plant "QA8-R2" "the reveal is one scroll on mount (stops short of a runner still laying out)" \
  "$TQA_PANEL" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "      if (frames < 30 && (frames < 10 || !settled))"
assert s.count(a) == 1
s = s.replace(a, "      if (false)", 1)'

plant "QA8-R3" "the reveal keeps chasing after the student scrolls" \
  "$TQA_PANEL" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "      if (stopped) return;\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# Re-pointed 2026-10-22 (#1300): the panel is the phone's alone now (from 768px up LISA is the
# chat dock), so the reveal no longer needs the side-by-side check.
plant "QA8-W1" "the runner never tells the panel it was opened" \
  "$TQA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "revealOnOpen={tutorOpenedForItem === sessionItemId}"
assert s.count(a) == 1
s = s.replace(a, "revealOnOpen={false}", 1)'

# Re-pointed 2026-10-08 (QA2-D): side by side the toggle no longer records an opening (only the
# phone layout's tap does), so dropping the layout check alone changed nothing; the plant now
# tells a side-by-side panel to reveal itself outright.
# Replaced 2026-10-22 (owner brief "LISA chat dock", #1300): the side-by-side panel this guarded
# ("side by side, Show LISA scrolls nothing") is removed by the brief; from 768px up LISA is the
# chat dock. The equivalent rule on the new code: from 768px up the scrolling panel is never
# reachable (and so can never scroll the runner): its only way in, the bar's Show LISA toggle, is
# not drawn there. (Dropping the panel's own phone check is unreachable without that toggle, so it
# changed nothing: observed green, 2026-10-22.) On a phone it still opens only on a tap.
plant "QA8-W2" "from 768px up the bar's Show LISA (the stacked panel's way in) is drawn again" \
  "$TQA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "{canAskTutor && isPhoneWidth && sessionItemId ? ("
assert s.count(a) == 1
s = s.replace(a, "{canAskTutor && sessionItemId ? (", 1)'

plant "QA9-N2" "New session creates a conversation again (blank sessions)" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  const handleNewSession = useCallback(() => {\n    navigateToConversation(\"\");\n  }, [navigateToConversation]);"
assert s.count(a) == 1
s = s.replace(a, "  const handleNewSession = useCallback(() => {\n    createConversation.mutate({ entry_mode: \"general\", source_surface: \"dashboard\" }, { onSuccess: (c) => navigateToConversation(c.conversation_id) });\n  }, [createConversation, navigateToConversation]);", 1)'

# QA 2026-10-07 item 1 (register §8 F-78): a crisis turn whose pause write failed shows the
# Support card from the send response's crisis_category, with no paused bar.
plant "QA1-C1" "the Support card needs crisis_paused again (a failed pause write shows only text)" \
  "$T56" \
  "client/src/hooks/useTutorTurn.ts" \
  'a = "        if (response.response.crisis_category) {"
assert s.count(a) == 1
s = s.replace(a, "        if (response.crisis_paused && response.response.crisis_category) {", 1)'

# Re-pointed 2026-10-23 (F-91, ruling 1 on #1300): the read-only note for a question's
# conversation now comes first, so the paused bar's condition is the second branch.
plant "QA1-C2" "the paused bar (Continue with LISA) shows for an un-paused crisis card" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "      ) : showPausedBar || isPaused ? ("
assert s.count(a) == 1
s = s.replace(a, "      ) : showCrisisCard || isPaused ? (", 1)'

plant "QA9-K1" "a retried first message makes a fresh idempotency key (a second conversation)" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "    const idempotencyKey = firstCreateKeyRef.current ?? crypto.randomUUID();"
assert s.count(a) == 1
s = s.replace(a, "    const idempotencyKey = crypto.randomUUID();", 1)'

plant "QAT-D1" "a flagged conversation is shown under its own (crisis) title" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  return flagged ? NEUTRAL_TITLE : title;"
assert s.count(a) == 1
s = s.replace(a, "  return title;", 1)'

plant "QAT-L1" "the history ignores crisis_flagged" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "{displayTitle(conv.title, conv.crisis_flagged)}"
assert s.count(a) == 1
s = s.replace(a, "{displayTitle(conv.title, false)}", 1)'

plant "QAT-H1" "the header fails open when the summary is not loaded" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  const headerFlagged = isPaused || (openSummary?.crisis_flagged ?? true);"
assert s.count(a) == 1
s = s.replace(a, "  const headerFlagged = isPaused || (openSummary?.crisis_flagged ?? false);", 1)'

plant "QAT-H2" "a paused conversation the list calls unflagged shows its own title" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "  const headerFlagged = isPaused || (openSummary?.crisis_flagged ?? true);"
assert s.count(a) == 1
s = s.replace(a, "  const headerFlagged = openSummary?.crisis_flagged ?? true;", 1)'

plant "QA15-E1" "an empty LISA column shows no prompt" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "          {showEmptyPrompt ? ("
assert s.count(a) == 1
s = s.replace(a, "          {false ? (", 1)'

plant "QA15-S1" "on a phone a picked session scrolls the log anchor, not the composer end" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "    isPhone ? threadEndRef : scrollAnchorRef,"
assert s.count(a) == 1
s = s.replace(a, "    scrollAnchorRef,", 1)'

plant "QA15-H1" "on desktop the history never brings the open session into view" \
  "$T56" \
  "client/src/pages/chat.tsx" \
  'a = "    if (isPhone || !activeListed) return;"
assert s.count(a) == 1
s = s.replace(a, "    return;", 1)'

# ── UI-57: Mastery (client/src/pages/mastery.test.tsx) ─────────────────────────────────

T57="client/src/pages/mastery.test.tsx"

plant "UI57-TL1" "/mastery put back on the light lock" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/mastery\": app(null, false, \"column\", null),"
assert s.count(a) == 1
s = s.replace(a, "  \"/mastery\": app(null, false),", 1)'

plant "UI57-O1" "sections drawn Reading & Writing first" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "const SECTIONS: readonly MasterySection[] = [\"M\", \"RW\"];"
assert s.count(a) == 1
s = s.replace(a, "const SECTIONS: readonly MasterySection[] = [\"RW\", \"M\"];", 1)'

plant "UI57-O2" "only served domains drawn (a domain with no row disappears)" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "{canonicalDomainNodes(served, [section]).map((node) => {"
assert s.count(a) == 1
s = s.replace(a, "{served.filter((d) => d.section === section).map((node) => {", 1)'

plant "UI57-L1" "a domain row shows a level the server did not send" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "        label={node.domain}\n        levelKey={node.levelKey}"
assert s.count(a) == 1
s = s.replace(a, "        label={node.domain}\n        levelKey={node.levelKey === \"unmeasured\" ? \"L0\" : node.levelKey}", 1)'

plant "UI57-L2" "a skill row shows a level the server did not send" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "          levelKey={skill.levelKey}"
assert s.count(a) == 1
s = s.replace(a, "          levelKey={skill.levelKey === \"unmeasured\" ? \"L0\" : skill.levelKey}", 1)'

plant "UI57-S1" "a domain lists every skill, not its own" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "  const rows = skillsForDomain(skills, section, domain);"
assert s.count(a) == 1
s = s.replace(a, "  const rows = [...skills];", 1)'

plant "UI57-P1" "a percentage beside each domain name" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "        label={node.domain}\n"
assert s.count(a) == 1
s = s.replace(a, "        label={`${node.domain} ${(node.level ?? 0) * 25}%`}\n", 1)'

plant "UI57-F1" "free asks for mastery anyway" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "  const enabled = access === \"granted\" && studentId.length > 0;"
assert s.count(a) == 1
s = s.replace(a, "  const enabled = studentId.length > 0;", 1)'

plant "UI57-F2" "the locked card opens the wrong feature's modal" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "upgrade.open(\"mastery_detail\", lockReason)"
assert s.count(a) == 1
s = s.replace(a, "upgrade.open(\"calendar_access\", lockReason)", 1)'

plant "UI57-W1" "a server 402 no longer draws the locked state" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "  const denied =\n    isMasteryDenial(domains.error) || isMasteryDenial(skills.error);"
assert s.count(a) == 1
s = s.replace(a, "  const denied = false;", 1)'

plant "UI57-C1" "the grid call to action shows whatever is measured" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "        {allUnmeasured ? ("
assert s.count(a) == 1
s = s.replace(a, "        {true ? (", 1)'

plant "UI57-E1" "an empty catalogue renders as an empty list" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "  if (rows.length === 0) {"
assert s.count(a) == 1
s = s.replace(a, "  if (false) {", 1)'

plant "UI57-E2" "a failed domains read shows the skeleton, not the notice" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "  } else if (domains.isError) {"
assert s.count(a) == 1
s = s.replace(a, "  } else if (false) {", 1)'

plant "UI57-B1" "the in-body Back button comes back" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "        title=\"Your mastery\"\n"
assert s.count(a) == 1
s = s.replace(a, "        title=\"Your mastery\"\n        actions={<Button variant=\"lyc-quiet\" onClick={() => window.history.back()}>Back</Button>}\n", 1)'

plant "UI57-D1" "the domain row never reports itself open" \
  "$T57 client/src/components/mastery/MasteryRow.test.tsx" \
  "client/src/components/mastery/MasteryRow.tsx" \
  'a = "        aria-expanded={disclosure.expanded}"
assert s.count(a) == 1
s = s.replace(a, "        aria-expanded={false}", 1)'

plant "UI57-D2" "the chevron does not turn when the list opens" \
  "client/src/components/mastery/MasteryRow.test.tsx" \
  "client/src/components/mastery/MasteryRow.tsx" \
  'a = "${disclosure.expanded ? \"rotate-180\" : \"\"}"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "UI57-D3" "the wide pill track back to 132px (the unmeasured pill overlaps the meter)" \
  "client/src/components/mastery/MasteryRow.test.tsx" \
  "client/src/components/mastery/MasteryRow.tsx" \
  'a = "      ? \"sm:grid-cols-[minmax(0,1fr)_176px_184px]\""
assert s.count(a) == 1
s = s.replace(a, "      ? \"sm:grid-cols-[minmax(0,1fr)_176px_132px]\"", 1)'

# OQ-58 (Karl, 2026-10-05): "Practise" → "Practice". Each plant brings the British form back.
plant "UI57-SP1" "the grid call to action back to 'Start practising'" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "<Link href=\"/practice\">Start practicing</Link>"
assert s.count(a) == 1
s = s.replace(a, "<Link href=\"/practice\">Start practising</Link>", 1)'

plant "UI57-SP2" "the opened domain's call to action back to 'Practise <domain>'" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "<Link href=\"/practice\">Practice {domain}</Link>"
assert s.count(a) == 1
s = s.replace(a, "<Link href=\"/practice\">Practise {domain}</Link>", 1)'

plant "UI57-SP3" "the British form anywhere else on the page (the absence assertion)" \
  "$T57" \
  "client/src/pages/mastery.tsx" \
  'a = "Levels move as you answer more questions."
assert s.count(a) == 1
s = s.replace(a, "Levels move as you keep practising.", 1)'

# ── UI-58: Settings, Help, Notifications, the plans page ──────────────────────────────────
# @spec [student-UI register UI-58; OQ-20, OQ-27, OQ-28 / F-54, OQ-26 / OQ-41, UI-S4, UI-S7 /
#        F-40, UI-S8, OQ-38, OQ-39, OQ-46, UI-44, UI-47, OQ-49] | @implemented [2026-10-03]
# Each plant edits one product line (anchors asserted unique) and must redden the named test.
# The name route's server plants live with its real-PG test (needs Postgres), not here.
T58="client/src/pages/settings.test.tsx"
H58="client/src/pages/help.test.tsx"

# Re-pointed 2026-10-09: OQ-27 (no Notifications section) is superseded by the owner ruling on
# #1166 item 2 (one "Daily question email" toggle), so the plant now drops the section.
plant "UI58-S1" "the Notifications section is dropped (owner ruling on #1166 item 2)" \
  "$T58" \
  "client/src/components/settings/settings-sections.ts" \
  'a = "  { id: \"notifications\", label: \"Notifications\" },\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "UI58-S2" "the ?tab= value is ignored" \
  "$T58" \
  "client/src/components/settings/settings-sections.ts" \
  'a = "  const tab = new URLSearchParams(search).get(\"tab\");"
assert s.count(a) == 1
s = s.replace(a, "  const tab: string | null = null;", 1)'

plant "UI58-S3" "the section is read once from the page URL, not the router (UI-44 limitation back)" \
  "$T58" \
  "client/src/pages/settings.tsx" \
  'a = "  const active = sectionFromSearch(search, viewer);"
assert s.count(a) == 1
s = s.replace(a, "  const active = sectionFromSearch(window.location.search, viewer);", 1)'

# SCL-223 (2026-10-09): the SAT dates always show; OQ-20 now governs the TARGET only, shown once
# calendar setup is complete. Re-pointed from `goal === null` (that branch no longer exists).
# Re-pointed 2026-10-13: ruling 1 (Karl, final brief v2) replaced OQ-20's "target only after
# calendar setup" with "the target score field, with 'Not sure yet', to every student", so the
# plant now hides the field and the test proves it shows without a calendar profile.
plant "UI58-P1" "ruling 1 inverted: the target field is hidden without a calendar profile" \
  "$T58" \
  "client/src/components/settings/ProfileSection.tsx" \
  'a = "        <TargetScorePicker\n          legend=\"Target score\""
b = "          data-testid=\"settings-target\"\n        />"
assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, "        {false && <TargetScorePicker\n          legend=\"Target score\"", 1)
s = s.replace(b, "          data-testid=\"settings-target\"\n        />}", 1)'

# SCL-223 (2026-10-09): the dates are now `target_exam_dates`, compared as a set of future dates.
plant "UI58-P2" "the goal save sends unchanged test dates too" \
  "$T58" \
  "client/src/components/settings/ProfileSection.tsx" \
  'a = "  if (dates.dates.join(\",\") !== savedDates.join(\",\")) {\n"
assert s.count(a) == 1
s = s.replace(a, "  if (true) {\n", 1)'

plant "UI58-P3" "the name save carries marketingOptIn (F-54)" \
  "$T58" \
  "client/src/lib/settings-api.ts" \
  'a = "  const body = profileNameUpdateRequestSchema.parse({ displayName });"
assert s.count(a) == 1
s = s.replace(a, "  const body = { displayName, marketingOptIn: false };", 1)'

plant "UI58-P4" "the name save goes to the onboarding route" \
  "$T58" \
  "client/src/lib/settings-api.ts" \
  'a = "export const PROFILE_NAME_PATH = \"/api/profile/name\" as const;"
assert s.count(a) == 1
s = s.replace(a, "export const PROFILE_NAME_PATH = \"/api/profile\" as const;", 1)'

plant "UI58-P5" "About you renders while UI-S8 holds" \
  "$T58" \
  "client/src/components/settings/ProfileSection.tsx" \
  'a = "      <SectionHeading id={headingId}>Profile</SectionHeading>"
assert s.count(a) == 1
s = s.replace(a, a + "\n      <h3>About you</h3>", 1)'

plant "UI58-A1" "Change password shows only for hasPassword true (null hidden, OQ-41)" \
  "$T58" \
  "client/src/hooks/useProfileQuery.ts" \
  'a = "  return hasPassword !== false;"
assert s.count(a) == 1
s = s.replace(a, "  return hasPassword === true;", 1)'

plant "UI58-A2" "Change password shows for a Google-only account (F-38)" \
  "$T58" \
  "client/src/hooks/useProfileQuery.ts" \
  'a = "  return hasPassword !== false;"
assert s.count(a) == 1
s = s.replace(a, "  return true;", 1)'

plant "UI58-A3" "the change is sent without the current password" \
  "$T58" \
  "client/src/lib/settings-api.ts" \
  'a = "  const body = changePasswordRequestSchema.parse(input);"
assert s.count(a) == 1
s = s.replace(a, "  const body = { new_password: input.new_password };", 1)'

plant "UI58-A4" "Update password is enabled with no current password" \
  "$T58" \
  "client/src/components/settings/AccountSection.tsx" \
  'a = "          disabled={mutation.isPending || current.length === 0}"
assert s.count(a) == 1
s = s.replace(a, "          disabled={mutation.isPending}", 1)'

plant "UI58-A5" "a server-worded refusal shows generic copy" \
  "$T58" \
  "client/src/lib/settings-api.ts" \
  'a = "  if (isApiError(error) && error.code && SERVER_WORDED_CODES.has(error.code)) {"
assert s.count(a) == 1
s = s.replace(a, "  if (false) {", 1)'

plant "UI58-A6" "the Delete account box confirms without the typed phrase" \
  "$T58" \
  "client/src/components/account-deletion/DeleteAccountCard.tsx" \
  'a = "  const confirmed = isConfirmed(confirmText);\n  return (\n"
assert s.count(a) == 1
s = s.replace(a, "  const confirmed = confirmText.length >= 0;\n  return (\n", 1)'

plant "UI58-B1" "a guardian-managed plan shows Manage billing (F-40)" \
  "$T58" \
  "client/src/components/settings/BillingSection.tsx" \
  'a = "  if (status.managedBy === \"guardian\") return \"guardian\";"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "UI58-B2" "a free student is shown the self-paid state" \
  "$T58" \
  "client/src/components/settings/BillingSection.tsx" \
  'a = "  if (status.effectiveAccess || status.needsPaymentUpdate) return \"self\";"
assert s.count(a) == 1
s = s.replace(a, "  return \"self\";", 1)'

plant "UI58-B3" "Manage billing never asks the portal route" \
  "$T58" \
  "client/src/components/settings/BillingSection.tsx" \
  'a = "          onClick={() => portal.open()}"
assert s.count(a) == 1
s = s.replace(a, "          onClick={() => undefined}", 1)'

# OQ-61 (e): the free box shows the approved Help FAQ wording from `@/lib/plan-copy`. Each plant
# puts one line back to the Settings prototype's variant, the drift the shared constants prevent.
# Re-pointed 2026-10-08 (W6 UI-64, OQ-68 (d)): the free sentence is built from the served limit
# (`planFreeIncludes(freeDailyLimit)`); same drift, planted at the new call site.
plant "UI58-B4" "the Billing free box's free line drifts from the approved wording" \
  "$T58" \
  "client/src/components/settings/BillingSection.tsx" \
  'a = "        {planFreeIncludes(freeDailyLimit)}\n"
assert s.count(a) == 1
s = s.replace(a, "        The diagnostic, your projected score, {freeDailyLimit} practice questions a day and unlimited review.\n", 1)'

plant "UI58-B5" "the Billing free box's paid line drifts from the approved wording" \
  "$T58" \
  "client/src/components/settings/BillingSection.tsx" \
  'a = "        {PLAN_PAID_ADDS}\n"
assert s.count(a) == 1
s = s.replace(a, "        Paid plans add a study calendar, mastery for every domain and skill, full-length tests and LISA.\n", 1)'

plant "UI58-G1" "the guardian sentence goes back to the pre-ruling words (OQ-38)" \
  "$T58 $H58" \
  "client/src/lib/guardian-visibility-copy.ts" \
  'a = "\"A guardian can see your progress: mastery, test scores, your study plan and your projected score. They never see your answers or your conversations with LISA.\""
assert s.count(a) == 1
s = s.replace(a, "\"A guardian can see your mastery and your test scores. They never see your answers or your conversations with LISA.\"", 1)'

plant "UI58-G2" "no link reads as 'Your guardians'" \
  "$T58" \
  "client/src/components/student/StudentGuardiansPanel.tsx" \
  'a = "{noneLinked ? \"No guardian linked\" : \"Your guardians\"}"
assert s.count(a) == 1
s = s.replace(a, "{\"Your guardians\"}", 1)'

plant "UI58-G3" "Get a new code never asks the regenerate route" \
  "$T58 client/src/components/student" \
  "client/src/components/student/StudentLinkCodePanel.tsx" \
  'a = "              onClick={() => regenerate.mutate()}"
assert s.count(a) == 1
s = s.replace(a, "              onClick={() => undefined}", 1)'

plant "UI58-T1" "the theme choice is not saved on the device" \
  "$T58" \
  "client/src/components/settings/AppearanceSection.tsx" \
  'a = "    saveThemePreference(deviceStorage(), next);\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "UI58-T2" "the theme choice is not applied to the page" \
  "$T58" \
  "client/src/components/settings/AppearanceSection.tsx" \
  'a = "      resolveTheme(next, systemPrefersDark(window)),"
assert s.count(a) == 1
s = s.replace(a, "      \"light\",", 1)'

plant "UI58-T3" "the timed module follows the dark choice" \
  "$T58" \
  "client/src/lib/route-shells.ts" \
  'a = "    themeLock: timed ? \"light\" : themeLock,"
assert s.count(a) == 1
s = s.replace(a, "    themeLock: timed ? null : themeLock,", 1)'

plant "UI58-R1" "Settings stays pinned light (OQ-49)" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/profile\": app(null, true, \"column\", null),"
assert s.count(a) == 1
s = s.replace(a, "  \"/profile\": app(null, true),", 1)'

plant "UI58-R2" "Help loses the footer" \
  "client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/help\": app(null, true, \"column\", null),"
assert s.count(a) == 1
s = s.replace(a, "  \"/help\": app(null, false, \"column\", null),", 1)'

plant "UI58-H1" "HELP_PATH back on the legal hub (OQ-46)" \
  "$H58" \
  "client/src/components/layout/LegalFooter.tsx" \
  'a = "export const HELP_PATH = \"/help\";"
assert s.count(a) == 1
s = s.replace(a, "export const HELP_PATH = \"/legal\";", 1)'

# Re-pointed 2026-10-08 (W6 UI-64, OQ-68 (d)): the free sentence is built from the served limit
# (`planFreeIncludes(freeDailyLimit)`); same drift, planted at the new call site.
plant "UI58-H2" "an approved answer is reworded" \
  "$H58" \
  "client/src/lib/plan-copy.ts" \
  'a = "${practice} and unlimited review."
assert s.count(a) == 1
s = s.replace(a, "${practice} and review.", 1)'

plant "UI58-H3" "a question is dropped (six, not seven)" \
  "$H58" \
  "client/src/pages/help.tsx" \
  'a = "    q: \"How do I delete my account?\","
assert s.count(a) == 1
i = s.index(a)
start = s.rindex("  {\n", 0, i)
end = s.index("  },\n", i) + len("  },\n")
s = s[:start] + s[end:]'

plant "UI58-H4" "Contact support leaves the support address" \
  "$H58" \
  "client/src/pages/help.tsx" \
  'a = "          href={`mailto:${SUPPORT_EMAIL}`}"
assert s.count(a) == 1
s = s.replace(a, "          href=\"/legal\"", 1)'

plant "UI58-H5" "Trust and Safety points at /trust (OQ-39 a)" \
  "$H58" \
  "client/src/pages/help.tsx" \
  'a = "  { label: \"Trust and Safety\", href: \"/legal/trust-and-safety\" },"
assert s.count(a) == 1
s = s.replace(a, "  { label: \"Trust and Safety\", href: \"/trust\" },", 1)'

plant "UI58-H6" "every question starts closed" \
  "$H58" \
  "client/src/pages/help.tsx" \
  'a = "  const [open, setOpen] = useState<number>(0);"
assert s.count(a) == 1
s = s.replace(a, "  const [open, setOpen] = useState<number>(-1);", 1)'

plant "UI58-U1" "the plans page's in-body back link returns (UI-41)" \
  "client/src/pages/upgrade.page.test.tsx" \
  "client/src/pages/upgrade.tsx" \
  'a = "      <PageHeader\n        eyebrow=\"Membership\""
assert s.count(a) == 1
s = s.replace(a, "      <a href=\"/dashboard\">Back to Dashboard</a>\n" + a, 1)'

plant "UI58-U2" "every plan button is filled (DESIGN.md §1 one primary)" \
  "client/src/pages/upgrade.page.test.tsx" \
  "client/src/pages/upgrade.tsx" \
  'a = "                variant={isEmphasised ? \"lyc-primary\" : \"lyc-outline\"}"
assert s.count(a) == 1
s = s.replace(a, "                variant=\"lyc-primary\"", 1)'

# OQ-59 (h) (Karl, 2026-10-05): /upgrade's plan copy is the Help FAQ's free/paid wording, from one
# source (client/src/lib/plan-copy.ts); the projection reads as free.
plant "UI58-U3" "the shipped 'One secure checkout flow' description comes back" \
  "client/src/pages/upgrade.page.test.tsx" \
  "client/src/pages/upgrade.tsx" \
  'a = "        description={PLAN_PAID_ADDS}"
assert s.count(a) == 1
s = s.replace(a, "        description=\"One secure checkout flow for monthly, quarterly, and yearly subscriptions.\"", 1)'

plant "UI58-U4" "the free line replaced by the shipped 'projection access' bullet" \
  "client/src/pages/upgrade.page.test.tsx" \
  "client/src/pages/upgrade.tsx" \
  'a = "        {planFreeIncludes(freeDailyLimit)}"
assert s.count(a) == 1
s = s.replace(a, "        Full KPI + mastery + projection access", 1)'

plant "UI58-U5" "a card lists the projection as paid again" \
  "client/src/pages/upgrade.page.test.tsx" \
  "client/src/pages/upgrade.tsx" \
  'a = "                {plan.intervalLabel}\n"
assert s.count(a) == 1
s = s.replace(a, "                {plan.intervalLabel} · Full KPI + mastery + projection access\n", 1)'

# Re-pointed 2026-10-08 (W6 UI-64, OQ-68 (d)): the free sentence is built from the served limit
# (`planFreeIncludes(freeDailyLimit)`); same drift, planted at the new call site.
# Re-pointed 2026-10-13: the free sentence names the diagnostic as "Find your blind spots"
# (final brief v2 §7) through BLIND_SPOTS_NAME.
plant "UI58-U6" "the shared free sentence drops the projection" \
  "client/src/pages/upgrade.page.test.tsx client/src/pages/help.test.tsx" \
  "client/src/lib/plan-copy.ts" \
  'a = "${BLIND_SPOTS_NAME}, your projected score, ${practice}"
assert s.count(a) == 1
s = s.replace(a, "${BLIND_SPOTS_NAME}, ${practice}", 1)'

plant "UI58-U7" "the Help FAQ drifts from the shared plan copy" \
  "client/src/pages/upgrade.page.test.tsx" \
  "client/src/pages/help.tsx" \
  'a = "      a: `${planFreeIncludes(freeDailyLimit)} ${PLAN_PAID_ADDS}`,"
assert s.count(a) == 1
s = s.replace(a, "      a: `${planFreeIncludes(freeDailyLimit)} Paid plans add more.`,", 1)'

plant "UI58-N1" "a notification's time drops to 12px" \
  "client/src/pages/notifications.test.tsx" \
  "client/src/pages/notifications.tsx" \
  'a = "            className=\"whitespace-nowrap text-lyc-body text-lyc-muted\""
assert s.count(a) == 1
s = s.replace(a, "            className=\"whitespace-nowrap text-xs text-lyc-muted\"", 1)'

# ── UI-59 — the bare-card pages on the student tokens ─────────────────────────────────
# @spec [student-UI register UI-59, UI-3A; DESIGN.md §1, §2 "Bare card"] | @implemented [2026-10-03]
# Each plant takes one bare page (or a primitive only the bare pages use in its lyc variant) off
# what bare-pages.ui59.test.tsx asserts: one Bare card following the device theme, one filled
# primary, labels / autocomplete / alert announcements kept, nothing below 14px, student tokens
# only, the 404's way home.
B59="client/src/pages/bare-pages.ui59.test.tsx"

plant "UI59-L1" "the bare routes go back on the light lock (OQ-49)" \
  "$B59 client/src/lib/route-shells.test.tsx" \
  "client/src/lib/route-shells.ts" \
  'a = "const BARE: BareShellSpec = { shell: \"bare\", themeLock: null };"
assert s.count(a) == 1
s = s.replace(a, "const BARE: BareShellSpec = { shell: \"bare\", themeLock: \"light\" };", 1)'

plant "UI59-L2" "the error screen is pinned light again" \
  "$B59" \
  "client/src/App.tsx" \
  'a = "      return (\n        <BareCard>\n          <div\n            className=\"flex flex-col items-center\"\n            data-testid=\"error-screen\""
assert s.count(a) == 1
s = s.replace(a, a.replace("<BareCard>", "<BareCard themeLock=\"light\">"), 1)'

# Re-pointed 2026-10-05 (merge of PR 1069): the screen is lazy since SEO F8, so the card now wraps
# a Suspense; the anchor follows it.
plant "UI59-L3" "the pending-deletion screen is pinned light again" \
  "$B59" \
  "client/src/App.tsx" \
  'a = "      <BareCard>\n        <Suspense fallback={null}>"
assert s.count(a) == 1
s = s.replace(a, a.replace("<BareCard>", "<BareCard themeLock=\"light\">"), 1)'

plant "UI59-E1" "the error screen's Reload Page is not the student filled action" \
  "$B59" \
  "client/src/App.tsx" \
  'a = "              variant=\"lyc-primary\"\n              onClick={() => window.location.reload()}"
assert s.count(a) == 1
s = s.replace(a, a.replace("lyc-primary", "default"), 1)'

# Re-pointed 2026-10-05 (merge of PR 1069): the 404 is the SEO page (main F6/F2, owner choice),
# so the three 404 plants guard what that page promises: its link home, its heading, and no
# developer line.
# Re-pointed 2026-10-08 (QA2-E): the page's copy moved into BareCardHeader props and its way out
# into one choice per viewer; N1 now plants the signed-out way out (the homepage).
plant "UI59-N1" "the 404's way home no longer goes home (signed out)" \
  "$B59" \
  "client/src/pages/not-found.tsx" \
  'a = "? { href: \"/\", label: \"Go to the homepage\" }"
assert s.count(a) == 1
s = s.replace(a, "? { href: \"/dashboard\", label: \"Go to the homepage\" }", 1)'

plant "UI59-N2" "the 404's heading reverts to the developer-style 404 Page Not Found" \
  "$B59" \
  "client/src/pages/not-found.tsx" \
  'a = "        title=\"Page not found\"\n"
assert s.count(a) == 1
s = s.replace(a, "        title=\"404 Page Not Found\"\n", 1)'

plant "UI59-N3" "the developer line returns to the 404" \
  "$B59" \
  "client/src/pages/not-found.tsx" \
  'a = "        description=\"Sorry, we couldn"
assert s.count(a) == 1
s = s.replace(a, "        description=\"Did you forget to add the page to the router? Sorry, we couldn", 1)'

# SCL-222 (owner ruling 2026-10-09): "Continue with Google" is now the one filled action, so the
# two-primaries defect is the email Sign In button turning filled beside it.
plant "UI59-A1" "the email Sign In is filled (two primaries on sign in)" \
  "$B59" \
  "client/src/components/auth/SupabaseAuthForm.tsx" \
  'a = "                  variant=\"lyc-outline\"\n                  className=\"w-full\"\n                  disabled={isLoading}\n                  data-testid=\"button-signin\""
assert s.count(a) == 1
s = s.replace(a, a.replace("lyc-outline", "lyc-primary"), 1)'

plant "UI59-A2" "the sign-in email loses autocomplete=email" \
  "$B59" \
  "client/src/components/auth/SupabaseAuthForm.tsx" \
  'a = "                      data-testid=\"input-signin-email\"\n                      type=\"email\"\n                      autoComplete=\"email\""
assert s.count(a) == 1
s = s.replace(a, a.replace("autoComplete=\"email\"", "autoComplete=\"off\""), 1)'

plant "UI59-A3" "the sign-up name loses autocomplete=name" \
  "$B59" \
  "client/src/components/auth/SupabaseAuthForm.tsx" \
  'a = "                      autoComplete=\"name\""
assert s.count(a) == 1
s = s.replace(a, "                      autoComplete=\"off\"", 1)'

plant "UI59-A4" "the AS-3 redirect error is no longer an alert" \
  "$B59" \
  "client/src/pages/login.tsx" \
  'a = "          tone=\"danger\""
assert s.count(a) == 1
s = s.replace(a, "          tone=\"warning\"", 1)'

plant "UI59-A5" "the password rules drop to 12px" \
  "$B59" \
  "client/src/components/auth/PasswordField.tsx" \
  'a = "className=\"m-0 flex list-none flex-col gap-1 p-0 text-lyc-meta-lg\""
assert s.count(a) == 1
s = s.replace(a, "className=\"m-0 flex list-none flex-col gap-1 p-0 text-xs\"", 1)'

plant "UI59-A6" "the show/hide toggle leaves the student tokens" \
  "$B59" \
  "client/src/components/auth/PasswordField.tsx" \
  'a = "rounded-md text-lyc-muted hover:bg-lyc-hover"
assert s.count(a) == 1
s = s.replace(a, "rounded-md text-muted-foreground hover:bg-lyc-hover", 1)'

plant "UI59-P1" "the lyc input's placeholder leaves the student tokens" \
  "$B59" \
  "client/src/components/ui/input.tsx" \
  'a = "flex placeholder:text-lyc-muted"
assert s.count(a) == 1
s = s.replace(a, "flex placeholder:text-muted-foreground", 1)'

plant "UI59-P2" "the lyc checkbox leaves the student tokens" \
  "$B59" \
  "client/src/components/ui/checkbox.tsx" \
  'a = "h-5 w-5 rounded-sm border border-lyc-ink-strong"
assert s.count(a) == 1
s = s.replace(a, "h-5 w-5 rounded-sm border border-primary", 1)'

plant "UI59-P3" "the lyc select list portals without its .lyc root" \
  "$B59" \
  "client/src/components/ui/select.tsx" \
  'a = "  lyc: \"lyc rounded-md border border-lyc-rule bg-lyc-sheet text-lyc-ink\","
assert s.count(a) == 1
s = s.replace(a, "  lyc: \"rounded-md border border-lyc-rule bg-lyc-sheet text-lyc-ink\",", 1)'

plant "UI59-C1" "the role list falls back to the default select" \
  "$B59" \
  "client/src/pages/profile-complete.tsx" \
  'a = "<SelectContent variant=\"lyc\">"
assert s.count(a) == 1
s = s.replace(a, "<SelectContent>", 1)'

plant "UI59-C2" "a profile validation error is no longer an alert" \
  "$B59" \
  "client/src/pages/profile-complete.tsx" \
  'a = "            tone=\"danger\""
assert s.count(a) == 1
s = s.replace(a, "            tone=\"neutral\"", 1)'

# Re-pointed 2026-11-04, in the change that moved its target. The date of birth was one
# `<input type="date" autoComplete="bday">` on profile-complete.tsx until the three-field
# birthday input replaced it; this plant's anchor went with it, and the gate caught it as
# "PLANT DID NOT APPLY (anchor missed)". A dead plant reads exactly like a passing one
# (CLAUDE.md), so it is re-aimed at where the token lives now rather than deleted: the Year
# field of BirthdayFields, whose `bday-year` the same UI-59 test asserts.
plant "UI59-C3" "the date of birth loses autocomplete=bday-year" \
  "$B59" \
  "client/src/components/profile/BirthdayFields.tsx" \
  'a = "autoComplete=\"bday-year\""
assert s.count(a) == 1
s = s.replace(a, "autoComplete=\"off\"", 1)'

plant "UI59-U1" "the update-password refusal is no longer an alert" \
  "$B59" \
  "client/src/pages/update-password.tsx" \
  'a = "{error && <Notice tone=\"danger\" title={error} />}"
assert s.count(a) == 1
s = s.replace(a, "{error && <Notice tone=\"info\" title={error} />}", 1)'

plant "UI59-R1" "the recovered Sign in is not filled" \
  "$B59" \
  "client/src/pages/account-recover.tsx" \
  'a = "              variant: \"lyc-primary\","
assert s.count(a) == 1
s = s.replace(a, "              variant: \"lyc-outline\",", 1)'

plant "UI59-R2" "a raw hex colour on the recovery page" \
  "$B59" \
  "client/src/pages/account-recover.tsx" \
  'a = "const BODY = \"m-0 text-lyc-body text-lyc-ink\";"
assert s.count(a) == 1
s = s.replace(a, "const BODY = \"m-0 text-lyc-body text-[#1f2a33]\";", 1)'

plant "UI59-G1" "guardian-required's Sign out is filled" \
  "$B59" \
  "client/src/pages/guardian-required.tsx" \
  'a = "        variant=\"lyc-outline\""
assert s.count(a) == 1
s = s.replace(a, "        variant=\"lyc-primary\"", 1)'

plant "UI59-G2" "guardian-required's footnote leaves the student tokens" \
  "$B59" \
  "client/src/pages/guardian-required.tsx" \
  'a = "<p className=\"m-0 text-lyc-body text-lyc-muted\">"
assert s.count(a) == 1
s = s.replace(a, "<p className=\"m-0 text-sm text-muted-foreground\">", 1)'

plant "UI59-D1" "the pending-deletion Sign out is filled" \
  "$B59" \
  "client/src/components/account-deletion/PendingDeletionScreen.tsx" \
  'a = "          variant=\"lyc-quiet\""
assert s.count(a) == 1
s = s.replace(a, "          variant=\"lyc-primary\"", 1)'

plant "UI59-D2" "the pending-deletion screen draws its own full-screen frame" \
  "$B59" \
  "client/src/components/account-deletion/PendingDeletionScreen.tsx" \
  'a = "<div className=\"flex flex-col gap-6\" data-testid=\"pending-deletion\">"
assert s.count(a) == 1
s = s.replace(a, "<div className=\"flex min-h-screen flex-col gap-6\" data-testid=\"pending-deletion\">", 1)'

plant "UI59-D3" "the pending-deletion heading is not an H1" \
  "$B59" \
  "client/src/components/account-deletion/PendingDeletionScreen.tsx" \
  'a = "<BareCardHeader title=\"Your account is scheduled for deletion\" />"
assert s.count(a) == 1
s = s.replace(a, "<h2>Your account is scheduled for deletion</h2>", 1)'

# OQ-60 (e) (Karl, 2026-10-05): RequireRole's loader follows the device theme on Bare routes.
L60="client/src/components/auth/RequireRole.loader-theme.test.tsx"

# Re-pointed 2026-10-07 (QA item 5): RequireRole now renders RouteLoading, which takes the
# route's shell and lock from the table in layout/RouteSkeleton.tsx.
plant "UI59-RL1" "the route guard's loader pinned light on every route again" \
  "$L60" \
  "client/src/components/layout/RouteSkeleton.tsx" \
  'a = "  const spec = user?.role === \"guardian\" ? null : studentShellAt(location);"
assert s.count(a) == 1
s = s.replace(a, "  const spec = user?.role === \"guardian\" ? null : null;", 1)'

plant "UI59-RL2" "the skeleton drops the route's lock (a page pinned light loads dark)" \
  "$L60" \
  "client/src/components/layout/RouteSkeleton.tsx" \
  'a = "    \"data-theme-lock\": spec.themeLock ?? undefined,"
assert s.count(a) == 1
s = s.replace(a, "    \"data-theme-lock\": undefined,", 1)'

# OQ-60 (f) (Karl, 2026-10-05): tighter paragraph leading inside the Bare card only.
plant "UI59-CL1" "the card's paragraphs fall back to the global 1.75 leading" \
  "$B59" \
  "client/src/components/layout/BareCardShell.tsx" \
  'a = "          BARE_CARD_PROSE_LEADING,\n"
assert s.count(a) == 1
s = s.replace(a, "          undefined,\n", 1)'

plant "UI59-CL2" "the card leading at class specificity (it would override a meta line's own)" \
  "$B59" \
  "client/src/components/layout/BareCardShell.tsx" \
  'a = "\"[:where(&)_p]:leading-[1.55]\""
assert s.count(a) == 1
s = s.replace(a, "\"[&_p]:leading-[1.55]\"", 1)'

# ── F-69 — nothing positioned escapes the Focus shell's scroll area (2026-10-05) ─────────
# Owner ruling (Karl, 2026-10-05): fix in the shared Focus shell. The browser measurement
# (document vs viewport at 390x844) is the student harness's `expectFitsViewport`
# (docs/plans/student-ui/evidence/wave5/F-69.md); these pin the two classes it depends on.
plant "F69-S1" "the Focus shell's <main> is no longer a containing block" \
  "client/src/components/layout/FocusShell.test.tsx" \
  "client/src/components/layout/FocusShell.tsx" \
  'a = "className=\"relative min-h-0 flex-1 overflow-y-auto\""
assert s.count(a) == 1
s = s.replace(a, "className=\"min-h-0 flex-1 overflow-y-auto\"", 1)'

plant "F69-R1" "the choice's sr-only letter escapes its button" \
  "client/src/components/question-renderer.display-letters.test.tsx" \
  "client/src/components/question-renderer.tsx" \
  'a = "\"relative flex w-full items-center gap-4 rounded-lg px-5"
assert s.count(a) == 1
s = s.replace(a, "\"flex w-full items-center gap-4 rounded-lg px-5", 1)'

# ── Owner rulings (Karl, 2026-10-05): mobile tab bar, avatar menu, Full-Length naming ─────
# The later 2026-10-05 ruling (supersedes OQ-4, OQ-48 and the Full-Length part of OQ-62, and the
# earlier same-day ruling built in #1108): phone tabs Home, Review, Practice, Calendar, LISA; the
# avatar menu Settings, Help, Sign out (admins add Crisis review); Full-Length on neither phone
# surface, reached on a phone from a calendar block or Home's card; the desktop rail unchanged.
# FU-M1–M4 re-pointed from #1108's `inTabBar` flags to `TAB_BAR_KEYS` and the menu's `items`.
# The phone notice with "Continue anyway" stays, now one shared pre-start check (FU-N1–N8, FU-C1–C2,
# FU-H1–H3; OQ-63, below); every
# student-facing "Tests" label is "Full-Length" (FU-T1–T3).
T41_RAIL="client/src/components/layout/app-shell.rail.test.tsx"
T50_HOME="client/src/pages/lyceon-dashboard.test.tsx"

plant "FU-M1" "Full-Length back on the phone tab bar" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "  \"calendar\",\n  \"lisa\",\n] as const;"
assert s.count(a) == 1
s = s.replace(a, "  \"calendar\",\n  \"full-length\",\n  \"lisa\",\n] as const;", 1)'

plant "FU-M2" "the tab bar goes back to #1108's order (Practice before Review)" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "  \"review\",\n  \"practice\",\n"
assert s.count(a) == 1
s = s.replace(a, "  \"practice\",\n  \"review\",\n", 1)'

plant "FU-M3" "Full-Length back in the avatar menu (#1108's menu)" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "      items={\n        <>\n          <MenuLink\n            href={HELP_PATH}\n"
assert s.count(a) == 1
s = s.replace(a, "      items={\n        <>\n          <MenuLink href=\"/tests\" label=\"Full-Length\" testId=\"menu-full-length\" icon={CircleHelp} />\n          <MenuLink\n            href={HELP_PATH}\n", 1)'

plant "FU-M4" "Calendar off the phone tab bar" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "  \"practice\",\n  \"calendar\",\n"
assert s.count(a) == 1
s = s.replace(a, "  \"practice\",\n", 1)'

plant "FU-M5" "the tab bar takes the rail's order instead of its own" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "TAB_BAR_KEYS.map(railItem);"
assert s.count(a) == 1
s = s.replace(a, "RAIL_ITEMS.filter((i) => (TAB_BAR_KEYS as readonly string[]).includes(i.key));", 1)'

plant "FU-M6" "the admin menu loses Help" \
  "$T41_RAIL" \
  "client/src/components/layout/HeaderUserMenu.tsx" \
  'a = "        {items}\n"
assert s.count(a) == 1
s = s.replace(a, "        {isAdmin ? null : items}\n", 1)'

# F-70: the avatar dropdown follows the page theme (student tokens, the shell's theme lock).
# Re-pointed 2026-10-08 (QA2-H): the rail bell passes `tone="student"` too, so the anchor carries
# the menu's next prop (`side=`), which only the avatar menu has.
plant "F70-1" "the App shell's menu back on the app-wide tone (outside any .lyc root)" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "      tone=\"student\"\n      side="
assert s.count(a) == 1
s = s.replace(a, "      side=", 1)'

plant "F70-2" "the menu ignores the shell's light lock" \
  "$T41_RAIL" \
  "client/src/components/layout/HeaderUserMenu.tsx" \
  'a = "portalThemeLock: themeLock }"
assert s.count(a) == 1
s = s.replace(a, "portalThemeLock: null }", 1)'

plant "F70-3" "the student menu panel drawn with the app-wide light tokens" \
  "$T41_RAIL" \
  "client/src/components/layout/HeaderUserMenu.tsx" \
  'a = "    content: \"w-56 border-lyc-rule bg-lyc-sheet text-lyc-ink\","
assert s.count(a) == 1
s = s.replace(a, "    content: \"w-56 bg-background border-border\",", 1)'

plant "F70-4" "student menu items take the app-wide accent on focus" \
  "$T41_RAIL" \
  "client/src/components/layout/HeaderUserMenu.tsx" \
  'a = "  \"text-lyc-ink focus:bg-lyc-hover focus:text-lyc-ink-strong\";"
assert s.count(a) == 1
s = s.replace(a, "  \"text-lyc-ink focus:bg-accent focus:text-lyc-ink-strong\";", 1)'

# Home's "Start a full-length test" card (the ruling's item 4) was removed by final brief v2 §4
# (Karl, 2026-10-13), and HC-1..HC-8 with it. The card staying gone is planted in
# scripts/ci/getting-started.mutations.sh (G17).

# OQ-63 (owner ruling, Karl, 2026-10-05): "show it for every full-length start on a phone,
# including calendar-launched starts. One shared pre-start check, same \"Continue anyway\"."
# FU-N1/N2 re-pointed from the Full-Length home's page-gating notice (`held`, `setContinued`) to
# the shared check, `useFullLengthPhonePrecheck.tsx`, which every full-length start now calls.
PRECHECK="client/src/features/exam/lib/useFullLengthPhonePrecheck.tsx"

plant "FU-N1" "the shared check never asks on a phone" \
  "$T54_HOME" \
  "$PRECHECK" \
  'a = "    (): boolean => phone && !readPhoneNoticeContinued(),"
assert s.count(a) == 1
s = s.replace(a, "    (): boolean => false,", 1)'

plant "FU-N2" "the notice blocks: Continue anyway does not perform the start" \
  "$T54_HOME" \
  "$PRECHECK" \
  'a = "    proceed?.();\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "FU-N3" "the notice drifts from the ruling's words" \
  "$T54_HOME" \
  "client/src/features/exam/lib/phone-notice.ts" \
  'a = "  \"Full-length tests are built for a laptop or tablet, like test day.\";"
assert s.count(a) == 1
s = s.replace(a, "  \"Full-length tests work best on a laptop or tablet.\";", 1)'

plant "FU-T1" "the Full-Length home's title goes back to the old label" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "        title=\"Full-Length\""
assert s.count(a) == 1
s = s.replace(a, "        title=\"Full-length practice tests\"", 1)'

plant "FU-T2" "the exam load error's way out says tests" \
  "$T54_REPORT" \
  "client/src/features/exam/components/ExamStatus.tsx" \
  'a = "              Back to Full-Length"
assert s.count(a) == 1
s = s.replace(a, "              Back to tests", 1)'

plant "FU-T3" "the unscored attempt points back to Tests" \
  "$T54_REPORT" \
  "client/src/features/exam/pages/ExamReportPage.tsx" \
  'a = "You can start a new attempt from Full-Length."
assert s.count(a) == 1
s = s.replace(a, "You can start a new attempt from Tests.", 1)'

# ── Form names (owner ruling, Karl, 2026-10-05) ──────────────────────────────────────
# "Form names: display \"Full-Length Test 1/2/3\" in student UI as a display mapping only. Do
# not rename test_forms rows (forms are immutable)." Each plant drops `displayFormName` at one
# student surface, so the stored "Practice Test N" reaches the page again.
plant "FN-1" "the Full-Length home's rows show the stored form name" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "  const name = displayFormName(row.form.name);"
assert s.count(a) == 1
s = s.replace(a, "  const name = row.form.name;", 1)'

plant "FN-2" "the Full-Length home's score history shows the stored form name" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "                  {displayFormName(row.test_form_name)}"
assert s.count(a) == 1
s = s.replace(a, "                  {row.test_form_name}", 1)'

plant "FN-3" "the report top bar shows the stored form name" \
  "$T54_REPORT" \
  "client/src/features/exam/pages/ExamReportPage.tsx" \
  'a = "            {displayFormName(payload.test_form_name)} report"
assert s.count(a) == 1
s = s.replace(a, "            {payload.test_form_name} report", 1)'

plant "FN-4" "the review picker's full-length row shows the stored form name" \
  "client/src/pages/review.test.tsx client/src/lib/review-session-picker.test.ts" \
  "client/src/lib/review-session-picker.ts" \
  'a = "    return displayFormName(bag.test_form_name);"
assert s.count(a) == 1
s = s.replace(a, "    return bag.test_form_name;", 1)'

plant "FN-5" "Home's in-progress test row shows the stored form name" \
  "client/src/pages/lyceon-dashboard.test.tsx" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "              title: displayFormName(f.name),"
assert s.count(a) == 1
s = s.replace(a, "              title: f.name,", 1)'

plant "FN-6" "the calendar's form picker shows the stored form name" \
  "client/src/features/calendar/components/FullLengthFields.wording.test.tsx" \
  "client/src/features/calendar/components/FullLengthFields.tsx" \
  'a = "              {displayFormName(form.name)}"
assert s.count(a) == 1
s = s.replace(a, "              {form.name}", 1)'

plant "FN-7" "the mapping forgets the seed's 'Full-Length Practice Test N' shape" \
  "packages/shared/src/__tests__/exam-form-display.test.ts $T54_HOME" \
  "packages/shared/src/exam-form-display.ts" \
  'a = "const STORED_FORM_NAME = /^(?:Full-Length )?Practice Test ([0-9]+)$/;"
assert s.count(a) == 1
s = s.replace(a, "const STORED_FORM_NAME = /^Practice Test ([0-9]+)$/;", 1)'

plant "FU-N4" "the Full-Length home's Start skips the shared check" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "        onClick={() => precheck.run(() => void start())}"
assert s.count(a) == 1
s = s.replace(a, "        onClick={() => void start()}", 1)'

plant "FU-N5" "the Full-Length home's Resume skips the shared check" \
  "$T54_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "          onClick={precheck.onLinkClick(href)}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "FU-N6" "closing the notice performs the start anyway" \
  "$T54_HOME" \
  "$PRECHECK" \
  'a = "    if (next) return;\n    held.current = null;"
assert s.count(a) == 1
s = s.replace(a, "    if (next) return;\n    held.current?.();\n    held.current = null;", 1)'

plant "FU-N7" "Continue anyway is not remembered for the tab" \
  "$T54_HOME" \
  "$PRECHECK" \
  'a = "    rememberPhoneNoticeContinued();\n    const proceed"
assert s.count(a) == 1
s = s.replace(a, "    const proceed", 1)'

plant "FU-N8" "the exam session page asks the check itself" \
  "$T54_HOME" \
  "client/src/features/exam/pages/ExamSessionPage.tsx" \
  'i = s.index("\nimport ") + 1
s = s[:i] + "import { useFullLengthPhonePrecheck } from \"../lib/useFullLengthPhonePrecheck\";\nvoid useFullLengthPhonePrecheck;\n" + s[i:]'

# Re-pointed 2026-10-21 (#1277 Part A): the call now sits inside notify.confirm(...), two spaces deeper.
plant "FU-C1" "a calendar full-length block launches without the check" \
  "$T55" \
  "client/src/pages/calendar.tsx" \
  'a = "              blockType === \"full_length\"\n                ? precheck.run("
assert s.count(a) == 1
s = s.replace(a, "              false\n                ? precheck.run(", 1)'

plant "FU-C2" "every calendar block asks the check (practice too)" \
  "$T55" \
  "client/src/pages/calendar.tsx" \
  'a = "              blockType === \"full_length\"\n                ? precheck.run("
assert s.count(a) == 1
s = s.replace(a, "              true\n                ? precheck.run(", 1)'

plant "FU-C3" "the block sheet falls back under the phone tab bar (Start untappable at 390)" \
  "$T55" \
  "client/src/features/calendar/calendar-student.css" \
  'a = ".lyceon-calendar.lyc-cal .sheet {\n  z-index: 45;"
assert s.count(a) == 1
s = s.replace(a, ".lyceon-calendar.lyc-cal .sheet {\n  z-index: 9;", 1)'

# ── Codex audit finding 2 (owner ruling, Karl, 2026-10-05: "split it"): the student calendar
# draws with calendar-student.css alone; the legacy calendar.css is the guardian's. The page test
# walks the student page's import graph, so a re-import on the page or in a shared module it
# reaches (CalendarView) turns it red. ──

plant "UI55-SPLIT1" "the student calendar page imports the legacy calendar.css again" \
  "$T55" \
  "client/src/pages/calendar.tsx" \
  'a = "import \"@/features/calendar/calendar-student.css\";\n"
assert s.count(a) == 1
s = s.replace(a, "import \"@/features/calendar/calendar.css\";\n" + a, 1)'

plant "UI55-SPLIT2" "the shared CalendarView pulls calendar.css into the student tree" \
  "$T55" \
  "client/src/features/calendar/CalendarView.tsx" \
  'a = "import { WeekGrid } from \"./components/WeekGrid\";\n"
assert s.count(a) == 1
s = s.replace(a, "import \"./calendar.css\";\n" + a, 1)'

# ── Production QA 2026-10-07 item 11 (the student calendar). (a) the month view's first render is
# the whole month: Week → Month opens today's month, and that month is read ahead in week view. ──

plant "QA11-A1" "Week → Month opens the month of the week's Monday again (September on 1 October)" \
  "$T55" \
  "client/src/features/calendar/CalendarView.tsx" \
  'a = "                next === \"month\" && view === \"week\"\n                  ? monthCursorForWeek(cursor, today)\n                  : cursor,"
assert s.count(a) == 1
s = s.replace(a, "                cursor,", 1)'

plant "QA11-A2" "week view no longer reads the month ahead (the toggle draws the held-over week)" \
  "$T55" \
  "client/src/features/calendar/api/queries.ts" \
  'a = "              : [rangeForView(\"month\", monthCursorForWeek(cursor, today))]),"
assert s.count(a) == 1
s = s.replace(a, "              : []),", 1)'

# (b) the student's block sheet is a modal dialog: role, name, Close, Esc, focus in and back, Tab
# kept inside; the guardian's sheet (no `modal`) is unchanged.

plant "QA11-B1" "the student's block sheet loses its dialog role" \
  "$T55" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "              role: \"dialog\",\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA11-B2" "Esc no longer closes the block sheet" \
  "$T55" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "{ enabled: modal && open }"
assert s.count(a) == 1
s = s.replace(a, "{ enabled: false }", 1)'

plant "QA11-B3" "opening the block sheet leaves focus behind it" \
  "$T55" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "    closeRef.current?.focus();\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA11-B4" "closing the block sheet drops focus instead of returning it to the block" \
  "$T55" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "      if (opener !== null && opener.isConnected) opener.focus();\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA11-B5" "the block sheet has no Close button" \
  "$T55" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "          {modal ? (\n            <button\n              ref={closeRef}"
assert s.count(a) == 1
s = s.replace(a, "          {false ? (\n            <button\n              ref={closeRef}", 1)'

plant "QA11-B6" "the student calendar opens the non-modal sheet" \
  "$T55" \
  "client/src/features/calendar/CalendarView.tsx" \
  'a = "          modal={viewer === \"student\"}"
assert s.count(a) == 1
s = s.replace(a, "          modal={false}", 1)'

plant "QA11-B7" "the guardian's block sheet turns into the student's modal" \
  "client/src/features/calendar/components/BlockSheet.test.tsx" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "  modal = false,\n"
assert s.count(a) == 1
s = s.replace(a, "  modal = true,\n", 1)'

# (f) no "+ Add block" on the student's test day.

plant "QA11-F1" "the test day offers \"+ Add block\" again" \
  "$T55" \
  "client/src/features/calendar/components/WeekGrid.tsx" \
  'a = "      {onAddBlock !== undefined && date >= today && !isTestDay ? ("
assert s.count(a) == 1
s = s.replace(a, "      {onAddBlock !== undefined && date >= today ? (", 1)'

# (c) nothing runs past a block card's edge; (d) the header is laid out against the calendar
# column; (g) the projected range on one line. The layouts are measured in the browser by
# tests/e2e/student-calendar.spec.ts ("QA 2026-10-07 item 11 layout", 390–1440); these plants
# hold the page test's pins on the rules and wiring that layout depends on.

# Re-pointed by QA2-C (2026-10-08): the rule no longer lets a word break inside itself (Karl: "no
# mid-word breaks"), so the plant now puts that back and the page test's pin on it turns red.
plant "QA11-C1" "block-card text may break inside a word again (overflow-wrap: anywhere)" \
  "$T55" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "     fit whole now has a shorter form instead. */\n  overflow-wrap: normal;\n  word-break: normal;\n"
assert s.count(a) == 1
s = s.replace(a, "     fit whole now has a shorter form instead. */\n  overflow-wrap: anywhere;\n", 1)'

plant "QA11-C2" "the started tag neither drops under the title nor truncates" \
  "$T55" \
  "client/src/features/calendar/calendar-student.css" \
  'a = ".lyceon-calendar.lyc-cal .block .ttl {\n  flex-wrap: wrap;\n  min-width: 0;\n  row-gap: 2px;\n}\n.lyceon-calendar.lyc-cal .block .lock {\n  display: inline-block;\n  max-width: 100%;\n  min-width: 0;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n"
assert s.count(a) == 1
s = s.replace(a, ".lyceon-calendar.lyc-cal .block .lock {\n  white-space: nowrap;\n}\n", 1)'

plant "QA11-D1" "the header loses its size container (its layout falls back to the phone stack)" \
  "$T55" \
  "client/src/features/calendar/calendar-student.css" \
  'a = ".lyc-cal-body {\n  container-type: inline-size;\n"
assert s.count(a) == 1
s = s.replace(a, ".lyc-cal-body {\n", 1)'

plant "QA11-D2" "the calendar body is no longer the header's container" \
  "$T55" \
  "client/src/features/calendar/CalendarView.tsx" \
  'a = "className={`lyc-cal-body flex min-h-0 flex-1 flex-col${"
assert s.count(a) == 1
s = s.replace(a, "className={`flex min-h-0 flex-1 flex-col${", 1)'

plant "QA11-G1" "the projected range may wrap at the en dash" \
  "$T55" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "          className=\"whitespace-nowrap font-lyc-serif font-semibold text-lyc-ink-strong"
assert s.count(a) == 1
s = s.replace(a, "          className=\"font-lyc-serif font-semibold text-lyc-ink-strong", 1)'

plant "QA11-G2" "the projected range is fixed at 32px (wider than its half of the card)" \
  "$T55" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = " [font-size:min(32px,calc(100cqi/(var(--lyc-figure-chars)*0.56)))]\""
assert s.count(a) == 1
s = s.replace(a, " text-[32px]\"", 1)'

# (e) Karl's ruling: no "Your schedule" in the right panel. Anchored after the calendar
# subscription card (SCL-291), which now sits directly above ShowFilters in that panel.

plant "QA11-E1" "the right panel shows \"Your schedule\" again" \
  "$T55" \
  "client/src/features/calendar/CalendarView.tsx" \
  'a = "            <CalendarSyncCard />\n            <ShowFilters"
assert s.count(a) == 1
s = s.replace(a, "            <CalendarSyncCard />\n            <section data-testid=\"calendar-schedule-card\"><h2>Your schedule</h2></section>\n            <ShowFilters", 1)'

# OQ-66 (c), owner ruling (Karl, 2026-10-07): "the calendar header is at most two rows at 1024px.
# Below ~1200px, move Edit schedule and Regenerate plan into a \"⋯\" menu." The rows and which
# entry point is drawn at which width are measured in the browser (tests/e2e/student-calendar.spec.ts,
# "QA 2026-10-07 item 11 layout" at 390–1440 and "OQ-66 (c) the ⋯ menu by keyboard @1024");
# these plants hold the menu's wiring (the same handlers, pending, done, theme) and the CSS pins.
TOQ66="client/src/features/calendar/components/StudentChrome.more-menu.test.tsx"

plant "OQ66-M1" "the menu's Edit schedule calls nothing" \
  "$TOQ66 $T55" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "            onSelect={onEditSchedule}"
assert s.count(a) == 1
s = s.replace(a, "            onSelect={() => undefined}", 1)'

plant "OQ66-M2" "the menu's Regenerate plan calls nothing" \
  "$TOQ66 $T55" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "            onSelect={regenerate.onClick}"
assert s.count(a) == 1
s = s.replace(a, "            onSelect={() => undefined}", 1)'

plant "OQ66-M3" "the menu's Regenerate plan stays enabled while a regenerate runs" \
  "$TOQ66" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "\n            disabled={regenerate.pending}\n"
assert s.count(a) == 1
s = s.replace(a, "\n", 1)'

plant "OQ66-M4" "the menu's Regenerate plan never says Plan regenerated" \
  "$TOQ66 $T55" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "            {regenerateLabel(regenerate)}\n          </DropdownMenuItem>"
assert s.count(a) == 1
s = s.replace(a, "            Regenerate plan\n          </DropdownMenuItem>", 1)'

plant "OQ66-M5" "the open menu loses the shell's theme lock (a light menu over a dark page)" \
  "$TOQ66" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "        portalThemeLock={themeLock}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "OQ66-F1" "a header with no actions (free, pre-setup) draws the ⋯ anyway" \
  "$TOQ66" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "      {!hasActions ? ("
assert s.count(a) == 1
s = s.replace(a, "      {false ? (", 1)'

plant "OQ66-T1" "the header loses the class that moves ⋯ onto the title row" \
  "$TOQ66" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "${hasActions ? \" lyc-cal-head--actions\" : \"\"}"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "OQ66-T2" "the ⋯ trigger loses the class the 1200px rule hides" \
  "$TOQ66" \
  "client/src/features/calendar/components/StudentChrome.tsx" \
  'a = "          className=\"lyc-cal-head__more\"\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "OQ66-C1" "below 1200px the buttons are drawn as well as the ⋯" \
  "$TOQ66" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "  .lyc-cal-head__actions > .lyc-cal-head__wide {\n    display: none;\n  }\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "OQ66-C2" "from 1200px the ⋯ is drawn as well as the buttons" \
  "$TOQ66" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "  .lyc-cal-head__actions > .lyc-cal-head__more {\n    display: none;\n  }\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "OQ66-C3" "under a 700px column the ⋯ falls to its own row (three rows at 1024 and 390)" \
  "$TOQ66" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "    .lyc-cal-head--actions {\n      display: grid;\n      grid-template-columns: 40px minmax(0, 1fr) 40px;\n    }\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "OQ66-C4" "under a 700px column the ⋯ lands left of the title, not at the row's end" \
  "$TOQ66" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "    .lyc-cal-head--actions > .lyc-cal-head__actions {\n      grid-area: 1 / 3;\n    }\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "FU-H1" "Home's Today's plan launches a full-length block without the check" \
  "$T50_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "    if (block.block_type === \"full_length\")\n"
assert s.count(a) == 1
s = s.replace(a, "    if (false)\n", 1)'

plant "FU-H2" "Home's Pick up row for a sitting skips the check" \
  "$T50_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "                ? { onClick: onFullLengthClick(row.href) }"
assert s.count(a) == 1
s = s.replace(a, "                ? {}", 1)'

plant "FU-H3" "Home's Today's plan asks the check for every block (review too)" \
  "$T50_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "    if (block.block_type === \"full_length\")\n"
assert s.count(a) == 1
s = s.replace(a, "    if (true)\n", 1)'

# ── Production QA 2026-10-07 (Karl's walkthrough), UI shell items 2, 3, 5, 12–15 ────────────
QA2_REF="client/src/components/math/MathReferenceSheet.test.tsx"
QA12_CALC="client/src/components/math/DesmosCalculator.mode-switch.test.tsx"
QA12_GRID="client/src/components/practice/NumericEntryInput.test.tsx"
QA13_BELL="client/src/components/notifications/NotificationBell.test.tsx"
QA5_FRAME="client/src/components/layout/StudentRouteFrame.suspense.test.tsx"
QA15_DATE="client/src/lib/format-date.test.ts"

plant "QA2-R1" "the 30-60-90 labels x and x√3 swapped onto the wrong legs again" \
  "$QA2_REF" \
  "client/src/components/math/MathReferenceSheet.tsx" \
  'a = "        <FigureText x={22} y={100} anchor=\"end\">\n          x\n"
b = "        <FigureText x={108} y={158} anchor=\"middle\">\n          x√3\n"
assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, "        <FigureText x={22} y={100} anchor=\"end\">\n          x√3\n", 1)
s = s.replace(b, "        <FigureText x={108} y={158} anchor=\"middle\">\n          x\n", 1)'

plant "QA2-R2" "the 30-60-90 drawn at the wrong angles (a 4:3 triangle) again" \
  "$QA2_REF" \
  "client/src/components/math/MathReferenceSheet.tsx" \
  'a = "          points=\"30,140 186,140 30,50\"\n"
assert s.count(a) == 1
s = s.replace(a, "          points=\"30,140 186,140 30,20\"\n", 1)'

plant "QA2-R3" "a formula off the College Board sheet (Pythagorean in the other order)" \
  "$QA2_REF" \
  "client/src/components/math/MathReferenceSheet.tsx" \
  'a = "latex: \"$c^2 = a^2 + b^2$\""
assert s.count(a) == 1
s = s.replace(a, "latex: \"$a^2 + b^2 = c^2$\"", 1)'

plant "QA3-M1" "the avatar menu hidden on desktop again (desktop has no sign-out)" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "            className=\"flex justify-center lg:pb-1 lg:pt-1.5\"\n"
assert s.count(a) == 1
s = s.replace(a, "            className=\"flex justify-center lg:hidden\"\n", 1)'

plant "QA3-M2" "Sign out back in title case" \
  "$T41_RAIL" \
  "client/src/components/layout/HeaderUserMenu.tsx" \
  'a = "{isSigningOut ? \"Signing out...\" : \"Sign out\"}"
assert s.count(a) == 1
s = s.replace(a, "{isSigningOut ? \"Signing out...\" : \"Sign Out\"}", 1)'

plant "QA3-M3" "the desktop menu opens under the rail's avatar instead of beside the rail" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "      side={phoneLayout ? \"bottom\" : \"right\"}\n"
assert s.count(a) == 1
s = s.replace(a, "      side=\"bottom\"\n", 1)'

plant "QA14-R1" "/mastery lights no rail item" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "  \"/mastery\": \"/dashboard\",\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# Re-pointed 2026-10-08 (QA2-H): the bell's props are one per line since it takes `railItem`.
plant "QA14-R2" "the bell not current on /notifications" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "              current={notificationsActive}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA14-R3" "the avatar menu's Help entry without its icon" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "      <Icon aria-hidden=\"true\" className=\"mr-2 h-4 w-4\" />\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA5-S1" "a page's chunk wait falls through the App shell to the full-page fallback" \
  "$QA5_FRAME" \
  "client/src/components/layout/StudentRouteFrame.tsx" \
  'a = "          fallback={<PageSkeleton padded={spec.content === \"full\"} />}\n"
assert s.count(a) == 1
s = s.replace(a, "          fallback={null}\n", 1)'

# Re-pointed 2026-10-13 (first-run activation P0 item 1): the Focus shell's Suspense now wraps the
# page's RouteErrorBoundary, so the anchor is the three-line block.
plant "QA5-S2" "a page's chunk wait falls through the Focus shell" \
  "$QA5_FRAME" \
  "client/src/components/layout/StudentRouteFrame.tsx" \
  'a = "          <Suspense fallback={<PageSkeleton padded />}>\n            <RouteErrorBoundary layout=\"padded\">{children}</RouteErrorBoundary>\n          </Suspense>\n"
assert s.count(a) == 1
s = s.replace(a, "          {children}\n", 1)'

plant "QA12-C1" "the unselected calculator tab back to the muted ink" \
  "$QA12_CALC" \
  "client/src/components/math/DesmosCalculator.tsx" \
  'a = "const MODE_TAB_OFF = \"bg-transparent text-lyc-ink hover:bg-lyc-hover\";"
assert s.count(a) == 1
s = s.replace(a, "const MODE_TAB_OFF = \"bg-transparent text-lyc-muted hover:bg-lyc-hover\";", 1)'

plant "QA12-G1" "the submitted grid-in answer faded and shrunk again" \
  "$QA12_GRID" \
  "client/src/components/practice/NumericEntryInput.tsx" \
  'a = " disabled:cursor-default disabled:opacity-100 md:text-[19px] "
assert s.count(a) == 1
s = s.replace(a, " ", 1)'

plant "QA13-B1" "the popover says Loading… again" \
  "$QA13_BELL" \
  "client/src/components/notifications/NotificationBell.tsx" \
  'a = "            <FeedSkeleton t={t} />\n"
assert s.count(a) == 1
s = s.replace(a, "            <p data-testid=\"notifications-loading\">Loading…</p>\n", 1)'

plant "QA13-B2" "the popover off the page theme (no .lyc root)" \
  "$QA13_BELL" \
  "client/src/components/notifications/NotificationBell.tsx" \
  'a = "              portalClassName: \"lyc contents\",\n"
assert s.count(a) == 1
s = s.replace(a, "              portalClassName: \"contents\",\n", 1)'

plant "QA13-B3" "the unread badge below 14px again" \
  "$QA13_BELL" \
  "client/src/components/notifications/NotificationBell.tsx" \
  'a = "font-lyc-sans text-lyc-meta font-semibold"
assert s.count(a) == 1
s = s.replace(a, "font-lyc-sans text-[0.65rem] font-semibold", 1)'

plant "QA15-D1" "a student date formatted by hand again" \
  "$QA15_DATE" \
  "client/src/components/student/StudentGuardiansPanel.tsx" \
  'a = "Linked {formatDate(link.linked_at, \"month-day-year\") ?? \"\"}"
assert s.count(a) == 1
s = s.replace(a, "Linked {new Date(link.linked_at).toLocaleDateString()} {formatDate(\"\", \"month-day\")}", 1)'

plant "QA15-D2" "a local day shifted by the viewer's zone" \
  "$QA15_DATE" \
  "client/src/lib/format-date.ts" \
  'a = "{ date, timeZone: \"UTC\" }"
assert s.count(a) == 1
s = s.replace(a, "{ date, timeZone: undefined }", 1)'
# ── OQ-66 (Karl, 2026-10-07): (g) US dates through the shared formatter; (h) the recent row's
# explicit "Review this session" action. Each plant mutates the line its test executes.
OQ66_HOME="client/src/pages/lyceon-dashboard.test.tsx"
OQ66_DATES="client/src/features/calendar/lib/dates.test.ts"
OQ66_SCORE="client/src/pages/score-report.dates.test.tsx"

plant "OQ66-G1" "the long date goes day-first again (\"7 October 2026\")" \
  "$QA15_DATE" \
  "client/src/lib/format-date.ts" \
  'a = "      return `${d.month ?? \"\"} ${d.day ?? \"\"}, ${d.year ?? \"\"}`;\n"
assert s.count(a) == 1
s = s.replace(a, "      return `${d.day ?? \"\"} ${d.month ?? \"\"} ${d.year ?? \"\"}`;\n", 1)'

plant "OQ66-G2" "the short date goes back to the prototypes' \"Fri 25 Sep\"" \
  "$QA15_DATE $OQ66_HOME" \
  "client/src/lib/format-date.ts" \
  'a = "\n  return `${d.weekday ?? \"\"}, ${d.month ?? \"\"} ${d.day ?? \"\"}`;\n"
assert s.count(a) == 1
s = s.replace(a, "\n  return `${d.weekday ?? \"\"} ${d.day ?? \"\"} ${d.month ?? \"\"}`;\n", 1)'

plant "OQ66-G3" "Home's weekday line goes day-first again (\"Monday, 28 September\")" \
  "$QA15_DATE" \
  "client/src/lib/format-date.ts" \
  'a = "      return `${d.weekday ?? \"\"}, ${d.month ?? \"\"} ${d.day ?? \"\"}`;\n"
assert s.count(a) == 1
s = s.replace(a, "      return `${d.weekday ?? \"\"}, ${d.day ?? \"\"} ${d.month ?? \"\"}`;\n", 1)'

plant "OQ66-G4" "the calendar side sheet builds its own day-first date again" \
  "$OQ66_DATES" \
  "client/src/features/calendar/lib/dates.ts" \
  'a = "export function longDate(date: string): string {\n  return formatDate(date, \"weekday-month-day\") ?? \"\";\n"
assert s.count(a) == 1
s = s.replace(a, "export function longDate(date: string): string {\n  return `${shortWeekday(date)} ${dayOfMonth(date)} ${monthName(date)}`;\n", 1)'

plant "OQ66-G5" "the score report prints its own D/M/YYYY date again" \
  "$OQ66_SCORE" \
  "client/src/pages/score-report.tsx" \
  'a = "  return formatDate(localDate, \"month-day-year\") ?? localDate;\n"
assert s.count(a) == 1
s = s.replace(a, "  const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(localDate);\n  return m === null ? localDate : `${Number(m[3])}/${Number(m[2])}/${m[1]}`;\n", 1)'

plant "OQ66-H1" "a recent-session row hides its action again (no \"Review this session\")" \
  "$OQ66_HOME" \
  "client/src/components/home/HomePanel.tsx" \
  'a = "{starting ? STARTING_LABEL : REVIEW_SESSION_LABEL}"
assert s.count(a) == 1
s = s.replace(a, "{starting ? STARTING_LABEL : toReviewLine(s.open_count)}", 1)'

# Re-pointed 2026-10-08 (W6 UI-66): the row's name is now `title` (its criteria), was `kind`.
plant "OQ66-H2" "every recent row's action has the same accessible name" \
  "$OQ66_HOME" \
  "client/src/components/home/HomePanel.tsx" \
  'a = "                        : `${REVIEW_SESSION_LABEL}: ${title}, ${when}`\n"
assert s.count(a) == 1
s = s.replace(a, "                        : REVIEW_SESSION_LABEL\n", 1)'

# ── QA-FLOWS — owner QA list (Karl, 2026-10-07), branch claude/qa-flows ──────────────────────
# Items 4-7, 10, 14, 15 (flows, links, loading states). Each plant mutates the product line the
# named test exercises (checked by line, CLAUDE.md "A plant must mutate the call site under test").
QA_HOME="client/src/pages/lyceon-dashboard.test.tsx"
QA_RUNNER="client/src/components/practice/CanonicalPracticePage.runner.test.tsx"
QA_REVIEW="client/src/pages/review.test.tsx"
QA_PRACTICE="client/src/pages/practice.test.tsx"
QA_TESTS="client/src/features/exam/pages/TestsHomePage.test.tsx"

# Item 5: an action that waits on the server is disabled, busy and labelled from the first click.
plant "QA5-B1" "the shared Button stops saying it is busy" \
  "$QA_HOME" \
  "client/src/components/ui/button.tsx" \
  'a = "        aria-busy={busy ? true : undefined}\n"
assert s.count(a) == 1
s = s.replace(a, "        aria-busy={undefined}\n", 1)'

plant "QA5-H1" "Start today's plan keeps its label while the launch is in flight" \
  "$QA_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "{primaryPending ? STARTING_LABEL : \"Start today\x27s plan\"}"
assert s.count(a) == 1
s = s.replace(a, "{\"Start today\x27s plan\"}", 1)'

plant "QA5-H2" "a plan row's Start draws no pending state" \
  "$QA_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "pending={pendingBlockId === row.blockId && !startedFromPrimary}"
assert s.count(a) == 1
s = s.replace(a, "pending={false}", 1)'

# The card moved to DiagnosticCard.tsx (2026-10-09, shared by both Homes).
plant "QA5-H3" "Start diagnostic draws no pending state" \
  "$QA_HOME" \
  "client/src/components/home/DiagnosticCard.tsx" \
  'a = "          pending={diagnostic.isStarting}\n"
assert s.count(a) == 1
s = s.replace(a, "          disabled={diagnostic.isStarting}\n", 1)'

plant "QA5-R1" "the runner's Skip keeps its label while the skip is in flight" \
  "$QA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "{submitKind === \"skip\" ? SKIPPING_LABEL : \"Skip\"}"
assert s.count(a) == 1
s = s.replace(a, "{\"Skip\"}", 1)'

plant "QA5-R2" "the hook never records which submit is in flight" \
  "$QA_RUNNER" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "      setSubmitKind(opts.skipped ? \"skip\" : \"answer\");\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA5-R3" "Next question draws no pending state while the next item loads" \
  "$QA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "            pending={isLoading}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA5-V1" "Start reviewing keeps its label while the create is in flight" \
  "$QA_REVIEW" \
  "client/src/pages/review.tsx" \
  'a = "{starting === \"queue\" ? STARTING_LABEL : \"Start reviewing\"}"
assert s.count(a) == 1
s = s.replace(a, "{\"Start reviewing\"}", 1)'

plant "QA5-V2" "the topic picker says it is starting when the queue was pressed" \
  "$QA_REVIEW" \
  "client/src/pages/review.tsx" \
  'a = "              starting={starting === \"filter\"}\n"
assert s.count(a) == 1
s = s.replace(a, "              starting={starting !== null}\n", 1)'

plant "QA5-P1F" "Practice's Start draws no pending state" \
  "$QA_PRACTICE" \
  "client/src/pages/practice.tsx" \
  'a = "          pending={starting}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA5-T1" "Full-Length's Start keeps its label while the create is in flight" \
  "$QA_TESTS" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "        {pending ? STARTING_LABEL : label}\n"
assert s.count(a) == 1
s = s.replace(a, "        {label}\n", 1)'

# Item 6: answering, skipping, ending or leaving a session marks the reads it changes stale.
QA_READS="client/src/lib/session-reads.test.ts"

plant "QA6-1" "an answer or skip marks nothing stale" \
  "$QA_RUNNER" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "        invalidateSessionReads(queryClient, {\n          engine: engine.domain,\n          sessionId: effectiveSessionId,\n        });\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA6-2" "leaving the runner marks nothing stale" \
  "$QA_RUNNER" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "      const id = leaveSession.current;\n"
assert s.count(a) == 1
s = s.replace(a, a + "      if (id !== null) return;\n", 1)'

plant "QA6-3" "the review pool is matched by its bare prefix again (dead: the key carries ?tz=)" \
  "$QA_READS $QA_RUNNER" \
  "client/src/lib/session-reads.ts" \
  'a = "    predicate: (q) => firstKeyStartsWith(q.queryKey, REVIEW_POOL_QUERY_KEY),\n"
assert s.count(a) == 1
s = s.replace(a, "    queryKey: [REVIEW_POOL_QUERY_KEY],\n", 1)'

plant "QA6-4" "the runner's own state read is refetched under the runner" \
  "$QA_READS" \
  "client/src/lib/session-reads.ts" \
  'a = "      refetchType: \"none\",\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# Item 14: Home's mastery rows deep-link to their domain; recent-session rows review that session.
QA_MASTERY="client/src/pages/mastery.test.tsx"

plant "QA14-H1" "Home's mastery rows go to the top of /mastery again" \
  "$QA_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "                      href={masteryDomainHref(node)}\n"
assert s.count(a) == 1
s = s.replace(a, "                      href=\"/mastery\"\n", 1)'

plant "QA14-M1" "the Mastery page ignores the domain in its address" \
  "$QA_MASTERY" \
  "client/src/pages/mastery.tsx" \
  'a = "    () => new Set(linkedDomain === null ? [] : [linkedDomain]),\n"
assert s.count(a) == 1
s = s.replace(a, "    () => new Set(),\n", 1)'

plant "QA14-M2" "the linked domain opens but is never scrolled into view" \
  "$QA_MASTERY" \
  "client/src/pages/mastery.tsx" \
  'a = "      ?.scrollIntoView({ block: \"start\" });\n"
assert s.count(a) == 1
s = s.replace(a, "      ?.getAttribute(\"id\");\n", 1)'

plant "QA14-R1F" "a recent-session row looks pressable but does nothing" \
  "$QA_HOME" \
  "client/src/components/home/HomePanel.tsx" \
  'a = "                    onClick={() => onReview(s)}\n"
assert s.count(a) == 1
s = s.replace(a, "                    onClick={() => undefined}\n", 1)'

# Item 15: one empty-day sentence; timing above Start; "Not now"; menus hold still; math on one line.
QA_FILTER="client/src/components/student-ui/filter-bar/FilterBar.test.tsx"
QA_MATH="client/src/components/MathRenderer.wrap.test.tsx"

plant "QA15-E1F" "Home's empty day says its own words again" \
  "$QA_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "          {EMPTY_DAY_MESSAGE}\n"
assert s.count(a) == 1
s = s.replace(a, "          Rest day\n", 1)'

# Re-pointed 2026-10-08 (QA2-F): "Before you start" is drawn once the rows' reads are in, so
# its line is the conditional; same plant (the timing choice moved after it).
plant "QA15-T1" "the timing choice drops back under the list of Starts" \
  "$QA_TESTS" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "            <TimingChoice mode={mode} onModeChange={setMode} />\n"
b = "            {listReady || forms.isError ? <BeforeYouStart mode={mode} /> : null}\n"
assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, "", 1).replace(b, b + a, 1)'

plant "QA15-N1" "the phone notice's Not now does not close it" \
  "$QA_TESTS" \
  "client/src/features/exam/lib/useFullLengthPhonePrecheck.tsx" \
  'a = "          <ModalClose asChild>\n"
b = "          </ModalClose>\n"
assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, "          <span>\n", 1).replace(b, "          </span>\n", 1)'

plant "QA15-F1" "the chips row above an open menu changes with every pick (the jump)" \
  "$QA_FILTER" \
  "client/src/components/student-ui/filter-bar/FilterBar.tsx" \
  'a = "  const chips = frozenChips ?? liveChips;\n"
assert s.count(a) == 1
s = s.replace(a, "  const chips = liveChips;\n", 1)'

plant "QA15-K1" "an inline math expression may wrap mid-way again" \
  "$QA_MATH" \
  "client/src/components/MathRenderer.tsx" \
  'a = "      mathSpan.style.whiteSpace = \x27nowrap\x27;\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# ── END QA-FLOWS

# ── QA2-A — owner re-test (Karl, 2026-10-08) item A: the review cap at the pressed start ──────
# RETIRED with the cap notice (owner rulings, Karl, 2026-10-21, on #1277, ruling 3): since F-81
# the server never refuses a review start for the open-session cap, so ReviewCapNotice, its copy
# and its plants (QA2A-C1/C2/I1/N1-N4/R1-R4/R6/R7/H1/H2) are gone with the code they mutated.
# What stays: `?focus=open-sessions` (R5), and the replacements below, which prove a refusal is
# still shown as the plain failure at Review and at Home's recent rows (the new F-81 tests).
QA2A_REVIEW="client/src/pages/review.test.tsx"
QA2A_HOME="client/src/pages/lyceon-dashboard.test.tsx"

plant "QA2A-R5" "the page reads ?focus=open-sessions the wrong way round" \
  "$QA2A_REVIEW" \
  "client/src/pages/review.tsx" \
  'a = "    if (!focusOpen || !openRowsDrawn || focusedOpen.current) return;"
assert s.count(a) == 1
s = s.replace(a, "    if (focusOpen || !openRowsDrawn || focusedOpen.current) return;", 1)'

plant "F81-U1" "Review hides a refused start (the old cap's carve-out, aimed at every refusal)" \
  "$QA2A_REVIEW" \
  "client/src/pages/review.tsx" \
  'a = "          {startFailure !== null ? ("
assert s.count(a) == 1
s = s.replace(a, "          {startFailure !== null && startFailure.kind !== \"other\" ? (", 1)'

plant "F81-U2" "Home's recent rows hide a refused review start" \
  "$QA2A_HOME" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "            failure={reviewFailure?.message ?? null}"
assert s.count(a) == 1
s = s.replace(a, "            failure={null}", 1)'

# ── END QA2-A

# ── QA 2026-10-07 item 7: the Focus shell's back arrow names its real destination ─────────────
QA7_FOCUS="client/src/components/layout/FocusShell.test.tsx"

plant "QA7-B1" "the back arrow is labelled with the section again, whatever page it returns to" \
  "$QA7_FOCUS" \
  "client/src/components/layout/FocusShell.tsx" \
  'a = "      : (pageNameAt(previous) ?? \"Back\");"
assert s.count(a) == 1
s = s.replace(a, "      : section;", 1)'

plant "QA7-H1" "the history tracker no longer records in-app navigations" \
  "$QA7_FOCUS" \
  "client/src/lib/in-app-history.ts" \
  'a = "      paths.push(window.location.pathname);"
assert s.count(a) == 1
s = s.replace(a, "      void 0;", 1)'

plant "QA7-H2" "the tracker records the old page again instead of the new one" \
  "$QA7_FOCUS" \
  "client/src/lib/in-app-history.ts" \
  'a = "      paths.push(window.location.pathname);"
assert s.count(a) == 1
s = s.replace(a, "      paths.push(paths[paths.length - 1] ?? \"\");", 1)'

plant "QA15-E2" "the calendar's week grid writes the empty-day sentence by hand again" \
  "client/src/lib/empty-day.test.ts" \
  "client/src/features/calendar/components/WeekGrid.tsx" \
  'a = "{isRest ? EMPTY_DAY_MESSAGE : \"Nothing to show\"}"
assert s.count(a) == 1
s = s.replace(a, "{isRest ? \"No study planned\" : \"Nothing to show\"}", 1)'

# QA 2026-10-07: the runner bar fits a long session (a 54-question review overflowed 239px).

plant "QA-RO1" "the progress strip cannot shrink again" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "className=\"hidden min-w-0 shrink gap-1 lg:flex\""
assert s.count(a) == 1
s = s.replace(a, "className=\"hidden shrink-0 gap-1 lg:flex\"", 1)'

plant "QA-RO2" "the strip segments hold 14px each again" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "\"h-1.5 w-3.5 min-w-[2px] shrink rounded-[3px]\","
assert s.count(a) == 1
s = s.replace(a, "\"h-1.5 w-3.5 rounded-[3px]\",", 1)'

plant "QA-RO3" "the session name truncates to make room for the strip" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "max-w-[45%] shrink-0 truncate"
assert s.count(a) == 1
s = s.replace(a, "truncate", 1)'

plant "QA-RO4" "the phone shows the full words 'Question N of M' again" \
  "client/src/components/practice/CanonicalPracticePage.runner.test.tsx" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "<span className=\"sr-only sm:not-sr-only\">Question </span>"
assert s.count(a) == 1
s = s.replace(a, "<span className=\"inline\">Question </span>", 1)'

# ── Production re-test round 2 (Karl, 2026-10-08), items C and G (the student calendar). ──
# C: "Calendar chips at narrow widths: compact labels that keep the count ('Rev 15', 'Math 5',
# 'R&W 15') plus color; never a single letter; no mid-word breaks." The layout is measured in the
# browser by tests/e2e/student-calendar.spec.ts ("QA2-C chip labels" at 1024, 1199, 390, 1440, and
# the item 11 layout loop at 390–1440); these plants hold the canonical table, the markup and the
# CSS that layout depends on.
TQA2C_LABELS="client/src/features/calendar/components/BlockCard.labels.test.tsx"
TQA2C_BLOCKS="client/src/features/calendar/lib/blocks.test.ts"

plant "QA2C-1" "the compact Reading & Writing label is a single letter" \
  "$TQA2C_BLOCKS $TQA2C_LABELS" \
  "client/src/features/calendar/lib/blocks.ts" \
  'a = "  rw: \"R&W\",\n"
assert s.count(a) == 1
s = s.replace(a, "  rw: \"R\",\n", 1)'

plant "QA2C-2" "the compact title is read out beside the full one (no aria-hidden)" \
  "$TQA2C_LABELS $T55" \
  "client/src/features/calendar/components/BlockCard.tsx" \
  'a = "<span className=\"ttl-short\" aria-hidden=\"true\">"
assert s.count(a) == 1
s = s.replace(a, "<span className=\"ttl-short\">", 1)'

plant "QA2C-3" "the card's accessible name drops the canonical domain names" \
  "$TQA2C_LABELS" \
  "client/src/features/calendar/components/BlockCard.tsx" \
  'a = ".map((entry) => `, ${entry.domain} ${entry.count}`)"
assert s.count(a) == 1
s = s.replace(a, ".map(() => \"\")", 1)'

plant "QA2C-4" "the month chip's compact label is the full one again" \
  "$TQA2C_LABELS" \
  "client/src/features/calendar/components/MonthGrid.tsx" \
  'a = "<span className=\"short\" aria-hidden=\"true\">\n            {compact}"
assert s.count(a) == 1
s = s.replace(a, "<span className=\"short\" aria-hidden=\"true\">\n            {full}", 1)'

plant "QA2C-5" "a narrow week column keeps the full title (the compact one is never drawn)" \
  "$T55" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "    .ttl-short {\n    display: inline;\n  }\n"
assert s.count(a) == 1
s = s.replace(a, "    .ttl-short {\n    display: none;\n  }\n", 1)'

plant "QA2C-6" "a narrow scope chip no longer cuts its name (it splits or spills instead)" \
  "$T55" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "    .dname {\n    min-width: 0;\n    overflow: hidden;\n    text-overflow: ellipsis;\n  }\n"
assert s.count(a) == 1
s = s.replace(a, "    .dname {\n    min-width: 0;\n  }\n", 1)'

plant "QA2C-7" "the month is no longer a size container (its chips never go compact)" \
  "$T55" \
  "client/src/features/calendar/calendar-student.css" \
  'a = "  container: lyc-cal-month / inline-size;\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# G: "Calendar block panel: disable 'Items to clear' while the block is in progress."
TQA2G="client/src/features/calendar/components/BlockSheet.test.tsx"

plant "QA2G-1" "Items to clear stays enabled while the block is in progress" \
  "$TQA2G" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "                disabled={locked}\n                aria-disabled={locked ? \"true\" : undefined}\n"
assert s.count(a) == 1
s = s.replace(a, "                disabled={false}\n                aria-disabled={locked ? \"true\" : undefined}\n", 1)'

plant "QA2G-2" "the locked Items to clear is not marked aria-disabled" \
  "$TQA2G" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "                aria-disabled={locked ? \"true\" : undefined}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA2G-3" "no note says why Items to clear is locked" \
  "$TQA2G" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "              {inProgress ? (\n                <p\n"
assert s.count(a) == 1
s = s.replace(a, "              {false ? (\n                <p\n", 1)'

plant "QA2G-4" "a finished block is called in progress" \
  "$TQA2G" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "  const inProgress = block.started && !complete;\n"
assert s.count(a) == 1
s = s.replace(a, "  const inProgress = block.started;\n", 1)'

plant "QA2G-5" "a 7-item review block reads 5 items again (current count not offered)" \
  "$TQA2G" \
  "client/src/features/calendar/components/BlockSheet.tsx" \
  'a = "{reviewCountChoices(block.target).map((count) => ("
assert s.count(a) == 1
s = s.replace(a, "{reviewCountChoices().map((count) => (", 1)'

plant "QA2G-6" "the review choices drop the current count" \
  "$TQA2G" \
  "client/src/features/calendar/lib/members.ts" \
  'a = "  if (current === undefined || steps.includes(current)) return steps;\n"
assert s.count(a) == 1
s = s.replace(a, "  return steps;\n", 1)'

# ── QA2 E, H, I — production re-test 2026-10-08 (Karl): /settings and the 404, the rail bell,
# scroll to top on a route change ──────────────────────────────────────────────────────────
QA2_RS="client/src/lib/route-shells.test.tsx"
QA2_SCROLL="client/src/lib/route-scroll-reset.test.tsx"

plant "QA2-E1" "/settings pushes /profile instead of replacing itself (Back bounces)" \
  "$QA2_RS" \
  "client/src/App.tsx" \
  'a = "      to={`/profile${search === \"\" ? \"\" : `?${search}`}${hash}`}\n      replace\n"
assert s.count(a) == 1
s = s.replace(a, "      to={`/profile${search === \"\" ? \"\" : `?${search}`}${hash}`}\n", 1)'

plant "QA2-E2" "/settings drops the query /profile reads (?tab=)" \
  "$QA2_RS" \
  "client/src/App.tsx" \
  'a = "      to={`/profile${search === \"\" ? \"\" : `?${search}`}${hash}`}\n"
assert s.count(a) == 1
s = s.replace(a, "      to={`/profile${hash}`}\n", 1)'

plant "QA2-E3" "the 404 drawn without the Bare card (the old unshelled page)" \
  "$B59 $QA2_RS" \
  "client/src/App.tsx" \
  'a = "    <BareCard>\n      <NotFound />\n    </BareCard>\n"
assert s.count(a) == 1
s = s.replace(a, "    <NotFound />\n", 1)'

plant "QA2-E4" "a signed-in student on the 404 is sent to the homepage, not Home" \
  "$B59" \
  "client/src/pages/not-found.tsx" \
  'a = ": { href: \"/dashboard\", label: \"Back to Home\" }"
assert s.count(a) == 1
s = s.replace(a, ": { href: \"/\", label: \"Back to Home\" }", 1)'

plant "QA2-E5" "the 404's way out is not the student filled action" \
  "$B59" \
  "client/src/pages/not-found.tsx" \
  'a = "          variant: \"lyc-primary\",\n"
assert s.count(a) == 1
s = s.replace(a, "          variant: \"lyc-outline\",\n", 1)'

plant "QA2-H1" "the rail bell loses its visible Notifications label" \
  "$T41_RAIL" \
  "client/src/components/notifications/NotificationBell.tsx" \
  'a = "            <span className={railItem.labelClassName}>Notifications</span>\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA2-H2" "the rail bell is never drawn current (always the off pair)" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "                  notificationsActive ? ON_CLASS : OFF_CLASS,\n"
assert s.count(a) == 1
s = s.replace(a, "                  OFF_CLASS,\n", 1)'

plant "QA2-H3" "the rail bell off the shared rail-item class (a style fork)" \
  "$T41_RAIL" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "const RAIL_BELL_CLASS = `${RAIL_ITEM_CLASS} cursor-pointer"
assert s.count(a) == 1
s = s.replace(a, "const RAIL_BELL_CLASS = `relative flex rounded-lg cursor-pointer", 1)'

plant "QA2-I1" "the route switch no longer mounts the scroll reset" \
  "$QA2_RS" \
  "client/src/App.tsx" \
  'a = "  useRouteScrollReset();\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA2-I2" "the reset runs as a passive effect, after (and over) a page's own deep-link scroll" \
  "$QA_MASTERY" \
  "client/src/lib/route-scroll-reset.ts" \
  'a = "typeof window === \"undefined\" ? useEffect : useLayoutEffect;"
assert s.count(a) == 1
s = s.replace(a, "typeof window === \"undefined\" ? useEffect : useEffect;", 1)'

plant "QA2-I3" "a query-only change (in-page state) resets the scroll too" \
  "$QA2_SCROLL" \
  "client/src/lib/route-scroll-reset.ts" \
  'a = "import { useLocation } from \"wouter\";"
assert s.count(a) == 1
s = s.replace(a, "import { useLocation, useSearch } from \"wouter\";", 1)
b = "  const [pathname] = useLocation();\n"
assert s.count(b) == 1
s = s.replace(b, "  const pathname = `${useLocation()[0]}?${useSearch()}`;\n", 1)'

plant "QA2-I4" "the App shell's reading column is not marked for the reset" \
  "$QA2_RS" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "              data-route-scroll=\"\"\n              data-content=\"column\"\n"
assert s.count(a) == 1
s = s.replace(a, "              data-content=\"column\"\n", 1)'

plant "QA2-I5" "a hash on the new address is ignored (the page opens at its top)" \
  "$QA2_SCROLL" \
  "client/src/lib/route-scroll-reset.ts" \
  'a = "    document.getElementById(hash.slice(1))?.scrollIntoView({ block: \"start\" });\n"
assert s.count(a) == 1
s = s.replace(a, "    void hash;\n", 1)'

# ── QA2 B, D, F (production re-test round 2, Karl, 2026-10-08) ───────────────────────────
# B: "Desmos: invertedColors when the app theme is dark (Graphing and Scientific)."
# D: "Phone: the LISA panel defaults closed; tapping the icon always brings it into view."
# F: "Full-Length cards: no layout shift on load."
QA2B_CALC="client/src/components/math/DesmosCalculator.theme.test.tsx"
QA2F_HOME="client/src/features/exam/pages/TestsHomePage.test.tsx"
QA2F_DASH="client/src/pages/lyceon-dashboard.test.tsx"

plant "QA2-B1" "Desmos is constructed light on a dark page (no invertedColors from the theme)" \
  "$QA2B_CALC" \
  "client/src/components/math/DesmosCalculator.tsx" \
  'a = "        invertedColors: invertedColorsRef.current,\n"
assert s.count(a) == 1
s = s.replace(a, "        invertedColors: false,\n", 1)'

plant "QA2-B2" "a theme change after construction never reaches Desmos (no updateSettings)" \
  "$QA2B_CALC" \
  "client/src/components/math/DesmosCalculator.tsx" \
  'a = "    calcRefs.current.graphing?.updateSettings({ invertedColors });\n    calcRefs.current.scientific?.updateSettings({ invertedColors });\n"
assert s.count(a) == 1
s = s.replace(a, "    void invertedColors;\n", 1)'

plant "QA2-B3" "a root pinned light (the timed module) no longer keeps Desmos light" \
  "$QA2B_CALC" \
  "client/src/lib/theme.ts" \
  'a = "  return root.getAttribute(\"data-theme-lock\") === \"light\" ||\n"
assert s.count(a) == 1
s = s.replace(a, "  return false ||\n", 1)'

# Re-pointed 2026-10-22 (#1300): the side-by-side branch (and `tutorHiddenForItem`) went with the
# desktop panel; the phone condition is now the whole expression's tail.
plant "QA2-D1" "on the phone layout LISA is open on load again" \
  "$TQA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "    tutorShownForItem === sessionItemId;\n"
assert s.count(a) == 1
s = s.replace(a, "    true;\n", 1)'

plant "QA2-D2" "a tap on an open LISA scrolled out of view closes it instead of bringing it into view" \
  "$TQA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "                setTutorRevealKey((k) => k + 1);\n"
assert s.count(a) == 1
s = s.replace(a, "                setTutorShownForItem(null);\n", 1)'

plant "QA2-D3" "the runner reads LISA as always in view (a tap never reveals, it closes)" \
  "$TQA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "  return top >= area.top - 1 && top <= area.bottom - TUTOR_HEADER_VISIBLE_PX;\n"
assert s.count(a) == 1
s = s.replace(a, "  return true;\n", 1)'

plant "QA2-D4" "the runner never passes the reveal request to the panel" \
  "$TQA_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "        revealKey={tutorRevealKey}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA2-D5" "the panel reveals itself on mount only (a new revealKey does nothing)" \
  "$TQA_PANEL" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "  }, [revealKey]);\n"
assert s.count(a) == 1
s = s.replace(a, "  }, []);\n", 1)'

plant "QA2-F1" "the rows are drawn before the scored sessions land (a completed row grows under the student)" \
  "$QA2F_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "  const listReady = forms.isSuccess && !scored.isPending && inProgressSettled;\n"
assert s.count(a) == 1
s = s.replace(a, "  const listReady = forms.isSuccess && inProgressSettled;\n", 1)'

plant "QA2-F2" "the rows are drawn before the in-progress test's /state lands" \
  "$QA2F_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "  const inProgressSettled = inProgressId === null || !inProgress.isPending;\n"
assert s.count(a) == 1
s = s.replace(a, "  const inProgressSettled = true;\n", 1)'

plant "QA2-F3" "the panel draws before the score history (the history is inserted above the mastery rows)" \
  "$QA2F_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "  const panelReady = !examGranted || !scored.isPending;\n"
assert s.count(a) == 1
s = s.replace(a, "  const panelReady = true;\n", 1)'

plant "QA2-F4" "the loading placeholder no longer reserves the screen" \
  "$QA2F_HOME" \
  "client/src/features/exam/pages/TestsHomePage.tsx" \
  'a = "      className=\"flex min-h-[100dvh] flex-col\"\n"
assert s.count(a) == 1
s = s.replace(a, "      className=\"flex flex-col\"\n", 1)'

plant "QA2-F5" "the legal footer is drawn under the page skeleton again (pushed down when the page lands)" \
  "$QA5_FRAME" \
  "client/src/components/layout/app-shell.tsx" \
  'a = "                {footer ? <LegalFooter /> : null}\n              </Suspense>\n"
assert s.count(a) == 1
s = s.replace(a, "              </Suspense>\n              {footer ? <LegalFooter /> : null}\n", 1)'

plant "QA2-F6" "paid Home draws section by section again (the card pushed down by today's plan)" \
  "$QA2F_DASH" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "  if (!settled) return <HomeLoading />;\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA2-F7" "paid Home stops waiting for the calendar (today's plan lands above the card)" \
  "$QA2F_DASH" \
  "client/src/components/home/PaidHome.tsx" \
  'a = "    !calendar.isLoading &&\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA2-F8" "free Home draws before the projection status (the diagnostic card lands above the card)" \
  "$QA2F_DASH" \
  "client/src/components/home/FreeHome.tsx" \
  'a = "  if (!settled) return <HomeLoading />;\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QA2-F9" "Home's placeholder no longer reserves the screen (the footer is pulled into view)" \
  "$QA2F_DASH" \
  "client/src/components/home/HomeLoading.tsx" \
  'a = "    <div className=\"min-h-[100dvh]\" data-testid=\"home-loading\">\n"
assert s.count(a) == 1
s = s.replace(a, "    <div data-testid=\"home-loading\">\n", 1)'

# ── W6 UI-65 — the daily-limit billing card on the student tokens (OQ-52 (c)) ─────────────
# @spec [student-UI register UI-65; OQ-52 (c), owner ruling 2026-10-05] | @implemented [2026-10-08]
W6_UI65="client/src/components/billing/PremiumUpgradePrompt.tokens.test.tsx"

plant "W6-UI65-1" "the card goes back to the shadcn card colours" \
  "$W6_UI65" \
  "client/src/components/billing/PremiumUpgradePrompt.tsx" \
  'a = "rounded-lg border border-lyc-rule bg-lyc-sheet px-5 py-6 sm:px-7"
assert s.count(a) == 1
s = s.replace(a, "rounded-lg border border-primary/30 bg-card px-5 py-6 sm:px-7", 1)'

plant "W6-UI65-2" "the card's action becomes a second filled primary on Practice" \
  "$W6_UI65" \
  "client/src/components/billing/PremiumUpgradePrompt.tsx" \
  'a = "        variant=\"lyc-outline\"\n"
assert s.count(a) == 1
s = s.replace(a, "        variant=\"lyc-primary\"\n", 1)'

plant "W6-UI65-3" "the floating dismiss button keeps the 14px shadcn base size" \
  "$W6_UI65" \
  "client/src/components/billing/PremiumUpgradePrompt.tsx" \
  'a = "            className=\"text-lyc-body\"\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

# ── W6 UI-66 — recent-session rows named by their criteria (OQ-53 (e)) ───────────────────────
# @spec [student-UI register UI-66; OQ-53 (e), owner ruling 2026-10-05] | @implemented [2026-10-08]
W6_UI66_HOME="client/src/pages/lyceon-dashboard.test.tsx"
W6_UI66_PRACTICE="client/src/pages/practice.test.tsx"
W6_UI66_MODEL="client/src/components/home/home-model.test.ts"

plant "W6-UI66-H1" "Home's recent row prints the engine label again, not the criteria" \
  "$W6_UI66_HOME" \
  "client/src/components/home/HomePanel.tsx" \
  'a = "            const title = recentSessionTitle(s);\n"
assert s.count(a) == 1
s = s.replace(a, "            const title = s.source_engine === \"review\" ? \"Review\" : \"Practice\";\n", 1)'

plant "W6-UI66-P1" "Practice's recent row prints \"Practice\" again, not the criteria" \
  "$W6_UI66_PRACTICE" \
  "client/src/pages/practice.tsx" \
  'a = "                  text={recentSessionTitle(s)}\n"
assert s.count(a) == 1
s = s.replace(a, "                  text=\"Practice\"\n", 1)'

plant "W6-UI66-M1" "the row helper ignores the criteria the row carries" \
  "$W6_UI66_MODEL $W6_UI66_HOME $W6_UI66_PRACTICE" \
  "client/src/components/home/home-model.ts" \
  'a = "    filters !== null && \"sections\" in filters ? filters : NO_CRITERIA;\n"
assert s.count(a) == 1
s = s.replace(a, "    NO_CRITERIA;\n", 1)'

plant "W6-UI66-M2" "a full-length row loses its form name" \
  "$W6_UI66_MODEL" \
  "client/src/components/home/home-model.ts" \
  'a = "      ? displayFormName(filters.test_form_name)\n"
assert s.count(a) == 1
s = s.replace(a, "      ? sourceEngineLabel(\"full_length\")\n", 1)'

plant "W6-UI66-M3" "a review row with no criteria is named like a practice row" \
  "$W6_UI66_MODEL $W6_UI66_HOME" \
  "client/src/components/home/home-model.ts" \
  'a = "    row.source_engine === \"review\" ? \"review\" : \"practice\",\n"
assert s.count(a) == 1
s = s.replace(a, "    \"practice\",\n", 1)'

# ── W6 UI-62 — the 14px floor: the exam calculator panel and the re-consent version line ──────
# @spec [student-UI register UI-62 (invariant sweep)] | @implemented [2026-10-08]
W6_UI62_PANEL="client/src/components/math/FloatingPanel.type-floor.test.tsx"
W6_UI62_RECONSENT="client/src/components/legal/ReconsentGate.test.tsx"

plant "W6-UI62-1" "the calculator panel's title goes back to 13px" \
  "$W6_UI62_PANEL" \
  "client/src/components/math/FloatingPanel.tsx" \
  'a = "<span id={`${id}-title`} className=\"text-[14px] font-semibold\">"
assert s.count(a) == 1
s = s.replace(a, "<span id={`${id}-title`} className=\"text-[13px] font-semibold\">", 1)'

plant "W6-UI62-2" "the calculator panel's Expand goes back to 13px" \
  "$W6_UI62_PANEL" \
  "client/src/components/math/FloatingPanel.tsx" \
  'a = "rounded-lg px-3 text-[14px] font-medium text-[var(--exam-muted)]"
assert s.count(a) == 1
s = s.replace(a, "rounded-lg px-3 text-[13px] font-medium text-[var(--exam-muted)]", 1)'

plant "W6-UI62-3" "the re-consent version line goes back to text-xs" \
  "$W6_UI62_RECONSENT" \
  "client/src/components/legal/ReconsentModal.tsx" \
  'a = "<p className=\"mt-1 text-[14px] text-muted-foreground\">"
assert s.count(a) == 1
s = s.replace(a, "<p className=\"mt-1 text-xs text-muted-foreground\">", 1)'

# ── W6 UI-10 — the projection route's entitlement-read catch logs, and still fails closed ──────
# @spec [student-UI register UI-10; Coding Standards §13, §12.1; Doc-05C §7.4] | @implemented [2026-10-08]
# The one server plant in this gate (UI-10's exception to the UI-only scope).
W6_UI10="tests/ci/kpi.gating.contract.test.ts"

plant "W6-UI10-1" "the entitlement-read catch is silent again (no structured warning)" \
  "$W6_UI10" \
  "server/routes/legacy/progress.ts" \
  'a = "          \"score_estimate_entitlement_read_failed\",\n"
assert s.count(a) == 1
i = s.index("        logger.warn(\n          \"PROGRESS\",\n          \"score_estimate_entitlement_read_failed\"")
j = s.index("        canSeeLiveProgression = false;\n", i)
s = s[:i] + s[j:]'

plant "W6-UI10-2" "the warning writes the error's message (unredacted)" \
  "$W6_UI10" \
  "server/routes/legacy/progress.ts" \
  'a = "            errorName: error instanceof Error ? error.name : typeof error,\n"
assert s.count(a) == 1
s = s.replace(a, "            errorName: error instanceof Error ? error.message : typeof error,\n", 1)'

plant "W6-UI10-3" "the catch fails open (serves the paid view on a failed read)" \
  "$W6_UI10" \
  "server/routes/legacy/progress.ts" \
  'a = "          { requestId: req.requestId },\n        );\n        canSeeLiveProgression = false;\n"
assert s.count(a) == 1
s = s.replace(a, "          { requestId: req.requestId },\n        );\n        canSeeLiveProgression = true;\n", 1)'

# ── OQ-68 (a) — /practice/topics is retired, with a redirect to /practice (Karl, 2026-10-08) ──────
# @spec [OQ-68 (a), owner ruling 2026-10-08] | @implemented [2026-10-08]
# The topic browser (pages/browse-topics.tsx) is deleted; its address replaces itself with
# /practice and nothing in the client links there any more.
OQ68A_SHELLS="client/src/lib/route-shells.test.tsx"
OQ68A_SWEEP="tests/ci/practice-topics-retired.contract.test.ts"

plant "OQ68A-1" "the retired address pushes /practice instead of replacing itself (Back bounces)" \
  "$OQ68A_SHELLS $OQ68A_SWEEP" \
  "client/src/App.tsx" \
  'a = "        <Route path=\"/practice/topics\">\n          {() => <Redirect to=\"/practice\" replace />}\n"
assert s.count(a) == 1
s = s.replace(a, "        <Route path=\"/practice/topics\">\n          {() => <Redirect to=\"/practice\" />}\n", 1)'

plant "OQ68A-2" "the retired address keeps its query on the way to /practice (which reads none)" \
  "$OQ68A_SHELLS" \
  "client/src/App.tsx" \
  'a = "        <Route path=\"/practice/topics\">\n          {() => <Redirect to=\"/practice\" replace />}\n"
assert s.count(a) == 1
s = s.replace(a, "        <Route path=\"/practice/topics\">\n          {() => <Redirect to={`/practice${window.location.search}`} replace />}\n", 1)'

plant "OQ68A-3" "the shell table forgets the retired address is a redirect" \
  "$OQ68A_SHELLS $OQ68A_SWEEP" \
  "client/src/lib/route-shells.ts" \
  'a = "  \"/practice/topics\": \"redirect\",\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "OQ68A-4" "Practice links to the retired topic browser again" \
  "$OQ68A_SWEEP client/src/pages/practice.test.tsx" \
  "client/src/pages/practice.tsx" \
  'a = "        <Link href=\"/review\" className={TEXT_LINK}>\n          Review what you missed\n        </Link>\n"
assert s.count(a) == 1
s = s.replace(a, a + "        <Link href=\"/practice/topics\" className={TEXT_LINK}>\n          Browse topics\n        </Link>\n", 1)'


# ── OQ-68 (c) — no client read or invalidation of GET /api/progress/kpis (Karl, 2026-10-08) ──────
# @spec [OQ-68 (c), owner ruling 2026-10-08] | @implemented [2026-10-08]
# The read hook (hooks/useProgressKpis.ts) had no reader since UI-50/UI-51; its two
# session-completion invalidations are gone with it. The route's removal is cleanup's.
OQ68C_SWEEP="tests/ci/query-freshness.contract.test.ts"

plant "OQ68C-1" "a completed exam marks the KPIs stale again" \
  "$OQ68C_SWEEP" \
  "client/src/features/exam/pages/ExamModulePage.tsx" \
  'a = "        leaving.current = true;\n        navigate(reportPath(sessionId), { replace: true });\n"
assert s.count(a) == 1
s = s.replace(a, "        leaving.current = true;\n        void queryClient.invalidateQueries({ queryKey: [\"/api/progress/kpis\"] });\n        navigate(reportPath(sessionId), { replace: true });\n", 1)'

plant "OQ68C-2" "the answer that completes a practice or review session marks the KPIs stale again" \
  "$OQ68C_SWEEP" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "        if (data.state) setSessionState(data.state);\n\n        if (data.stats) {\n"
assert s.count(a) == 1
s = s.replace(a, "        if (data.state) setSessionState(data.state);\n        if (data.state === \"completed\")\n          void queryClient.invalidateQueries({ queryKey: [\"/api/progress/kpis\"] });\n\n        if (data.stats) {\n", 1)'


# ── W6 UI-64 — configured numbers in student copy come from the server (OQ-68 (d)) ────────────
# @spec [student-UI register UI-64; owner ruling OQ-68 (d) (Karl, 2026-10-08): "The '40 questions'
#        copy reads the server quota value (the same source as the 402)"] | @implemented [2026-10-08]
# Each plant puts a remembered number (or no server number) back at one call site; the test that
# serves a non-40 config value (37; the diagnostic 48 / 6) must go red. W6-UI64-9 and -10 are the
# server mapping (no database: the contract test mocks the config read); the route and the
# /sessions/open fields are proven over real Postgres outside this gate (practice-quota.pg and
# practice-config-copy.pg), whose plants are recorded in the UI-64 report.
W6_UI64_PLAN="client/src/lib/plan-copy.test.ts"
W6_UI64_HELP="client/src/pages/help.test.tsx"
W6_UI64_SETTINGS="client/src/pages/settings.test.tsx"
W6_UI64_UPGRADE="client/src/pages/upgrade.page.test.tsx"
W6_UI64_HOME="client/src/pages/lyceon-dashboard.test.tsx"
W6_UI64_SERVER="tests/ci/practice-quota-free-limit.contract.test.ts"

plant "W6-UI64-1" "the plan copy prints a literal 40 again, whatever number it is given" \
  "$W6_UI64_PLAN" \
  "client/src/lib/plan-copy.ts" \
  'a = "      : `${freeDailyLimit} practice ${freeDailyLimit === 1 ? \"question\" : \"questions\"} a day`;\n"
assert s.count(a) == 1
s = s.replace(a, "      : \"40 practice questions a day\";\n", 1)'

plant "W6-UI64-2" "Help builds the plans answer without the served limit" \
  "$W6_UI64_HELP" \
  "client/src/pages/help.tsx" \
  'a = "  const faqs = helpFaqs(useFreeDailyLimit());\n"
assert s.count(a) == 1
s = s.replace(a, "  const faqs = helpFaqs(40);\n", 1)'

plant "W6-UI64-3" "Settings → Billing's free box prints a remembered 40" \
  "$W6_UI64_SETTINGS" \
  "client/src/components/settings/BillingSection.tsx" \
  'a = "        {planFreeIncludes(freeDailyLimit)}\n"
assert s.count(a) == 1
s = s.replace(a, "        {planFreeIncludes(40)}\n", 1)'

plant "W6-UI64-4" "/upgrade prints a remembered 40" \
  "$W6_UI64_UPGRADE" \
  "client/src/pages/upgrade.tsx" \
  'a = "        {planFreeIncludes(freeDailyLimit)}\n"
assert s.count(a) == 1
s = s.replace(a, "        {planFreeIncludes(40)}\n", 1)'

plant "W6-UI64-5" "Home's diagnostic card prints a literal length instead of the served one" \
  "$W6_UI64_HOME" \
  "client/src/components/home/DiagnosticCard.tsx" \
  'a = "        {diagnosticCardLine(\n          practice.diagnosticTotalQuestions,\n"
assert s.count(a) == 1
s = s.replace(a, "        {diagnosticCardLine(\n          40,\n", 1)'

plant "W6-UI64-6" "Home's How Lyceon works prints a remembered daily limit" \
  "$W6_UI64_HOME" \
  "client/src/components/home/FreeHome.tsx" \
  'a = "  const freeDailyLimit = quota.data?.freeDailyLimit ?? null;\n"
assert s.count(a) == 1
s = s.replace(a, "  const freeDailyLimit = 40;\n", 1)'

plant "W6-UI64-7" "the per-domain clause is printed even when the total is not whole draws" \
  "$W6_UI64_HOME" \
  "client/src/components/home/home-model.ts" \
  'a = "  if (perDomain !== null && perDomain > 0 && total % perDomain === 0) {\n"
assert s.count(a) == 1
s = s.replace(a, "  if (perDomain !== null && perDomain > 0) {\n", 1)'

plant "W6-UI64-8" "a missing quota answer falls back to a remembered 40" \
  "$W6_UI64_HELP" \
  "client/src/hooks/usePracticeQuota.ts" \
  'a = "  return usePracticeQuota().data?.freeDailyLimit ?? null;\n"
assert s.count(a) == 1
s = s.replace(a, "  return usePracticeQuota().data?.freeDailyLimit ?? 40;\n", 1)'

plant "W6-UI64-9" "a paid reader gets the per-session cap as the free daily limit" \
  "$W6_UI64_SERVER" \
  "server/lib/practice-quota.ts" \
  'a = "  if (UNLIMITED_PRACTICE_DECISION_CODES.has(decision.code)) {\n    return getPracticeDailyFreeQuota();\n  }\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "W6-UI64-10" "the unlimited shape drops freeDailyLimit" \
  "$W6_UI64_SERVER" \
  "server/lib/practice-quota.ts" \
  'a = "        resetAt: null,\n        freeDailyLimit,\n      }\n"
assert s.count(a) == 1
s = s.replace(a, "        resetAt: null,\n      }\n", 1)'

# ── QMH — the question header: domain, skill, difficulty pills (2026-10-13) ─────────────
# Owner brief (Karl, 2026-10-13) §1: the header on practice, review and the diagnostic (all three
# run in CanonicalPracticePage), never on the timed full-length module; phone layout below lg
# (domain + difficulty, then the skill clamped to two lines). Owner rulings (Karl, 2026-10-13, on
# #1225): neutral pills on the one shared Pill (difficulty not colour-coded), the skill pill the
# header's one focus stop. Each plant mutates product source at an anchor that occurs exactly
# once. The server half (domain/skill/difficulty on /next, and no answer field) is proved by PG
# tests outside this client gate; its plants are in the PR.
QMH_RUNNER="client/src/components/practice/CanonicalPracticePage.runner.test.tsx"
QMH_UNIT="client/src/components/practice/QuestionMetaHeader.test.tsx"
QMH_EXAM="client/src/features/exam/pages/ExamModulePage.test.tsx"
QMH_GUARD="client/src/components/student-ui/shared-primitives.guard.test.ts"

plant "QMH-1" "the runner passes the header nothing (practice, review and diagnostic lose it)" \
  "$QMH_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "        domain={question.domain}\n        skill={question.skill}\n        difficulty={question.difficulty}\n"
assert s.count(a) == 1
s = s.replace(a, "        domain={null}\n        skill={null}\n        difficulty={null}\n", 1)'

plant "QMH-2" "the hook drops the served skill" \
  "$QMH_RUNNER" \
  "client/src/hooks/useCanonicalPractice.ts" \
  'a = "    skill: nonEmptyText(raw.skill),\n"
assert s.count(a) == 1
s = s.replace(a, "    skill: null,\n", 1)'

plant "QMH-3" "the bank's difficulty 1 reads Hard" \
  "$QMH_RUNNER $QMH_UNIT" \
  "packages/shared/src/question-difficulty.ts" \
  'a = "  \"1\": \"Easy\",\n"
assert s.count(a) == 1
s = s.replace(a, "  \"1\": \"Hard\",\n", 1)'

plant "QMH-4" "an undefined difficulty is guessed as Medium" \
  "$QMH_UNIT" \
  "packages/shared/src/question-difficulty.ts" \
  'a = "  return BY_TOKEN[token] ?? null;\n"
assert s.count(a) == 1
s = s.replace(a, "  return BY_TOKEN[token] ?? \"Medium\";\n", 1)'

plant "QMH-5" "phone: the skill shares row 1 instead of its own row" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "className=\"order-3 flex min-w-0 basis-full lg:order-2 lg:basis-auto\""
assert s.count(a) == 1
s = s.replace(a, "className=\"order-1 flex min-w-0 lg:order-2 lg:basis-auto\"", 1)'

plant "QMH-6" "desktop: difficulty drawn first" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "className=\"order-2 shrink-0 lg:order-3\""
assert s.count(a) == 1
s = s.replace(a, "className=\"order-2 shrink-0 lg:order-1\"", 1)'

plant "QMH-7" "the skill is not clamped (a plain span)" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "<ClampedLabel text={skillText} data-testid=\"question-meta-skill\" />"
assert s.count(a) == 1
s = s.replace(a, "<span data-testid=\"question-meta-skill\">{skillText}</span>", 1)'

plant "QMH-8" "the domain pill becomes a second tab stop" \
  "$QMH_RUNNER $QMH_UNIT" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "<Pill data-testid=\"question-meta-domain\" className=\"order-1 shrink-0\">"
assert s.count(a) == 1
s = s.replace(a, "<Pill tabIndex={0} data-testid=\"question-meta-domain\" className=\"order-1 shrink-0\">", 1)'

plant "QMH-9" "with nothing to show, an empty header is still drawn" \
  "$QMH_UNIT" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "  if (domainText === null && skillText === null && difficultyText === null) {\n    return null;\n  }\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "QMH-10" "the header drawn below the question instead of above it" \
  "$QMH_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "      <QuestionMetaHeader\n        domain={question.domain}\n        skill={question.skill}\n        difficulty={question.difficulty}\n      />\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)
b = "        onMissingMcChoices={handleMissingMcChoices}\n      />\n"
assert s.count(b) == 1
s = s.replace(b, b + a, 1)'

plant "QMH-11" "the full-length module draws a question header" \
  "$QMH_EXAM" \
  "client/src/features/exam/pages/ExamModulePage.tsx" \
  'a = "data-testid=\"exam-module\">"
assert s.count(a) == 1
s = s.replace(a, a + "<div data-testid=\"question-meta\">Algebra · Easy</div>", 1)'

plant "QMH-12" "the full-length module payload gains a difficulty" \
  "$QMH_EXAM" \
  "packages/shared/src/exam-runtime-schema.ts" \
  'a = "    current_answer: z.string().nullable(),\n"
assert s.count(a) == 1
s = s.replace(a, a + "    difficulty: z.number().nullable().optional(),\n", 1)'

plant "QMH-13" "the skill pill is not focusable" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "            tabIndex={0}\n            data-testid=\"question-meta-skill-pill\"\n"
assert s.count(a) == 1
s = s.replace(a, "            data-testid=\"question-meta-skill-pill\"\n", 1)'

plant "QMH-14" "the focused skill pill draws no focus ring" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "className={cn(\"group min-w-0 max-w-full rounded-xl\", LYC_FOCUS)}"
assert s.count(a) == 1
s = s.replace(a, "className={cn(\"group min-w-0 max-w-full rounded-xl\")}", 1)'

plant "QMH-15" "focus no longer lifts the skill clamp (no group on the pill)" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "className={cn(\"group min-w-0 max-w-full rounded-xl\", LYC_FOCUS)}"
assert s.count(a) == 1
s = s.replace(a, "className={cn(\"min-w-0 max-w-full rounded-xl\", LYC_FOCUS)}", 1)'

plant "QMH-16" "the difficulty pill is colour-coded" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "className=\"order-2 shrink-0 lg:order-3\""
assert s.count(a) == 1
s = s.replace(a, "className=\"order-2 shrink-0 lg:order-3 border-lyc-lv2-bd bg-lyc-lv2-bg text-lyc-lv2-ink\"", 1)'

plant "QMH-17" "LISA's chip retypes the pill recipe instead of rendering Pill" \
  "$QMH_GUARD" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "          <Pill className=\"truncate\" data-testid=\"tutor-question-chip\">\n            {questionLabel}\n          </Pill>\n"
assert s.count(a) == 1
s = s.replace(a, "          <span className=\"truncate rounded-full border border-lyc-rule bg-lyc-chip px-2.5 py-0.5 text-lyc-meta font-semibold text-lyc-ink\" data-testid=\"tutor-question-chip\">\n            {questionLabel}\n          </span>\n", 1)'

plant "QMH-18" "the pill drops below 14px (12px legacy text)" \
  "$QMH_RUNNER" \
  "client/src/components/student-ui/Pill.tsx" \
  'a = "px-2.5 py-0.5 text-lyc-meta font-semibold text-lyc-ink\";"
assert s.count(a) == 1
s = s.replace(a, "px-2.5 py-0.5 text-xs font-semibold text-lyc-ink\";", 1)'

plant "QMH-19" "the difficulty word is drawn in a level colour inside its pill" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "          {difficultyText}\n"
assert s.count(a) == 1
s = s.replace(a, "          <span className=\"text-lyc-lv4-ink\">{difficultyText}</span>\n", 1)'

plant "QMH-20" "the skill tab stop announces itself as a button" \
  "$QMH_RUNNER" \
  "client/src/components/practice/QuestionMetaHeader.tsx" \
  'a = "            tabIndex={0}\n"
assert s.count(a) == 1
s = s.replace(a, "            tabIndex={0}\n            role=\"button\"\n", 1)'

# ── LISA chat dock follow-ups (owner rulings, Karl, 2026-10-23, on #1300) ─────────────────────
# (1) F-91: the runner's conversations in the LISA history, labelled, read-only; (2) practice gets
# the dock after submit only; (4) Send is an outline icon button in the panel; (5) the bubble never
# covers the calculator. Each plant mutates product source once and must redden the named test.
LD_DOCK="client/src/components/tutor/ChatDock.contract.test.tsx"
LD_RUNNER_UNIT="client/src/components/practice/CanonicalPracticePage.test.tsx"
LD_RUNNER="client/src/components/practice/CanonicalPracticePage.runner.test.tsx"

plant "LD-1" "the LISA history asks for standalone conversations only again (F-91)" \
  "$LD_DOCK" \
  "client/src/hooks/tutor-client.ts" \
  'a = "      const params = new URLSearchParams();\n"
assert s.count(a) == 1
s = s.replace(a, "      const params = new URLSearchParams({ surface: \"standalone\" });\n", 1)'

plant "LD-2" "a review question's conversation loses its label in the history (F-91)" \
  "$LD_DOCK" \
  "client/src/pages/chat.tsx" \
  'a = "  if (conv.source_surface === \"review\") return \"Review question\";"
assert s.count(a) == 1
s = s.replace(a, "  if (conv.source_surface === \"review\") return null;", 1)'

plant "LD-3" "a question's conversation opens with a composer on the LISA page (F-91)" \
  "$LD_DOCK" \
  "client/src/pages/chat.tsx" \
  'a = "      {scopedLabel !== null ? ("
assert s.count(a) == 1
s = s.replace(a, "      {false ? (", 1)'

plant "LD-4" "practice draws the dock before submit" \
  "$LD_RUNNER_UNIT $LD_RUNNER" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "(engine.features.tutorAfterSubmit && showResult && !isDiagnostic)"
assert s.count(a) == 1
s = s.replace(a, "(engine.features.tutorAfterSubmit && !isDiagnostic)", 1)'

plant "LD-5" "the diagnostic draws the dock after submit" \
  "$LD_RUNNER_UNIT" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "(engine.features.tutorAfterSubmit && showResult && !isDiagnostic)"
assert s.count(a) == 1
s = s.replace(a, "(engine.features.tutorAfterSubmit && showResult)", 1)'

plant "LD-6" "practice never gets the dock (the flag off)" \
  "$LD_RUNNER_UNIT $LD_RUNNER" \
  "client/src/lib/engine-config.ts" \
  'a = "    missNote: true,\n    tutorAfterSubmit: true,"
assert s.count(a) == 1
s = s.replace(a, "    missNote: true,\n    tutorAfterSubmit: false,", 1)'

plant "LD-7" "Send in the dock is a filled button again" \
  "$LD_DOCK" \
  "client/src/components/tutor/TutorThreadParts.tsx" \
  'a = "variant={iconSend ? \"lyc-outline\" : \"lyc-primary\"}"
assert s.count(a) == 1
s = s.replace(a, "variant=\"lyc-primary\"", 1)'

plant "LD-8" "the bubble stops reporting its footprint (the dock-bubble layer)" \
  "$LD_DOCK" \
  "client/src/components/tutor/ChatDock.tsx" \
  'a = "  useReportBottomChrome(bubbleRef, \"dock-bubble\");\n"
assert s.count(a) == 1
s = s.replace(a, "  void bubbleRef;\n", 1)'

plant "LD-9" "the side-panel calculator runs down under the bubble" \
  "$LD_RUNNER_UNIT" \
  "client/src/components/practice/CanonicalPracticePage.tsx" \
  'a = "calcBubbleClear > 0 ? { paddingBottom: calcBubbleClear } : undefined"
assert s.count(a) == 1
s = s.replace(a, "undefined", 1)'

# ── LISA launcher (owner brief "LISA launcher redesign + placement", Karl, 2026-10-23, option D) ──
# The speech-bubble launcher (shape, sparkle, name, the free lock), its place in the column, the
# opening lines per surface, the before/after-submit opener split (owner ruling 2026-10-23) and
# "Still confused? Ask LISA" after a wrong answer. Each plant mutates product source once.
LL_LAUNCHER="client/src/components/tutor/LisaLauncher.tsx"
LL_DOCK_SRC="client/src/components/tutor/ChatDock.tsx"
LL_RUNNER_SRC="client/src/components/practice/CanonicalPracticePage.tsx"

plant "LL-1" "the launcher loses its tight bottom-right corner (no speech bubble)" \
  "$LD_DOCK" \
  "$LL_LAUNCHER" \
  'a = " rounded-[14px] rounded-br-[4px] "
assert s.count(a) == 1
s = s.replace(a, " rounded-[14px] ", 1)'

plant "LL-2" "the launcher draws no sparkle" \
  "$LD_DOCK" \
  "$LL_LAUNCHER" \
  'a = "        ) : (\n          <LisaSparkle />\n        )}"
assert s.count(a) == 1
s = s.replace(a, "        ) : null}", 1)'

plant "LL-3" "the free launcher loses its lock" \
  "$LD_DOCK" \
  "$LL_LAUNCHER" \
  'a = "        {locked ? (\n          <Lock"
assert s.count(a) == 1
s = s.replace(a, "        {false ? (\n          <Lock", 1)'

plant "LL-4" "the launcher is not named Ask LISA" \
  "$LD_DOCK" \
  "$LL_LAUNCHER" \
  'a = "export const LISA_LAUNCHER_LABEL = \"Ask LISA\";"
assert s.count(a) == 1
s = s.replace(a, "export const LISA_LAUNCHER_LABEL = \"LISA\";", 1)'

plant "LL-5" "the panel header loses the sparkle" \
  "$LD_DOCK" \
  "$LL_DOCK_SRC" \
  'a = "<span className=\"flex shrink-0 text-lyc-ink-strong\">\n          <LisaSparkle />\n        </span>"
assert s.count(a) == 1
s = s.replace(a, "<span className=\"flex shrink-0 text-lyc-ink-strong\" />", 1)'

plant "LL-6" "Home opens with another line" \
  "$LD_DOCK" \
  "$LL_DOCK_SRC" \
  'a = "  home: \"What do you want to work on?\","
assert s.count(a) == 1
s = s.replace(a, "  home: \"Ask LISA about a question you missed.\",", 1)'

plant "LL-7" "Review opens with Home's line" \
  "$LD_DOCK" \
  "$LL_DOCK_SRC" \
  'a = "  review: \"Want help with your past mistakes?\","
assert s.count(a) == 1
s = s.replace(a, "  review: \"What do you want to work on?\",", 1)'

plant "LL-8" "after submit the runner dock keeps the before-submit opener" \
  "$LD_DOCK" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "copy={submitted ? QUESTION_SCOPE_AFTER_SUBMIT_COPY : QUESTION_SCOPE_COPY}"
assert s.count(a) == 1
s = s.replace(a, "copy={QUESTION_SCOPE_COPY}", 1)'

plant "LL-9" "before submit the review dock already shows the after-submit line" \
  "$LD_DOCK" \
  "client/src/components/tutor/ScopedTutorPanel.tsx" \
  'a = "copy={submitted ? QUESTION_SCOPE_AFTER_SUBMIT_COPY : QUESTION_SCOPE_COPY}"
assert s.count(a) == 1
s = s.replace(a, "copy={QUESTION_SCOPE_AFTER_SUBMIT_COPY}", 1)'

plant "LL-10" "the runner tells the dock the item is never submitted" \
  "$LD_RUNNER_UNIT $LD_RUNNER" \
  "$LL_RUNNER_SRC" \
  'a = "            submitted: showResult,\n"
assert s.count(a) == 1
s = s.replace(a, "            submitted: false,\n", 1)'

plant "LL-11" "Still confused? shows after a correct answer too" \
  "$LD_RUNNER_UNIT" \
  "$LL_RUNNER_SRC" \
  'a = "{dockTutor && showResult && isCorrect === false ? ("
assert s.count(a) == 1
s = s.replace(a, "{dockTutor && showResult ? (", 1)'

plant "LL-12" "Still confused? shows before submit" \
  "$LD_RUNNER_UNIT" \
  "$LL_RUNNER_SRC" \
  'a = "{dockTutor && showResult && isCorrect === false ? ("
assert s.count(a) == 1
s = s.replace(a, "{dockTutor && isCorrect !== true ? (", 1)'

plant "LL-13" "Still confused? does not open the dock" \
  "$LD_RUNNER_UNIT" \
  "$LL_RUNNER_SRC" \
  'a = "onClick={() => dockRef.current?.open()}"
assert s.count(a) == 1
s = s.replace(a, "onClick={() => undefined}", 1)'

plant "LL-14" "the dock's open() handle does nothing" \
  "$LD_DOCK" \
  "$LL_DOCK_SRC" \
  'a = "useImperativeHandle(handle, () => ({ open: openFromLauncher }));"
assert s.count(a) == 1
s = s.replace(a, "useImperativeHandle(handle, () => ({ open: () => undefined }));", 1)'

plant "LL-15" "the dock sits at the screen's right edge, not its column's" \
  "$LD_DOCK" \
  "$LL_DOCK_SRC" \
  'a = ": `${column.right + DOCK_EDGE_PX}px`;"
assert s.count(a) == 1
s = s.replace(a, ": `${DOCK_EDGE_PX}px`;", 1)'

plant "LL-16" "the open panel ignores its column's width" \
  "$LD_DOCK" \
  "$LL_DOCK_SRC" \
  'a = "Math.min(DOCK_PANEL_MAX_PX, column.width - DOCK_PANEL_COLUMN_INSET_PX)"
assert s.count(a) == 1
s = s.replace(a, "DOCK_PANEL_MAX_PX", 1)'

plant "LL-17" "the dock drops below its column's bottom edge" \
  "$LD_DOCK" \
  "$LL_DOCK_SRC" \
  'a = "Math.max(chrome, column?.bottom ?? 0) + DOCK_EDGE_PX"
assert s.count(a) == 1
s = s.replace(a, "chrome + DOCK_EDGE_PX", 1)'

plant "LL-18" "the runner's dock is not anchored to the question area" \
  "$LD_RUNNER" \
  "$LL_RUNNER_SRC" \
  'a = "          anchor={runnerScrollRef}\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "LL-19" "the runner keeps only the round bubble's width clear" \
  "$LD_RUNNER_UNIT" \
  "$LL_DOCK_SRC" \
  'a = "DOCK_EDGE_PX + LISA_LAUNCHER_WIDTH_PX + 8;"
assert s.count(a) == 1
s = s.replace(a, "DOCK_EDGE_PX + 56 + 8;", 1)'

plant "LL-21" "the launcher drops the student focus ring classes" \
  "$LD_DOCK" \
  "$LL_LAUNCHER" \
  'a = "className={`${LYC_FOCUS} pointer-events-auto"
assert s.count(a) == 1
s = s.replace(a, "className={`pointer-events-auto", 1)'

# ── The runner's docked LISA column (owner brief "restore the pre-#1300 runner layout", Karl,
# 2026-10-26): LISA open is the runner's right column (portalled into its slot), review starts
# open, minimize holds across questions, practice docks on open, the launcher's clearance only
# while minimized. Each plant mutates product source once and must redden the named test.
LDK_RUNNER_SRC="client/src/components/practice/CanonicalPracticePage.tsx"
LDK_DOCK_SRC="client/src/components/tutor/ChatDock.tsx"

plant "LDK-1" "review starts with LISA minimized" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "const [reviewLisaDocked, setReviewLisaDocked] = React.useState(true);"
assert s.count(a) == 1
s = s.replace(a, "const [reviewLisaDocked, setReviewLisaDocked] = React.useState(false);", 1)'

plant "LDK-2" "practice never docks the column it opened" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "sessionItemId !== null && practiceLisaDockedItem === sessionItemId);"
assert s.count(a) == 1
s = s.replace(a, "sessionItemId !== null && false);", 1)'

plant "LDK-3" "the launcher's clearance stays while LISA is docked open" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "            dockTutor && !lisaColumnOpen && !dockClearsColumn\n"
assert s.count(a) == 1
s = s.replace(a, "            dockTutor && !dockClearsColumn\n", 1)'

plant "LDK-4" "the minimized column is not hidden" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "                : \"hidden\"\n"
assert s.count(a) == 1
s = s.replace(a, "                : \"flex\"\n", 1)'

plant "LDK-5" "the docked panel floats instead of going into the runner's column" \
  "$LD_DOCK" \
  "$LDK_DOCK_SRC" \
  'a = "            ? createPortal(panel, docked.slot)\n"
assert s.count(a) == 1
s = s.replace(a, "            ? panel\n", 1)'

plant "LDK-6" "the dock does not tell the runner it opened or closed" \
  "$LD_DOCK" \
  "$LDK_DOCK_SRC" \
  'a = "      docked?.onOpenChange(next === \"open\");\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "LDK-7" "the docked dock ignores open-on-mount" \
  "$LD_DOCK" \
  "$LDK_DOCK_SRC" \
  'a = "      docked?.defaultOpen === true ? \"open\" : \"collapsed\",\n"
assert s.count(a) == 1
s = s.replace(a, "      \"collapsed\",\n", 1)'

plant "LDK-8" "the docked panel sizes itself instead of filling the column" \
  "$LD_DOCK" \
  "$LDK_DOCK_SRC" \
  'a = "          ? { width: \"100%\", height: \"100%\" }\n"
assert s.count(a) == 1
s = s.replace(a, "          ? { width, height: \"70vh\" }\n", 1)'

# ── The docked runner's width tiers (owner ruling on #1322, Karl, 2026-10-26): 360px from 1338,
# 300px from W3 (1278) with the three columns side by side, and below W3 the calculator and LISA
# take turns (the last opened wins; the automatic yield is not the student's minimize).
plant "LT-1" "the narrow tier's LISA column is not 300px" \
  "$LD_RUNNER_UNIT" \
  "client/src/components/math/calculator-layout.ts" \
  'a = "export const DOCKED_LISA_NARROW_COLUMN_PX = 300 + DOCKED_LISA_INSET_PX; // 312"
assert s.count(a) == 1
s = s.replace(a, "export const DOCKED_LISA_NARROW_COLUMN_PX = 340 + DOCKED_LISA_INSET_PX; // 312", 1)'

plant "LT-2" "LISA's column stays narrow at 1338px and up" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "  const lisaColumnPx = lisaColumnWide\n    ? DOCKED_LISA_COLUMN_PX\n    : DOCKED_LISA_NARROW_COLUMN_PX;"
assert s.count(a) == 1
s = s.replace(a, "  const lisaColumnPx = DOCKED_LISA_NARROW_COLUMN_PX;", 1)'

plant "LT-3" "the three columns need 1338px again (W3 ignored)" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "  const threeColumnsFit = useMinWidth(DOCKED_NARROW_SPLIT_BREAKPOINT);"
assert s.count(a) == 1
s = s.replace(a, "  const threeColumnsFit = useMinWidth(DOCKED_SPLIT_BREAKPOINT);", 1)'

plant "LT-4" "below W3 LISA never yields to the calculator" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "    lastToolOpened === \"calc\";\n"
assert s.count(a) == 1
s = s.replace(a, "    false;\n", 1)'

plant "LT-5" "below W3 reopening LISA leaves the calculator open" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "              if (!threeColumnsFit && isCalculatorExpanded)\n                setIsCalculatorExpanded(false);\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "LT-6" "opening the calculator is not recorded as the last tool opened" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "                if (!isCalculatorExpanded) setLastToolOpened(\"calc\");\n"
assert s.count(a) == 1
s = s.replace(a, "", 1)'

plant "LT-7" "the automatic yield counts as the student's minimize" \
  "$LD_RUNNER_UNIT" \
  "$LDK_RUNNER_SRC" \
  'a = "                if (!isCalculatorExpanded) setLastToolOpened(\"calc\");\n"
assert s.count(a) == 1
s = s.replace(a, "                if (!isCalculatorExpanded) setLastToolOpened(\"calc\");\n                if (!isCalculatorExpanded && !threeColumnsFit) setReviewLisaDocked(false);\n", 1)'

plant "LT-8" "a suppressed dock still draws its panel" \
  "$LD_DOCK" \
  "$LDK_DOCK_SRC" \
  'a = "    const shownView = suppressed && view === \"open\" ? \"minimized\" : view;"
assert s.count(a) == 1
s = s.replace(a, "    const shownView = view;", 1)'

# Owner ruling on #1322 (Karl, 2026-10-26): the 300px column's chip reads "N of M".
plant "LC-1" "the 300px column's chip keeps the long Question N of M" \
  "$LD_RUNNER_UNIT $LD_RUNNER" \
  "$LDK_RUNNER_SRC" \
  'a = "  const dockQuestionLabel = lisaColumnWide\n    ? questionLabel\n"
assert s.count(a) == 1
s = s.replace(a, "  const dockQuestionLabel = true\n    ? questionLabel\n", 1)'

# ── LISA history follow-ups (owner rulings, Karl, 2026-10-24, on #1305/#1310) ─────────────────
# The approved read-only note, and the history label "Practice question · Oct 21" (type and the
# conversation's created_at, through the one formatter's short month-day).
LH_CHAT="client/src/pages/chat.tsx"

plant "LH-1" "the read-only note goes back to the unapproved wording" \
  "$LD_DOCK" \
  "$LH_CHAT" \
  'a = "  \"This chat was about one question. To keep going, open that question and ask LISA there.\";"
assert s.count(a) == 1
s = s.replace(a, "  \"This conversation is about one question. To keep going, open LISA on that question.\";", 1)'

plant "LH-2" "the history label dates the chat by its last activity" \
  "$LD_DOCK" \
  "$LH_CHAT" \
  'a = "  const day = formatDate(conv.created_at, \"short-month-day\");"
assert s.count(a) == 1
s = s.replace(a, "  const day = formatDate(conv.updated_at, \"short-month-day\");", 1)
a = "  created_at: string;\n}): string | null {"
assert s.count(a) == 1
s = s.replace(a, "  created_at: string;\n  updated_at: string;\n}): string | null {", 1)'

plant "LH-3" "the history label drops the date" \
  "$LD_DOCK" \
  "$LH_CHAT" \
  'a = "  return day === null ? type : `${type} \\u00b7 ${day}`;"
assert s.count(a) == 1
s = s.replace(a, "  return type;", 1)'

plant "LH-4" "the history label's separator is a hyphen" \
  "$LD_DOCK" \
  "$LH_CHAT" \
  'a = "  return day === null ? type : `${type} \\u00b7 ${day}`;"
assert s.count(a) == 1
s = s.replace(a, "  return day === null ? type : `${type} - ${day}`;", 1)'

plant "LH-5" "the short month-day spells the month in full" \
  "$LD_DOCK client/src/lib/format-date.test.ts" \
  "client/src/lib/format-date.ts" \
  'a = "      const d = dayParts(p, { month: \"short\", day: \"numeric\" });\n"
assert s.count(a) == 1
s = s.replace(a, "      const d = dayParts(p, { month: \"long\", day: \"numeric\" });\n", 1)'

plant "LL-20" "the launcher loses its accent fill" \
  "$LD_DOCK client/src/pages/lyceon-dashboard.test.tsx" \
  "$LL_LAUNCHER" \
  'a = " border-0 bg-lyc-primary-bg px-3 "
assert s.count(a) == 1
s = s.replace(a, " border-0 bg-transparent px-3 ", 1)'

# Quick replies in walkthroughs (owner brief, Karl 2026-11-02; SCL-268): after a LISA reply in a
# walkthrough, "Got it, next step" / "I'm stuck"; hidden while typing; only in a walkthrough, by
# the one shared rule the server also accepts them by.
QR_PANEL="client/src/components/tutor/GuidedChoices.contract.test.tsx"
QR_ROUTE="tests/ci/guided-choices.route.contract.test.ts"

plant "QR-1" "the taps show after any LISA reply, walkthrough or not" \
  "$QR_PANEL" \
  "client/src/components/tutor/TutorConversationBody.tsx" \
  'a = "    detail?.walkthrough_open === true &&\n"
assert s.count(a) == 1
s = s.replace(a, "    true &&\n", 1)'

plant "QR-2" "the taps stay while the student is typing" \
  "$QR_PANEL" \
  "client/src/components/tutor/TutorConversationBody.tsx" \
  'a = "    lastMessage?.role === \"tutor\" &&\n    draft.trim() === \"\";\n"
assert s.count(a) == 1
s = s.replace(a, "    lastMessage?.role === \"tutor\";\n", 1)'

plant "QR-3" "a video tap no longer ends a walkthrough" \
  "$QR_ROUTE tests/ci/guided-choices.contract.test.ts" \
  "packages/shared/src/tutor-guided-choices.ts" \
  'a = "    open = WALKTHROUGH_OPENERS.has(intent);\n"
assert s.count(a) == 1
s = s.replace(a, "    open = open || WALKTHROUGH_OPENERS.has(intent);\n", 1)'

plant "QR-4" "the server accepts a quick reply outside a walkthrough" \
  "$QR_ROUTE" \
  "server/services/tutor-guided-choices.ts" \
  'a = "    return (await conversationWalkthroughOpen(input.conversationId))\n"
assert s.count(a) == 1
s = s.replace(a, "    return (true || (await conversationWalkthroughOpen(input.conversationId)))\n", 1)'

printf '\n────────────────────────────────\n'
echo "plants red as expected: $PASS"
echo "failures:               $FAIL"
echo "plant count: total=$PLANT_NO selected=$SELECTED ran=$RAN red=$PASS"

if [ "$FAIL" -ne 0 ]; then
  echo "GATE FAILED"
  exit 1
fi

if [ "${REVIEW_UI_GATE_SKIP_FINAL_SUITE:-0}" = 1 ]; then
  echo "GATE PASSED (shard $SHARD_SPEC) — all plants red, all reverts byte-identical"
  exit 0
fi

# Final proof: with every plant reverted, the suite is green again.
echo
echo "Re-running the full client suite on the restored tree..."
if "${VITEST[@]}" run client/src >/dev/null 2>&1; then
  echo "GATE PASSED — all plants red, all reverts byte-identical, suite green"
  exit 0
fi
echo "!! suite is NOT green after revert"
exit 1
