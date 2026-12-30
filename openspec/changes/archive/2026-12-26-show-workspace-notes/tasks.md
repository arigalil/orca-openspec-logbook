# Tasks

## 1. The worker reads the note

- [x] 1.1 With the person's word, commit the header's tweaks that this builds on, apart from this change: the bright goal, the space under a title and the closer goal in the lists, with their changeset. Verify that `git status` then lists nothing but `openspec/changes/show-workspace-notes/`.
- [x] 1.2 Move `shortened()` and its limit from `src/openspec-reader/scan.ts` to `src/shared/openspec/`, exported from its `index.ts`. Verify that the goals' tests in `scan.test.ts` pass unchanged, and `pnpm run lint` too, layer rules included.
- [x] 1.3 Add `firstParagraph()` and `readNote()` in `src/installer/note.ts` (design: "The worker asks Orca's CLI for the one workspace", "The first paragraph is the text up to the first blank line"). Verify with tests in `note.test.ts`, on `onMachine()`: each scenario of panel-data's "A workspace's note" ([L9XzpMltgAc3oarvhO2Nj6], [0avAB7vB6jIVJODaL2WQAK], [7lvZQtLOqHvyZjUBMb2oLB], [q78KJi4CRlZiwSacvmiZ17], [aPPh3rLOcOOigNWZjHleGN], [1pxLtZhn03stIYiafspIka]) and "Length of a note" ([fu6r2KWL18DXHfDcLNrSp4]), over an answer in the form that Orca 1.4.323 gives; the selector for an `identity:`, a `folder:` and a bare id; and a rejection without the CLI, on an exit code, on a timeout and on an answer without `comment`.
- [x] 1.4 Add the request `openspec.note` to `src/shared/openspec/protocol.ts` and `src/worker.ts`, whose header says what now runs and when (design: "A request of its own, that sends only what shows"). Verify with tests in `worker.test.ts`: the note with its workspace's id; an empty one with nothing run, for no workspace and for one on another machine; and a failure that rejects, is logged once while its reason stays the same, and never with a note's text. Then verify in Orca that `orca plugin dev request local.openspec-logbook openspec.note` gives this workspace's note.
- [x] 1.5 Say in `README.md`, under "Permissions", that the worker runs `orca worktree show` for the focused workspace while the tabs show, what it takes from it, and that it changes and stores nothing; and in `CLAUDE.md`, under "Data" and "Installer", the request and the new file. Verify that the command in the README, run as written, gives a note, and with `grep` that every function that `CLAUDE.md` names exists.

## 2. The panel keeps the note current

- [x] 2.1 Add the slice `src/entities/workspace/` with the note and its reads (design: "The note has a slice of its own, read like the chats"), and in `src/testing/` a `noteRequests()`, with `openspec.note` left out of `changeRequests()`. Verify with tests in `note.test.ts`: one read at a time, one asked for meanwhile that follows it, a late answer and one for another workspace that change nothing, an equal answer that sets no atom, and a failed read that keeps the note.
- [x] 2.2 Add `showsTabs()` to `src/app/navigation.ts`, and read and forget the note in `readShown()`, `switchData()` and `src/app/setup.ts` (design: "The heartbeat reads the note only while the tabs show"). Verify with a test for each scenario of panel-data's "Keeping a note current" ([37x8nDQw4i8xqFlA2BkcON], [IXX557DRDN7E0pgUo6ieQr], [bL9Ydai9OlT4tTMJi0EcqZ], [I5NGxaYaTcYWgQVNzjlWvL], [JX3UTj94coyLOTnmOA4kJb]), "Another workspace's note" ([1O9oOb7v3dOMQ9fDWxJS8s], [7ZBcFiFX0zTi8BULq7jP7I]) and "A note that can't be read" ([5pRbpxidIcDAUQLEpfD5n2], [eq3N0GHz2Z1CE4CqLbPOvA], [qeYPQBBkA5IxE37PpekQDb], [hjb2B6nwSV6w58ajuQGpAL]), those of time with `withHeartbeats()`; with `mountCounting()`, that beats with the same note draw nothing; and that the tests of the changes' and the chats' reads pass unchanged.
- [x] 2.3 Describe the slice and its reads in `CLAUDE.md`, under "Architecture" and "Reading", and say in the Purpose of `openspec/specs/panel-data/spec.md` that the workspace's note comes from Orca, as a delta can't. Verify with `grep` that every function named exists, and that `openspec validate --specs --strict` passes.

