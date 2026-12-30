# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Rows while tasks are hidden`
- TO: `### Requirement: Rows with times or costs`

- FROM: `### Requirement: Colors of a time or a cost while tasks are hidden`
- TO: `### Requirement: Colors of a row's time or cost`

## ADDED Requirements

### Requirement: List header
Over their list, under its dashboard, the Active and Archived tabs SHALL show a header on one row. From its left edge, it SHALL have the changes button and a muted text (see "Changes button" and "What a full bar stands for"), and at its right edge three entries, drawn as those of a change's Log row are: "Tasks", "Busy" and "Cost", in that order. Where they don't all fit, the text SHALL be shortened, with an ellipsis, and the entries SHALL show whole.

#### Scenario: [SiMXWdmb8BCWp2iaPPDY4P] Over what it sets
- **WHEN** a list's header shows
- **THEN** its changes button stands over the rows' details buttons, and its text starts where the changes' names do
- **AND** its last entry ends at the list's right edge, where the rows' open buttons end

#### Scenario: [yzGoHIRhzpAmNnRW8w3qvG] A narrow panel
- **GIVEN** a panel too narrow for the header's text beside its entries
- **WHEN** the header shows
- **THEN** the text ends in an ellipsis, on one line
- **AND** "Tasks", "Busy" and "Cost" show whole

### Requirement: Divider under the active list's header
On the Active tab, a divider across the panel SHALL stand between the list's header and its first row, and stay in place with the header while the list scrolls. On the Archived tab, whose list starts with a month's divider (see "Archive months"), none SHALL.

#### Scenario: [Cc09kSybNWI411rn6o2Sgm] On both tabs
- **GIVEN** the Active tab lists two changes, and the Archived one three from "Dec 2026"
- **WHEN** the person looks at one and then at the other
- **THEN** a divider follows the header on the Active tab
- **AND** on the Archived tab only the divider that names "Dec 2026" comes between the header and the first row

### Requirement: Current entry of a list header
The current entry of a list's header SHALL be the one that names what the list's rows show: "Busy" for their busy times, "Cost" for their costs, and "Tasks" for neither, so for their tasks alone.

#### Scenario: [qfpPLAEQGnrmGXEBGyJl4n] Before any choice
- **GIVEN** the Active tab lists changes with busy times and costs, and the person never chose what rows show
- **WHEN** it is shown
- **THEN** a header between its dashboard and its first row reads "Tasks", "Busy" and "Cost", with "Tasks" as the current entry
- **AND** its rows end with their counts and progress lines

#### Scenario: [MlqYjXzfq48N3yyS7uFHas] After a choice on a change's page
- **GIVEN** the person had rows show costs with the button after "Spent" on a change's page
- **WHEN** the person goes back to the Active tab, whose changes have costs
- **THEN** "Cost" is the current entry of its header

### Requirement: Choosing what rows show
A press on an entry of a list's header SHALL have the list's rows show what it names at their end (see "Rows with times or costs"), and make it the current entry: "Busy" their busy times, "Cost" their costs, and "Tasks" neither, so their counts and progress lines come back. It SHALL leave the other tab's list as it is. A press on the current entry SHALL leave the rows as they are.

#### Scenario: [5vC4EVW0OFz6bjEp4N4gxl] Straight to the costs
- **GIVEN** the Archived tab's rows show their tasks, and one of its changes cost $12.35 and has 22 tasks, all checked
- **WHEN** the person presses "Cost"
- **THEN** the change's row ends with "22 · $12" and a bar
- **AND** "Cost" is the current entry

#### Scenario: [Pr7j8Y93Z7EaRSVowebXt8] Back to the tasks
- **GIVEN** the Archived tab's rows show costs
- **WHEN** the person presses "Tasks"
- **THEN** every row ends with its count and progress line, in their colors, with no cost

#### Scenario: [PT13iDUc2xxLdAbS3KTec6] The current entry
- **GIVEN** the Archived tab's rows show busy times
- **WHEN** the person presses "Busy"
- **THEN** its rows still show busy times

#### Scenario: [5L4TJ3jG9oJOf2XObdQPb9] Each tab its own
- **GIVEN** both tabs' rows show their tasks, and the changes on both have busy times and costs
- **WHEN** the person presses "Busy" on the Archived tab and then "Cost" on the Active one
- **THEN** the active changes' rows show their costs, with "Cost" as the current entry
- **AND** back on the Archived tab, its rows still show their busy times, with "Busy" as the current entry

