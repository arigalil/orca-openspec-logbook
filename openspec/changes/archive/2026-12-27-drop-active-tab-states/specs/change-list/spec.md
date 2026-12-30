# Spec Delta

## ADDED Requirements

### Requirement: Numbers left in a list dashboard
A list dashboard's "Tasks" SHALL show in the warning color, with the number of unchecked tasks after "+" at the cell's right end in the same color, while any listed task is unchecked, and in the default color, alone, once every one is checked. Its "Changes" SHALL show so too, with the number of changes not done, while any listed change isn't done.

#### Scenario: [NOqjA1Z2725X4jzdANF8xn] Tasks left
- **GIVEN** archived changes with 6 of their 8 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "6/8" under "Tasks" in the warning color, and "+2" in the same color

#### Scenario: [YQLyFaAfNWePEgzWeGhTHL] On the Active tab
- **GIVEN** two active changes, one with every task checked and one with 2 of its 6 tasks checked
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "+1" under "Changes" and "+4" under "Tasks", both in the warning color

### Requirement: Share shown by a row's bar
The bar after a row's time or cost SHALL be filled to its share of the largest one: among all active changes for an active change, and among the archived changes that the tab lists for an archived one. An amount above 0 SHALL fill some of it, and one under the largest SHALL not fill it all. Its accessible name SHALL read "<share>% of the longest time" or "<share>% of the highest cost".

#### Scenario: [Q32wTJJL84hPjmwhGoQ4He] Shares of the largest
- **GIVEN** tasks are hidden, rows show busy times, and three archived changes took 4 hours, 1 hour and 2 minutes
- **WHEN** the Archived tab is shown
- **THEN** their bars are full, filled to 25% and filled to 1%
- **AND** the second one's accessible name reads "25% of the longest time"

#### Scenario: [TCZKqKJTlKx0Sx1uVHzTa5] Costs
- **GIVEN** the same changes, which cost $50, $40 and $1, and rows show costs
- **WHEN** the Archived tab is shown
- **THEN** their bars are full, filled to 80% and filled to 2%
- **AND** the second one's accessible name reads "80% of the highest cost"

#### Scenario: [YYarKmDnkTLumTeGVNoxcQ] An active change
- **GIVEN** tasks are hidden, rows show busy times, and two active changes: a finished one that took 2 hours, and one with tasks left that took 30 minutes
- **WHEN** the Active tab is shown
- **THEN** the second change's bar is filled to 25%, whatever the archived changes took

#### Scenario: [IUFRim4u4PNkjgW3NvWyKu] Nearly the largest
- **GIVEN** two archived changes that cost $100 and $99.90, tasks are hidden, and rows show costs
- **WHEN** the Archived tab is shown
- **THEN** the first one's bar is full and the second one's isn't

## MODIFIED Requirements

### Requirement: List dashboard
Between the tabs and the list, the Active and Archived tabs SHALL show a dashboard that sums up the list: a row of cells, each a muted heading over a larger value, with no progress row under them. Both tabs' cells are "Spent", "Changes" and "Tasks". Every cell SHALL be as wide as the others, whatever its text, and a heading or value too long for its cell SHALL end in an ellipsis.

#### Scenario: [jRtEe8D0mOMeDhnAo3c2hp] The active changes' dashboard
- **GIVEN** three active changes, one of them with every task checked, two of them with timing logs adding up to 1 hour 13 minutes and costs adding up to $4.36, and 5 of their 9 tasks checked, and rows show nothing at their end
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "1h 13m" and "$4" under "Spent", "1/3" and "+2" under "Changes" and "5/9" and "+4" under "Tasks"
- **AND** no progress row shows under them

#### Scenario: [2HAvbknd7IuVU62kg5WfYL] The archived changes' dashboard
- **GIVEN** four archived changes, three of them with every task checked, with timing logs adding up to 4 hours 26 minutes, whose requests can't be priced, and 6 of their 8 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "4h 26m" under "Spent", "3/4" and "+1" under "Changes" and "6/8" and "+2" under "Tasks"
- **AND** no progress row shows under them

#### Scenario: [PryNkJBYDEeojIq9rI5Uiw] An empty list
- **GIVEN** a worktree with no active change
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "–" under "Spent", and "0" under "Changes" and "Tasks"

#### Scenario: [MOm9q2eTbVvVOVgbAw0toW] A narrow panel
- **GIVEN** a panel too narrow for every cell's text
- **WHEN** the Active tab is shown
- **THEN** every cell keeps as much of the row as the others
- **AND** each heading or value that doesn't fit its cell ends in an ellipsis

