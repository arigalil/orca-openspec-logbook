# Design

## Context

See `proposal.md` for the motivation. What shapes the approach:

- **The log has all of it.** The timing hook writes six kinds of line: `prompt`, `phase`, `artifact`, `task`, `stop` and `archived`. The 39 archived logs hold 2,424 of them, 55 in a log at the median and 168 at most. 39% are prompts and ends of turns. The panel gets none of these lines today: the worker answers `openspec.timing` with sums by phase and item (`timingBreakdown()`).
- **The strip has two levels already.** `stripViews()` in `src/widgets/changes/details.tsx` gives its entries, `artifactsRow()` draws a second row, and `ChangeMemory` keeps `view` and `artifact` for each change. `changeView()` reads views saved in older forms.
- **There are two ways to read what one view shows.** A breakdown is read again when the change's busy time changed (`refreshTimes()` in `data.ts`), a document when the change's last-modified time did (`refreshDocuments()` in `documents.ts`).
- **An earlier attempt has parts to reuse.** `add-session-page` drew one session's events across its changes. It was dropped uncommitted, and `.orca/session-page.bundle` in this worktree keeps it (Git ignores the file; `git clone .orca/session-page.bundle <folder>` opens it). At its last commit, `8f2200f`, are the row (`src/pages/session/timeline.tsx`), its words and times (`rows.ts`), and the changes to `treeNode()`. Commit `36b9fb2` alone is the check mark, with its tests.

## Goals / Non-Goals

**Goals:**

- The strip, its rows and its memory keep one pattern: Log is to Spent and Events what Artifacts is to its artifacts.
- A read that finds nothing new draws nothing, and the Events view costs nothing while it doesn't show.
- What the view leaves out for want of room is always counted.

**Non-Goals:**

- Saying which session an event belongs to. 34 of the 39 archived logs have one session, and the page lists a change's sessions right above.
- Filters, search, or a way to turn the order around.
- New kinds of line in the log. The hook stays as it is.

## Decisions

### "Log" holds "Spent" and "Events"

Both views are drawn from the change's `timing.jsonl`, and both are missing without it, so the entry is named after what they share. It is also shorter than "Spent", in a strip that is short of room at 220px.

*Alternatives:* "History", as good a word but longer. "Activity" was ruled out: a narrow panel would cut it and "Artifacts" beside it to "Act…" and "Art…".

### Ids and memory: `view: 'log'` and a `log` field

`stripViews()` returns `log` in the place of `spent`, disabled without `busyMs`, as before. `ChangeMemory` gets `log?: 'spent' | 'events'`, and `ChangeListState` a derived atom for it, as `artifact` has one. `chooseView()` leaves it alone, and a new `chooseLog(key, entry)` writes `view: 'log'` with it.

`changeView()` reads a saved `spent`, and the older `time`, as `view: 'log'` with `log: 'spent'`, unless a `log` is stored already. Nothing is rewritten until the next press.

*Alternative:* keeping `spent` as a view and adding `events` beside it, with Log derived from the two. Going to Tasks and back would then still need a field for the last of them.

*Rollback:* an older version reads `log` as an artifact it doesn't know, and shows the Artifacts view with its first artifact. The next press puts that right.

### The Log row

`logRow()` draws it with `tabStrip()`, keyed `<id>-log-row-<change>`, with 8px under it, as under the Artifacts row. It has no buttons at its end, so its two entries take the whole width. The button that opens and closes the phases stays at the end of the strip, where every view's button is, and shows for Spent alone. For Events that place stays empty, so the strip's entries don't move.

### The events are a request of their own

`openspec.events` takes `{ key }`, finds the folder with `changeFolder()` as `openspec.timing` does, and answers:

```ts
type ChangeEvent = { at: number } & (
  | { kind: 'prompt' | 'stop' | 'archived' }
  | { kind: 'phase'; phase: string }
  | { kind: 'document'; file: string; op: 'created' | 'edited' }
  | { kind: 'task'; id: string; done: boolean }
)
/** `start` is the time of the log's first line, `older` counts the events left out, the oldest. */
type EventsAnswer =
  | { kind: 'events'; start: number; events: ChangeEvent[]; older: number }
  | { kind: 'no-log' }
  | Exclude<ChangesAnswer, { kind: 'changes' }>
```

- `changeEvents()`, in the new `src/shared/openspec/events.ts`, makes them from the lines that `readTimingLog()` gives, reversed. That sort keeps the order of lines with one time, so the one written later comes first.
- **At most the 500 latest go to the panel.** A row takes 17 nodes and a layout 5,000, so no more than 294 can ever show. With each name cut to 300 characters by `shortened()`, 500 events stay far under Orca's limits for an answer, and nothing has to be weighed.
- The texts of the tasks aren't sent, as the panel has them in `change.taskGroups`. `changeDetails()` already gives the Spent view a function for them, and gives Events the same.