### Requirement: What a full bar stands for
A list's header SHALL say what a full bar stands for in the rows under it. While they show their tasks, it SHALL read "Full: all done". While they show busy times, it SHALL name the longest one that a full bar stands for (see "Share shown by a row's bar"), as "Full: 4h 26m", and while they show costs, the highest cost, as "Full: $37", each written as its change's row writes it.

#### Scenario: [rJ6GE8lYlQCQwCpLzH92bN] Over costs
- **GIVEN** the archived changes cost $12.35, $4.20 and $37.10
- **WHEN** the Archived tab's rows show costs
- **THEN** its header reads "Full: $37"

#### Scenario: [lXd6dSTpWSujr4PsFC38xs] Following the choice
- **GIVEN** the Active tab's rows show their tasks, and its longest busy time is 4h 26m
- **WHEN** the person presses "Busy" and then "Tasks"
- **THEN** its header reads "Full: all done", then "Full: 4h 26m", and then "Full: all done" again

#### Scenario: [BhNImEWlWMXmYykWhWqdTu] Each list by its own changes
- **GIVEN** the rows of both tabs show busy times, the longest of which is 31m among the active changes and 6h 19m among the archived ones
- **WHEN** the person goes from the Active tab to the Archived one
- **THEN** the header reads "Full: 31m" and then "Full: 6h 19m"

### Requirement: When the list header shows
A list's header SHALL show while the list has a change. Its entries SHALL show only while some change in the list has a cost, or a busy time that doesn't round to 0 seconds. While none has, the header SHALL show without them, and the rows SHALL show their tasks, whatever the person chose.

#### Scenario: [XHOZU4yJSIBlOGo4eGMEbr] No log in a list
- **GIVEN** the person chose "Busy" on the Active tab in one worktree
- **WHEN** Orca focuses another, in which no active change has a timing log
- **THEN** its header shows the changes button and "Full: all done", and no entries
- **AND** its rows show their counts and progress lines, in their colors

#### Scenario: [Wb3xcBFKwQYFQwyZXjy5vh] A log without time yet
- **GIVEN** the person chose "Busy", and a session just started on the only active change, whose log holds no working time yet
- **WHEN** the Active tab is shown, with "0m" under "Spent"
- **THEN** the header shows no entries, and the change's row shows its count and progress line
- **AND** once the log holds 40 seconds, the header shows its entries, with "Busy" as the current one, and the row ends with "1m" and a bar

#### Scenario: [E3XpDd6KXyrPY69svFhanV] No list
- **WHEN** a tab shows its empty state or the busy indicator of its first read, or the Specs tab is selected
- **THEN** no header shows

### Requirement: Lists without the chosen time or cost
While no change in a list has a busy time that doesn't round to 0 seconds, "Busy" SHALL be disabled in the list's header, and while none has a cost, "Cost". While what the person chose is disabled so, the list's rows SHALL show their tasks, with "Tasks" as the current entry. The choice SHALL stay as it is, for the pages of the list's changes and for when the list can show it, until the person presses an entry, "Tasks" too.

#### Scenario: [n30gq0M1MEVcJ9rX20WN4T] No cost in a list
- **GIVEN** the person chose "Cost" on the Active tab in one worktree
- **WHEN** Orca focuses another, whose active changes have busy times but no cost
- **THEN** its header shows "Cost" disabled and "Tasks" as the current entry
- **AND** its rows show their counts and progress lines, in their colors

#### Scenario: [8udYCzMNVZtM2QHqkv6Dip] Choosing what the list has
- **GIVEN** the Active tab shows its rows' tasks for want of a cost, though the person chose "Cost"
- **WHEN** the person presses "Busy"
- **THEN** its rows show their busy times, with "Busy" as the current entry

#### Scenario: [rX45cilsBcbX0IHPHhhYYB] Tasks chosen in place of costs
- **GIVEN** the Active tab shows its rows' tasks for want of a cost, though the person chose "Cost"
- **WHEN** the person presses "Tasks", and a change in the list then has a cost
- **THEN** its rows still show their tasks, with "Tasks" as the current entry

#### Scenario: [PYHyTFSpiuXnFsnKRxYL5R] Back on a list with costs
- **GIVEN** the Active tab shows its rows' tasks for want of a cost, though the person chose "Cost"
- **WHEN** Orca focuses a worktree whose active changes have costs
- **THEN** its rows show their costs, with "Cost" as the current entry