### Requirement: List dashboard's values
"Spent" SHALL add up the busy times of the listed changes that have one, written as "Times in words" says, or read "–" when none has one, and their costs, as "Spent cell by what rows show" says. "Changes" SHALL count the listed changes with every task checked, of the changes the tab lists; on the Archived tab, the older ones left out of the list SHALL not count. "Tasks" SHALL count the listed changes' checked tasks, of all their tasks. Both SHALL count as "Dashboard counts" says.

#### Scenario: [GSAmDOpipxtgNDE4CwT3MH] Every task checked
- **GIVEN** archived changes with 92 of their 92 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "92" under "Tasks", not in the warning color, with no number left

#### Scenario: [ddqnd27vwbaKL82IziIMML] A change without tasks
- **GIVEN** two active changes, one with every task checked and one without tasks
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "1/2" and "+1" under "Changes"

#### Scenario: [H2i6XckTluoat6REWeOTcT] Older changes left out
- **GIVEN** a worktree with 112 archived changes, of which the list shows 100, all with every task checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "100" under "Changes"
- **AND** "Spent" and "Tasks" count the 100 listed ones

#### Scenario: [tFvPzCAQQvJcmg5IYA3AuY] No archive date
- **GIVEN** a worktree whose only archived change is in the folder `old-experiment`, with no timing log and every task checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "–" under "Spent" and "1" under "Changes"

#### Scenario: [8YFLdatUzFppPT6xCtKw4f] Rough spans left out
- **GIVEN** two active changes, one with a timing log of 13 minutes and one with no log and a rough span of 3 days
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "13m" under "Spent"

### Requirement: Times button in a list's Spent cell
While a list dashboard's "Spent" has a time, an info button SHALL follow its heading. Each press SHALL step what rows show at their end (see "Times at the end of rows"): nothing, then busy times, then costs, then nothing again, a step that a list's button SHALL skip while tasks are hidden. Its accessible name and tooltip SHALL say what the next press shows: "Show times", "Show costs" or "Hide costs". It SHALL look pressed while rows show times or costs.

#### Scenario: [FMNaOAEoQz1XXtQzyI1aqE] Showing the times
- **GIVEN** the Archived tab shows "4h 26m" under "Spent", and nothing shows at the end of rows
- **WHEN** the person presses the button labeled "Show times" after "Spent"
- **THEN** the busy times show at the end of rows
- **AND** the button's accessible name reads "Show costs", and it looks pressed

#### Scenario: [UGNi33WOiJXu25Fes17Tg4] Showing the costs
- **GIVEN** the busy times show at the end of rows
- **WHEN** the person presses the button labeled "Show costs"
- **THEN** the costs show at the end of rows in their place
- **AND** the button's accessible name reads "Hide costs"

#### Scenario: [CzsO2TN7BYXHrhNuc7ENIG] Hiding them
- **GIVEN** the costs show at the end of rows
- **WHEN** the person presses the button labeled "Hide costs"
- **THEN** nothing shows at the end of rows
- **AND** the button's accessible name reads "Show times", and it no longer looks pressed

#### Scenario: [wSfZQS6wXvElPSOwydF21Q] Nothing to show
- **GIVEN** no active change has a timing log, so the Active tab shows "–" under "Spent"
- **WHEN** it is shown
- **THEN** no button follows "Spent"

### Requirement: Spent cell by what rows show
A dashboard's "Spent" cell SHALL follow what rows show at their end (see "Times button in a list's Spent cell"). While they show nothing, it SHALL read "Spent" over the time, with the cost, when there is one, small and in the success color at the cell's right end, on the time's baseline. While they show busy times, it SHALL read "Busy" over the time alone, and while they show costs, "Cost" over the cost alone, or "–" without one. A cell without the button SHALL read "Spent", whatever rows show.

#### Scenario: [LGJpR6QfJlCThnKLaRmx3m] Time and cost
- **GIVEN** the Archived tab lists changes with 4 hours 26 minutes of busy time costing $12.35, and rows show nothing at their end
- **WHEN** it is shown
- **THEN** its dashboard shows "4h 26m" under "Spent", and "$12" at the cell's right end, small and in the success color

#### Scenario: [PVlpM9pLEt8BgEXwCHDYVH] Busy times
- **GIVEN** the same changes, and rows show busy times
- **WHEN** the Archived tab is shown
- **THEN** its first cell shows "4h 26m" under "Busy", with no cost

#### Scenario: [Q3KCRxsoimJT5Y34c0jPxd] Costs
- **GIVEN** the same changes, and rows show costs
- **WHEN** the Archived tab is shown
- **THEN** its first cell shows "$12" under "Cost"

