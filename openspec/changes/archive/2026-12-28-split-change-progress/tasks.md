# Tasks

## 1. The parts and the whole

- [x] 1.1 Add `planningParts()` and `changeProgress()` to `src/entities/change/progress.ts` and export them from the slice's `index.ts` (design: "`progress.ts` works out the parts, and the whole from them"). Verify with tests in a new `src/entities/change/progress.test.ts` for each scenario of change-list's "Parts of a change's progress" (LIST-181, LIST-182, LIST-183, LIST-184, LIST-185, LIST-186, LIST-187), and for a change with neither artifacts nor tasks, which has no progress.

## 2. One line in the lists and the footer

- [x] 2.1 Let `countBadge()` in `src/shared/ui/progress.tsx` take the percent and the name of its line, and draw the line with no count without tasks, in the warning tone (design: "One line in the lists"). Verify with tests in `progress.test.tsx` for a given percent, for no tasks, for an empty line, and that a badge given neither draws as before.
- [x] 2.2 Have `changeStatus()` in `src/widgets/changes/list.tsx` draw a change's line with `changeProgress()`, also without tasks, after the time or cost with no dot. Verify with tests in `list.test.tsx` for the scenarios that the delta adds or changes in "Change rows" (LIST-006, LIST-008), "Count progress line" (LIST-018, LIST-021, LIST-023), "Progress line of a change without tasks" (LIST-188, LIST-189), "Progress line colors" (LIST-024, LIST-026) and "Times at the end of rows" (LIST-110), with one in `src/app/sessions.test.tsx` that a change without tasks ends in one way in the footer and in the list, and that `hidden-tasks.test.tsx` passes with only its lines' percents changed.
- [x] 2.3 Have `countThatFit()` count a line's strips by `changeProgress()` (design: "The counts of nodes follow"). Verify with the tests that hold its count to what the rows draw, with changes without tasks among them.
- [x] 2.4 Update `CLAUDE.md`: what `progress.ts` works out, under `src/entities/change/`, and what a row's line shows, under `src/widgets/changes/`. Verify that no sentence there still says that a change's line shows its tasks alone.

## 3. The line in parts on a change's page

- [x] 3.1 Let `progressRow()` take `parts` and draw them before the tasks' line, and leave out the text at the end without tasks; hand the parts on in `dashboard()` (design: "The page's line is a row of lines"). Verify with tests in `progress.test.tsx` for the parts' widths, fills, tones and names, and that a row without parts draws as before.
- [x] 3.2 Have both change pages pass `planningParts()`, and show the row for a change without tasks that has artifacts. Verify with tests in `src/pages/active-change/page.test.tsx` and `src/pages/archived-change/page.test.tsx` for the scenarios of "Progress line in parts" (PAGE-418, PAGE-419, PAGE-420, PAGE-421, PAGE-422), "Names of a progress line's parts" (PAGE-436) and "Change progress row" (PAGE-386, PAGE-387, PAGE-388, PAGE-389, PAGE-390, PAGE-391), and for the changed ones of "Change dashboard's values" (PAGE-042) and "Archive time on a change's page" (PAGE-099).
- [x] 3.3 Check the test "draws no more than `pageNodes` around the rows of a page", with a change without tasks added to it, and raise `pageNodes` in `src/widgets/changes/room.ts` if it fails. Update `CLAUDE.md`: the page's progress row, and the numbers under "Orca limits" if `pageNodes` changed. Verify that `pnpm test` passes.
- [x] 3.4 Draw every progress line 6px tall, with six strips, and count the strip more wherever a filled line is counted: `countThatFit()`, `groupNodes()`, `spentNodes`, `sessionsNodes()`, and the numbers that `CLAUDE.md` gives (design: "Lines of 6px"). Verify with the tests that hold those counts to what is drawn.
- [x] 3.5 Fill the artifacts' parts of a page's line in the accent, whatever the tasks' part is in. Verify with tests in `progress.test.tsx` and `src/pages/active-change/page.test.tsx` for the scenarios of "Colors of a progress line's parts" (PAGE-434, PAGE-435).
- [x] 3.6 Put a header over each part of a page's line, cut where the part is too narrow, and raise `pageNodes` with the numbers that `CLAUDE.md` gives (design: "A header over each part"). Verify with tests in `progress.test.tsx` and `src/pages/active-change/page.test.tsx` for the scenarios of "Headers of a progress line's parts" (PAGE-430, PAGE-431, PAGE-433), and with the test that holds `pageNodes` to what a page draws.
- [x] 3.7 Draw the four parts of a page's line in one width, a quarter of the line each, and leave the weights to the lists' lines (design: "The page's line is a row of lines"). Verify with tests in `progress.test.tsx` for the parts' widths.

## 4. What people read

- [x] 4.1 Update `README.md`: what a row's small bar shows, that a change still being planned has one, and the parts of the line on a change's page. Verify that it says why 2 of 11 tasks can stand beside a line that is a third full.
- [x] 4.2 With the person's approval of the development copy, run `pnpm run dev` and make `images/panel.png` again over the sample changes, in the form of the old one, and check its description in `README.md`. Verify by looking at it that each callout points at something that shows, and that the page's line has its parts.
- [x] 4.3 Add a changeset (`pnpm changeset`, minor) that says that a change's progress now counts its proposal, specs and design, and that a change without tasks shows it too. Verify that `pnpm run lint` passes.

## 5. Checks of the whole

- [x] 5.1 In the development copy, or of the scenarios in `src/panel.check.ts` that show each step of progress, take shots at `--width 220`, `280` and `320`, in light and dark, of both lists, the Sessions footer and the pages of changes that are being planned, under way, finished and without tasks. Verify that:
  - the page's parts and the gaps between them can be told apart, and the line is as wide as the strip under it;
  - a row's line at 15%, 30% and 45% can be seen and differs;
  - lines stay in one column in the lists, with and without a count, and nothing else moved.
- [x] 5.2 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate split-change-progress --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