### Requirement: Colors of a count
A count in a change's or a group's row SHALL read `<checked>/<total>` in the warning color while some but not all tasks are checked, only `<total>`, muted, while none is checked, and only `<total>` in the success color once every task is checked. While rows show times or costs, a change's count in the lists SHALL be written so too, but always muted.

#### Scenario: [oone2QQrJRHRjCcSVBepAo] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked, an archived one with 2 of its 3, and a group with 1 of its 4
- **WHEN** their rows are shown
- **THEN** "2/11", "2/3" and "1/4" show in the warning color

#### Scenario: [6crcvD5b5EZJWuEU7EcdK0] Not started
- **GIVEN** a group with 0 of its 4 tasks checked
- **WHEN** its row is shown
- **THEN** it shows "4", muted

#### Scenario: [ChppMPKYl17uMDhpsciEWC] Finished
- **GIVEN** a group with 4 of its 4 tasks checked
- **WHEN** its row is shown
- **THEN** it shows "4" in the success color

#### Scenario: [sBbO2od9RsBvaJ7vX0cEyA] Beside a time or a cost
- **GIVEN** rows show busy times, and changes with 2 of their 11, 0 of their 4 and 16 of their 16 tasks checked are listed, each with a busy time
- **WHEN** their rows are shown
- **THEN** their counts read "2/11", "4" and "16", all muted

## MODIFIED Requirements

### Requirement: Changes button
While the Active or the Archived tab lists a change, the list's header SHALL start with the changes button (see "List header"). While the details of any change listed there are hidden, a press SHALL show every one's, and while every one's show, it SHALL hide them all, however they were last shown or hidden. It SHALL leave the changes on the other tab as they are.

#### Scenario: [k303wZ5Y1bVIeBdgXktBGr] Stepping through the changes
- **GIVEN** three active changes, the second of which has the first unchecked task, with only that change's details shown
- **WHEN** the person presses the changes button three times
- **THEN** the first press shows every active change's details
- **AND** the second press hides them all
- **AND** the third press shows every active change's details again

#### Scenario: [7bufdeajBENiuP2CcqVE8A] Every task checked
- **GIVEN** two active changes with every task checked, whose details are hidden
- **WHEN** the person presses the changes button
- **THEN** both changes' details show

#### Scenario: [MpkfvXAHvwE6xIQvZMWZGX] Stepping through the archived changes
- **GIVEN** three archived changes, one of them with an unchecked task, whose details are all hidden
- **WHEN** the person presses the changes button on the Archived tab twice
- **THEN** the first press shows every archived change's details
- **AND** the second press hides them all

#### Scenario: [hlPgZYWQxlFFnN7Cb8OJXO] Only archived changes
- **GIVEN** a worktree with no active change and six archived ones
- **WHEN** the person looks at the Active tab and then at the Archived one
- **THEN** the button starts the list's header on the Archived tab
- **AND** neither the button nor a header shows on the Active tab

#### Scenario: [FxzQgPjiZ0J86VIuYY6rwQ] Following the changes' own buttons
- **GIVEN** three active changes, whose details the person showed one by one with their own buttons
- **WHEN** the person presses the changes button
- **THEN** every change's details are hidden

#### Scenario: [Tw8L65PnaCyTVFRdjFhO94] The other tab's changes
- **GIVEN** every active change's details show
- **WHEN** the person shows every archived change's details on the Archived tab and then hides them again
- **THEN** the active changes' details still show on the Active tab

### Requirement: Change rows
The Active tab SHALL show one row per active change. Each row shows a details button at the row's start, the change's name and, at the row's end, its task count, its progress line and an open button. The count reads as "Colors of a count" says. Under "Busy" or "Cost", the row's end is as "Rows with times or costs" says. The name SHALL show as plain text on one line, ending in an ellipsis when it is too long. A change without tasks SHALL show no count, nor a line if its artifacts aren't known.

#### Scenario: [i6AGcecAdfO8UVtRmkWezu] A row per change
- **GIVEN** the panel has three active changes
- **WHEN** the Active tab is shown
- **THEN** it shows three rows, one per change

#### Scenario: [e4DeRhYDXYQAaRlvSmOaZR] Details button first
- **WHEN** a change's row is shown
- **THEN** its details button comes before the change's name

