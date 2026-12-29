# Design

## Context

See proposal.md for why. What the change builds on:

- Two saved choices set a row's end: `rowAmountChoice` (`time`, `cost` or `none`) and `rowTasksChoice`, a boolean, both in `src/entities/change/memory.ts`. `rowEnd(listed)` in `src/widgets/changes/state.ts` joins them for a list into `{ tasks, amount, kept }`, with rules for tasks that are hidden over `none` and for a list that has nothing to show in their place.
- `changeStatus()` in `src/widgets/changes/list.tsx` draws that end for the lists and the Sessions footer. The change pages, their groups and tasks and the Spent views read the amount alone.
- A tab's page gives its layout `dashboard`, a list of rows that the tabs layout pins between the tabs and the body that scrolls (`tabsLayout()` in `src/app/layouts.tsx`), 8px apart.
- `tabStrip()` in `src/shared/ui/tab-strip.tsx` draws the panel's tabs and a change's strips. Each entry is a pressable one-row list, 24px tall, filled while it is the current one, and the entries share the whole width.
- In a row, the bar (24px) ends right where the open button (24px) starts, at the right edge.

## Goals / Non-Goals

**Goals:**

- One saved choice for each list, and one function that says what a list shows. No state in which the rows show something else than what the header names.
- The change pages draw what they draw today.

**Non-Goals:**

- Columns. The header is a switch over the rows' ends, not a table's head.
- Renaming the saved choice or its values.

## Decisions

### The amount is the only choice

The three values of `rowAmountChoice` stay as they are and become the header's entries: `none` is "Tasks", `time` "Busy" and `cost` "Cost". `rowTasksChoice` goes, and with it `toggleRowTasks()`, `canHideTasks()`, `RowEnd` and the `kept` rule.

`chooseRowAmount(list, amount)` in `state.ts` sets it from the header. `nextRowAmount()` and `stepRowAmount()`, behind the button on a change's page, take an amount again and go through `none`, `time`, `cost`.

Alternative: a new atom with the values `tasks`, `busy` and `cost`. The names would fit better, but the pages and the Spent views read the old one, and every saved choice would have to be carried over.

### Each list has a choice of its own

The two lists are looked at for different ends: what is left to do in the active changes, and what the archived ones took. So `rowAmountChoices` holds a value for `active` and one for `archive` (`ListName`, given for a change by `listOf()`), and the header sets the one of its list.

A change's page belongs to its change's list: its rows, its Spent view and its "Spent" cell follow that list's choice, and the button there steps it. So the button does what the header does, and nothing on a page changes by a press on the other tab. An open page whose change is archived turns to the archive's choice as it moves there. The Sessions footer lists active changes with an amount, so it follows theirs.

The choices are still the same for every worktree, as before.

Alternative: a third choice for the pages. The button would then say something else than the list that the page was opened from.

### What a list shows is worked out from its changes

Two functions in `state.ts`:

- `hasAmount(listed, amount)`: whether some listed change has that time or cost, by `rowAmountText()`, which writes the rows' amounts. So a time that rounds to nothing counts as none, and an entry is enabled only for something that shows.
- `listAmount(listed)`: `rowAmount(list)`, the choice for the list that the changes are in, or `none` where the list hasn't got that amount.

The header, the rows and the Sessions footer all use `listAmount()`, the footer with the active changes, so the current entry always names what the rows show. The stored choice isn't touched, so the next list that has the amount shows it. A press on "Tasks" while it stands in for a missing amount does store it, though nothing in the list changes then: the header compares the pressed entry with the stored choice, not with the current entry. Otherwise the rows would turn to costs later, against the person's last press.

Alternative: switch to the other amount where the chosen one is missing, times for want of costs. A person who chose costs would then read times without having asked for them.

### One form less for a row's end

`changeStatus()` takes the `amount` and draws one of two forms: for `none` the count and its progress line, else `amountStatus()`, the muted count, the amount and its bar. The form with a muted amount before the count goes.

The count and its dot become a part of the amount's own text (`before` of `shareBadge()`), as the dashboards nest texts, in place of a text beside it in one more box. It looks the same, and a row takes one layout node less, which pays for the header (see "What fits in a layout"). The keys `<id>-count-…` and `<id>-amount-…` stay, and `<id>-time-…`, the box's, goes.

The groups' rows on a change's page keep the amount before the count, with the progress line, as `changeDetails()` draws them itself.

### The header is a widget that the two pages pin

`listHeader({ id, changes, state })` in a new file, `src/widgets/changes/list-header.tsx`, returns the header as a row to pin, or no row for a list without changes, as `sessions()` does for the footer. Both list pages add it to their `dashboard` rows, after the dashboard, under the same condition. So the layout needs no new slot, the header stays in place while the list scrolls, and it takes 24px and one 8px gap.

Its entries show by what the list has and not by the choice, so they never go away under the pointer.

Over it comes an empty row, so it stands 16px under the dashboard, twice the room between other pinned rows: the dashboard's "Tasks" and the header's are then two things. On the Active tab it brings one more row, a `Separator`, 8px from the header and from the list as every pinned row is. The archive's list starts with a month's divider already, and two lines in a row would read as a gap.

