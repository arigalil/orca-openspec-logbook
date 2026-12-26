# Proposal

## Why

A change's page says what a change took, but not which sessions did the work. The Sessions footer links the two only for sessions of the focused worktree. A change that came from another worktree, as most archived ones do, shows no session anywhere, though its timing log names every one of them.

## What Changes

- A change's page lists the sessions that worked on the change, in its dashboard, between the cells and the progress row. It lists every session that the change's timing log names, those of other worktrees too.
- Each row has the session's title and ends with the session's own time on this change, or its cost while rows show costs. A session without that amount ends with its status while it is open, or with how long ago it last worked on the change.
- Open sessions come first, with the footer's dot and the button that shows the session in Orca, also one in another worktree. Closed sessions have no button.
- A session that Orca no longer lists shows as "Session" and the first 8 characters of its id, with its time.
- At most three sessions show, the open ones and then those with the most time, and a muted line counts the others. There is no heading, and a change without a log shows no list.
- For the change whose page shows, the plugin looks up titles among the sessions of all worktrees on this machine. Until now it asked for those of the focused worktree alone. It asks for no new capability.
- The Sessions footer stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`: new requirements for the list of sessions, what its rows show, their order, going to a session and keeping the list current. "Change dashboard" names the list between its cells and its progress row.
- `sessions`: new requirement for which sessions a change has and what each spent on it. "What is read of a session" covers sessions of other worktrees.

## Impact

- `src/shared/openspec/`: a log's time and cost by session, a change's sessions in `Change`, and what `openspec.chats` is asked and answers.
- Worker (`src/openspec-reader/`, `src/worker.ts`): each change is read with its sessions, and `openspec.chats` looks up those of the open page's change across worktrees.
- Panel: the list in `src/widgets/changes/`, both change pages, the chats' reads in `src/entities/chat/` and `src/app/`, the sample changes, and the count that keeps a page within Orca's size limit.
- `README.md` (the change's page, Permissions, the picture), `CLAUDE.md` and a changeset.
- No new dependency or capability, so nobody has to approve the plugin again. The timing hook doesn't change.
- **Not covered:**
  - Sessions that the timing hook doesn't log: those of other agents than Claude Code, and those without the hook.
  - Starting or resuming a closed session, which needs a capability that everyone would have to approve.
  - Sessions in the lists' rows or in an expanded row.
