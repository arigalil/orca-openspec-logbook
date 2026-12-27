# Design

## Context

See proposal.md for why. What the state touches today:

- `src/app/navigation.ts` holds it: `activeChoice`, a plain atom that isn't persisted, and `activeView`, derived from it and from `panelData`. `pressTab()` steps it, `showAllActive()` sets it, and `activeViewNames` gives the tab its label.
- `src/app/routes.ts` hands it to `activePage()` as `listing`, with `onShowAll` for the empty states' button.
- `listedActive()` in `src/entities/change/progress.ts` filters by it, for the Active page and for the Sessions footer (`activeRowEnd` in `src/app/sessions.tsx`), so that a change ends in one way in both places.
- `largestAmounts` already goes over all the active changes, whatever the state, and `countThatFit()` already counts for the whole list, as "Active" shows it.

`showTab()` already does nothing for the tab that shows, so the other two tabs' presses need no care.

## Goals / Non-Goals

**Goals:**

- No trace of the states in the code, not even as a single one.
- The list and the Sessions footer still end a change's row in one way.

**Non-Goals:**

- A new home for the filter, such as a menu or a remembered choice.
- Any change to the order, the rows, the archive or what the worker sends.

## Decisions

### The states go whole, with nothing left to switch

`ActiveView`, `activeViewNames`, `activeViewOrder`, `activeChoice`, `activeView`, `pressTab()` and `showAllActive()` leave `navigation.ts`, and `ActiveListing` and `listedActive()` leave `entities/change`. The tab's label comes from `tabs`, as the others' do, and its press is `showTab()`.

Alternatives: keep `listing` with the one value `all`, which leaves a parameter that says nothing; or keep "Todo" as a fixed default without the steps, which would hide finished changes with no way to see them.

### `activePage()` reads its changes itself

It already reads `panelData` for the empty state, so it lists `changes` from there, and loses `listing` and `onShowAll`. One empty state is left, `noChanges`, which goes straight to `changesContent()`.

### The footer still asks what the Active tab's list does

`activeRowEnd` becomes `rowEnd(read(panelData).changes)`: the same function over the same changes as the page's. One thing changes for the person. With the tasks hidden, "Todo" kept its tasks where none of its changes had a time, though a finished one had. Now one change with a time is enough for all rows to hide theirs, and a change without a time ends with its muted count, as it did on "Active".

### `hasTasksLeft()` stays, inside its file

`currentChange()` still uses it. Outside `progress.ts` only the states and a test helper did, so `index.ts` stops exporting it.

### Finished changes stay among the others

The worker sends the active changes with the last modified first, so what is being worked on comes up on its own, the more so as each run of the timing hook touches the change's folder. A finished change stands out by its green count.

Alternatives: finished changes last, or under a divider as the archive's months are. Either would move a row as its last task is ticked, and is a change of its own if the longer list turns out to need it.

### Tests lose their detour to "Active"

Most uses of `showAll()` only undo the default: a test's changes include some that "Todo" hides. The helper goes, and `tabsOn()` loses its second argument. `sampleTodo` becomes `sampleActive`, the keys of all the sample changes. Tests of a state go. Where one also covers something that stays, that part is kept: the page that follows its change and goes back to the Active tab, the footer's rows against the list's, and a bar's share of the largest.

## Risks / Trade-offs

- [The panel opens on a longer list, with finished and unplanned changes in it] → Accepted, as the point of the change. The dashboard's "Changes" says how many are finished, and archiving them shortens the list.
- [Nothing lists the finished changes alone any more, for someone about to archive several] → Their green counts mark them. `openspec list` shows them too.
- [The test suite's edits are many and mechanical, so one could lose what a test checked] → Each removed test is matched to the scenario it covered: that scenario is gone from the specs, or another test covers it.
- [The specs' successors ("Empty tabs", "Numbers left in a list dashboard", "Share shown by a row's bar") exist only because the CLI doesn't let a `MODIFIED` requirement drop a scenario] → Their texts are otherwise the old ones, and the comments in tests that name a requirement are updated.
