# Proposal

## Why

Two info buttons in a list's dashboard, after "Spent" and after "Tasks", together set what the rows below them end with. They give five results, the last of them up to three presses away. Neither says what else there is to choose, and "Hide tasks" doesn't hide the task count, but only mutes it.

## What Changes

- **A header over the list**, on the Active and the Archived tab, right under the dashboard. At its right edge stand three entries, "Tasks", "Busy" and "Cost", drawn as the entries of a change's Log row are. The current one is what the rows' color and bar are about, and a press on another switches them, so every choice is one press away.
- **Rows have three forms in place of five:**

  | Entry | A row ends with | Its bar shows |
  |---|---|---|
  | Tasks | `7/11` | the change's progress |
  | Busy | `7/11 · 13m` | its share of the longest time |
  | Cost | `7/11 · $6` | its share of the highest cost |

  All three exist today. The two that go are a muted time or cost before the count, with the progress line: `13m · 7/11` and `$6 · 7/11`.
- **An entry with nothing to show is disabled.** A list without the time or the cost that the person chose shows its tasks, with "Tasks" as the current entry, and the choice stays for the lists that have it.
- **The header says what a full bar stands for:** "Full: $37" for the highest cost, "Full: 4h 26m" for the longest time, "Full: all done" for the tasks. So far only the README said that a bar compares a change with the largest one.
- **The button that expands every change starts the header**, over the rows' own. It leaves the end of the row of tabs, which then take the panel's whole width.
- **A divider under the header** sets it apart from the list on the Active tab. The archive's list starts with a month's divider already.
- **Nothing to choose, no entries:** in a list where no change has a time or a cost, as without the timing hook, rows show their tasks, and the header has its button and its text alone.
- **The lists' dashboards lose their buttons.** "Spent" there always shows the time with the cost, whatever the rows show, and never turns to "Busy" or "Cost".
- **Each tab has a choice of its own**, in place of one for the whole panel: the archive can show costs while the active changes show their tasks. A change's page keeps the button after "Spent", which steps through the same three for its change's tab, and its groups' and tasks' rows stay as they are. The changes in the Sessions footer go on ending as they do on the Active tab.
- **Saved choices:** times or costs that a person chose carry over as "Busy" or "Cost", on both tabs, until the person chooses something else on one. That the tasks were hidden is no longer read, so whoever hid them without choosing times or costs sees the tasks again until they press "Busy".

Left out:

- Sorting a list by what its header shows. It would break up the archive's months.
- A name over the rows' names, or a column for each value. In a narrow panel, columns would take most of the room that the names have.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-list`: new requirements for the header, its entries, its text and when it shows. The button that expands every change moves into it. The requirements for the two buttons, and for what holds only while tasks are hidden, go. Those on how a row ends, on the "Spent" cell and on the remembered choice follow the tab's choice.
- `change-page`: the "Spent" button's steps are described here, as no list has that button any more.
- `sessions`: a session's change ends as its row on the Active tab does, in one requirement in place of two.
- `sidebar-panel`: a list's header stays in place with the dashboard while the list scrolls, and the tabs take the whole row.

## Impact

- **Panel:** `src/widgets/changes/` (a new file for the header, the end of a change's row, the dashboard's cells, the state behind them), `src/shared/ui/tab-strip.tsx`, the saved choice in `src/entities/change/memory.ts`, the two list pages, the two change pages and `src/app/sessions.tsx`.
- **Tests and scenarios:** most of those about hidden tasks are rewritten for the three entries, and `src/panel.check.ts` gets the header in its scenarios.
- **Docs:** `README.md` with its picture, `CLAUDE.md`, and a changeset for a minor release.
- **Unchanged:** the worker, what it reads, the timing log and the permissions, so an update asks nobody for approval.
