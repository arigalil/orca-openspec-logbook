# Tasks

`copy` below is a clone of `.orca/session-page.bundle`, made outside the repository (design: "Context"). Its code is from another change: take over what a task names, and adapt it.

## 1. The check mark

- [x] 1.1 Run `pnpm run types`, `typecheck`, `lint`, `test`, `check` and `validate`. Verify that each exits 0, and write the number of tests that `pnpm test` reports at the end of this line, as the baseline. Baseline: 1103 tests.
- [x] 1.2 Draw a done task's mark as the check mark, with its two images, in `leafMark()` (`src/shared/ui/tree.tsx`), and lower `freeLength` in `src/widgets/changes/room.ts` (design: "The check mark"; `copy`, commit `36b9fb2`, without its session page). Verify with tests on change-page's "A done task's mark" (PAGE-148, PAGE-149, PAGE-150), "Task rows" (PAGE-145) and "Spent items" (PAGE-221), in both themes, that the numbers of done and open tasks start in one column, and that the counts in `room.ts` hold for a done task with a text just short of counting for more.
- [x] 1.3 Add a patch changeset for the check mark, and describe the images in `CLAUDE.md` ("Orca limits"). Verify each statement against the code, and that `pnpm run lint` passes.

## 2. Log, with Spent in it

- [x] 2.1 Give `ChangeMemory` its `log` field and read a saved `spent` or `time` as Log with Spent, in `src/entities/change/memory.ts`, with the derived atom and `chooseLog()` in `src/widgets/changes/state.ts` (design: "Ids and memory"). Verify with tests on change-page's "Remembered view" (PAGE-179, PAGE-182) and "A Spent view saved before the Log entry" (PAGE-193), with `remount()` for a hidden panel and a restart, that a page that follows its change keeps the choice, and that a change that is gone loses it.
- [x] 2.2 Put "Log" in Spent's place on the strip and draw the Log row, in `src/widgets/changes/details.tsx` (design: "The Log row"). The row offers "Spent" alone until 4.2. Change the helper in `src/testing/panel.ts` that presses a strip's entry, and the tests that go to Spent. Verify with tests on "Artifact strip" (PAGE-120, PAGE-124), "Log entry" (PAGE-183, PAGE-184, PAGE-185, PAGE-186, PAGE-187), "Change views" (PAGE-129), "Change page content" (PAGE-068), "Reading a change's time" (PAGE-227), "Phases button" (PAGE-202, PAGE-203, PAGE-204, PAGE-205) and "Expanding the change's groups" (PAGE-052), and that the nodes around a view's rows stay within `pageNodes`.
- [x] 2.3 Describe the strip, the row and the memory in `CLAUDE.md` (`src/widgets/changes/`, "Memory" and "In the panel" under Timing). Verify that `grep -n "Spent entry" CLAUDE.md` finds nothing that is no longer so.

## 3. Reading the events

- [x] 3.1 Make a change's events from its log's lines, in the new `src/shared/openspec/events.ts` (design: "The events are a request of their own"). Verify with `events.test.ts` on the scenarios of panel-data's "A change's events" (DATA-123, DATA-124, DATA-125), that names are cut after 300 characters, and over this repository's archive that every log gives as many events as it has lines.
- [x] 3.2 Answer `openspec.events`: its types in `protocol.ts`, `readEvents()` in `src/openspec-reader/scan.ts` and the handler in `src/worker.ts`. Verify with tests on "Reading one change's events" (DATA-127, DATA-128) and "Number of a change's events" (DATA-130), with a log that the account may not read, a link in its place, and 20,000 lines with names of 300 Chinese characters within Orca's limits for an answer.
- [x] 3.3 Move the reads out of `src/entities/change/documents.ts` into `view-reads.ts` (design: "Read as a document is"). Verify that every test of the documents and their views passes unchanged.
- [x] 3.4 Read a change's events in the panel, in `src/entities/change/events.ts`: noted as the view draws, read by the heartbeat and by `readShown()`, asked for again on Refresh and after a failed read, forgotten with the worktree, and taken along by `followChange()`. Verify with heartbeat tests on change-page's "Reading a change's events" (PAGE-272, PAGE-273, PAGE-274, PAGE-275, PAGE-276), on "Another worktree's answer" (DATA-129) and on "Choices that follow a change" (PAGE-075), that no request is sent while the view doesn't show or the sample changes do, and that an equal answer draws nothing.
- [x] 3.5 Make the sample changes' events (design: "The sample changes"). Verify with tests on "Sample changes' events" (DATA-131, DATA-132): for each sample change with a busy time, the same phases, documents and ticked tasks as its breakdown, and one event of each kind among them all.
- [x] 3.6 Describe the request, the reads and the samples in `CLAUDE.md` ("Data", "Reading" and `src/entities/change/`). Verify each statement against the code.

