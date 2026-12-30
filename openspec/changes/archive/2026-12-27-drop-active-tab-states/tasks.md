# Tasks

## 1. The Active tab without states

- [x] 1.1 Have `activePage()` in `src/pages/active/page.tsx` list all of `panelData`'s active changes, without `listing` and `onShowAll` and with `noChanges` as its one empty state, and drop both from `src/app/routes.ts` with `showAllActive()` (design: "`activePage()` reads its changes itself"). In `src/testing/`, turn `sampleTodo` into `sampleActive`. Verify with tests in `src/pages/active/page.test.tsx` for sidebar-panel's "Every active change" ([PuitGPqbk3TaqvXtrSMhay]) and "Empty tabs" ([0LF6dD8XTdN5KigGhhyhBD], [6rasmVGIzuzUwZ7ypPooK3], [VxPRldFESvJO5Iszpd9mgH], [DiazZ1Qc2TlJkgHpFyeKFb], [rFC8DwCsr5TTJynvn4YaIw]) and for the changed scenarios of change-list's dashboard requirements, and that the tests of the "Todo" and "Done" lists and empty states are gone. Also covers [jRtEe8D0mOMeDhnAo3c2hp], [8YFLdatUzFppPT6xCtKw4f], [YQLyFaAfNWePEgzWeGhTHL], [5gThLLp7QA7cRMAS2RLtkC], [QQiR0emfLRuBdlKWCRA7g8], [7gb2c5p5bd6mwxveOPAlJX], [wSfZQS6wXvElPSOwydF21Q].
- [x] 1.2 Give the Active tab its fixed name and `showTab()` for its press in `src/app/layouts.tsx`, and remove the state from `src/app/navigation.ts`, `pressTab()` included (design: "The states go whole, with nothing left to switch"). Remove `showAll()` and the second argument of `tabsOn()` from `src/testing/`, with their uses. Verify with a test in `src/app/layouts.test.tsx` for "Press on the selected tab" ([spikcNwZhV4MOPSDMOjaE3]), that the test of a page that followed its change still goes back to the Active tab, and that `grep -rnE "activeView|pressTab|showAll\(" src` finds nothing. Also covers [9tJ2wd10g7hwMoAeFBXKfv], [l0eb92nKTIJP7fpOTbTjIO].
- [x] 1.3 Have `activeRowEnd` in `src/app/sessions.tsx` ask `rowEnd()` about all the active changes, and remove `listedActive()` and `ActiveListing`, and `hasTasksLeft` from the slice's `index.ts` (design: "The footer still asks what the Active tab's list does"). Verify with a test in `src/app/sessions.test.tsx` that, with the tasks hidden, each change ends in one way in the footer and in the list, for changes with and without a time, tasks left and tasks at all, and that `pnpm run typecheck` and `pnpm run lint` pass.
- [x] 1.4 Update what still speaks of the states: the comments in `src/entities/change/largest.ts`, `src/app/sessions.tsx`, `src/pages/active/page.tsx`, `src/panel.check.ts` and the tests, those that name a renamed requirement included ("Share shown by a row's bar" in `largest.test.ts` and `hidden-tasks.test.tsx`), and in `CLAUDE.md` the parts on `src/widgets/changes/`, `src/entities/change/` and Views. Verify that `grep -rnE "Todo|listedActive|activeView|tab's state" src CLAUDE.md` finds nothing about the Active tab, and that `pnpm test` and `pnpm run check` pass.

## 2. What people read

- [x] 2.1 Update `README.md`: the "Active, Archived and Specs tabs" feature no longer steps through states. Verify that no sentence speaks of a "Todo" or "Done" list, but for the picture's description, which 2.2 changes.
- [x] 2.2 With the person's approval of the development copy, run `pnpm run dev` and replace `images/panel.png` with one that shows the Active tab in place of "Todo", in the form of the old one, over the sample changes, and rewrite its description in `README.md`. Verify by looking at it that each callout points at something that shows, and that no tab or caption reads "Todo".
- [x] 2.3 Add a changeset (`pnpm changeset`, minor) that says that the Active tab now lists every active change and has no "Todo" and "Done" any more. Verify that `pnpm run lint` passes.

## 3. Checks of the whole

- [x] 3.1 In the development copy, take shots at `--width 220`, `280` and `320`, in light and dark, of the Active tab with tasks shown and hidden, with the samples and with this worktree's changes. Verify that:
  - the tab reads "Active", also after a press on it, and the tabs keep their places;
  - finished, unfinished and unplanned changes show together, their counts, bars and open buttons each in a column;
  - the Sessions footer's changes end as their rows in the list do.
- [x] 3.2 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate drop-active-tab-states --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
