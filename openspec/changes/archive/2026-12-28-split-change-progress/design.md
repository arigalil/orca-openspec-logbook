# Design

## Context

See proposal.md for why. What draws a change's progress today:

- `progressPercent(checked, total)` in `src/shared/ui/progress.tsx` turns two counts into whole percent, 0 only for none and 100 only for all. `countBadge()` draws a count and its 24px line with it, for a change's row and a group's alike, and `progressRow()` the page's full-width line with its texts.
- `changeStatus()` in `src/widgets/changes/list.tsx` draws the end of a change's row for the lists and the Sessions footer. A change without tasks ends with nothing, or its time alone.
- The two change pages hand `checked`, `total`, `start` and, for an archived change, `middle` to `dashboard()`, and `null` for a change without tasks.
- `change.artifacts` has each artifact's status, by the CLI's rules: `done` when its file exists, `skipped` for specs with `skip_specs`, else `ready` or `blocked`. It is empty for a schema other than spec-driven.
- A line's fill is a stack of strips (five before this change), as Orca's `Progress` is 8px tall and a `Box` has no solid background. An empty line is its track alone.

## Goals / Non-Goals

**Goals:**

- One place that says what a change's progress is, for the lists, the footer and the pages.
- `src/shared/ui/` still knows nothing of changes: it draws the parts it is given.

**Non-Goals:**

- Anything new from the worker.
- A name for an empty line. "Count progress line" gives one to a group with nothing checked, but `progressLine()` draws only the track then, before this change and after it.

## Decisions

### `progress.ts` works out the parts, and the whole from them

Two functions join `src/entities/change/progress.ts`:

- `planningParts(change)`: one entry for each artifact other than tasks, in the change's order, with its id and whether it is `done`, `skipped` or `missing`. An artifact that is neither done nor skipped counts as `skipped` once the change has tasks.
- `changeProgress(change)`: the whole in percent, 15 for each part that isn't `missing` and the rest for the tasks, or `undefined` for a change with neither parts nor tasks. With a task unchecked it stays at 99 at most, and the first one checked adds 1 at least, so that a long list's line moves with it.

"Other than tasks" is the rule that the Artifacts row already uses, so the line's parts and the row's entries are always the same ones, in the same order.

Alternative: have the worker send the percent. It would put a matter of display into the protocol, and the sample changes would need it too.

### Fixed weights of 15%

They are the person's numbers. They were 5% each at first, and became 15% once the line was seen in the panel. That is more than planning takes: in this repository's 40 archived changes with a logged apply phase, exploring and proposing took a median 20% of the agent's busy time, writing the proposal about 10%, the specs and the design about 3% each. But a line says how far a change is, not what it took, and at 15% the steps of the planning are easy to tell apart in a row.

Alternatives: weights worked out from the logs would give two changes at the same point different lines, and would need a log. Four equal weights, as the parts on the page are wide, would fill a row's line to 75% before the first task is done.

### A missing artifact counts as done once there are tasks

The CLI lets tasks follow only specs and design, so a change with tasks and no design was planned without one. One change in the archive is like that, and three skip specs. A strict sum would leave them at 85% for good.

Alternative: give a missing artifact's 15% to the tasks. A part would then count for more in one change than in the next, and two rows' lines couldn't be compared.

### The page's line is a row of lines

`progressRow()` takes `parts`, each with a key, a title, whether it is full, and its name for screen readers. With parts, it draws a row of `progressLine()`s: one for each part, full or empty, then the tasks', all of one width, which is the person's choice. In a panel 280px wide a part is about 61px. So a part's width says nothing of its weight: on the page the parts say what is done, and the weights only fill the lists' lines. The gap is `xs`, Orca's 4px, its smallest. A full part is in the accent, which means done in every other line too, while the tasks' own is yellow until all are checked. So the yellow on a page is only ever about tasks that are left. In the lists, where the parts share one line, it stays in one color, the tasks'.

Without parts it draws the one line of today, so a change on another schema looks as it did.

Alternatives: parts as wide as their weights, which left "Proposal" and "Design" no room for their names; one line with marks between the parts, which can't show the design done before the specs; or a color for each part, which would need a legend, and Orca has tones for states, not for kinds.

### The text at the end stays about the tasks

"2/11 · 18%" says how full the last part is, and its percent matches its count. "2/11 · 55%" would read as a mistake. The whole is therefore nowhere in writing: the page shows it as its parts, and the lists as a line. A change without tasks has no text there, as "0 · 0%" would say that tasks exist.

### A header over each part

Each part's name stands 4px over it, in the muted 12px text of the row under the line, so nobody has to know the parts' order. At 280px a part is about 61px wide and "Proposal", the longest, about 48px. Only near 220px, with parts of about 46px, is it cut, with an ellipsis, so that the parts stay equal.

The headers and their boxes are 12 of the nodes that a page draws more (see "The counts of nodes follow").

### Lines of 6px

Every progress line is 6px tall, 1px more than before, on the pages, in the lists and in the footer alike, as they share one height. The strips that fill it go from five to six: at some zoom levels Orca draws a strip little over 1px tall, so five would leave a gap at the top of a line. That is one node more for each line that isn't empty, in the lists, the footer and the views of a page, which their counts follow.

### One line in the lists

At 24px a part would be about as wide as the gap after it, so a row's line is filled to `changeProgress()`. `countBadge()` takes the percent and the name to draw in place of its own, and draws no count without tasks. Groups pass neither and stay as they are.

A change without tasks fills 3.6, 7.2 or 10.8px, so each step of the planning can be seen in its row and told from the next. The page's parts show which artifacts are done.

A planned change with no task checked has a muted "11" beside a line filled to 45%. That is meant: the count says that no task is done, the line that the planning is.

### The counts of nodes follow

- `countThatFit()` counts a line's strips for changes with a task checked or a busy time. It now asks `changeProgress()` whether the line is filled.
- The parts and their headers add about 38 nodes to a change's page. `pageNodes` (`src/widgets/changes/room.ts`) is held by a test that draws the largest page, now 168 nodes. So it goes from 150 to 175, and with it the spare nodes that `CLAUDE.md` names under "Orca limits".

## Risks / Trade-offs

- [A part is full as soon as its file exists, however rough the draft] → It is the CLI's own rule for "done", which the page's "3/4 artifacts" and the Artifacts row follow too.
- [Someone may read a row's line against its count: 2/11 beside a line at 55%] → Accepted: the change's page shows where the difference comes from, and the README says it.
- [Many tests read a change's percent] → Their expected values change by the rule alone. A test that checks something else about a line keeps its changes and gets the new number.
