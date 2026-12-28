# Proposal

## Why

A change's page lists up to three sessions and a line that counts the others between its dashboard's cells and its progress line. They part the numbers from the line that sums them up and push the change's tasks down, while the Sessions footer under the same page already lists the focused worktree's sessions.

## What Changes

- A change's page no longer lists the sessions that worked on the change. Its progress line follows the dashboard's cells again, on active and archived changes and on the sample ones.
- With the rows go what only they showed: a session's own time or cost on the change, the sessions of other worktrees, and the button that shows one of those in Orca.
- The plugin no longer looks for a change's sessions among those of every worktree on the computer. It asks Orca for the focused worktree's sessions alone.
- The Sessions footer stays as it is, under the lists and under a change's page, and so does the circle after a change's name on the Active tab.

Not in this change: another place for a change's sessions, such as its Log views, and fewer capabilities, as the footer needs all four that the plugin has.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`:
  - "Change dashboard" no longer names sessions between its cells and its progress row.
  - The ten requirements about the list of sessions are removed: where it stands, what its rows show, their order, going to a session, keeping the list current, and the sample changes' sessions.
- `sessions`:
  - "Sessions of a change" is removed, as nothing shows them any more.
  - "What is read of a session": the sessions of the focused worktree alone.

## Impact

- Panel: `src/widgets/changes/` (the rows and their count in a layout), both change pages, `src/shared/ui/dashboard.tsx`, `src/entities/chat/`, `src/entities/change/` with the sample changes, and `src/app/`.
- Worker (`src/worker.ts`, `src/openspec-reader/`) and `src/shared/openspec/`: `openspec.chats` takes no change and answers without its sessions, and a change is read without them.
- The Events view, which learns from a change's sessions that its log has a new line, needs that from elsewhere.
- Tests, and the panel's named states in `src/panel.check.ts`.
- `README.md` with its picture, `images/panel.png`, which shows the rows, `CLAUDE.md`, and a changeset.
- Nothing saved needs moving, and nobody has to approve the plugin again. The timing hook and its logs don't change.
