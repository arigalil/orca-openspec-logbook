# Proposal

## Why

A done task's green check mark is an image: Orca's font has no such character. So its weight, its color and its size are fixed, and it looked thin beside the text. It took the place of a green circle because circles also stood for sessions, and a change's page listed both. That list is gone since 0.20.0, so on a change's page the only other circles are the Sessions footer's, which are yellow or gray.

## What Changes

- A done task's mark is a filled green circle again, in the Tasks, Spent and Events views alike. An open task keeps its muted hollow circle.
- The green is the success color of whatever theme Orca has, a plugin's theme included, where the check mark had one fixed green for dark themes and one for light ones.
- Screen readers learn that a task is done from the name of its details button in the Tasks view: "Show details for task 2.1, done". The check mark was itself named "Done", which a circle, being text, can't be.
- The check mark's two images go.

Not in this change: the sessions' circles, the mark of an open task, and the counts and lines of groups and changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`:
  - "A done task's mark": a filled circle in the theme's success color, in place of the check mark, and no longer a rule against circles for tasks.
  - "Task details": the details button's name says when its task is done.
  - "Task rows", "Spent items" and "What an event's row says": the same mark, where they name it.

## Impact

- Panel: the mark in `src/shared/ui/tree.tsx`, the details button in `src/widgets/changes/details.tsx`, and how much text a row may hold in `src/widgets/changes/room.ts`, which was lowered for the image's path.
- `src/shared/ui/green-check-dark.png` and `green-check-light.png` are deleted.
- Tests that look for the image or for "Done" before a task's number.
- `README.md` with its picture, `images/panel.png`, which shows the check marks, `CLAUDE.md`, and a changeset.
- The worker, the timing hook, what is saved and what the plugin may do don't change.
