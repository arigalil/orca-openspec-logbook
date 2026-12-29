# Proposal

## Why

A change's page says nowhere which workspace its change is in. Each workspace keeps its own page open, so after switching workspaces in Orca the panel can show another change with nothing in it that says why, and the page of an archived change looks the same in every worktree of a repository that has it.

## What Changes

- **The workspace's name comes first on a change's page**, active or archived: a line of small, muted text over the change's name, starting at the panel's left edge. It is the name that the title above the tabs shows, without its "Workspace" badge.
- **The "Active" or "Archived" badge moves to that line**, from after the change's name to the line's right end, before the header's buttons.
- **Refresh and (i) end that line**, no longer the line with the change's name. They stay where they are over the tabs and on the About page, so (i) opens that page and closes it from the same spot.
- **The change's name has the panel's whole width.** It gains the room that the badge and the buttons take today, so a long name is cut later.
- **The header of a change's page is one line, 24px, taller**, and what scrolls under it has that much less room.
- **Over the sample changes**, the line reads "OpenSpec Logbook", the sample project's name, as the title above the tabs does.

Left out:

- The workspace's note and its branch, which stay above the tabs.
- A press on the name: the back button already leads to the workspace's changes.
- The About page and the component gallery, which belong to no workspace.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`: new requirements for the workspace's name over the change's, and for the badge of the change's kind, which moves to that line. The header of a change's page starts with that name, the badge and the header's buttons, and the change's title row comes under them, over the panel's whole width. The requirements that name the badge's old place follow.
- `sidebar-panel`: the header's buttons end its first line on every view, whatever that line names, and the sample project's name also shows on the page of a sample change.

## Impact

- **Panel:** `src/app/header.tsx` and `src/app/layouts.tsx`, and for the badge `changePageTitle()` in `src/widgets/changes/page-parts.tsx` and `PageTitle` in `src/shared/ui/text.tsx`.
- **Tests:** those that read the header's rows or the order of its buttons, in `src/app/`, and those that read the title row, in `src/pages/` and `src/widgets/changes/`.
- **Docs:** `CLAUDE.md`'s notes on `src/app/`, the README's words on a change's page and its picture, two of whose five views show this header, and a changeset for a minor release.
- **Unchanged:** the worker, what the panel reads and remembers, and the permissions, so an update asks nobody for approval.
