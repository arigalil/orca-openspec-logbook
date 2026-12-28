# Design

## Context

See proposal.md for why. What the change builds on:

- `progressRow()` in `src/shared/ui/progress.tsx` draws the row. Its `start`, a plain text, stands at the left end under the line. `dashboard()` hands it on, and both change pages fill it with `timeAndCost(change)` (`src/widgets/changes/details.tsx`). An archived change's row also has a `middle`, its archive date.
- `statusOn()` in `src/entities/chat/data.ts` says how the chat on a change is doing, from the answer that the panel holds for the footer. `chatStatusOf()` in `src/widgets/changes/list.tsx` asks it for a change's row in the list, and answers `undefined` for an archived change. (In code, a session of Orca's is a `chat`.)
- `chatMark()`, also in `list.tsx`, picks the dot for a status, for the list and the footer alike, and at every other beat the smaller one for a chat that needs the person. `statusWords`, the words, are in `src/app/sessions.tsx`, which nothing below `app/` can import.
- The heartbeat has the dots pulse (`pulse()`) wherever the footer can show, so on a change's page too.
- Today's change `drop-change-page-sessions` took the list of a change's sessions off its page, as it pushed the tasks down. This one adds no height, and needs none of what went with that list: no session of another worktree, and nothing new from the worker.

## Goals / Non-Goals

**Goals:**

- One place that says which dot and which word a status has, for the list, the page and the footer.
- `src/shared/ui/` still knows nothing of chats: the row gets a mark and a text.

**Non-Goals:**

- Any change to the footer or to the lists' rows.
- A new request, a new atom, or one more draw of the panel than the footer causes already.

## Decisions

### The status takes the place of the time and cost

This is the person's choice, out of three forms:

- the time moved to the middle of the row, as an archived page has its date;
- the time after the status, "working · 13m · $6". It would shift with each new status, as the words differ in width;
- the status alone, which is what we do.

It is the calmest of the three, and the only one that surely fits a panel 220px wide. What it costs is small: "Spent" shows the time and the cost, both while rows show no amounts, else the one that rows show, and the Spent view under Log has the change's total by phase.

### An idle session counts too

The status shows for as long as a session is open on the change, not only while its agent works. "idle" is news of its own, as it says that the agent is done with its turn, and a row that went from the status to the time and back at every turn would be harder to read.

Alternative: the time while the session is idle. The dot on the change's row in the list is there for an idle session too, so the page and the list would disagree.

### A chat's status gets a file of its own in `widgets/changes`

`src/widgets/changes/chat-status.ts` takes `chatMark()` with its table and `chatStatusOf()` from `list.tsx`, and `statusWords` from `src/app/sessions.tsx`. `list.tsx` and `details.tsx` import it, and the slice's `index.ts` exports `chatMark()` and `statusWords` for the footer.

Alternatives: leave them in `list.tsx` and have `details.tsx` import that, so that a page's parts would hang on the list's; or put them into `entities/chat`, which has no UI, while a mark is a type of `shared/ui`.

### The row's start can have a mark

`progressRow()` and `dashboard()`'s `progress` take a `mark` beside `start`. With it, the start is a row of the mark, in the box that keeps its width (`boxedMark()`, 12px, keyed `<key>-mark`), and the text 4px on. Without it, the row draws as it does today. The box is why nothing moves as the dot shrinks, and why the word starts at the same place for every status.

The text stays muted 12px, as the time was and as the status is in the footer. The dot alone has the color.

Alternative: `start` as a ready element. The row could then no longer cut a long text itself where there is a `middle`.

### `progressStart()` picks what the row starts with

A function in `details.tsx`, beside `timeAndCost()`, gives an active change's page `{ mark, start }`: the status's dot and word while `chatStatusOf()` has one, else `timeAndCost()` alone. The archived page keeps calling `timeAndCost()`, as it never has a status.

A change of which the panel knows neither artifacts nor tasks has no progress row, so its page shows no status either. The dot on its row in the list and the footer still do.

### The page's nodes

The mark, its box and the row around both are up to 5 nodes more, for the dot that pulses, as it is an image in two boxes. The largest page drew 168 of the 175 that `pageNodes` allows when it was last measured, so the number should hold. The test that measures it gets a page with such a session, and decides.

## Risks / Trade-offs

- [The time is out of the row for as long as a session's terminal stays open on the change, often the whole time that a change is under way] → Accepted: it is one glance up, in "Spent".
- [With "Spent" switched to busy times or costs, no place on the page shows both at once while a session is on the change] → One or two presses of its info button bring both back.
- [A session that the timing hook doesn't log shows no status: one of another agent than Claude Code, one without the hook, or one whose change has no log yet] → The same holds for the dot in the list. The row then shows the time, as today.
- [Orca calls a session "working" while a background task of it still runs, though its turn is over] → The page repeats what the footer says, so the two never disagree.
- [Tests of the sample changes' pages read "~3d" or "<1d" at the start of a row where a sample session is on the change] → They get the status in its place. Tests of the time keep to changes without a session.