#### Scenario: [wcpYYp6pDRBJpG5dUVI0HG] Task count
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** its row is shown
- **THEN** the row shows "2/11" after the change's name
- **AND** "2/11" shows in the warning color

#### Scenario: [qQWyXcSbjNCCwZ4ctJozPI] No task checked yet
- **GIVEN** a change with 0 of its 4 tasks checked
- **WHEN** its row is shown
- **THEN** the row shows "4" after the change's name, not "0/4"
- **AND** "4" is muted

#### Scenario: [gGyOsK2WjW0BATd2zPS0U2] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** its row is shown
- **THEN** the row shows "16" after the change's name, not "16/16"
- **AND** "16" shows in the success color

#### Scenario: [btQ12mffWTw2omPgToYVPl] A change without tasks
- **GIVEN** a change with no tasks, whose proposal is done
- **WHEN** its row is shown
- **THEN** the row shows no count, and its progress line in the same column as other changes'
- **AND** it still ends with an open button, as other changes' rows do

#### Scenario: [ktOVFk4vlhaLU0XxQ6hV70] Long names
- **GIVEN** a change whose name is longer than the row has room for
- **WHEN** its row is shown
- **THEN** the name ends in an ellipsis, on a single line
- **AND** the task count, its progress line and the open button keep their full width

#### Scenario: [VGIFTbPcUbh3DMp0kfkXm7] Without tasks on another schema
- **GIVEN** a change on a schema other than spec-driven, with no tasks
- **WHEN** its row is shown
- **THEN** the row shows no count and no progress line, and still ends with an open button

### Requirement: Count progress line
Each count, a change's in the lists and a group's on the change's page alike, SHALL be followed by a progress line, but for a change's under "Busy" or "Cost" (see "Rows with times or costs"). A group's line SHALL be filled to the share of its tasks that are checked, and a change's to its progress (see "Parts of a change's progress"). A line SHALL be full only once every task is checked, and a group's empty only while none is. Its accessible name SHALL read "<checked> of <total> tasks done".

#### Scenario: [GMMsY7ms09lnwP0G6UvZLS] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** its row is shown
- **THEN** its count "2/11" is followed by a line filled to 55%
- **AND** the line's accessible name reads "2 of 11 tasks done"

#### Scenario: [VEmBzx2ZyWKPS3mxn8SrnC] Nothing checked
- **GIVEN** a group with 0 of its 4 tasks checked
- **WHEN** its row is shown
- **THEN** its count "4" is followed by an empty line
- **AND** the line's accessible name reads "0 of 4 tasks done"

#### Scenario: [oFTE8EIxAfyksmDH2i5f8X] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** its row is shown
- **THEN** its count "16" is followed by a full line

#### Scenario: [r253PcYxz5cCg2owYfTrps] One task of many checked
- **GIVEN** a group with 1 of its 300 tasks checked
- **WHEN** its row is shown
- **THEN** its line is not empty

#### Scenario: [MqT2YKy5xA47weGI9arKPv] One task of many left
- **GIVEN** a change with 299 of its 300 tasks checked
- **WHEN** its row is shown
- **THEN** its line is not full

#### Scenario: [UN4NiBlvwdOIWpZ4WfTQBr] A planned change with nothing checked
- **GIVEN** a change whose proposal, specs and design are done, with 0 of its 11 tasks checked
- **WHEN** its row is shown
- **THEN** its count "11", muted, is followed by a line filled to 45%

### Requirement: Archived change rows
The Archived tab SHALL show one row per archived change, in the same form as an active change's row: a details button, the name, the task count with its progress line, or what takes their place while rows show times or costs, and an open button. The name SHALL leave out the archive date that starts the change's folder name, which the change's page shows (see change-page's "Archive date in the progress row"). The accessible names of the two buttons SHALL use the whole folder name.

#### Scenario: [vtQxGKDPxzBZOThSaHLOL5] An archived change's row
- **GIVEN** an archived change in the folder `2026-12-17-show-actual-changes`, with 15 of its 15 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its row shows "show-actual-changes", with no date, then "15", a full progress line and an open button

#### Scenario: [8BWSRocyWP784b5nInThh2] The details button's name
- **GIVEN** the archived change in the folder `2026-12-17-show-actual-changes`, whose details are hidden
- **WHEN** the person points at or focuses its details button
- **THEN** the button's accessible name reads "Show details for 2026-12-17-show-actual-changes"