*Alternatives:* the lines within `openspec.timing`. Spent would then read them each time for nothing, and it is read again only when the busy time changes, which a prompt's line doesn't do. Or the lines on every `Change`: 100 archived changes would carry them for a view that rarely shows.

### Read as a document is

The Events view follows the change's last-modified time and the time of its log's last line, which the change's `sessions` hold. Either alone would miss something: the first is that of the newest file, so it stays where another file is dated ahead of the clock, and the second doesn't move when a line is rebuilt in the middle of the log. A file saved in the change's folder causes a read too many, whose equal answer sets no atom.

`documents.ts` has all that this needs: numbered reads of which the newest lands, one at a time, `stale`, `retry` and `move`, all by a key. That part moves to `src/entities/change/view-reads.ts`, and `documents.ts` and the new `events.ts` both use it. The documents' own tests hold it to what it does now.

*Alternatives:* a copy of it for the events, two places to correct from then on. Or moving the breakdowns over as well: they follow the busy time, work, and aren't part of this change.

### One row for each line

- **Every line shows, also one that repeats the line before.** The person asked for everything, and 90 of the 2,424 lines repeat an edit of the same document. The dropped session page left out repeats, prompts and ends of turns.
- **The latest first**, so an agent at work shows what it just did without a scroll. The times say which way the list runs.
- **The time counts from the log's first line**, floored to whole minutes, with days from the first one on. The time of day would need the day as well, and the person chose elapsed times for the session page's list.
- **Prompts and ends of turns are muted and have no mark**, so four in ten rows recede. A phase and the archive have none either, but are in medium weight: they are the landmarks.
- **No amounts.** A line's time includes the talk and code before it, and an elapsed time beside a duration would be misread.
- **The time ends the row.** The person asked for it after seeing the list with the times before the marks. What happened now comes first, and its marks stand where those of the Tasks view do. The plus says that the time is counted from the start, where Spent's rows end with a busy time.

`treeNode()` gets one option from the copy, `medium`, for a leaf's text. The time goes in its `trailing`, where the other views' rows have their amounts, in a box that keeps its width. The rows live in `src/widgets/changes/events-view.tsx`, beside `spent-view.tsx`.

### The check mark

`leafMark({ done: true })` draws an image in place of the green dot: `green-check-dark.png` (`#86efac`) and `green-check-light.png` (`#147638`), 10px wide as the ○ of an open task, with `alt="Done"`. It is an image because Geist has no ✓, and as text it would come from another font on each system. Every view with tasks draws its marks with this one function, so all of them change together.

An image's path makes a done task's row heavier. So `freeLength` in `room.ts`, what a row may say before it counts for more, goes from 400 characters and 490 bytes to 350 and 400, as measured for the copy.

### Room in the layout

An event's row counts for 17 nodes, and for more with a long text (`rowNodes()`). The list is filled from the top into `pageRoom()`, and `leftOut()` draws the line for the rest, with `older` added. By these counts about 280 events fit beside a collapsed footer, and about 160 beside the longest one. The longest log in this repository has 168 lines, so only the longest footer would leave any of them out.

### The sample changes

Their events are made from `sampleTimings`: for each phase a prompt, the phase's line, a line for each item after its working time, and the end of the turn, and "Archived" at the end for an archived change. So they agree with the time tree by themselves. Only the times between lines matter, not the date. Two events that no breakdown has, a task unticked and ticked again and a second edit of a document, are written by hand for one sample change.

## Risks / Trade-offs

- [Spent is one press further away for someone on Tasks who last chose Events] → Each change remembers its entry, and until someone chooses Events, "Log" leads straight to Spent.
- [Spent starts 32px or so lower, under the new row] → Accepted: the Artifacts view has the same row. The shots check the look at 220px.
- [The strip says "Log", the cell above it "Spent"] → They mean different things: the cell is an amount, and the entry is where it comes from.
- [Rows for prompts say nothing about their content] → The log holds none, on purpose. The README says so.
- [Moving the reads out of `documents.ts` could break the Proposal and Design views] → It is a task of its own, done before anything uses it, with no change to those views' tests.
- [The copy in `.orca/` goes with the worktree] → Only this change needs it, and it can go once the change is archived.

## Migration Plan

- Saved memory is read in its old form (see "Ids and memory"). No stored data is rewritten.
- No new capability and no change to the hook, so an update asks for no approval, and logs written before it show in full.
- Rollback: the release before this one.
