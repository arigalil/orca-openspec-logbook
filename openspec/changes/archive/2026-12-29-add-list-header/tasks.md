# Tasks

## 1. The header

- [x] 1.1 In `src/shared/ui/tab-strip.tsx`, move what `tabStrip()` draws for one tab into a function of its own, and add `endStrip()` (design: "Entries drawn as the strips' are, but only as wide as their names"). Verify with tests in a new `tab-strip.test.tsx` that the entries keep their own width, that one can be current or disabled, and that nothing comes after the last, and that the tests of the panel's tabs and of a change's strips pass unchanged.
- [x] 1.2 Add `hasAmount()`, `listAmount()` and `chooseRowAmount()` to `src/widgets/changes/state.ts` (design: "What a list shows is worked out from its changes"). Verify with tests in `state.test.ts`: each choice over a list that has it, a list without costs, one without either, a time that rounds to nothing, and the stored choice untouched by all of them.
- [x] 1.3 Add `listHeader()` in `src/widgets/changes/list-header.tsx`, export it, and pin it under the dashboards of the Active and the Archived tab (design: "The header is a widget that the two pages pin"). Verify with a test in `list-header.test.tsx` for each scenario of change-list's "List header", "Choosing what rows show", "When the list header shows" and "Lists without the chosen time or cost" that is about the header's entries, and for sidebar-panel's "Fixed views" that the header is outside the body that scrolls.
- [x] 1.4 Start the header with the changes button and what a full bar stands for, show it over every list with a change, with a divider under it on the Active tab, and take the button's place out of the tabs layout (design: "The changes button moves into the header", "The header says what a full bar stands for"). Verify with tests for each scenario of change-list's "What a full bar stands for", "When the list header shows", "Divider under the active list's header" and "Changes button", and of sidebar-panel's "Selected view marking", that `countThatFit()` stays at or under 4,500 nodes, and that `README.md`, `CLAUDE.md`, the changeset and the scenarios say the same.

## 2. One choice for the rows

- [x] 2.1 Have `changeStatus()` take the amount that `listAmount()` gives, in both lists and in the Sessions footer, and remove its form with the amount before the count, `RowEnd`, `rowEnd()`, `canHideTasks()`, `toggleRowTasks()` and `rowTasksChoice` (design: "The amount is the only choice", "One form less for a row's end"). Verify with a test for each scenario of change-list's "Rows with times or costs", "Colors of a row's time or cost", "Share shown by a row's bar", "Colors of a count", "Times at the end of rows" and "Costs at the end of rows", which take over from `hidden-tasks.test.tsx`, and of sessions' "Time and cost of a session's change", and that `grep -rn "rowTasks\|canHideTasks\|RowEnd" src` finds nothing but the saved value in the test of 2.3.
- [x] 2.2 Take the buttons out of the two list dashboards: `spentCell()` without an `infoKey`, and the Tasks cell written with `countCell()` in place of `tasksCell()`. Have `nextRowAmount()`, `stepRowAmount()`, `spentInfo()` and `spentCell()` take an amount (design: "The lists' cells need no code of their own"). Verify with tests for change-list's "List dashboard", "Spent cell by what rows show" and "Long times in the Spent cell", and for change-page's "Times button in a change's Spent cell", with its three steps.
- [x] 2.3 Verify the saved choices with tests for each scenario of change-list's "Remembered times": with `remount()`, over a second worktree, and starting on what an earlier version saved, `rowAmount: 'cost'` with `rowTasks: true`, and `rowTasks: false` alone (design: "Saved choices").
- [x] 2.4 Correct the comments of `countThatFit()` for the two forms that are left (design: "What fits in a layout"). Verify with the tests in `list.test.tsx` that expanding what it says fits stays at or under 4,500 nodes with the header, over each of the three entries, for 100 archived changes with goals and logs and above the longest Sessions footer.
- [x] 2.5 In `src/panel.check.ts`, turn "changes, tasks hidden" into a scenario over busy times, and add one over costs on the Active tab and one of a list without a log, whose header has no entries. Verify that `pnpm run check` draws them.
- [x] 2.6 Update `CLAUDE.md`: the parts on `src/widgets/changes/`, `src/shared/`, Memory and "In the panel", for the header, the one choice and the cells without buttons. Verify with `grep` that every function named there exists, and that nothing there still says that a list's tasks can be hidden.
- [x] 2.7 Give each list a choice of its own (design: "Each list has a choice of its own"): `rowAmountChoices`, read by a change's page for its change's list, with the choice that earlier versions saved as both lists' first. Verify with tests for change-list's "Choosing what rows show" ("Each tab its own") and "Remembered times", for change-page's "Times button in a change's Spent cell" and "Spent view's measure", and for the footer, which follows the Active tab.

## 3. What people read

- [x] 3.1 Update `README.md`, "Change rows" and "Time and cost": the header and its three entries in place of the buttons after "Tasks" and "Spent", and the button that stays on a change's page. Verify that it names the entries as the panel does, and that "Hide tasks" and "Show tasks" are gone.
- [x] 3.2 Add a changeset (`pnpm changeset`, minor) that says what the header does, that the cost no longer shows beside the progress bar, and that hidden tasks show again until "Busy" is pressed. Verify that `pnpm run lint` passes.

## 4. Checks of the whole

- [x] 4.1 Take shots of both lists at `--width 220`, `280` and `340`, in light and dark, over each of the three entries, over a list without costs and over one without a log, from a copy of the plugin, with Orca's window hidden by the person. Verify by looking at them that:
  - the three names show whole at every width, and the last entry ends at the right edge, as the open buttons do;
  - the text beside the entries reads whole at 280 and 340, and what is left of it at 220 is no worse than nothing;
  - the button stands over the rows' own and the text over their names, and the divider under the header sets it apart from the active changes;
  - the current entry, the others and a disabled one read apart;
  - the header reads as part of the list, and apart from the dashboard's "Tasks" above it and from the row of tabs.
- [x] 4.2 Draw the two lists in `images/panel.png` again, from shots of the sample changes, the Active one over costs and the Archived one over busy times, with the callouts and captions about the buttons turned to the header, and correct the picture's description in `README.md`. Verify by looking at it that each callout points at something that shows.
- [x] 4.3 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate add-list-header --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
