# Proposal

## Why

The progress line on a change's page gives its four parts one width, so nothing in it says where the work is now. The part that moves while an agent works is the tasks', and in a panel 280px wide it has 61px: one task of 11 more moves it by 5 or 6px, beside three parts that have been full since the planning ended.

## What Changes

- On a change's page, the current part of the progress line takes half of the line, and the other three share the rest equally.
- The current part is the first one that isn't full, in the line's order: the proposal, the specs, the design, then the tasks. So it is the tasks' as soon as the planning is done, also before there are any tasks.
- Once every task is checked, no part is current, and each takes a quarter of the line again. An archived change's parts always do, also where it was archived with tasks left, as the work on it is over.
- The names over the parts stay as they are, cut with an ellipsis where a part is too narrow. That happens more often than before: while tasks are under way, "Proposal" is cut in a panel 340px wide, at 280px "Design" is too, and at 220px so is "Specs".

Not in this change: the lines in the lists and in the Sessions footer, which have no parts; what each part counts for in a change's progress; the colors, the names and the text under the line; and a width that the person can set.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`:
  - "Current part of a progress line" is added: which part is the current one, and how wide it and the others are.
  - "Progress line in parts": its parts no longer always have one width.
  - "Headers of a progress line's parts": its scenario for a narrow panel, where a part is now as wide as the others that aren't current.

## Impact

- `src/entities/change/progress.ts` works out the current part from what the panel already has, so the worker, its answers, the manifest and the timing hook don't change, and nobody has to approve the plugin again.
- `src/shared/ui/progress.tsx` and `src/shared/ui/dashboard.tsx`: a progress row can have one wide part.
- `src/pages/active-change/page.tsx` and `src/pages/archived-change/page.tsx`, which pass the current part on.
- Tests of the row and of both pages.
- `README.md` with its picture, `CLAUDE.md`, and a changeset.
