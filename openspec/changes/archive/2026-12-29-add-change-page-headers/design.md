# Design

## Context

See proposal.md for why. What the change builds on:

- `listHeader()` in `src/widgets/changes/list-header.tsx` draws the lists' header with `endStrip()` (`src/shared/ui/tab-strip.tsx`): a button, a caption and the entries at the right edge. A choice is stored by `chooseRowAmount(list, amount)` (`state.ts`), `none`, `time` or `cost` for each of the two lists, and a change's page reads that of its change's list (`rowAmounts`).
- `artifactStrip()` in `details.tsx` ends with the button that expands all of the view that shows: `groupsToggle()`, `phasesToggle()`, `sectionsToggle()` or `designToggle()`. A change without artifacts has no strip, so `changePageTitle()` draws `groupsToggle()` beside the name.
- `changeDetails()` gives the rows of the view that shows, and among them, first, `logRow()` or `artifactsRow()` and 8px under it. All of them are in the body that scrolls. What stays in place is the page's `pinned` rows, which `changeLayout()` (`src/app/layouts.tsx`) sets 8px apart.
- `spentCell()` takes a `step`, which adds the info button (`spentInfo()`, `stepRowAmount()`, `nextRowAmount()`) and has the cell follow the choice. No other cell of a dashboard has an info button (`CellInfo` in `dashboard.tsx`).
- The Spent view has a third form for `none`, `shareOnly`, which goes through `amountBadge()`, `footerParts()` and `spentRoom()`.
- Orca refuses a layout over 5,000 nodes. `pageNodes` (`room.ts`, 175) is what a page takes around its view's rows, and a test holds it to what the pages draw.

## Goals / Non-Goals

**Goals:**

- One function draws the header of a list, of the Tasks view and of the Spent view, so the three can't drift apart.
- What a header names as current is worked out from what the rows can show, by the function that the rows use too.

**Non-Goals:**

- A new saved choice, or new values for the one there is.
- A change to how a list's header or its rows look.

## Decisions

### One drawing for the three headers

The part of `listHeader()` that draws moves into a function of its own, `amountHeader()`, in a new file `src/widgets/changes/amount-header.tsx`. It takes the key, the button, the caption, the entries, each with its amount, whether it is current and disabled, and what a press does. `listHeader()` keeps what is about a list: which changes, which caption, the empty row over it. The page's two, `tasksHeader()` and `spentHeader()`, go in a new `page-headers.tsx`, which imports the two buttons from `details.tsx` and `spent-view.tsx` and is imported by `page-parts.tsx` alone, so no import cycle comes up.

A header without a button, as over phases without items, gets an empty 24px place in its stead, so the caption stays over the names.

Alternative: `listHeader()` with options for the page. Its rules about changes, tabs and dividers would sit beside those about groups and phases, and each reader would have to tell them apart.

### What each header shows

| | Tasks view | Spent view |
|---|---|---|
| Entries | `none`, `time`, `cost` | `time`, `cost` |
| Current | `tasksAmount(change)`: the choice, or `none` where no group has that amount | `shownMeasure()`: costs while they are chosen and some request is priced, else times |
| Disabled | an amount that no group has | `cost`, while no request is priced |
| No entries | with neither amount | never |
| A press on the current entry | is stored where it stands in for a missing amount, as in a list | does nothing |

`tasksAmount()` goes beside `listAmount()` in `state.ts`. It judges the groups and not the tasks, as the rows add up a group's tasks before they round: two tasks of 0.4 seconds each show nothing, and their group "<1m".

A press on "Busy" in the Spent view while the list shows its tasks isn't stored. Nothing on the page would change, but the list would turn to busy times behind the person's back.

Alternative: a choice of its own for the Spent view, which would then not touch the list at all. But a person who had the list show costs and opens a change wants to see where its costs went, and would have to choose them again.

### The groups' rows take the form of a change's row

`amountStatus()` in `list.tsx` draws the count, the amount and the bar of a change. What it draws moves into a function that takes plain values, the counts, the text of the amount, its share and whether all is done, and both a change's row and a group's use it. So the colors, the empty place of a missing bar and the texts for screen readers are written once.

The largest group's amount is worked out as the view draws (`largestGroup()`), not kept in a derived atom as the lists' `largestAmounts` is: a page shows one change, and has its groups at hand. The header's caption reads the same function.

`groupNodes()` follows: a group's row with an amount takes the nodes of a count and those of the text nested in the amount's, in place of a box and a text beside it.

A task's row stays as it is. It has no count and no line, and its details button stands where a bar would.

Alternative: the group's bar as a share of the change's busy time, as in the Spent view. The groups add up to the apply phase alone, so no bar would ever be full, and the header couldn't say what a full one stands for in an amount that shows in a row.

### The rows over a view are pinned by the page

