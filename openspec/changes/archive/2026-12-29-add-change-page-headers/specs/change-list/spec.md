# Spec Delta

## MODIFIED Requirements

### Requirement: Count progress line
Each count, a change's in the lists and a group's on the change's page alike, SHALL be followed by a progress line, but not while rows show times or costs (see "Rows with times or costs"). A group's line SHALL be filled to the share of its tasks that are checked, and a change's to its progress (see "Parts of a change's progress"). A line SHALL be full only once every task is checked, and a group's empty only while none is. Its accessible name SHALL read "<checked> of <total> tasks done".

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

### Requirement: Colors of a count
A count in a change's or a group's row SHALL read `<checked>/<total>` in the warning color while some but not all tasks are checked, only `<total>`, muted, while none is checked, and only `<total>` in the success color once every task is checked. While rows show times or costs, a change's count in the lists and a group's on a change's page SHALL be written so too, but always muted.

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

### Requirement: List dashboard's values
"Spent" SHALL add up the busy times of the listed changes that have one, written as "Times in words" says, or read "–" when none has one, and their costs, as "Spent cell" says. "Changes" SHALL count the listed changes with every task checked, of the changes the tab lists; on the Archived tab, the older ones left out of the list SHALL not count. "Tasks" SHALL count the listed changes' checked tasks, of all their tasks. Both SHALL count as "Dashboard counts" says.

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

### Requirement: Current entry of a list header
The current entry of a list's header SHALL be the one that names what the list's rows show: "Busy" for their busy times, "Cost" for their costs, and "Tasks" for neither, so for their tasks alone.

#### Scenario: [qfpPLAEQGnrmGXEBGyJl4n] Before any choice
- **GIVEN** the Active tab lists changes with busy times and costs, and the person never chose what rows show
- **WHEN** it is shown
- **THEN** a header between its dashboard and its first row reads "Tasks", "Busy" and "Cost", with "Tasks" as the current entry
- **AND** its rows end with their counts and progress lines

#### Scenario: [MlqYjXzfq48N3yyS7uFHas] After a choice on a change's page
- **GIVEN** the person pressed "Cost" in a header on an active change's page (see change-page's "Choosing what a page's rows show")
- **WHEN** the person goes back to the Active tab, whose changes have costs
- **THEN** "Cost" is the current entry of its header

### Requirement: Times at the end of rows
While rows show busy times, a change's row in a list SHALL end as "Rows with times or costs" says. On a change's page, a group's row SHALL end with its tasks' busy times added up (see "A task's busy time"), as change-page's "Groups with times or costs" says, and a task's row SHALL show its own, muted, before its details expander. A row without one, or with one that rounds to 0 seconds, SHALL show none. A change's page SHALL follow the choice for its change's list (see "Remembered times").

#### Scenario: [tpCv3vvcBovZWq84mPYziQ] A change, a group and a task
- **GIVEN** the times show, and an archived change with 3 minutes 5 seconds of busy time and 2 of its 4 tasks checked, whose page shows a group "1. Work" with 2 of 3 tasks checked, of which task 1.1 has 1 minute and task 1.2 2 minutes 5 seconds of busy time
- **WHEN** the Archived tab shows, and then its page with that group open
- **THEN** the change's row ends with "2/4 · 3m" and a bar
- **AND** the group's row ends with "2/3 · 3m" and a bar
- **AND** task 1.1's row ends with "1m", task 1.2's with "2m", and task 1.3's with no time
- **AND** the times in the tasks' rows are muted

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
What rows show at their end SHALL be one choice for the active changes and one for the archived ones, each for its tab's list and for the pages of its changes, whatever set of changes shows. Both SHALL be remembered when the panel is hidden and shown again, and after Orca restarts. Until the person first makes one, in the list's header or in one on a change's page, its rows SHALL show what an earlier version of the panel was left showing, and else nothing but their tasks.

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

