# Proposal

## Why

A change's page doesn't say how the session that works on the change is doing. The Sessions footer under it lists every session of the worktree, so the person has to match names, and collapsed it shows dots without saying which one is this change's.

## What Changes

- While an open session is on an active change, the row under the progress line of the change's page starts with that session's dot and its status in words: "working", "needs you" or "idle". They are the footer's own dot and words, and the dot pulses with the footer's while the session needs the person.
- The status takes the place of the change's time and cost, which show there again once no session is on the change. The dashboard's first cell still shows the time, the cost or both, as its info button is set, whether or not a session is on the change.
- It is the session whose dot the change's row shows on the Active tab: the one that logged on this change last, and of several the one that needs the person, then one that works, then an idle one.
- The page grows no taller.

Not in this change: the pages of archived changes, the rows of the lists, a button on the status (the footer's button shows the session in Orca), and the session's title.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`:
  - "Session's status in the progress row", "Following a session's status" and "Room for a session's status" are added.
  - "Change time": the time and cost show only while no session's status does.
  - "Change dashboard" and "Change progress row": their scenarios that show a time at the start of the row are about a change without a session on it.

## Impact

- `src/widgets/changes/`: what the row starts with, and the dots and words of a session's status in one place, which `src/app/sessions.tsx` uses for the footer.
- `src/shared/ui/progress.tsx` and `src/shared/ui/dashboard.tsx`: the row can start with a mark.
- `src/pages/active-change/page.tsx`.
- Tests, and the panel's named states in `src/panel.check.ts`.
- `README.md` with its picture, `CLAUDE.md`, and a changeset.
- The panel already holds what it needs for the footer, so the worker, its answers, the manifest and the timing hook don't change, and nobody has to approve the plugin again.
