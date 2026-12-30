# Tasks

The code for these tasks is already on the branch (uncommitted). Each task checks one part against the specs and ticks once its checks pass. A task that finds a gap fixes it first.

## 1. Per-task busy times in the worker

- [x] 1.1 Check that `taskTimes()` in `src/shared/openspec/timing.ts` splits busy time as the `panel-data` delta's "A task's busy time" (DATA-095, DATA-096, DATA-097) says: in turn, across turns, in the same edit, never ticked. Verify the `taskTimes` test in `src/shared/openspec/timing.test.ts` passes, and that `npm run timing -- show-full-task-text` gives the same per-task times.
- [x] 1.2 Check that `readChange` in `src/openspec-reader/scan.ts` sets `Task.busyMs` for ticked tasks and leaves it out without a log. Verify the "gives each task ticked…" test in `src/openspec-reader/scan.test.ts` passes, and that `orca plugin dev request . openspec.archive` returns per-task `busyMs` on Orca's runtime. Covers DATA-098.

## 2. Counts, progress row and archived rows

- [x] 2.1 Check the count colors in change and group rows, active and archived ("Count colors" (LIST-027, LIST-028, LIST-029), "Change rows" (LIST-003, LIST-004), "Task groups" (LIST-194)). Verify the orange-counts test in `src/widgets/changes/list.test.tsx` and the group-row tests in `details.test.tsx` pass. Also covers LIST-019.
- [x] 2.2 Check the progress row: "Spent <time>", the archive date first for archived changes, the muted count, and the placeholder (i) named "Time details" that does nothing ("Change progress row" (LIST-207), "Change time" (LIST-244, LIST-245, LIST-246, LIST-247, LIST-248, LIST-249), "Archive date in the progress row" (LIST-252, LIST-253, LIST-254), "Time details button" (LIST-255)). Verify the progress-row tests in `details.test.tsx` and the change pages' tests pass.
- [x] 2.3 Check that archived rows show the name without a date ("Archived change rows" (LIST-045, LIST-047, LIST-048)), and the month dividers with their spent totals ("Archive months" (LIST-053, LIST-054, LIST-055)). Verify the month-divider test in `list.test.tsx` passes, and check a live shot of the Archived tab at 280 and 360px.

## 3. Dashboards

- [x] 3.1 Check the list dashboards' cells: "Spent" in place of "Updated" and "Last archived", no "Oldest" on Done, and orange "Tasks" while tasks are left ("List dashboard" (LIST-071, LIST-072, LIST-074), "List dashboard's values" (LIST-077, LIST-079, LIST-080, LIST-081), "List dashboard of each Active state" (LIST-240, LIST-241), "Tasks left in a list dashboard" (LIST-082, LIST-256)). Verify `src/pages/active/page.test.tsx` and the Archived tab's dashboard tests pass.
- [x] 3.2 Check the change pages' dashboards: active "Spent", "Tasks", "Next"; archived "Spent", "Archived", "Tasks"; the "Tasks" colors; the 8px space above the progress row ("Change dashboard" (PAGE-036, PAGE-037), "Change dashboard's values" (PAGE-041, PAGE-042, PAGE-043, PAGE-045), "Tasks on a change's page" (PAGE-046, PAGE-047, PAGE-048)). Verify `src/pages/active-change/page.test.tsx` and `src/pages/archived-change/page.test.tsx` pass.

## 4. Times at the end of rows

- [x] 4.1 Check the Spent cells' info buttons in every list and on both change pages: shown only with something to show, named "Show times" / "Hide times", outlined while on, one shared choice ("Times button in a list's Spent cell" (LIST-257, LIST-258, LIST-259), "Times button in a change's Spent cell" (PAGE-442, PAGE-466, PAGE-467)). Verify the times test in `src/widgets/changes/details.test.tsx` passes.
- [x] 4.2 Check the times at the end of change, group and task rows, and at the end of an open task's full text with no-break spaces ("Times at the end of rows" (LIST-107, LIST-108, LIST-109), "An open task's time" (LIST-260, LIST-261)). Verify the same test's row and full-text assertions pass, and check a live shot with times on.
- [x] 4.3 Check that the choice is remembered per scope and across a remount ("Remembered times" (LIST-118, LIST-119)). Add a test to `src/widgets/changes/details.test.tsx` that shows the times, calls `remount()`, and finds them still shown, and that a different scope starts with them hidden. Verify it passes.
- [x] 4.4 Check that "expand all" counts the time nodes. Verify the "counts the busy times of archived rows that show" test in `list.test.tsx` passes, with the drawn size between 3,500 and 4,500.

## 5. Docs and integration

- [x] 5.1 Update CLAUDE.md: add the times choice (`rowTimes`) to the person's choices under "Memory", and per-task `busyMs` to "Data" and "Timing". Verify that `npm run lint` passes and that CLAUDE.md names `rowTimes` and `taskTimes`.
- [x] 5.2 Run the full checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run check`, and `openspec validate show-spent-times --strict`. Verify that all pass.

## Workflow follow-up

- Rebuild this session's turns for the change from its transcript with `npm run timing:rebuild -- show-spent-times <session>` (dry run first), then `--write`.
- Archive with the `openspec-archive-change` skill once applied, so the deltas merge into `openspec/specs/`.