#### Scenario: [zPlka1Tthwxfr0vmbri0Vz] A folder without a date
- **GIVEN** an archived change in the folder `old-experiment`
- **WHEN** the Archived tab is shown
- **THEN** its row shows the name "old-experiment"

#### Scenario: [WYzkGAKCOeHzw93UQI2wSg] A long name
- **GIVEN** an archived change whose name is longer than the row has room for
- **WHEN** its row is shown
- **THEN** the name ends in an ellipsis, on a single line
- **AND** the task count and the open button keep their full width

#### Scenario: [gBu0NFmKFw2RqMDBh9uvHF] Showing its details
- **GIVEN** an archived change whose details are hidden
- **WHEN** the person presses its details button
- **THEN** its goal shows under its row, as an active change's does

#### Scenario: [sVT0ZuG52AwImC4hcCcS7S] Opening its page
- **WHEN** the person presses an archived change's open button
- **THEN** the change's page opens

#### Scenario: [OSCpqh0Wh7WNObDdnwTR4C] An active change in a folder of the same name
- **GIVEN** an active change and an archived one, both in a folder named `2026-12-17-tidy-up`, and both with their details hidden
- **WHEN** the person shows the archived change's details
- **THEN** they show on the Archived tab
- **AND** the active change's details stay hidden on the Active tab

### Requirement: List dashboard
Between the tabs and the list, the Active and Archived tabs SHALL show a dashboard that sums up the list: a row of cells, each a muted heading over a larger value, with no progress row under them. Both tabs' cells are "Spent", "Changes" and "Tasks", none of them with a button, and they SHALL show the same whatever the rows show at their end. Every cell SHALL be as wide as the others, whatever its text, and a heading or value too long for its cell SHALL end in an ellipsis.

#### Scenario: [jRtEe8D0mOMeDhnAo3c2hp] The active changes' dashboard
- **GIVEN** three active changes, one of them with every task checked, two of them with timing logs adding up to 1 hour 13 minutes and costs adding up to $4.36, and 5 of their 9 tasks checked
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "1h 13m" and "$4" under "Spent", "1/3" and "+2" under "Changes" and "5/9" and "+4" under "Tasks"
- **AND** no progress row shows under them

#### Scenario: [2HAvbknd7IuVU62kg5WfYL] The archived changes' dashboard
- **GIVEN** four archived changes, three of them with every task checked, with timing logs adding up to 4 hours 26 minutes, whose requests can't be priced, and 6 of their 8 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "4h 26m" under "Spent", "3/4" and "+1" under "Changes" and "6/8" and "+2" under "Tasks"
- **AND** no progress row shows under them

#### Scenario: [qCF6vTyF5kH2iyg4dlQ94U] Whatever the rows show
- **GIVEN** the Active tab's dashboard shows "1h 13m" and "$4" under "Spent" and "5/9" and "+4" under "Tasks"
- **WHEN** the person presses "Busy" in the list's header, and then "Cost"
- **THEN** the dashboard still shows the same under the same headings

#### Scenario: [PryNkJBYDEeojIq9rI5Uiw] An empty list
- **GIVEN** a worktree with no active change
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "–" under "Spent", and "0" under "Changes" and "Tasks"

#### Scenario: [MOm9q2eTbVvVOVgbAw0toW] A narrow panel
- **GIVEN** a panel too narrow for every cell's text
- **WHEN** the Active tab is shown
- **THEN** every cell keeps as much of the row as the others
- **AND** each heading or value that doesn't fit its cell ends in an ellipsis

### Requirement: Times at the end of rows
While rows show busy times, a change's row in a list SHALL end as "Rows with times or costs" says. On a change's page, a group's row SHALL show its tasks' busy times added up (see "A task's busy time") before its count, muted, then a dot, and a task's row its own busy time, muted, before its details expander. A row without one, or with one that rounds to 0 seconds, SHALL show none. A change's page SHALL follow the choice for its change's list (see "Remembered times").

#### Scenario: [tpCv3vvcBovZWq84mPYziQ] A change, a group and a task
- **GIVEN** the times show, and an archived change with 3 minutes 5 seconds of busy time and 2 of its 4 tasks checked, whose page shows a group "1. Work" with 2 of 3 tasks checked, of which task 1.1 has 1 minute and task 1.2 2 minutes 5 seconds of busy time
- **WHEN** the Archived tab shows, and then its page with that group open
- **THEN** the change's row ends with "2/4 · 3m" and a bar
- **AND** the group's row ends with "3m · 2/3" and its progress line
- **AND** task 1.1's row ends with "1m", task 1.2's with "2m", and task 1.3's with no time
- **AND** every time on the page's rows is muted

