# Proposal

## Why

The badge on the first line of a change's page stands beside the workspace's name, away from the change it describes. On an active change's page, the usual one, "Active" tells the person nothing they need, and takes room from that line.

## What Changes

- **An active change's page shows no badge.** Its header's first line holds the workspace's name and the buttons alone.
- **The "Archived" badge moves to the change's name**, right after it, as the "Workspace" badge follows the workspace's name above the tabs. Beside a name too long for its line, the name ends in an ellipsis and the badge still shows whole.
- **The workspace's name has more room** on both pages, up to the header's buttons.

Left out:

- The "Workspace" badge above the tabs, and the version badges on the About page, which stay.
- The rows of the lists and of the Sessions footer, which have no such badge.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`: the badge of a change's kind becomes the badge of an archived change alone, right after its name in the title row. The requirements that name the badge, or its old place, follow: the workspace's name, the header, the title row, the goal, the facts, and following a change into the archive and back.

## Impact

- **Panel:** `changePageTitle()` in `src/widgets/changes/page-parts.tsx`, `header()` in `src/app/header.tsx`, and `PageTitle` in `src/shared/ui/text.tsx`.
- **Tests:** `pageTitle()` in `src/testing/panel.ts` and the tests that compare its answer, and those that read the boxes of the header's first line or of the title row.
- **Docs:** `CLAUDE.md`'s notes on the header, the README's picture, where two of the five views show the "Active" badge, with its description, and a changeset for a patch release.
- **Unchanged:** the worker, what the panel reads and remembers, and the permissions.
