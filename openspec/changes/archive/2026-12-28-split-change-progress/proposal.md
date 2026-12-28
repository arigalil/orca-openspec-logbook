# Proposal

## Why

A change's progress counts its checked tasks alone, so a change that is still being planned shows none: its row in the list ends with nothing, and its page has no progress row, however much of its proposal, specs and design is written. A change planned to the last task looks the same as one that nobody has thought through, an empty line.

## What Changes

- A change's progress has four parts: its proposal, its specs and its design, 15% each, and its tasks, the other 55%, filled as they are checked. A change without tasks yet shows 15%, 30% or 45%, one with 2 of its 11 tasks checked 55%, and only one with every task checked is full.
- On a change's page, the progress line is drawn as those four parts, a quarter of the line each, with small gaps between them, in the order of the Artifacts row: proposal, specs, design, tasks. Each has its name over it, in small muted text, cut with an ellipsis where the part is too narrow. The first three are in the theme's accent color once done, and the tasks' part is yellow until every task is checked, as before. A change without tasks now has this row too.
- The text at the row's right end stays about the tasks alone, "2/11 · 18%": it says how full the last part is. A change without tasks shows no text there.
- In the lists and in the Sessions footer, where a line is 24px wide and its parts couldn't be told apart, a change keeps one line, filled to the whole. A change without tasks shows that line with no count before it.
- Every progress line is 1px thicker, 6px tall.
- A skipped artifact counts as done, and so does one that is missing once the change has tasks, as such a change was planned without it. So every change whose tasks are all checked is full.
- A change on a schema other than spec-driven, whose artifacts the panel doesn't know, counts its tasks alone, as every change does today.

Not in this change: the lines of the task groups, the counts, the dashboards' cells, the bars that take the tasks' place while they are hidden, weights that the person can set, and parts for verifying or archiving.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-list`:
  - "Parts of a change's progress" is added: the parts, what each counts for, and which artifacts count as done.
  - "Progress line of a change without tasks" is added: how far it fills, and its accessible name.
  - "Change rows": a change without tasks ends with its progress line.
  - "Count progress line": a change's line fills to the share of the whole, a group's still to that of its tasks.
  - "Progress line colors": a change without tasks has its line in the warning color, and of a page's line in parts the colors are the tasks' part's.
  - "Times at the end of rows": how a time stands before a line without a count.
- `change-page`:
  - "Progress line in parts", "Headers of a progress line's parts", "Colors of a progress line's parts" and "Names of a progress line's parts" are added.
  - "Change progress row": its text is about the tasks alone, and a change without tasks has the row too.
  - "Change dashboard's values" and "Archive time on a change's page": their scenarios for a change without tasks, which now has a progress row.

## Impact

- `src/entities/change/progress.ts` works out the parts and the whole from the artifacts' statuses, which the panel already has. The worker, its answers and the manifest don't change.
- `src/shared/ui/progress.tsx` draws a line in parts, and a count's line filled to a share given to it. `src/shared/ui/dashboard.tsx` hands the parts on.
- `src/widgets/changes/list.tsx`, which draws the end of a change's row for the lists and the Sessions footer alike, and its count of what fits in a layout, `src/pages/active-change/page.tsx` and `src/pages/archived-change/page.tsx`.
- Tests that read a change's line, in the lists, in the footer and on its page.
- `README.md` with its picture, `CLAUDE.md`, and a changeset.