#### Scenario: [80xPTe7D6g5w4ScBA3wZmi] A change without a log
- **GIVEN** the times show, and an active change with no timing log and a rough span of 3 days is listed with one that has a busy time
- **WHEN** its row is shown
- **THEN** its row ends with its count alone, muted, with no rough span

#### Scenario: [E8PgMEVpxeGGs4J9mTpf7j] Active changes
- **GIVEN** an active change has a busy time of 1 hour 13 minutes and 16 tasks, all checked
- **WHEN** the person shows the times on the Active tab
- **THEN** the active change's row ends with "16 · 1h 13m" and a bar

#### Scenario: [cri9l7QriwGtbsNe5yrEAH] A change without tasks
- **GIVEN** the times show, and an active change without tasks has 6 minutes of busy time and a proposal
- **WHEN** its row is shown
- **THEN** the row ends with "6m", with no dot before it, and a bar

### Requirement: Remembered times
What rows show at their end SHALL be one choice for the active changes and one for the archived ones, each for its tab's list and for the pages of its changes, whatever set of changes shows. Both SHALL be remembered when the panel is hidden and shown again, and after Orca restarts. Until the person first makes one, in the list's header or with the button after the "Spent" of a page, its rows SHALL show what an earlier version of the panel was left showing, and else nothing but their tasks.

#### Scenario: [dmb8EPaSp5TAKJTxgSIZhf] Hidden and shown again
- **GIVEN** the person had rows show costs
- **WHEN** the panel is hidden and shown again
- **THEN** the costs still show at the end of rows

#### Scenario: [2cCmhUBz0xyHIyEmR0nST3] Two worktrees
- **GIVEN** the person showed the times in worktree "main"
- **WHEN** Orca focuses worktree "show-actual-changes", where the person never chose what rows show
- **THEN** the times show there too

#### Scenario: [rtBqVkxDe9bd1MkRAYp0nn] Costs beside the tasks in an earlier version
- **GIVEN** an earlier version of the panel was left with costs before the rows' counts
- **WHEN** this version shows a list whose changes have costs
- **THEN** "Cost" is the current entry of its header, and its rows show their costs after their counts
- **AND** so do the other tab's, until the person chooses something else there

#### Scenario: [6DaAkqxj8AW74V3cly8q8d] Tasks hidden in an earlier version
- **GIVEN** an earlier version of the panel was left with the rows' tasks hidden, and set to show neither times nor costs
- **WHEN** this version shows a list whose changes have busy times
- **THEN** "Tasks" is the current entry of its header, and its rows show their counts and progress lines