## 3. The note under the name

- [x] 3.1 Draw the note in `tabsLayout()`, and have `workspaceFacts()` start in lower case after one (design: "The title row draws it as a change's page draws a goal"). Verify with a test for each scenario of sidebar-panel's "Note under the workspace's name" ([MF83hFsEP2MERjPAHXczcQ], [hSNrEMTqmiZMm08aKm9W98], [YvCqAer8Kh9Yd7MGuSWnAv], [YX2pzoOe7EvCXssuteWwFL], [UuquX4dBBzppYOgxTKuOub], [W7SFR4rV2dTW6Gzf2Yk0pO], [MoxmRMgOB4CFb0nvTCilmS], [zgWL15sx2yakDwpnM8T62d]) and for the new ones of "Facts under the title row" ([F8Iee31QfrXypVep1VXEXe]), "Width of the lines under a title" ([4xbV8TvOT3quZHDXeERSYg]) and "Requested access" ([zXcYcU6O7hQYjo3nCci7JS]), and that the tests of a title without a note pass unchanged.
- [x] 3.2 Add the scenario "workspace with a note" to `src/panel.check.ts`, with a note of about 80 characters. Verify that `pnpm run check` passes and lists it.
- [x] 3.3 Name the note among the features in `README.md` and in the parts on `src/app/` in `CLAUDE.md`, and add a changeset (`pnpm changeset`, minor) that says where the note comes from, that its first paragraph shows as written, and that the plugin runs Orca's command for it. Verify that `pnpm run lint` passes.

## 4. Checks of the whole

- [x] 4.1 With `pnpm run dev` running, and with the person's word, as it changes this workspace's Notes, try a short note, one of 80 characters, one of several paragraphs, one with Markdown and an empty one, and put the old note back at the end. Verify that:
  - each edit shows within 5 seconds, and at once on Refresh;
  - in shots at `--width 220`, `280` and `320`, in light and dark, the note stands out from the facts after it, wraps under the name, and leaves the name, the badge and the buttons on their line;
  - on a change's page no note shows, and back on the tabs it is there at once;
  - `orca plugin logs local.openspec-logbook` holds no error and no text of a note.
- [x] 4.2 With the person's help, focus a folder workspace with a note, and another workspace without one. Verify that each shows its own, or, where there is no folder workspace to try, that the design's risk on them says so.
- [x] 4.3 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate show-workspace-notes --strict`. Verify that all pass.

## 5. Fixes from the code review

- [x] 5.1 Have a read of the note asked for while it can't show be due, for the first heartbeat that finds it can (design: "The note has a slice of its own, read like the chats"). Verify with tests for the scenario "Shown soon after it opened hidden" ([u4IGAp8ygt64NP06WEgyYu]) and for a workspace focused under a change's page that closes before the next heartbeat, which fail without the fix.
- [x] 5.2 Have Refresh wait for the note for 2 seconds at most (design: "The heartbeat reads the note only while the tabs show"). Verify with tests for the scenarios "Refresh" ([bL9Ydai9OlT4tTMJi0EcqZ]) and "Refresh while Orca is slow" ([eNESWhOyHkqIBcOXiIBbU2]), the second of which fails without the fix.
- [x] 5.3 Keep the note when the same workspace changes its branch or its name. Verify with a test for the scenario "Another branch in the same workspace" ([P42KuZxQ8xRRPy1y5J9Ee4]), which fails without the fix, and that the test of another workspace passes unchanged.
- [x] 5.4 Start programs with `windowsHide` in `src/installer/programs.ts`. Verify that its tests and `pnpm run typecheck` pass, as the window itself shows on Windows alone.
- [x] 5.5 Update `CLAUDE.md` for 5.1 to 5.4, and run every check of 4.3 again. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