## 4. The Events view

- [x] 4.1 Give `treeNode()` its `medium` (`copy`, `src/shared/ui/tree.tsx`). Verify with tests in `tree.test.tsx` that rows without it draw what they did.
- [x] 4.2 Draw the Events view in `src/widgets/changes/events-view.tsx` and offer it in the Log row (design: "One row for each line"; `copy`, `src/pages/session/timeline.tsx` and `rows.ts`). Verify with tests on "Log row" (PAGE-188, PAGE-189, PAGE-190, PAGE-191, PAGE-192), "Events view" (PAGE-254, PAGE-255, PAGE-256, PAGE-257), "An event's row" (PAGE-258, PAGE-259), "What an event's row says" (PAGE-260, PAGE-261, PAGE-262, PAGE-263, PAGE-264), "Prompts and ends of turns" (PAGE-265, PAGE-266) and "Time of an event" (PAGE-270, PAGE-271), and on what shows before the first answer, after a failed read and without a log.
- [x] 4.3 Fill the layout from the top (design: "Room in the layout"). Verify with tests on "Events that don't fit" (PAGE-277, PAGE-278): the count of each kind of row held to what it draws, and with 1,000 events, texts of 300 Chinese characters and the longest footer, each layout within Orca's three limits.
- [x] 4.4 Add states to `src/panel.check.ts`: the Events view of a sample change under way, that of an archived one, and one with more events than fit. Describe the view in `CLAUDE.md` (`src/widgets/changes/` and "Orca limits"). Verify that `pnpm run check`, `typecheck` and `lint` pass.
- [x] 4.5 Describe Log and its two views in `README.md`, with what Events can't show: what a prompt said, edits of code, commits. Add a minor changeset. Verify each statement against the panel, and that `pnpm exec changeset status` shows a minor bump.

## 5. Checks of the whole

- [x] 5.1 Load the development copy with `pnpm run dev`. If it exits 3 with `approval_required`, tell the person what it grants, and go on only once they agree. Take shots at 220, 280 and 320px, in light and dark, of a change's Tasks, Spent and Events views, with the samples and with this change. Verify that the strip and the Log row show every name whole at 280px, that the marks start under the groups' titles, that marks, words and times each stand in one column, and that the check marks look the same in all three views.
- [x] 5.2 In the live panel, with the Events view of this change open, verify that a ticked task shows on top within 7 seconds, that the view is back after the panel was hidden, that `orca plugin dev request` answers `openspec.events` for an active and an archived change, and that `orca plugin logs local.openspec-logbook` shows no new error.
- [x] 5.3 Make `images/panel.png` again over the sample changes, in the form of the old one, with an Events view and the check marks, and rewrite its description in `README.md`. Ask the person to hide Orca's window if the shots need it. Verify by looking at it that each callout sits on what the text names.
- [x] 5.4 Run the commands of 1.1 again, with `pnpm run release:check` and `openspec validate add-events-view --strict`. Verify that each exits 0, and that `git status` shows nothing left over from the trials.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill and commit it in the same turn.
- Delete `.orca/session-page.bundle` once the change is archived.
- The person starts `/release-change` when they want it released.
