# Design

## Context

See proposal.md for why. What the change builds on:

- `planningParts()` in `src/entities/change/progress.ts` gives a change's planning artifacts in the line's order, each `done`, `skipped` or `missing`. One that is missing counts as `skipped` once the change has tasks.
- `progressRow()` in `src/shared/ui/progress.tsx` draws the line as a row of boxes 4px apart, one for each of its `parts` and then the tasks' own. Each box has `grow`, `width={0}` and `minWidth={0}`, so all take an equal share. `dashboard()` hands `parts` on from the two change pages.
- `dashboard()` already has cells that are wider than their neighbors: a `wide` one has `minWidth` at `'33%'` in place of 0, and the others share what is left.
- `split-change-progress` gave the parts one width on 2026-12-28, by the person's choice, over parts as wide as their weights, which left "Proposal" and "Design" no room for their names.

## Goals / Non-Goals

**Goals:**

- `src/shared/ui/` still knows nothing of phases: it is told which part is wide.
- No node more on a page, so the counts that keep a layout under Orca's limits stay as they are.

**Non-Goals:**

- The phase of the timing log (explore, propose, apply, archive). See the first decision.

## Decisions

### The current part comes from the artifacts and the tasks

`currentPart(change)` joins `planningParts()` in `src/entities/change/progress.ts`. It gives the id of the first planning part that is `missing`, else `'tasks'`, and `undefined` for an archived change or one that is done (`isDone()`).

It is always the first part of the line that isn't full, so the line explains itself: everything before the wide part is done.

Alternative: the phase that the change's `timing.jsonl` names last. It would tell exploring from proposing, but the line has no part for either, and a change without the timing hook has no log.

### Planning parts are widened too

A planning part is empty or full, so while the specs are being written half of the line is an empty track. That is meant: it says what comes next, though not how far it is.

Alternative: widen only the tasks' part. The line would then have one width while a change is planned and another afterwards, and the wide part would mean "tasks" instead of "the work is here".

### No current part once the work is over

With every task checked, the parts are equal again, by the person's choice. A wide part then always means that work is left there, and the names over a finished change's parts have the most room. The line moves once more for it, when the last task is checked.

An archived change has none either, as `currentChange()` already leaves archived changes out: one archived with tasks left won't go on.

Alternative: the tasks' part stays wide. Nothing would move at the end, but every page in the archive would have three short parts for no reason.

### Half of the line

Half is the person's number, and stayed it once the shots showed which names it cuts. In them, "Proposal" needs a part of a little over 49px and "Design" one of a little over 39:

- Panel of 350px: the current part has 163px and each other one 50.3, so every name fits.
- 340px: 158 and 48.7. "Proposal" is cut unless it is the current part.
- 280px: 128 and 38.7. "Proposal" and "Design" are, each unless it is the current part.
- 220px: 98 and 28.7. Every name but the current part's is cut.

Alternatives:

- 48%, tried in shots. The current part is then about as wide as the other three together, as the gaps take the rest. Every name fits at 340px, and at 280px only "Proposal" is cut. The person chose the full half over those names.
- 40%, which leaves the others 47.2px at 280px. "Proposal" is cut there too, and the current part gives up over a third of what it gains at that width.

### `progressRow()` takes the key of the wide part

`progressRow()` and `dashboard()`'s `progress` take `wide`, the key of one of the `parts`, or `'tasks'` for the tasks' own. That box gets `minWidth` at `'50%'`, a constant beside the line's height, and the others keep 0: each still starts from nothing and grows, so they share what the wide one leaves, less the three gaps. The parts' keys are the artifacts' ids, of which `planningParts()` leaves out `tasks`, so the two can't clash. Without `wide`, and without `parts`, the row draws as it does today.

Both change pages pass `currentPart(change)`, so the rule stands in one place, for archived changes too.

Alternatives: a `wide` flag on each part, as the dashboard's cells have. The tasks' part isn't in `parts`, so it would need a flag of its own, and two parts could be wide at once. Or `width="50%"` with no `grow`: the same picture, but a second way to do what `wide` cells do.

## Risks / Trade-offs

- [Names are cut at widths where all of them showed: at 340px "Proposal", at 280px "Design" too, and at 220px every one but the current] → Accepted by the person. The order never changes, the name that matters most, the current part's, is always whole, and a part that isn't empty keeps its name for screen readers.
- [The parts move when an artifact is written or the last task is checked] → At most four times in a change's life, and sideways only: the row keeps its height, so nothing under it moves.
- [`grow` with a `minWidth` in percent could draw differently here than in the dashboard's cells] → The same props in the same kind of row, and shots at three widths check it, as tests and `check` see props alone.
