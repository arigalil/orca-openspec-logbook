# Design

## Context

See `proposal.md` for the motivation. What shapes the approach, from today's code, Orca 1.4.323's typings and this repository's logs:

- **The logs name sessions, and little else about them.** Every line of a `timing.jsonl` has the first 8 characters of its session's id (`s`), its time and, on most, its working time (`ms`) and requests (`use`). There is no title.
- **This repository's archive:** 36 of 45 archived changes have a log, which name 40 sessions in 43 pairs of a change and a session. 31 changes have one session, 4 have two and 1 has four. Where there are several, one did nearly all the work, and the others a minute or less each. In all 36, the sessions' times and costs add up to the change's own.
- **`agents.list`** (`agent:read`) answers for one workspace: the focused one, or the one that `workspaceId` names. It gives status and terminal. The trial asked it for the two other workspaces with a running session: each answered in 1 ms, with that session and its terminal.
- **`agent.listSessions`** (`history:read`, worker only) takes `workspaceId` as an option. Without it, by the typings, it gives the past sessions on this computer, newest first, 200 at most, each with its `workspaceId` (or `null`), its title and whether an Orca terminal runs it. Task 1.2 tried it on 2026-12-26, on the author's machine: asked for 200, it gave 197 sessions of 14 days in 2 to 3 ms, 171 of them with no `workspaceId`, and said that there are more. **All 40 sessions of the logs were among them, each with a title**, though the worktrees of all 40 are gone. The longest title had 96 characters. Without a `limit` it gives 50. The focused workspace alone had 2.
- **`terminal.focus`** (`workspace:write`) shows any terminal's workspace and focuses its pane.
- **The worker reads each change's log already**, for `busyMs`, `cost`, the tasks' amounts and `archivedAt` (`readChange()` in `src/openspec-reader/scan.ts`), and parses it once.
- **`openspec.chats`** joins Orca's two lists for the focused worktree with the logs' sessions, and lists at most 10 open and 10 earlier chats, with 3 changes each. The panel reads it one at a time, on five triggers (`src/entities/chat/data.ts`).
- **What rows show at their end** (`rowAmount()`) is one choice for the whole panel: nothing, busy times or costs. It starts at nothing.
- **An answer with an `undefined` field** is refused by Orca as "a non-JSON value", as the trial's first one was. The mock host may not say so.
- **Code words:** what people read calls a chat a session. In code, a `session` is the id that a log's lines name, and a `chat` is what Orca lists.

## Goals / Non-Goals

**Goals:**

- The amounts on the rows and the "Spent" cell above them come from one read, so they never disagree.
- The rows don't wait for Orca, or fail with it: the log alone draws them.
- A session's dot on the page and in the footer come from one answer.
- A read that finds nothing new still draws nothing.
- No title leaves the worker but those of the sessions that the page lists.

**Non-Goals:**

- Keeping titles for later. One that Orca no longer lists is gone, as the plugin writes none to a file.
- Sessions in the lists' rows.
- A choice to collapse the list or to show the sessions past the third.

## Decisions

### A change is read with its sessions

`Change` gets `sessions?: readonly ChangeSession[]`, set when its log has a timed line:

```ts
/** What one session did on a change, by the change's timing log. */
type ChangeSession = {
  /** The session as the log names it: the first 8 characters of its id. */
  id: string
  busyMs: number
  /** Set only when the rates price every request its lines record, and there is one. */
  cost?: number
  /** Its last line's time, in milliseconds. */
  lastAt: number
}
```

`sessionAmounts(events, price)` in `src/shared/openspec/timing.ts` gives them, most time first: it splits `workingTimes()` of the whole log by `s`, and prices each session's `use` rows as `logCost()` does. `readChange()` calls it on the events it holds already. So no file is read twice, an unchanged change stays the same object, and the archive's weighing (`weigh()`) counts the sessions as it does the tasks.

*Alternative:* a request of its own, as the Spent view has. Its amounts could then be of another moment than the "Spent" cell's right above them, each page would open without its rows, and a page that follows its change would need to move what was read.

### `openspec.chats` looks up the open page's sessions too

