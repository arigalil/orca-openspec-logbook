# Proposal

## Why

On a change's page, the (i) button after "Spent" steps what the rows show: nothing, busy times, costs. It names only the next step, the third form of the Spent view has no name at all, and the lists have had a header with an entry for each choice since the last release. The page should work as the list that it was opened from.

## What Changes

- **The (i) button goes.** The page's first cell always reads "Spent", with the time and the cost, as in the lists' dashboards. It never turns to "Busy" or "Cost" any more.
- **A header over the task groups**, drawn as the lists' is: the button that expands the groups, what a full bar stands for, and the entries "Tasks", "Busy" and "Cost".
- **Group rows end as the lists' rows do:**

  | Entry | A group's row ends with | Its bar shows |
  |---|---|---|
  | Tasks | `2/4` | the share of its tasks that are done |
  | Busy | `2/4 · 5m` | its share of the longest group's time |
  | Cost | `2/4 · $2` | its share of the highest group's cost |

  Today it is `5m · 2/4`, and the bar always shows the tasks. A task's row keeps its muted time or cost before its details button.
- **A header over the Spent view's phases:** the button that expands them, "Full: 13m" or "Full: $6" for the whole change, and the entries "Busy" and "Cost". While the lists' rows show their tasks, the Spent view shows busy times.
- **BREAKING: the Spent view loses its third form**, `Opus max +1 · 24%`, which showed while rows showed neither times nor costs. Of the 46 changes in this repository's archive with a log, 43 ran on one model and effort throughout, and in one alone did the phases differ. "Models", at the end of the view, still lists each model and effort for the whole change, and a row's bar still shows its share.
- **Every button that expands all stands at the left, over the chevrons it opens.** The Proposal's and the Design's start the row "Proposal", "Specs", "Design". The strip "Tasks", "Log", "Artifacts" ends with no button any more and takes the page's whole width. A change without artifacts, which has no strip, has the groups' button in the header too, no longer beside its name.
- **The rows over a view stay in place while it scrolls:** the two headers, the row "Spent", "Events" and the row "Proposal", "Specs", "Design". So far those two rows scrolled away. It keeps the buttons that expand all in reach, as they were at the end of the strip.
- **The choice stays one for each list and the pages of its changes.** A press in a page's header is a press in its list's.

Left out:

- A choice of its own for the pages, or for the Spent view.
- A header over the Events, the Proposal or the Design, which have no times or costs to choose.
- The model that each phase ran on, in another place.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`: new requirements for the two headers, their entries, their text and when they show, and for how a group's row ends. Those for the button after "Spent" and for the Spent view's third form go. Those on the strip, on the rows under it, on the buttons that expand all and on what stays in place follow.
- `change-list`: the "Spent" cell reads the same on every dashboard. The requirements on times, costs and counts at the end of rows take in the groups' new form, and those on the remembered choice name the pages' headers.

## Impact

- **Panel:** `src/widgets/changes/` (the headers, the page's parts, its details, the Spent view and the state behind them), `src/shared/ui/tab-strip.tsx` and `dashboard.tsx`, and the two change pages.
- **Tests and scenarios:** those that press the button after "Spent" press an entry in its place, those of the third form go, and `src/panel.check.ts` gets pages with the headers.
- **Docs:** `README.md` with its picture, `CLAUDE.md`, and a changeset for a minor release.
- **Unchanged:** the saved choices, the worker and what it reads, the timing log, `pnpm run timing` and the permissions, so an update asks nobody for approval.
