# Tasks

## 1. The Time view's code becomes the Spent view's

- [x] 1.1 Rename `src/widgets/changes/time-view.tsx` and `time-view.test.tsx` to `spent-view.tsx` and `spent-view.test.tsx` (`git mv`), and `timeView()`, `timeViewNodes()` and `noteTimeView()` to `spentView()`, `spentViewNodes()` and `noteSpentView()`, with their imports and doc comments saying "Spent view"; keep the timing data layer's names (design: "Naming: the view is Spent, the data stays time"). No behavior changes. Verify that `pnpm run typecheck`, `pnpm run lint` and `pnpm test` pass, and that no source file outside the gallery still names `timeView`, `timeViewNodes`, `noteTimeView` or `time-view`.

## 2. Two-level memory

- [x] 2.1 Add `artifact?: string` to `ChangeMemory` (`src/entities/change/memory.ts`), keep it in `compact()`, and add `changeView(memory)`, which reads a saved `time` view as `spent`, and a saved `proposal`, `specs` or `design` view as `view: 'artifacts'` with that artifact (design: "Memory: `view` plus `artifact`, normalized on read"); update the type's doc comment. Verify with `memory.test.ts`: an artifact written for a change reads back after `remount()` and is gone after `forgetGone()` no longer finds the change; `view: 'design'` with no artifact reads as Artifacts with Design; `view: 'time'` reads as `spent`; and `pnpm run typecheck` passes.
- [x] 2.2 In `src/widgets/changes/state.ts`, derive `views` through `changeView()`, add a derived `artifacts` record to `ChangeListState`, and add `chooseArtifact(key, artifact)`, which writes `view: 'artifacts'` and the artifact together; `chooseView()` leaves `artifact` as it is. Verify with tests that choosing Design, then Tasks, then Artifacts keeps Design, and that `pnpm test` passes.
- [x] 2.3 Update `CLAUDE.md`: the "Memory" bullet (each change's view and the artifact chosen in its Artifacts row: `view` and `artifact` in `ChangeMemory`), and every mention of the Time view, its zap button and the renamed functions (the Spent view, reached from the strip's Spent entry). Verify that `pnpm run lint` passes, and that `CLAUDE.md` no longer mentions a zap button, the "Time view" or `noteTimeView()`.

## 3. Tasks, Artifacts and Spent

- [x] 3.1 Rework `stripViews()` into the top entries `tasks`, `artifacts` and `spent`, drawn as "Tasks", "Artifacts" and "Spent", with their disabled rules; add `artifactViews()` and `shownArtifact()`; remove `timeButton()` (design: "Entry ids", "What shows"). Verify with `details.test.tsx` tests for change-list's "Artifact strip" (LIST-192, LIST-193, LIST-213, LIST-327, LIST-328) scenarios (including "Every planning artifact blocked" (LIST-327) and "Tasks as the only artifact" (LIST-328)) and "Spent entry" (LIST-269, LIST-270, LIST-272, LIST-273, LIST-330) scenarios, and that no source or test file outside the gallery still names "Show time" or "Hide time".
- [x] 3.2 Draw the Artifacts row in `changeDetails()` for the `artifacts` view, keyed `<id>-artifact-row-<change>`, with its entries through `tabStrip()` and `end: []`, spanning the row's width, then the current artifact's muted line; a press calls `chooseArtifact()` (design: "The Artifacts row: full width"). Verify with tests for change-list's "Artifacts row" (LIST-331, LIST-332, LIST-333, LIST-334, LIST-335) and "Change views" (LIST-264, LIST-265, LIST-266, LIST-267, LIST-268) scenarios. Also covers DATA-024, DATA-025.
- [x] 3.3 Update the tests for change-list's "Groups button in the list" (LIST-279), "Remembered view" (LIST-274, LIST-275, LIST-277, LIST-336; including "A view saved before the Artifacts entry" (LIST-336), through `persisted`) and "Reading a change's time" (LIST-304, LIST-305, LIST-306, LIST-307, LIST-308), for the renamed Spent view's requirements ("Spent view" (LIST-280, LIST-281, LIST-282), "Spent measure" (LIST-283, LIST-284, LIST-285), "Spent amounts" (LIST-287, LIST-288, LIST-289, LIST-290), "Spent items" (LIST-291, LIST-292, LIST-293, LIST-294), "Remembered Spent measure" (LIST-300, LIST-301)), and for change-page's "Expanding the change's groups" (PAGE-052, PAGE-055), "Change page content" (PAGE-068, PAGE-069; including "Artifacts on the page" (PAGE-069): the row comes after the pinned strip, in the page's body), "Choices shared with the Changes view" (PAGE-468) and "Spent view on a change's page" (PAGE-117, PAGE-118). The Spent view is now reached by pressing "Spent". Verify that `pnpm test` passes. Also covers LIST-295, LIST-296, LIST-297, LIST-298, LIST-302, DATA-122.

## 4. Expanding only what fits

- [x] 4.1 In `countThatFit()` (`src/widgets/changes/list.tsx`), count 7 nodes for each of the strip's entries instead of each artifact's tab and the zap button, and add the Artifacts row's nodes for a change on that view (design: "Layout count"); update its comment. Verify that the expand-all tests against the 5,000-node limit pass with changes on Tasks, Artifacts and Spent, and that a change on Artifacts lets fewer changes fit than one on Tasks with no groups open.

## 5. Live checks

- [x] 5.1 Load the plugin (`orca plugin dev watch . --check --shot .orca/shots`) and take shots at `--width 220`, `280` and `320` of the Active tab with a change's details on Tasks, Artifacts (Design chosen) and Spent, and of a change's page on Artifacts, scrolled and not, with the samples and with the worktree's changes. Verify that:
  - the three entries stay on one row;
  - the Artifacts row spans the width, ending 9px from the right edge as the measure row does;
  - the groups button disappears off Tasks without moving the entries;
  - Spent is disabled for a change without a timing log;
  - on the page, the row scrolls while the strip stays.
- [x] 5.2 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate two-level-view-strip --strict`. Verify that all pass.

## 6. After verification

- [x] 6.1 Make the Spent view's measure row keep its entries' amounts whole and shorten the wall time first, as "Narrow measure row" (LIST-286) says: `entriesWidth()` (`src/widgets/changes/spent-view.tsx`) underestimates the entries' width, so at 280px a change's page shows "Cost ~$9.…" cut short beside "31m wall" whole. Measure the entries in shots, correct the estimate, and update its doc comment and test. Verify with `spent-view.test.tsx`, and with shots at `--width 220`, `280` and `320` of a change's page and a list on its Spent view, that both amounts show whole and only the wall time is shortened.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