Alternatives: the header as the list's first row, which costs no fixed height but scrolls away, in a list of up to 100 changes just when it is wanted. Or in the row of tabs, which has no room for three more names.

### Entries drawn as the strips' are, but only as wide as their names

What `tabStrip()` draws for one tab moves into a function of its own in `tab-strip.tsx`, and a second strip, `endStrip()`, uses it too: the entries at their own width, 4px apart, at the row's right edge, and before them, in the room they leave, a button and right after it a caption, as a row's name comes right after its own button. An entry's `disabled` is there already.

The names are about 30px wide each at 12px. With 8px of padding on both sides and the gaps, the entries need about 145px, which leaves room at a panel of 220px. The caption gets what is left, and ends in an ellipsis there. The shots check it.

Alternatives:

- A vertical divider between the button and the caption. It was built, and turned down by the person: the caption then stands a few pixels off the names under it.
- An empty 24px place after the last entry, that of the rows' open buttons, so the header ends where the bars end. It was built so first, and looked like a gap: the dashboard and the open buttons above and under it go up to the right edge. Turned down by the person.
- `tabStrip()` as it is, over the whole width. It would look like the row of tabs right above the dashboard, with three entries as well, and stand over the names as much as over the values.
- Orca's `Select` or `RadioGroup`: the first hides two of the three choices, which is the fault of today's buttons, and neither can be drawn at a row's height.
- Orca's `Table`, whose head can be pressed. Its cells take text, numbers, booleans and relative times alone, so no bars, no buttons and no details under a row, and a press there means sorting.

### The changes button moves into the header

`changesToggle()` stays as it is, and `listHeader()` draws it as the strip's start, over the rows' details buttons, which it opens and closes. The pages no longer give their layout an `end`: no tab has anything left there, so the row of tabs keeps no room for it, and the tabs take the panel's whole width.

So the header shows over every list with a change, not only where there is something to choose: otherwise the button would have to go back to the tabs in a list without times and costs, and jump down when the first one is logged. Only the entries wait for a time or a cost.

Alternative: the button at the end of the tabs, as before. It costs no row in a list without a log, but stands away from what it opens, and leaves the header's left side empty.

### The header says what a full bar stands for

The caption is "Full: " and the largest amount that the bars are drawn against, `largestAmounts`, written by `rowAmountText()` as the rows write it, so it can be found again in the list. Over the tasks it is "Full: all done", as the line counts the planning too and only a finished change fills it. It is text alone, with nothing to press.

Alternatives:

- "Full bar: 6h 19m", which says more, and was cut to "Full bar: 6h 1…" at a panel of 280px, where the shorter text shows whole. The person chose the shorter one.
- The order of the list ("Newest first"), as a menu to sort it. That is a feature of its own, with a saved choice and new rules for the archive's months.

### The lists' cells need no code of their own

`spentCell()` without an `infoKey` already reads "Spent" with the time and the cost, whatever rows show. The list pages stop giving it one, and its `end` becomes `amount`, which the change pages give. `tasksCell()` goes: the pages write that cell with `countCell()`, as they write "Changes".

### Saved choices

Nothing is migrated. The one choice that earlier versions saved, `rowAmount`, is only read from now on (`sharedRowAmount`), for a list without a choice of its own, and the choices of the two lists are saved beside it, as `rowAmounts`:

- `time` and `cost` read as "Busy" and "Cost". A list left on `$6 · 7/11` shows `7/11 · $6` after the update.
- The `rowTimes` of a scope written by a much older version still reads as `time` until the first choice, as today.
- The saved `rowTasks` isn't read any more. Tasks hidden over `none` showed times, and show the tasks after the update.

Going back to the version before works: `rowAmount` and `rowTasks` are still as they were left there.

### What fits in a layout

`countThatFit()` counts what a row draws at most in either form, whether or not it shows. The header takes 27 nodes, the changes button among them, its divider one more and the empty row over it another, and the row of tabs loses the 3 or 4 that it had for that button. With both, the panel around the rows takes up to 109 on the Archived tab and 124 on the Active one, more than the 100 that the function set aside, so it sets aside 125.

Above the longest Sessions footer, 100 archived changes already left room for the details of one change alone, which it always allows, at 4,495 nodes, so the header wouldn't have fit under the 4,500 that it aims at. With a node less in each row, in the list and in the footer, eight changes can show their details there, at 4,453. The footer counts 24 nodes for a change in place of 25 (`sessionsNodes()`), 2,061 at most in place of 2,121.

## Risks / Trade-offs

- [The cost beside the progress bar is gone, the view that the README's picture shows for the Active tab] → Accepted by the person. The count stays beside the cost, and the color still says whether the change is done.
- [The header takes 40px that the list had, and 49px on the Active tab with its divider, also where no change has a time or a cost] → It holds the button that expands the changes, and says how to read the bars, which show there too.
- [Many tables sort when their head is pressed] → The entries look like the panel's other switches, and have no arrow.
- [Two things named "Tasks", one under the other: the dashboard's cell and the header's entry] → They mean the same tasks. The shots have to show that the two rows read apart.
