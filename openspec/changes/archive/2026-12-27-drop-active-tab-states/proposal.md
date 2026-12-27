# Proposal

## Why

The Active tab has three states, "Active", "Todo" and "Done", which only a press on the already selected tab steps through, and it opens on "Todo" while any change has an unchecked task. So the panel hides finished and unplanned changes until the person finds that press, for a filter that the rows have since made needless: a row's count is green for a finished change and yellow for one under way, and a change without tasks has none.

## What Changes

- The Active tab always reads "Active" and lists every active change, in the order it does now, the last modified first. "Todo" and "Done" go, and with them the state that the tab starts on.
- A press on the Active tab while it is selected does nothing, as on the other two tabs.
- The empty states "Nothing to do" and "Nothing done yet" go. "No active changes" stays for a worktree without active changes.
- The Active tab's dashboard always sums up every active change. Its "Changes" then says how many of them are ready to archive, where "Todo" could only read "0/N" and "Done" only all of them.
- With the lists' tasks hidden, whether the Active tab's rows and the Sessions footer's keep their tasks is decided over every active change, no longer over those of a state.
- Going back from a change's page shows the Active tab with all its changes, as there is no state to come back to.

Not in this change: grouping or sorting the finished changes apart, another way to filter the list, and the archived list.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `sidebar-panel`:
  - "Active tab states" and "Active tab's starting state" are removed.
  - "Views": the Active tab lists every active change, under a fixed name.
  - "Press on the selected tab" is added: it changes nothing.
  - "Empty tabs" takes the place of "Empty states", without the empty states of "Todo" and "Done".
- `change-list`:
  - "List dashboard of each Active state" is removed, as "List dashboard" says all that is left of it.
  - "List dashboard" no longer speaks of states.
  - "Share shown by a row's bar" takes the place of "Bar of a time or a cost", and "Numbers left in a list dashboard" that of "Tasks left in a list dashboard": the same rules without the states. "Rows while tasks are hidden" names the first of them.
  - "List dashboard's values", "Times button in a list's Spent cell", "Spent cell by what rows show" and "Dashboard counts": the same rules, with scenarios that don't need a state.
- `change-page`:
  - "Going back": its scenario for a page that followed its change no longer returns to a state.
- `sessions`:
  - "A session's change while tasks are hidden": it follows the Active tab's list, which has no state.

## Impact

- `src/app/navigation.ts`, `src/app/routes.ts`, `src/app/layouts.tsx` and `src/app/sessions.tsx`: the state, its default, the press that steps it and what reads it go.
- `src/pages/active/page.tsx`: lists `panelData`'s active changes as they are, with one empty state.
- `src/entities/change/progress.ts` and its `index.ts`: `listedActive()` and `ActiveListing` go.
- Tests: the helpers in `src/testing/` that name or step the states, their many uses, and the tests of the states themselves.
- `README.md` with its picture, `images/panel.png`, which shows "Todo" twice, `CLAUDE.md`, and a changeset.
- Nothing saved needs moving: the state was never persisted. The worker, its answers and the manifest don't change.