The request takes `{ change?: string }`, the key of the change whose page shows, and then answers with `linked` as well, one entry for each of the change's sessions, found or not:

```ts
type LinkedChat = {
  /** The session, as the change's log names it. */
  session: string
  /** Its title, or its agent's name while it has none, 300 characters at most. Left out where Orca doesn't list it. */
  title?: string
  /** Set while it is open in Orca. */
  status?: ChatStatus
  terminalId?: string
}
```

The worker takes the change's sessions from what it remembers of the logs (`SessionsMemory`), by a key that names a change folder, as for the other requests. It then looks for each:

1. among the focused worktree's two lists, which the footer needs anyway, but not among the past ones that Orca says are `running`: their terminals are elsewhere;
2. for those not found there, in one `agent.listSessions` call without a `workspaceId`;
3. for those that this says are `running`, in `agents.list` of their workspace, one call for each such workspace, for the status and the terminal;
4. for those `running` that aren't open there, or whose row names no workspace, in `agents.list` of every other workspace on this computer (`workspace.list`). A terminal can run a session that Orca files under another worktree.

Mostly the first step finds an active change's sessions, so its page costs no further call. A session found nowhere has an entry with its id alone, so the panel learns that it is no longer open. When step 2 fails, the answer has no `linked`, the worker logs why once while the reason stays the same, and the footer's part is answered as ever. A step 3 or 4 that fails, or finds nothing, leaves the session without a status, as a closed one. Steps 2 to 4 together get a second (`LINKS_WAIT_MS`), after which they count as failed: the footer's part waits for them in the same answer, and Orca mostly takes a few milliseconds.

*Alternatives:*

- **A request of its own.** The page and the footer would show one session's status from two answers, which could differ for a moment. The triggers, the one read at a time and the forgetting would all exist twice.
- **Filtering the footer's answer in the panel.** It names 3 changes of a session and 10 earlier sessions at most, and none of another worktree: every archived page here would show ids alone.
- **Titles from Claude Code's transcripts.** `sessions` says that the plugin never reads those.

### What the panel holds

- `ChatReadsContext` gets `openChange()`, since `entities/chat` can't import the navigation. `readChats()` sends its key, or nothing without a page, over the sample changes and under the About page and the gallery.
- `linkedChats`, an atom, holds `now`, the last answer's `linked`, and `titles`, every title that any answer gave, by session id. An answer equal to `now` sets nothing. One without `linked` empties `now` where the read named no change. Where it named one, Orca couldn't look, and `now` keeps the titles without the statuses and terminals: a session may have closed since, and would go on pulsing, with a button that leads nowhere. An answer with no session at all, where the last one for this change had some, means that the log has moved: `now` stays until the page follows, or until the lists were searched and nothing has the change (`isMissing()`). `forgetChats()` empties both. The titles are kept by session and not by change, so a page that follows its change into the archive, or opens again, has them with nothing to move. A status isn't kept, as nothing keeps it current without the page.
- `linkedChat(session, sampleShown)` gives a row its chat: the footer's, where the footer lists it as open, so that the two always agree, else what `linkedChats` holds, with a title from the footer's earlier chats where none was found yet. So a page of this worktree's change has its titles at the first draw.
- The chats are read at once as a page comes to show: opened from a list or from the footer, left open when the first context names the worktree, back from under the About page, or moved with its change into the archive or back (`onPageMoved()`, which `setup` hands `readPageChats()`).
- `agent.status.changed` comes for every worktree. One for another worktree still counts for nothing, unless its `sessionId` is that of a linked chat on the open page, with another status than the one shown. For a session that shows as closed, each state counts once (`unresolved`): Orca sends an agent's state with every tool call, and where the worker can't find the agent, each would lead to another read that finds nothing.
- `pulse()` also runs while a chat on the open page needs the person.
- `goError` also says where the button was pressed, so the line shows there alone. It is set once the read that ran during the press and the one after it have landed, as either may find the session closed, and a change of the sessions takes the line away.

### The rows