### Requirement: Spent cell
A dashboard's "Spent" cell, a list's and a change's page's alike, SHALL read "Spent" over the time, with the cost, when there is one, small and in the success color at the cell's right end, on the time's baseline. It SHALL read so whatever rows show at their end, and have no button.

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
- **THEN** its first cell shows "4h 26m" under "Spent" and "$12" at its right end, with no button

#### Scenario: [Q3KCRxsoimJT5Y34c0jPxd] Costs
- **GIVEN** the same page
- **WHEN** the person presses "Cost" in the header under its strip
- **THEN** its first cell still shows "4h 26m" under "Spent" and "$12" at its right end

#### Scenario: [5gThLLp7QA7cRMAS2RLtkC] Neither
- **GIVEN** rows show costs, and no active change has a timing log
- **WHEN** the Active tab is shown
- **THEN** its first cell shows "–" under "Spent"

#### Scenario: [SkPqUPUDruLQ5LCO2qVdJ2] A rough span
- **GIVEN** rows show costs, and an active change with no timing log and a rough span of 3 days
- **WHEN** its page shows
- **THEN** its first cell shows "~3d" under "Spent", with no cost

#### Scenario: [ZdjMbyyI9Wjrm6FJIOaGO7] A narrow cell
- **GIVEN** a panel too narrow for the time and the cost in the Spent cell
- **WHEN** the Archived tab is shown
- **THEN** the time keeps its width and the cost ends in an ellipsis

### Requirement: Long times in the Spent cell
A dashboard's "Spent" cell SHALL show a busy time of 10 hours or more in whole hours, rounded to the nearest, after a small muted "≈", such as "≈14h". With a cost and a busy time of an hour or more, the cell SHALL take at least a third of the dashboard's row, the other cells sharing the rest equally; otherwise every cell SHALL take an equal share.

#### Scenario: [MIO6OxvP5SDiYpqVr4Sb3I] A long time, rounded
- **GIVEN** the Archived tab lists changes with 13 hours 55 minutes of busy time costing $374
- **WHEN** it is shown
- **THEN** its first cell shows "≈14h" under "Spent", "≈" small and muted, and "$374" at its right end
- **AND** the cell takes at least a third of the dashboard's row

#### Scenario: [T6TwC0fERw9X0rTdT2kfEo] A long time on a change's page
- **GIVEN** a change with 13 hours 55 minutes of busy time costing $374, and rows show busy times
- **WHEN** its page shows
- **THEN** its first cell shows "≈14h" under "Spent" and "$374" at its right end, and takes at least a third of the row
- **AND** the header of its Spent view still names its minutes, as "Full: 13h 55m" (see change-page's "What a full bar stands for on a page")

#### Scenario: [cSVGL9MfwumXVp0g2QCt0k] A short time and a cost
- **GIVEN** the Active tab lists changes with 13 minutes of busy time costing $6
- **WHEN** it is shown
- **THEN** its first cell shows "13m" under "Spent" and "$6" at its right end, and takes an equal share of the row

### Requirement: Costs at the end of rows
While rows show costs, each change, group and task row SHALL show its cost where it would show its busy time: a change's own, a group's its tasks' added up and a task's its own (see panel-data's "Costs read with the changes"), written as "Costs in words" says and in the color that its busy time would have. A row without a cost SHALL show none.

#### Scenario: [pboB0KdPvPl9JM8aScz4H6] Costs at the end of rows
- **GIVEN** the costs show, and a change costing $4.20 with 2 of its 4 tasks checked, whose open group "1. Work" has 2 of its 3 tasks checked: task 1.1, costing $0.40, and task 1.2, costing $1.10
- **WHEN** its list shows, and then its page
- **THEN** the change's row ends with "2/4 · $4" and a bar
- **AND** the group's row ends with "2/3 · $2" and a bar, task 1.1's with "$0.40" and task 1.2's with "$1"

## RENAMED Requirements

- FROM: `### Requirement: Spent cell by what rows show`
- TO: `### Requirement: Spent cell`
