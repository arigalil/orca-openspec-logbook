# Design

## Context

See proposal.md for why. The rows came with the change `show-change-sessions` (archived on 2026-12-26, commit 4e05f71). What serves them today:

- **Drawing:** `changeSessions()` (`page-sessions.tsx`) and `sessionRows()` (`session-rows.ts`) in `src/widgets/changes/`, which both change pages pass to `dashboard()` as `rows`. `changeSessionsNodes()` in `room.ts` counts them, so `pageRoom()` takes the change.
- **Reads:** while a change's page shows, `readChats()` in `src/entities/chat/data.ts` names that change. The worker's `linkChats()` then looks its sessions up in the lists of every worktree and answers with `linked`, and the panel keeps that in `linkedChats`. `setup.ts`, `navigation.ts` and `entities/change/data.ts` have hooks that only this needs: `pageOnShow()`, `readPageChats()`, `isLinkedNews()`, `isMissing()` and `onPageMoved()`.
- **A change's data:** `Change.sessions`, from `sessionAmounts()`, with each session's time, cost and last line.

Two later or shared uses stand in the way of a plain revert of that commit. The Events view (`versionOf()` in `src/entities/change/events.ts`, added on 2026-12-28) reads the latest `lastAt` of `Change.sessions`, to see that a log has a new line while another file of the change is dated ahead of the clock. And the same commit fixed `goToChat()` for the footer too: it waits for a read under way before it says why a session couldn't be shown, as that read would take the reason away again.

## Goals / Non-Goals

**Goals:**

- No code, request or answer that only the rows needed.
- The Sessions footer, the circles on the Active tab's rows and the Events view work as they do now.

**Non-Goals:**

- Any change to the footer's looks, order or limits.
- Fewer capabilities in the manifest: `agent:read`, `history:read` and `workspace:write` all serve the footer.

## Decisions

### What only served the rows goes whole, down to the worker

The rows, their reads, the worker's lookup, `LinkedChat`, `ChatsInput` and the sample changes' sessions are all removed. `openspec.chats` takes no input again, and its answer has no `linked`. Panel and worker are one plugin, loaded together, so no older panel can still ask.

Alternative: stop drawing the rows and leave the rest. The worker would then go on listing the sessions of every worktree every 5 seconds while a page shows, and send the panel titles that nobody sees.

### `Change.loggedAt` takes the place of `Change.sessions`

The Events view needs one thing of `sessions`: when the log's last line was written. `changeOf()` in `scan.ts` sets `loggedAt`, an ISO 8601 time as `archivedAt` is, from the last of the log's events, which `readTimingLog()` gives oldest first, and leaves it out for a log without a timed event. `versionOf()` joins it to the last-modified time. That is the same time as the latest `lastAt`, so the Events view reads as often as before.

`sessionAmounts()` and `ChangeSession` go with `sessions`, as `pnpm run timing` doesn't use them.

Alternatives: keep `sessions`, whose times and costs nothing would show; or go by the last-modified time alone, which brings back the missed lines that `add-events-view` found.

### `goError` is a text again, and `goToChat()` still waits

With one place for the button, `goError` needs no page: '' or the reason. `goToChat()` loses its `page`, and keeps waiting for the reads under way (`reads`), as the footer needs that too. The test that covers it moves from a page's session to one in the footer.

### The rows' shared parts go back to the footer

`chat-row.tsx` (`statusWords`, `agoText()`, `chatButton()`) was split off for two users. With one left, they move into `src/app/sessions.tsx`, by the rule that code lives with the page that uses it. `chatMark()` stays in `list.tsx`, which the list and the footer share. `amountAlone()` stays in `state.ts`, no longer exported.

### `dashboard()` loses `rows`, and keeps its space

The 8px under the cells shows only over a progress line, as it did before the rows. Its key stays `<id>-dashboard-after-cells`: the name still fits, and tests use it.

### A page's rows get the room that its sessions took

`pageRoom()` takes no change again, so the Tasks, Spent and Events views may draw a few more rows on a very long change: the sessions counted for 57 nodes at most, or about 90 with long titles. `mostNodes` for documents stays 2,500.

### Tests: the rows' own go, the others keep what they check

`page-sessions.test.tsx` and `page-chats.test.ts` go whole, with the worker's tests of the lookup. The tests that hold a page of the greatest size to Orca's limits stay, over the longest footer alone. New ones cover what is new: the progress line right after the cells, and no request for other worktrees' sessions while a page shows.

## Risks / Trade-offs

- [The panel no longer says which sessions worked on a change from another worktree, or what each spent] → Accepted, as the point of the change. `timing.jsonl` keeps both, so a later change can bring them back elsewhere, and commit 4e05f71 holds the code.
- [A removal in this many files could take something from the footer] → The footer's own tests in `src/app/sessions.test.tsx` and `src/entities/chat/data.test.ts` stay as they are, but for those that name a page's session.
- [An open Events view could miss a new line, if `loggedAt` were left out or wrong] → The test of a log that grows under a file dated ahead of the clock stays, with `loggedAt` in place of `sessions`.
- [Someone may have come to rely on the rows, in releases since 0.16.0] → The changeset says that they are gone and where the footer lists sessions.