`changePageArtifacts()` becomes `changePageHead()`, which gives the rows to pin over the view, in order: the strip, where the change has artifacts; the Log row or the Artifacts row, where its view shows; the view's header; and the divider under that. `changeDetails()` gives the view's rows alone, and its 8px gap under those rows goes, as the layout has the same between pinned rows and over the body.

Which view, which artifact and which log view show is worked out in both, so that moves into one function, `shownOf(change, state)`.

They have to be pinned because the buttons that expand all are now in them. At the end of the strip those buttons were always in reach, and in a long list the wish to collapse everything comes far down.

Alternatives:

- Leave the buttons at the end of the strip, and let the headers scroll. It keeps about 40px more for the rows, but a button would stand away from the chevrons it opens, unlike in the lists. Turned down by the person.
- Give the Proposal and the Design a header too, with the file's name as its text. It is one more row in views that have nothing to choose. Turned down by the person, in favor of the start of their row.

### Each view scrolls in a body of its own

Orca keeps a box's scroll position by its key, and the change layout gave its body the same one, `change-page-body`, for every view. That mattered little while the Log row and the Artifacts row scrolled away: the person was at the top when they pressed them. Now that they stay in place, a press on "Design" at the end of a long proposal would show the design from its middle.

So a page names what its body shows, as `bodyKey` beside `pinned` and `body`: `change-page-body-<change>:<view>`, with the artifact or the log view for "Artifacts" and "Log" (`changePageBodyKey()`, by `shownOf()`), and `change-page-body` alone while there is no change to show. The change's key is in it as another change opened from the Sessions footer has to start at its top too. The tabs layout does the same, with `<tab>-body`.

The price: going back to a view starts it at its top again, as Orca gives a plugin no way to read or set a scroll position. A page that follows its change into the archive starts at its top too, as it did before, since "Reading changes" stands in the view's place until the archive is read.

Alternative: leave the two rows in the body, as they were. The buttons that expand all are in them, and would scroll away.

### `tabStrip()` gets a start

`tabStrip()` takes a `start` beside its `end`: a button before the entries, in a 24px place at the left edge, 4px from the first entry; `null` keeps the place empty, and without `start` there is none. Only `artifactsRow()` gives one. No divider follows it: the list's header had one between its button and its text, and it was taken out, as it pushed what follows off its column.

The strip and the Log row have nothing at their ends then, so their `end` is empty and their entries take the whole width, as the panel's tabs do.

### The Spent cell has no states

`spentCell()` loses `step`, and with it go `spentInfo()`, `rowAmountLabels`, `spentHeadings`, `stepRowAmount()`, `nextRowAmount()` and, in `dashboard.tsx`, `CellInfo`, `info` and `headingHeight`. The change pages call it as the list pages do.

The cell rounds a time from 10 hours up, also on a change's page, where "Busy" used to show the minutes. The Spent view's header shows them now.

### The third form of the Spent view goes

`shareOnly`, `shareText()` and `useLabel()` go, and `shownMeasure()` already gives busy times for `none`. "Models" and "Tokens" always end with their amounts.

Before this was decided, the logs of the archive were counted: 46 changes have one, 43 of them ran on one model and effort from start to end, and in one alone did a phase run mostly on another than the rest.

### What fits in a layout

A header takes about as many nodes as a list's (27 with its button, one more for the divider), and the strip loses the 3 or 4 of its button. So `pageNodes` goes up, to about 200, and the test that holds it to what pages draw gets the Tasks header with its entries, the Spent header and the Artifacts row among what is around the rows. A document counts 2,500 at most and the longest Sessions footer 2,061, so at 200 a page still has 239 to spare. The comment of `mostNodes` in `document-view.tsx` names these numbers and follows.

## Risks / Trade-offs

- [The rows that stay in place grow by about 40px on the Tasks view, 75px on the Spent view and 32px on the Events, Proposal and Design views] → The buttons that expand all stay in reach. A shot of a low panel, with a goal of three lines and the Sessions footer open, has to show that rows are left to scroll.
- [Three rows of switches stand one under the other on the Spent view] → The third has its entries at the right edge alone, and a divider under it. The shots have to show that the three read apart.
- [The Artifacts row gives 28px to its button, so "Proposal" is cut sooner] → By the widths of the names, all three should fit at 280px with about 20px to spare. At 220px "Proposal" is cut already, and would be cut to about two letters. The shots check both.
- [A press in the Spent view changes what the list shows] → It did with the button too. The header of the list names what it shows.
- [Which model a phase ran on shows nowhere in the panel] → Accepted by the person. `timing.jsonl` still records it.

## Migration Plan

Nothing to run. The saved choices are read as before: `none`, from a button pressed to "Hide costs", reads as "Tasks". Going back to the version before works, as nothing is saved in a new form.