#### Scenario: [5gThLLp7QA7cRMAS2RLtkC] Neither
- **GIVEN** rows show costs, and no active change has a timing log
- **WHEN** the Active tab is shown
- **THEN** its first cell shows "–" under "Spent"

#### Scenario: [SkPqUPUDruLQ5LCO2qVdJ2] A rough span
- **GIVEN** rows show costs, and an active change with no timing log and a rough span of 3 days
- **WHEN** its page shows
- **THEN** its first cell shows "~3d" under "Spent", with no button

#### Scenario: [ZdjMbyyI9Wjrm6FJIOaGO7] A narrow cell
- **GIVEN** a panel too narrow for the time and the cost in the Spent cell
- **WHEN** the Archived tab is shown
- **THEN** the time keeps its width and the cost ends in an ellipsis

### Requirement: Dashboard counts
A list dashboard's "Changes" and "Tasks", and a change dashboard's "Tasks", SHALL count as a change's row counts its tasks: the number alone, in the default color, once every one is done, else `<done>/<total>` in the warning color, with "+" and the number left at the cell's right end, small and in the same color. A count of nothing SHALL read "0".

#### Scenario: [QQiR0emfLRuBdlKWCRA7g8] Some left
- **GIVEN** the Active tab lists 3 changes, 1 of them with every task checked, and 5 of their 9 tasks checked
- **WHEN** it is shown
- **THEN** its dashboard shows "1/3" under "Changes" and "5/9" under "Tasks", both in the warning color
- **AND** "+2" and "+4" at the right ends of those cells, small and in the warning color too

#### Scenario: [7gb2c5p5bd6mwxveOPAlJX] All done
- **GIVEN** the Active tab lists 2 changes with 4 tasks, all checked
- **WHEN** it is shown
- **THEN** its dashboard shows "2" under "Changes" and "4" under "Tasks", with no number left

### Requirement: Rows while tasks are hidden
While tasks are hidden, a change's row in a list SHALL end with its task count, muted, then a dot, its busy time or its cost, whichever the lists' rows show, and a bar (see "Share shown by a row's bar"), before its open button. A change without tasks SHALL show no count and no dot. A change without that time or cost, or with a time that rounds to 0 seconds, SHALL show its muted count alone. The count SHALL be written as "Count colors" says.

#### Scenario: [2gZAqnWn3JxbAgwiCbODJu] Busy times
- **GIVEN** tasks are hidden, rows show busy times, and a change has 3 minutes 5 seconds of busy time and 2 of its 11 tasks checked
- **WHEN** its row is shown
- **THEN** the row ends with "2/11 · 3m", a bar and the open button
- **AND** "2/11" is muted, and no progress line of its tasks shows

#### Scenario: [CAlbOem69KWi3V6C9j3837] Costs
- **GIVEN** tasks are hidden, rows show costs, and an archived change cost $12.35 and has 22 tasks, all checked
- **WHEN** its row is shown
- **THEN** the row ends with "22 · $12", a bar and the open button, "22" muted

#### Scenario: [svNM7xODrAzCFpBcT8evDB] A change without a log
- **GIVEN** tasks are hidden, and a change with 7 tasks, all checked, and no timing log is listed with others that have one
- **WHEN** its row is shown
- **THEN** the row ends with "7", muted, with no bar, and the open button

#### Scenario: [l0ioOzcRQfpz7YGPxAqfDt] A change without tasks
- **GIVEN** tasks are hidden, rows show busy times, and a change without tasks has 6 minutes of busy time
- **WHEN** its row is shown
- **THEN** the row ends with "6m", a bar and the open button

#### Scenario: [SPu2N25B3i2hhUNTgZrZR2] Bars in one column
- **GIVEN** tasks are hidden, and changes with counts and times of different lengths, one of them without a log
- **WHEN** the list is shown
- **THEN** the bars line up in the column where the tasks' progress lines sit while tasks show
- **AND** the last text of every row ends at the same place before it, also in the row without a bar

## REMOVED Requirements

### Requirement: Tasks left in a list dashboard
**Reason**: One of its scenarios needed the "Todo" state, which goes.
**Migration**: See "Numbers left in a list dashboard", the same rule for a tab without states.

### Requirement: Bar of a time or a cost
**Reason**: It said that a bar stays the same from one state of the Active tab to the next, and there are none any more.
**Migration**: See "Share shown by a row's bar", which keeps the rest of it as it was.

### Requirement: List dashboard of each Active state
**Reason**: The Active tab has no states any more, so its dashboard always sums up every active change.
**Migration**: None: "List dashboard" says which cells it has, and "List dashboard's values" what they count.