`changeSessions()` in a new file, `src/widgets/changes/page-sessions.tsx`, draws them, and both change pages hand them to `dashboard()` as its `rows`, a new slot between its cells and its progress: `dashboard()` takes a plain node there and still knows nothing of sessions, and its 8px under the cells come before them, so the progress line follows right after the last row, as the person asked. It returns nothing for a change without sessions. `sessionRows()`, in `session-rows.ts` beside it, works out which show and what they say, apart from the drawing, as `room.ts` counts the same rows.

- Each is a `treeNode()` leaf, 24px tall, in one box without gaps. Its mark starts 8px in, so the title starts 24px in, under the first cell's text and the change's name, and the mark stands under the dashboard's first line.
- The mark is `chatMark()` for an open chat, else a bullet.
- The end is `rowAmountText()` of the session's amounts, by `rowAmount()`, or by busy time where that is nothing, as `amountAlone()` in `state.ts` gives it for the lists while their tasks are hidden. Where that gives no text, it is the status in words, or `RelativeTime` of `lastAt`. So a time that rounds to 0 seconds gives way to the status or the age, as it shows nothing in the other rows.
- An open session's button comes 1px after what its row ends with. The person wanted the space to look as it does between a task's time and its +/− button. That one has none, but its icon is narrower: in shots, 8.2px show before a task's plus, and 7.3px showed before this icon without the 1px. While a row has a button, those without one end with room as wide as both, so the amounts line up.
- `statusWords`, the button and the text that says how long ago move from `src/app/sessions.tsx` to `src/widgets/changes/chat-row.tsx`, for both to draw them alike.
- The order is worked out as the rows are drawn: open first, then by `busyMs`, which is the order that `sessions` has.

*Alternatives:*

- **Between the title and the dashboard,** as first asked and built. The person moved them on 2026-12-26: under the cells, they read as part of what the change took, and the cells keep their place right under the title whether there are sessions or not.
- **Status and age in place of the amounts,** always or while rows show nothing. The person chose amounts, and from the start: by age, a session that only archived the change comes first and looks as important as the one that did the work.
- **A heading that collapses, as the footer has.** It would cost a row on every page for a list that mostly has one.

### Room in the layout

Three rows with buttons, the line that counts the others and the line about a failure take 57 nodes at most, and count for up to about 150 with long titles and a long reason. They are counted at each draw by `changeSessionsNodes()` in `room.ts`, with `rowNodes()` for the texts, and `pageRoom()` takes them off beside the footer's. `pageNodes` stays what a page draws without sessions. A document's view is counted against `mostNodes`, 2,500, which leaves 289 nodes beside a page and the longest footer: enough for these.

### Sample changes

The sample changes get `sessions` that add up to their own amounts, and `src/entities/chat/samples.ts` the linked chats for them. The sample chats of the footer are among them. "add-data-worker" and "add-view-switcher" have no busy time, so their session has none either, as in a log without a prompt yet, and its row always ends with its status.

## Risks / Trade-offs

- [Titles go away as 200 newer sessions of any project follow, here after two weeks] → The row stays, with its time and its id. Keeping titles would mean writing them to a file.
- [The button after "Spent" doesn't look pressed while rows show nothing, though these rows show times] → The person chose this knowingly. The rows now stand right under the button, closer than when they chose, so the live check looks at it again.
- [A page opens on another worktree's change with "Session" and an id, which the title replaces once the first answer lands] → Orca's calls take a few milliseconds each. What was found stays for as long as the panel runs, so it happens once for each session.
- [The rows are pinned, and take up to about 100px from the tasks in a short panel] → Three rows at most, and mostly one.
- [Two sessions share their first 8 characters] → A row could have the other's title. For 1,000 sessions, the odds of any such pair are about one in 10,000, and it takes one of a pair on the page. The focused worktree's lists are looked in first.
- [A session's title from another worktree shows here] → Orca's approval of `history:read` says that it covers the list of past sessions on this computer. The README says what the plugin does with it.

## Migration Plan

A minor release. The capabilities in `orca-plugin.json` don't change, so Orca asks nobody to approve the plugin again. Nothing new persists, so a revert needs no care.