### Requirement: Spent cell by what rows show
A dashboard's "Spent" cell SHALL read "Spent" over the time, with the cost, when there is one, small and in the success color at the cell's right end, on the time's baseline. On a change's page, a cell with a button (see change-page's "Times button in a change's Spent cell") SHALL follow what rows show: while they show busy times, it SHALL read "Busy" over the time alone, and while they show costs, "Cost" over the cost alone, or "–" without one.

#### Scenario: [LGJpR6QfJlCThnKLaRmx3m] Time and cost
- **GIVEN** the Archived tab lists changes with 4 hours 26 minutes of busy time costing $12.35
- **WHEN** it is shown
- **THEN** its dashboard shows "4h 26m" under "Spent", and "$12" at the cell's right end, small and in the success color

#### Scenario: [OxPdlgUXptzImQVz1mIbdB] Over a list that shows costs
- **GIVEN** the same changes, and rows show costs
- **WHEN** the Archived tab is shown
- **THEN** its first cell still shows "4h 26m" under "Spent", and "$12" at its right end

#### Scenario: [PVlpM9pLEt8BgEXwCHDYVH] Busy times
- **GIVEN** a change with 4 hours 26 minutes of busy time costing $12.35, and rows show busy times
- **WHEN** its page shows
- **THEN** its first cell shows "4h 26m" under "Busy", with no cost

#### Scenario: [Q3KCRxsoimJT5Y34c0jPxd] Costs
- **GIVEN** the same change, and rows show costs
- **WHEN** its page shows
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

### Requirement: Long times in the Spent cell
Under "Spent", a dashboard's "Spent" cell SHALL show a busy time of 10 hours or more in whole hours, rounded to the nearest, after a small muted "≈", such as "≈14h"; under "Busy" it SHALL keep its minutes. Under "Spent", with a cost and a busy time of an hour or more, the cell SHALL take at least a third of the dashboard's row, the other cells sharing the rest equally; otherwise every cell SHALL take an equal share.

#### Scenario: [MIO6OxvP5SDiYpqVr4Sb3I] A long time, rounded
- **GIVEN** the Archived tab lists changes with 13 hours 55 minutes of busy time costing $374
- **WHEN** it is shown
- **THEN** its first cell shows "≈14h" under "Spent", "≈" small and muted, and "$374" at its right end
- **AND** the cell takes at least a third of the dashboard's row

#### Scenario: [T6TwC0fERw9X0rTdT2kfEo] A long time on a change's page
- **GIVEN** a change with 13 hours 55 minutes of busy time costing $374, and rows show busy times
- **WHEN** its page shows
- **THEN** its first cell shows "13h 55m" under "Busy", and takes an equal share of the row

#### Scenario: [cSVGL9MfwumXVp0g2QCt0k] A short time and a cost
- **GIVEN** the Active tab lists changes with 13 minutes of busy time costing $6
- **WHEN** it is shown
- **THEN** its first cell shows "13m" under "Spent" and "$6" at its right end, and takes an equal share of the row

### Requirement: Costs at the end of rows
While rows show costs, each change, group and task row SHALL show its cost where it would show its busy time: a change's own, a group's its tasks' added up and a task's its own (see panel-data's "Costs read with the changes"), written as "Costs in words" says, muted, but for a change's in the lists (see "Colors of a row's time or cost"). A row without a cost SHALL show none.

#### Scenario: [pboB0KdPvPl9JM8aScz4H6] Costs at the end of rows
- **GIVEN** the costs show, and a change costing $4.20 with 2 of its 4 tasks checked, whose open group "1. Work" has 2 of its 3 tasks checked: task 1.1, costing $0.40, and task 1.2, costing $1.10
- **WHEN** its list shows, and then its page
- **THEN** the change's row ends with "2/4 · $4" and a bar
- **AND** the group's row ends with "$2 · 2/3", task 1.1's with "$0.40" and task 1.2's with "$1"

### Requirement: Rows with times or costs
While rows show busy times or costs, a change's row in a list SHALL end with its task count, muted, then a dot, its busy time or its cost, whichever they show, and a bar (see "Share shown by a row's bar"), before its open button. A change without tasks SHALL show no count and no dot. A change without that time or cost, or with a time that rounds to 0 seconds, SHALL show its muted count alone. The count SHALL be written as "Colors of a count" says.

#### Scenario: [2gZAqnWn3JxbAgwiCbODJu] Busy times
- **GIVEN** rows show busy times, and a change has 3 minutes 5 seconds of busy time and 2 of its 11 tasks checked
- **WHEN** its row is shown
- **THEN** the row ends with "2/11 · 3m", a bar and the open button
- **AND** "2/11" is muted, and no progress line of its tasks shows

#### Scenario: [CAlbOem69KWi3V6C9j3837] Costs
- **GIVEN** rows show costs, and an archived change cost $12.35 and has 22 tasks, all checked
- **WHEN** its row is shown
- **THEN** the row ends with "22 · $12", a bar and the open button, "22" muted

#### Scenario: [svNM7xODrAzCFpBcT8evDB] A change without a log
- **GIVEN** rows show busy times, and a change with 7 tasks, all checked, and no timing log is listed with others that have one
- **WHEN** its row is shown
- **THEN** the row ends with "7", muted, with no bar, and the open button

#### Scenario: [l0ioOzcRQfpz7YGPxAqfDt] A change without tasks
- **GIVEN** rows show busy times, and a change without tasks has 6 minutes of busy time
- **WHEN** its row is shown
- **THEN** the row ends with "6m", a bar and the open button

#### Scenario: [SPu2N25B3i2hhUNTgZrZR2] Bars in one column
- **GIVEN** rows show busy times, and changes with counts and times of different lengths, one of them without a log
- **WHEN** the list is shown
- **THEN** the bars line up in the column where the tasks' progress lines sit while rows show neither times nor costs
- **AND** the last text of every row ends at the same place before it, also in the row without a bar

### Requirement: Colors of a row's time or cost
The time or the cost at the end of a change's row in a list SHALL show in the success color once every task of its change is checked, and in the warning color otherwise. Its bar SHALL be filled in the colors of a progress line of tasks: the theme's accent color once every task is checked, and the warning color otherwise.

#### Scenario: [4onf6Z2CGlIcDCsAcZxdwH] A finished change
- **GIVEN** rows show busy times, and a change with 22 of its 22 tasks checked and 58 minutes of busy time
- **WHEN** its row is shown
- **THEN** "58m" shows in the success color, and its bar is filled in the accent color

#### Scenario: [rhQwMz109y4vz2e2B6NDek] Tasks left
- **GIVEN** rows show busy times, and two changes with a busy time, one with 2 of its 11 tasks checked and one with none of its 4
- **WHEN** their rows are shown
- **THEN** both times and both bars show in the warning color

#### Scenario: [sWO5bAAmynZIKSGN8PKMga] A change without tasks
- **GIVEN** rows show busy times, and a change without tasks that has a busy time
- **WHEN** its row is shown
- **THEN** its time and its bar show in the warning color

### Requirement: Share shown by a row's bar
The bar after a row's time or cost SHALL be filled to its share of the largest one: among all active changes for an active change, and among the archived changes that the tab lists for an archived one. An amount above 0 SHALL fill some of it, and one under the largest SHALL not fill it all. Its accessible name SHALL read "<share>% of the longest time" or "<share>% of the highest cost".

#### Scenario: [Q32wTJJL84hPjmwhGoQ4He] Shares of the largest
- **GIVEN** rows show busy times, and three archived changes took 4 hours, 1 hour and 2 minutes
- **WHEN** the Archived tab is shown
- **THEN** their bars are full, filled to 25% and filled to 1%
- **AND** the second one's accessible name reads "25% of the longest time"

#### Scenario: [TCZKqKJTlKx0Sx1uVHzTa5] Costs
- **GIVEN** the same changes, which cost $50, $40 and $1, and rows show costs
- **WHEN** the Archived tab is shown
- **THEN** their bars are full, filled to 80% and filled to 2%
- **AND** the second one's accessible name reads "80% of the highest cost"

#### Scenario: [YYarKmDnkTLumTeGVNoxcQ] An active change
- **GIVEN** rows show busy times, and two active changes: a finished one that took 2 hours, and one with tasks left that took 30 minutes
- **WHEN** the Active tab is shown
- **THEN** the second change's bar is filled to 25%, whatever the archived changes took

#### Scenario: [IUFRim4u4PNkjgW3NvWyKu] Nearly the largest
- **GIVEN** two archived changes that cost $100 and $99.90, and rows show costs
- **WHEN** the Archived tab is shown
- **THEN** the first one's bar is full and the second one's isn't

## REMOVED Requirements

### Requirement: Times button in a list's Spent cell
**Reason**: The list's header takes the button's place, and names all three choices at once (see "List header" and "Choosing what rows show").
**Migration**: Press "Tasks", "Busy" or "Cost" over the list. The button after "Spent" on a change's page stays, and change-page's "Times button in a change's Spent cell" describes its steps.

### Requirement: Tasks button in a list's dashboard
**Reason**: Hiding the tasks was only a second way to say what a row's color and bar are about, which the list's header now says alone.
**Migration**: Press "Busy" or "Cost" over the list for what "Hide tasks" gave, and "Tasks" for what "Show tasks" gave.

### Requirement: Count colors
**Reason**: Its rule for hidden tasks now holds while rows show times or costs. The rest is unchanged, in "Colors of a count", which takes its place.
**Migration**: None needed.

### Requirement: Lists that keep their tasks
**Reason**: A list still shows its tasks for want of what the person chose, but its header says so: with an entry disabled (see "Lists without the chosen time or cost"), or by not showing at all (see "When the list header shows").
**Migration**: None needed.

### Requirement: Times or costs while tasks are hidden
**Reason**: With one choice in place of two, no combination of them needs a rule: rows show times or costs exactly while the person chose them.
**Migration**: None needed. Rows that showed times or costs go on showing them.

### Requirement: Pages while tasks are hidden
**Reason**: Tasks can't be hidden any more. How a page's rows end is in "Times at the end of rows" and "Costs at the end of rows", and nothing changes there.
**Migration**: None needed.

### Requirement: Remembered choice of tasks
**Reason**: There is one choice left to remember, what rows show (see "Remembered times").
**Migration**: The saved choice isn't read any more. Whoever hid the tasks without choosing times or costs presses "Busy" once.
