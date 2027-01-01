# change-list Specification

## Purpose
The lists of OpenSpec changes in the panel's Changes view: the active ones on the Active tab and the archived ones on the Archived tab, each under a dashboard that sums it up. They show each change's progress at a glance, or what it took next to the others, and, on request, its goal and its days, and lead to its page for all the rest (see `change-page`).

## Requirements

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

### Requirement: Expanding a change
Pressing a change row's details button SHALL show the change's details under its row, and pressing it again SHALL hide them. The button's accessible name SHALL read "Show details for <name>" while the details are hidden and "Hide details for <name>" while they show. Several changes can show their details at once. Pressing a change's name SHALL do nothing.

#### Scenario: [iEu1dbodfqZRh9JzdNymHo] Showing details
- **GIVEN** a change whose details are hidden
- **WHEN** the person presses its details button
- **THEN** the change's details appear directly under its row
- **AND** the button's accessible name reads "Hide details for <name>"

#### Scenario: [Awn89O49vZ4ZRTlY5Fe5DB] Hiding details
- **GIVEN** a change whose details show
- **WHEN** the person presses its details button
- **THEN** the change's details disappear
- **AND** the button's accessible name reads "Show details for <name>"

#### Scenario: [cdCEkhBgxvcVlwRHGbasz3] Pressing the name
- **GIVEN** a change whose details are hidden
- **WHEN** the person presses the change's name
- **THEN** the change's details stay hidden
- **AND** its page does not open

#### Scenario: [8OEia13Vkwg7HF4wz4xRWn] The name of a change without tasks
- **GIVEN** a change without tasks whose details are hidden
- **WHEN** the person presses the change's name
- **THEN** nothing changes, as for a change with tasks

#### Scenario: [M8G2EN5U4yt5FLOgodnWtS] Several changes expanded
- **GIVEN** one change's details show
- **WHEN** the person shows a second change's details
- **THEN** both changes' details show

### Requirement: Open button
Every change's row, active or archived, SHALL end with an icon-only open button that opens the change's page. Its tooltip SHALL read "Open" and its accessible name "Open <name>", with the change's whole folder name. The open buttons SHALL sit in one column at the list's right edge, whether or not the changes have tasks.

#### Scenario: [57hdoMn75m4JIgMsexmvIx] Opening a change's page
- **GIVEN** a change whose details are hidden
- **WHEN** the person presses the open button in its row
- **THEN** the change's page opens
- **AND** when the person goes back, the change's details are still hidden under its row

#### Scenario: [MyRaeGi4QwwwGRMOHRxPZG] Tooltip and name
- **GIVEN** the archived change in the folder `2026-12-17-show-actual-changes`
- **WHEN** the person points at or focuses its open button
- **THEN** the button's tooltip reads "Open"
- **AND** its accessible name reads "Open 2026-12-17-show-actual-changes"

#### Scenario: [Ol6J6AiV1CvLg0YOXSsW8t] A change without tasks
- **GIVEN** one change with tasks and one without
- **WHEN** their rows are shown
- **THEN** both rows end with an open button, one right under the other

### Requirement: Changes without tasks
When a change has no tasks, its details SHALL show the line "No tasks yet.", muted, after its goal and its days if it has any.

#### Scenario: [vhWqtPHC6Ssz8lv16Qa4FV] A change with only a proposal
- **GIVEN** a change that has a proposal but no task list, no goal and no creation date
- **WHEN** the person shows its details
- **THEN** the details show "No tasks yet." alone

### Requirement: Count progress line
Each count, a change's in the lists and a group's on the change's page, SHALL be followed by a progress line, but not while rows show times or costs (see "Rows with times or costs"). A group's line SHALL be filled to its share of checked tasks, and a change's to its progress (see "Parts of a change's progress"). A line SHALL be full only once every task is checked, and a group's empty only while none is. A line that isn't empty SHALL have the accessible name "<checked> of <total> tasks done".

#### Scenario: [GMMsY7ms09lnwP0G6UvZLS] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** its row is shown
- **THEN** its count "2/11" is followed by a line filled to 55%
- **AND** the line's accessible name reads "2 of 11 tasks done"

#### Scenario: [VEmBzx2ZyWKPS3mxn8SrnC] Nothing checked
- **GIVEN** a group with 0 of its 4 tasks checked
- **WHEN** its row is shown
- **THEN** its count "4" is followed by an empty line
- **AND** the line has no accessible name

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

### Requirement: Progress line colors
A progress line of a change or a group, active or archived, SHALL be filled in the warning color while some of its tasks are unchecked or it has none, and in the theme's accent color once every task is checked. Of a progress row's line in parts, that is the tasks' part (see change-page's "Colors of a progress line's parts").

#### Scenario: [RdbQibHBmJ38wp1xjgkgyK] Tasks left
- **GIVEN** an active change and an archived one, each with 3 of its 5 tasks checked: 2 of 2 in its first group, and 1 of 3 in its second
- **WHEN** their rows and their pages are shown
- **THEN** each change's own line, its progress row's part for the tasks and its second group's line are partly filled, in the warning color
- **AND** its first group's line is full, in the accent color

#### Scenario: [pNQHIobSYAPLLjtPQS0g8p] Every task checked
- **GIVEN** an active change and an archived one, each with every task checked
- **WHEN** their rows and their pages are shown
- **THEN** their lines, their groups' and their progress rows' are full, in the accent color

#### Scenario: [7Y1cSyV6FuxZdhgARLSfbw] No tasks yet
- **GIVEN** a change whose proposal is done, without tasks yet
- **WHEN** its row is shown
- **THEN** its line is partly filled, in the warning color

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

### Requirement: Progress lines in one column
The progress lines of the changes' counts in a list SHALL sit in one column, right before the open buttons at the list's right edge, so counts of different lengths end at the same place. On a change's page, whose groups have no open buttons, the groups' progress lines SHALL sit at the right edge, in the column of the tasks' details expanders.

#### Scenario: [mhZ7kaBqSxXXzwQbItBpkm] Progress lines lined up
- **GIVEN** three changes showing "2/11", "16" and "4", one of them with its details shown
- **WHEN** the list is shown
- **THEN** the three counts' progress lines line up in one column
- **AND** the changes' open buttons line up in the next one, at the right edge

#### Scenario: [7BliotXx2QUZa3cS30sz6V] On a change's page
- **GIVEN** a change with an open group
- **WHEN** its page shows
- **THEN** its groups' progress lines line up at the right edge
- **AND** the open group's tasks' details expanders sit in that same column

### Requirement: A change's goal under its row
While a change's details show in a list, they SHALL start with the change's goal, muted, where its name starts, with its days right after it in the same paragraph, apart by " · ", as in its page's header. The goal SHALL show in full, on lines that go as far as the middle of the open button that ends the change's row. A change's row SHALL not show the goal while its details are hidden.

#### Scenario: [uMQSiRAr3pgkW7p20qJQIt] Showing a change's details
- **GIVEN** the change "add-data-worker", whose goal is "Read changes in the worker" and whose details are hidden
- **WHEN** the person presses its details button
- **THEN** a text that starts with "Read changes in the worker" shows right under its row

#### Scenario: [tYKzi4XhKIHLXn2PgFv5Yw] Details hidden
- **GIVEN** a change with a goal, whose details show
- **WHEN** the person presses its details button
- **THEN** the goal goes with the details, and the row alone is left, as for a change without a goal

#### Scenario: [jcHSwFlTQUMgAKlNHezjfI] A goal longer than a line
- **GIVEN** a panel 280px wide and a change whose goal has 80 characters
- **WHEN** its details show
- **THEN** the whole goal shows on several lines, each starting where the first does and ending before the middle of the row's open button, and nothing of it is cut

#### Scenario: [c6pPs5B3LYuyg7IZ8VYfSI] A change without a goal
- **GIVEN** a change with tasks and no goal
- **WHEN** its details show
- **THEN** its days show where the goal would, starting with a capital

#### Scenario: [QYzFzxxeFdzVaTpMruAMbH] An archived change
- **GIVEN** an archived change with a goal, on the Archived tab
- **WHEN** the person shows its details
- **THEN** they start with its goal

#### Scenario: [2BYDTYl1DCYEcn87zXTMlV] Whichever view shows
- **GIVEN** a change with a goal, whose page is on its Spent view
- **WHEN** the person goes back and shows its details
- **THEN** they start with its goal

### Requirement: Expander tooltips
Every button that shows or hides part of a list or of a change's page, a change's details button, a group's chevron and a task's details expander alike, SHALL show the tooltip "Expand" while what it shows is hidden and "Collapse" while it shows. Each button's accessible name SHALL stay as its own requirement gives it.

#### Scenario: [sykOtj9Aj4iFSEu4pS5Q55] A collapsed group
- **GIVEN** a collapsed group titled "1. Worker entry"
- **WHEN** the person points at its chevron
- **THEN** the tooltip reads "Expand"
- **AND** the chevron's accessible name reads "Expand 1. Worker entry"

#### Scenario: [UVwd2DAqMzmEiYhyL6XwaO] A change showing its details
- **GIVEN** a change named "add-data-worker" whose details show
- **WHEN** the person points at its details button
- **THEN** the tooltip reads "Collapse"
- **AND** the button's accessible name reads "Hide details for add-data-worker"

#### Scenario: [UvhrBUeVlD3nWTm1s04Nn1] A task's details expander
- **GIVEN** a task whose details are hidden
- **WHEN** the person shows its details and points at its expander
- **THEN** the tooltip reads "Collapse"

### Requirement: Details divider
While a change's details show, they SHALL end with a divider, between the change's last detail row and whatever follows. It SHALL start where the change's guide ends (see "Guide under an open change") and run to the right edge. A change whose details are hidden SHALL show no divider.

#### Scenario: [ZM2lcsq5pWCu7zZTVYiOV3] Details showing
- **GIVEN** two changes, the first showing its details
- **WHEN** the list is shown
- **THEN** a divider follows the first change's last detail row
- **AND** the second change's row follows the divider

#### Scenario: [mzOvZYSpHjAbTCPOlXyOlj] Details hidden
- **GIVEN** changes whose details are all hidden
- **WHEN** the list is shown
- **THEN** no divider shows

#### Scenario: [XT2Ja4yXkT2ENY29eMp4Sd] The last change
- **GIVEN** the last change in the list, showing its details
- **WHEN** the list is shown
- **THEN** its details end with a divider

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

### Requirement: Archived changes start closed
An archived change's details SHALL stay hidden until the person shows them, even when it has unchecked tasks and no active change does.

#### Scenario: [JovTg9M8XUCQ40rf66k5Vm] Unchecked tasks
- **GIVEN** an archived change with 2 of its 3 tasks checked, and no active change with an unchecked task
- **WHEN** the archived changes show
- **THEN** its row shows "2/3"
- **AND** its details stay hidden

### Requirement: Archive months
The Archived tab SHALL divide its rows by the month of the date their folders' names start with, whatever their archive times, each month starting with a divider as tall as a row: a line, the month's short name and year, muted, a dot and its listed changes' busy times added up, then, when some have one, a dot and their costs added up, and a line to the row's end. A month without a busy time SHALL show the month alone. Changes without such a date SHALL come under "No date".

#### Scenario: [2cc4hJpiTzpjIPmyaD8sXw] Two months
- **GIVEN** the archive holds two changes archived in December 2026, with timing logs adding up to 4 hours 26 minutes and costs adding up to $12.35, then one archived in November 2026 with no log
- **WHEN** the Archived tab is shown
- **THEN** a divider reading "Dec 2026 · 4h 26m · $12" comes before the first two rows
- **AND** a divider reading "Nov 2026" comes before the third

#### Scenario: [ktFhJoFtolqCgQTZSRqBIp] No date
- **GIVEN** an archived change in the folder `old-experiment`
- **WHEN** the Archived tab is shown
- **THEN** its row comes under a divider reading "No date"

#### Scenario: [BymZH1SApA0bEHyoOr4dkg] A narrow panel
- **GIVEN** a panel too narrow for a divider's text and its lines
- **WHEN** the Archived tab is shown
- **THEN** the lines give way first, then the text ends in an ellipsis

#### Scenario: [tHp8Dk2N6TNxDd0xEccqrP] Archived in the next month
- **GIVEN** an archived change in the folder `2026-11-30-tidy-up`, archived at 00:03 local time on Dec 1
- **WHEN** the Archived tab is shown
- **THEN** its row comes under the divider for "Nov 2026"

### Requirement: Limit on archived changes
The list SHALL show at most the 100 newest archived changes, or fewer when their task lists are too large to read at once. While some are left out, a muted line under the archived changes SHALL say how many older ones there are.

#### Scenario: [QZ5pPTGigarM6jJinAENJr] More than 100
- **GIVEN** a worktree with 112 archived changes
- **WHEN** the archived changes show
- **THEN** the list shows the 100 newest
- **AND** a muted line under them reads "12 older archived changes aren't shown."

#### Scenario: [jAhSYL7HDBYqnOHh3YRCKu] One left out
- **GIVEN** a worktree with 101 archived changes
- **WHEN** the archived changes show
- **THEN** the line reads "1 older archived change isn't shown."

#### Scenario: [gPl1qUFu4RRFxrscxuTBSC] None left out
- **GIVEN** a worktree with six archived changes
- **WHEN** the archived changes show
- **THEN** all six show, with no such line under them

#### Scenario: [Ia9CRHScGgVcBapQI49YYw] Very large task lists
- **GIVEN** 40 archived changes whose task lists are too large to read at once
- **WHEN** the archived changes show
- **THEN** the newest of them that fit in one read show
- **AND** the line under them counts the rest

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

### Requirement: Changes button's tooltip and name
The changes button's tooltip SHALL name what a press does next, "Expand all" or "Collapse all", and its accessible name SHALL read "Expand all changes" or "Collapse all changes".

#### Scenario: [kNH6h6ZiQ3LcOLHgwmSs5t] Tooltip and name
- **GIVEN** three active changes, with only the first incomplete one's details shown
- **WHEN** the person points at or focuses the changes button
- **THEN** its tooltip reads "Expand all"
- **AND** its accessible name reads "Expand all changes"

#### Scenario: [wCR07jUiJbxNliUdDnmtPr] A single change
- **GIVEN** one active change, with unchecked tasks and its details shown
- **WHEN** the person points at the changes button
- **THEN** its tooltip reads "Collapse all"

### Requirement: Expanding only what fits
Orca draws a panel only up to a certain size. When the details of every listed change wouldn't fit in it, a press of the changes button that shows every change's SHALL show those of the first changes that fit, at least one, and hide the others'. Its tooltip SHALL then read "Expand first <number>" and its accessible name "Expand the first <number> changes". Once those changes' details show, a press SHALL hide every change's.

#### Scenario: [0Hf4l4olidXRxRmH4PDtJs] Many archived changes
- **GIVEN** 100 archived changes, with room for the details of only the first 17
- **WHEN** the person points at the changes button and presses it
- **THEN** its tooltip read "Expand first 17"
- **AND** the first 17 changes' details show, and the others' stay hidden

#### Scenario: [vZYD5kaAzvgHwdPn626pv2] Hiding them again
- **GIVEN** the changes button showed the details of the first 17 of 100 changes
- **WHEN** the person presses it again
- **THEN** no change's details show

### Requirement: List dashboard
Between the tabs and the list, the Active and Archived tabs SHALL show a dashboard that sums up the list: a row of cells, each a muted heading over a larger value, with no progress row under them. Both tabs' cells are "Spent", "Changes" and "Tasks", none of them with a button, and they SHALL show the same whatever the rows show at their end.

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

### Requirement: Dashboard cells in a narrow panel
The cells of a dashboard, a list's and a change's page's alike, SHALL be equally wide, whatever their texts, except where "Long times in the Spent cell" says otherwise. A heading, and a value that stands alone, SHALL end in an ellipsis where its cell is too narrow for it. A value with a small text beside it, such as "5/9" with "+4", SHALL keep its width, and that text SHALL end in an ellipsis instead.

#### Scenario: [MOm9q2eTbVvVOVgbAw0toW] A narrow panel
- **GIVEN** a panel too narrow for every cell's text, and active changes without timing logs
- **WHEN** the Active tab is shown
- **THEN** every cell keeps as much of the row as the others
- **AND** each heading, and each value that stands alone, ends in an ellipsis where it doesn't fit its cell
- **AND** where a value and the small text beside it don't both fit, as "5/9" and "+4", the value keeps its width and that text ends in an ellipsis

### Requirement: List dashboard alignment
A list dashboard SHALL have a vertical line before each of its cells, the first one included. Its first line SHALL be over the middle of the chevrons that start the list's rows, and the text of its first cell SHALL start where the rows' names start.

#### Scenario: [Ixkam5UnI40WQEVL2rAt59] Over the rows
- **GIVEN** the Active or the Archived tab lists changes
- **WHEN** it is shown
- **THEN** a line comes before each of the dashboard's cells
- **AND** the first line is over the middle of the rows' chevrons
- **AND** the first cell's heading and value start where the changes' names start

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

### Requirement: When the list dashboard shows
The dashboard SHALL show once the tab's changes have been read, and SHALL keep the last numbers read while a later read runs or after one fails. Before a first read has worked, while there is nowhere to read changes from, and on the Specs tab, no dashboard SHALL show. As it comes and goes, it SHALL move only what is below it.

#### Scenario: [zpNNJ577OHJmC6STlERYwW] During the first read
- **GIVEN** the Active tab shows the busy indicator of its first read, with no dashboard
- **WHEN** the read finishes
- **THEN** the dashboard shows between the tabs and the list, and moves only what is below it
- **AND** the tabs move down only where the header grows for the facts that the read brings (see sidebar-panel's "Facts under the title row")

#### Scenario: [aD9OktADbf9PDLkKXKVDIZ] A later read that fails
- **GIVEN** the Active tab shows its dashboard
- **WHEN** a read of the active changes fails
- **THEN** the dashboard still shows the numbers of the last read that worked

#### Scenario: [e6iPahkmuvmi2WZQzrPYA3] Nowhere to read from
- **GIVEN** the focused worktree has no `openspec` folder
- **WHEN** the Active or the Archived tab shows its empty state
- **THEN** no dashboard shows

#### Scenario: [T1NUMlFv5KkmLz4r0TjeMP] On the Specs tab
- **WHEN** the Specs tab is selected
- **THEN** no dashboard shows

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
- **GIVEN** the person pressed "Cost" in a header on an active change's page (see change-page's "Choosing what a page's rows show")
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

### Requirement: Way to the times while nothing logs them
While neither the plugin nor the timing hook logs in the focused worktree's project, and no change in a tab's list has a time or a cost, the list's header SHALL end with a button "Turn on times", where its entries would be. A press SHALL open the About page, where the person can turn them on (see about-page's "Times and costs on the About page"), and turn nothing on by itself.

#### Scenario: [WzYqCSQUp6ooL2xuLihHyb] Nothing logs yet
- **GIVEN** logging is off in the project, the timing hook isn't installed, and no active change has a timing log
- **WHEN** the person presses "Turn on times" at the end of the Active tab's header
- **THEN** the About page shows, with its "Turn on" button, and logging is still off

#### Scenario: [rJ4NIMjR3O0h1PFC5vIoTy] Once logging is on
- **GIVEN** the Active tab's header ends with "Turn on times"
- **WHEN** the person turns logging on in the About page and goes back
- **THEN** the header ends without that button, and gets its entries once a change has a time

#### Scenario: [gNiYAxpsg7Uxliqa0paIhJ] Logs that are there already
- **GIVEN** logging is off in the project, and an active change has a log with working time, as one that a coworker committed
- **WHEN** the Active tab shows
- **THEN** its header ends with its entries, and has no such button

#### Scenario: [abGkl4MpxkgpyDPN4LNbbv] With the timing hook
- **GIVEN** logging is off in the project, the timing hook is installed and turned on, and no active change has a timing log yet
- **WHEN** the Active tab shows
- **THEN** its header has no such button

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

### Requirement: Guides take no room
A guide SHALL take no room of its own: every row it runs beside SHALL keep its place, and the line SHALL run through the space before what each row shows, crossing no text, mark or button.

#### Scenario: [tveRnC6F2z0hCS8b5LVf8S] Beside the rows
- **GIVEN** an active change with a goal, whose details show
- **WHEN** the list is shown
- **THEN** its goal and its days start to the right of the change's line, where the change's name starts

### Requirement: Remembered details
A change whose details the person showed or hid, active or archived, SHALL show or hide them in the same way when the panel is hidden and shown again, and after Orca restarts, as SHALL a task whose details the person showed. A change the person has not shown or hidden SHALL follow the current change, as before.

#### Scenario: [yE53QS0wdaBmKxgpYvjvHt] Details the person showed and hid
- **GIVEN** the person hid the current change's details and showed another change's
- **WHEN** the panel is hidden and shown again
- **THEN** the current change's details are hidden and the other change's show

#### Scenario: [mbPb00qv3WzIirt0DbyKkF] An archived change
- **GIVEN** the person showed an archived change's details
- **WHEN** Orca restarts and the panel opens on the Archived tab
- **THEN** that change's details show

#### Scenario: [aBoJBGBPY4ihZQEZa24vHT] A task's details
- **GIVEN** task 2.1's details show
- **WHEN** the panel is hidden and shown again
- **THEN** task 2.1's details still show

#### Scenario: [rtNFflOVY6e8j5EF6FVuu8] A change nobody touched
- **GIVEN** the person has not shown or hidden any change's details, and the current change is "add-data-worker"
- **WHEN** the panel is hidden, an agent checks the last task of "add-data-worker", and the panel is shown again
- **THEN** the next change with an unchecked task shows its details, and "add-data-worker" doesn't

### Requirement: Choices for each worktree
The choices the panel remembers about changes, their details, groups and tasks' details, SHALL be kept separately for the sample changes and for each worktree. A change SHALL show the choices made for it among the changes that show, never those made for a change of the same name elsewhere.

#### Scenario: [gUAeraY4Bd19rZJ5FINLfb] Two worktrees
- **GIVEN** worktrees "main" and "show-actual-changes" both have a change "add-data-worker", and the person collapsed its current group in "main"
- **WHEN** Orca focuses "show-actual-changes" and the person opens the page of "add-data-worker" there
- **THEN** that group is open, following the current-group rule
- **AND** when Orca focuses "main" again, the group is collapsed

#### Scenario: [S4iwg6IvExKEbUxYLkMy4T] Sample and worktree changes
- **GIVEN** the person hid the details of the sample change "add-data-worker"
- **WHEN** the person switches to a worktree with a current change "add-data-worker"
- **THEN** its details show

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

### Requirement: Forgetting the choices about changes gone
Once a read that works no longer finds a change, the panel SHALL forget the choices about it, its details, groups and tasks' details, unless that change's page shows. An active change SHALL be judged by the reads of the active changes and an archived one by the reads of the archive. A read that fails, or finds nowhere to read from, SHALL forget nothing.

#### Scenario: [Xc6vCP6TMHfIQF8eIXwfh2] A change removed and added again
- **GIVEN** the person collapsed the current group of "add-data-worker"
- **WHEN** a read finishes without "add-data-worker", and a later read finds it again
- **THEN** its current group is open, following the current-group rule

#### Scenario: [MznqOsLB3jxiwHtmFe7BnM] A failed read
- **GIVEN** the person collapsed the current group of "add-data-worker"
- **WHEN** a read fails, and the next one works
- **THEN** that group is still collapsed

#### Scenario: [WrEXelUKYOvQlGaPOeEXts] The archive isn't read
- **GIVEN** the person showed an archived change's details, and the Active tab is selected
- **WHEN** reads of the active changes finish
- **THEN** the archived change's details show once the person selects the Archived tab

### Requirement: Costs in words
Wherever the panel shows a cost, it SHALL write it as "$" and the dollars: whole dollars, rounded, from $1 on, as "$13", and two decimals under $1, as "$0.36". An amount that two decimals would write as "$1.00" SHALL read "$1". No cost SHALL show a "~".

#### Scenario: [8ugPAvmq3m159fpaS5PCMA] Dollars and cents
- **GIVEN** costs of $0.50, $0.994, $0.995, $1.49, $1.50, $12.35 and $340.86
- **WHEN** the panel shows them
- **THEN** they read "$0.50", "$0.99", "$1", "$1", "$2", "$12" and "$341"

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

### Requirement: Times in words
A busy time (see panel-data's "A change's busy time") SHALL read in whole minutes, with no seconds: "<1m" under half a minute, the minutes rounded to the nearest under an hour, but never to 60, and hours and two-digit minutes from an hour on. A rough span (see panel-data's "A change's rough span") SHALL read "~<days>d", or "<1d" under a whole day.

#### Scenario: [sKoRvchmy4XWERC1WRdJzv] Busy times
- **GIVEN** busy times of 20 seconds, 37 seconds, 125 seconds, 13 minutes, 59 minutes 50 seconds and 73 minutes
- **WHEN** the panel shows them
- **THEN** they read "<1m", "1m", "2m", "13m", "59m" and "1h 13m"

#### Scenario: [XvoMFnlmmgkbvqrcIMvk5a] Rough spans
- **GIVEN** rough spans of 3 days and of less than a day
- **WHEN** the panel shows them
- **THEN** they read "~3d" and "<1d"

### Requirement: Costs at the end of rows
While rows show costs, each change, group and task row SHALL show its cost where it would show its busy time: a change's own, a group's its tasks' added up and a task's its own (see panel-data's "Costs read with the changes"), written as "Costs in words" says and in the color that its busy time would have. A row without a cost SHALL show none.

#### Scenario: [pboB0KdPvPl9JM8aScz4H6] Costs at the end of rows
- **GIVEN** the costs show, and a change costing $4.20 with 2 of its 4 tasks checked, whose open group "1. Work" has 2 of its 3 tasks checked: task 1.1, costing $0.40, and task 1.2, costing $1.10
- **WHEN** its list shows, and then its page
- **THEN** the change's row ends with "2/4 · $4" and a bar
- **AND** the group's row ends with "2/3 · $2" and a bar, task 1.1's with "$0.40" and task 1.2's with "$1"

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

### Requirement: Session's dot on a change's row
While an open session of the focused worktree is on an active change, that change's row on the Active tab SHALL show the session's dot: the one that starts its row in the Sessions footer, yellow or gray, and pulsing or blinking in step with it. The dot SHALL show whether or not the footer is collapsed, and SHALL change and go when the footer's does. An archived change's row SHALL show none.

#### Scenario: [pNBUQhBvaWkzOSGHctaAc2] An agent works
- **GIVEN** the Active tab lists "add-session-footer" and "tidy-up", and an open session whose agent works is on "add-session-footer"
- **WHEN** a few seconds pass
- **THEN** the row of "add-session-footer" shows a yellow dot that shrinks and grows back, a second each, in step with the session's in the footer
- **AND** the row of "tidy-up" shows none

#### Scenario: [onZcWaVP0pLwU74iqqQu8E] An agent asks for permission
- **GIVEN** a change's row shows a yellow dot that pulses
- **WHEN** that session's agent asks the person to allow a command
- **THEN** within a second the row's dot blinks, a second there and a second out, in step with the session's in the footer

#### Scenario: [AZuBZDIUlKU4NcMYoiIijY] An agent finishes its turn
- **GIVEN** a change's row shows a yellow dot that pulses
- **WHEN** that session's agent finishes its turn
- **THEN** within a second the row shows a gray dot, as large as the yellow one at its largest, which doesn't move

#### Scenario: [DywVz6Nuop4wsX5KiawDm6] The footer is collapsed
- **GIVEN** a change's row shows a session's dot
- **WHEN** the person collapses the Sessions footer
- **THEN** the row still shows the dot

#### Scenario: [m3vrjjTkjKRIfY7kd6oIs2] The session is closed
- **GIVEN** a change's row shows the dot of the only session on it
- **WHEN** the person closes that session's terminal
- **THEN** within 5 seconds the row shows no dot

#### Scenario: [TeqU5rwKxtWdEIaYWSd633] Another worktree focused
- **GIVEN** a change's row shows a session's dot
- **WHEN** Orca focuses another worktree
- **THEN** no row shows a dot until the sessions of that worktree are read

#### Scenario: [t5PZhGwNsIQo2WX7gdhLNO] The Archived tab
- **GIVEN** an open session just archived the change "tidy-up"
- **WHEN** the person shows the Archived tab
- **THEN** the row of "tidy-up" shows no dot

#### Scenario: [8BHhgPhTz4lTA3ifzmzGEX] Sample changes
- **WHEN** the sample changes show
- **THEN** the dots of the sample sessions stand on the rows of the sample changes they are on

### Requirement: The change a session is on
A session SHALL count as being on one change at most: the one whose timing log it wrote to last. The other changes it worked on SHALL show no dot for it, though the footer lists them under it. A session that wrote last to an archived change's log, or to none, SHALL be on no active change.

#### Scenario: [KhwsbEvw8rcGEcUWFIoQFt] A session that moved on
- **GIVEN** a session that worked on "add-about-page" and then started on "add-session-footer", both active
- **WHEN** the Active tab shows
- **THEN** the row of "add-session-footer" shows its dot, and that of "add-about-page" none

#### Scenario: [LOCZ3bw3H8x8H4rQOah9sm] A session that archived its change
- **GIVEN** a session that worked on "tidy-up", went on to "add-about-page" and archived that one
- **WHEN** the Active tab shows
- **THEN** no row shows a dot for that session, that of "tidy-up" neither

#### Scenario: [E6s92veEFcETg7wPwDkmgv] A session without a logged change
- **GIVEN** an open session that explores an idea with no change yet, and one of an agent other than Claude Code
- **WHEN** the Active tab shows
- **THEN** no row shows a dot for either

### Requirement: Several sessions on one change
With several open sessions on one change, its row SHALL show one dot: that of a session that needs the person, or without one, of a session whose agent works, or else of an idle one.

#### Scenario: [jXailZTqV8PXbB6loEEkpj] One works and one waits
- **GIVEN** two open sessions on "add-session-footer", one working and one waiting for the person to allow a command
- **WHEN** the Active tab shows
- **THEN** its row shows one dot, yellow and blinking

#### Scenario: [QJOqWG0MuFSk3r99IVQ9T2] The person answers
- **GIVEN** that blinking dot
- **WHEN** the person answers and that session's agent works on
- **THEN** the row's dot pulses, and no longer goes out

### Requirement: Place of a session's dot
The dot SHALL stand right after the change's name. Names SHALL start at the same place with a dot and without one. A name too long for its row SHALL end in an ellipsis before the dot, and the dot, the amount, the count and its progress line SHALL keep their full width. Nothing in the row SHALL move as the dot pulses or blinks, or as its session's status changes.

#### Scenario: [1EXgpe08Q006QoGts8Cxi7] A short name
- **GIVEN** two changes, one with a session on it, whose names fit in their rows
- **WHEN** the Active tab shows
- **THEN** both names start at the same place, and the dot stands right after the name it belongs to
- **AND** both counts' progress lines still line up at the right edge

#### Scenario: [su62VakhoUNyh7vDJ4Iv0u] A long name in a narrow panel
- **GIVEN** a panel 220 px wide, and a session on a change whose name is longer than its row has room for
- **WHEN** the Active tab shows
- **THEN** the name ends in an ellipsis, then come the dot and the change's whole count with its progress line

#### Scenario: [7P11FKeds7xqKYiQaG7bOt] From one status to the next
- **GIVEN** a change whose name ends in an ellipsis before a session's dot
- **WHEN** the session's agent finishes its turn, and later starts its next one
- **THEN** the name is shortened at the same place throughout

### Requirement: What a change's details hold
A change's details in a list SHALL hold its goal and its days: the day it was created and, for an archived change, how many days it stayed open, in the words of its page's header (see change-page's "Facts under a change's name"). A change with tasks and none of these SHALL show "No goal recorded.", muted. Nothing else SHALL show but "No tasks yet." for a change without tasks: all the rest is on the change's page alone.

#### Scenario: [X8bntfq2KpCdM7JYV2tq8D] A change under way
- **GIVEN** an active change with the goal "Read changes in the worker", created on Dec 14, with a timing log, 4 artifacts and 2 of its 11 tasks checked
- **WHEN** the person shows its details
- **THEN** "Read changes in the worker · created Dec 14" shows under its row, and nothing more
- **AND** no progress row, time, count of artifacts, artifact strip or task group shows

#### Scenario: [nfQReCflK0DFmZInvHkzfl] A change without a goal
- **GIVEN** a change without a goal, created on Dec 14
- **WHEN** the person shows its details
- **THEN** "Created Dec 14" shows under its row, and nothing more

#### Scenario: [DLAfs47Zu7OMD3ebPRh8YY] An archived change
- **GIVEN** the archived change "2026-12-17-tidy-up" with the goal "Tidy up", created on Dec 14, with every task checked
- **WHEN** the person shows its details
- **THEN** "Tidy up · created Dec 14 · archived after 3 days" shows under its row, and nothing more

#### Scenario: [FcirWBMj94cN9YvjEY1yXP] Not when it was synced
- **GIVEN** an active change whose page's header ends with "4/4 artifacts · synced 14:32"
- **WHEN** the person shows its details in the list
- **THEN** they show neither

#### Scenario: [oRovrIP9mBoKhyc4JQyxNw] A view chosen on the page
- **GIVEN** the person chose the Spent view on the page of "add-data-worker" and opened its groups before
- **WHEN** the person goes back and shows the details of "add-data-worker"
- **THEN** they hold its goal and its days, as before

#### Scenario: [a1KjFcpna15iqzVbxm9AWI] Nothing to say
- **GIVEN** a change with tasks, but no goal and no creation date
- **WHEN** the person shows its details
- **THEN** "No goal recorded." shows under its row, muted

### Requirement: Guide under an open change
While a change's details show, in the Active or the Archived list, a guide SHALL run under the change's details button: a vertical line, 1px wide and in the color of the panel's dividers, under the middle of the button. It SHALL run from right under the change's row down to the divider that ends its details (see "Details divider").

#### Scenario: [Wbk29t8JFdDkxbnXSoPvEI] An open change
- **GIVEN** an active change with a goal, whose details show
- **WHEN** the list is shown
- **THEN** a line runs under the middle of its details button, from right under its row, along its goal and its days, down to the divider that ends its details
- **AND** the divider starts where the line ends, so that the two meet in a corner

#### Scenario: [5UNR22XeGHOk8QfvEJJtUd] Nothing open
- **GIVEN** a change whose details are hidden
- **WHEN** the list is shown
- **THEN** no line runs under its details button

#### Scenario: [pbasVWEP01NGMghYbsupBv] Several changes open
- **GIVEN** two changes whose details show
- **WHEN** the list is shown
- **THEN** each change's line runs along its own details, down to the divider that ends them

#### Scenario: [D0jIN90kzhs1mjmRk3krmE] A change without tasks
- **GIVEN** a change without tasks whose details show
- **WHEN** the list is shown
- **THEN** its line runs past "No tasks yet.", down to the divider that ends its details

#### Scenario: [47PKggNu1tcRXBiq3GA2ml] An archived change
- **GIVEN** an archived change whose details show
- **WHEN** the Archived tab is shown
- **THEN** a line runs under its details button along its details, as under an active change's

#### Scenario: [cZGWOxedkrYEBrThmLwdr2] Under the dashboard's first line
- **GIVEN** the Active tab lists a change whose details show
- **WHEN** it is shown
- **THEN** the change's line is in the column of the dashboard's first line

### Requirement: Parts of a change's progress
A change's progress, active or archived, SHALL have four parts: its proposal, its specs and its design, 15% each, and its tasks, the rest, filled to the share of them that are checked. An artifact that is done or skipped SHALL fill its part, and so SHALL a missing one once the change has tasks. The whole SHALL be 100% only once every task is checked. A change whose artifacts aren't known, as on a schema other than spec-driven, SHALL have its tasks as its only part.

#### Scenario: [FxBcxC9NFGfbGPFwvAxlhA] Still being planned
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its progress shows
- **THEN** it is 30%

#### Scenario: [J746iV20pVlMYIqzHpRAJp] Planned, with no task checked
- **GIVEN** a change whose proposal, specs and design are done, with 0 of its 11 tasks checked
- **WHEN** its progress shows
- **THEN** it is 45%

#### Scenario: [BUwX9yMGljH1F4sbnuPN82] Work under way
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its progress shows
- **THEN** it is 55%

#### Scenario: [USJ3z4Y793x60uB4hjTPx8] Skipped specs
- **GIVEN** a change that skips specs, whose proposal and design are done, without tasks yet
- **WHEN** its progress shows
- **THEN** it is 45%

#### Scenario: [7FAqZoAy6IozHkJlX0f9DB] Planned without a design
- **GIVEN** a change with a proposal and specs but no design, with 4 of its 4 tasks checked
- **WHEN** its progress shows
- **THEN** it is 100%

#### Scenario: [rFnBHSgg8toqfmqu6k1dcZ] Nearly done
- **GIVEN** a change with 299 of its 300 tasks checked
- **WHEN** its progress shows
- **THEN** it is 99%

#### Scenario: [sh1cxfFys0qV7EfiJhJXI3] Another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 4 tasks checked
- **WHEN** its progress shows
- **THEN** it is 25%

### Requirement: Progress line of a change without tasks
In the lists, the progress line of a change without tasks SHALL be filled to the change's progress (see "Parts of a change's progress"), and empty while none of its artifacts is done. A line that isn't empty SHALL have the accessible name "<done> of <all> planning artifacts done", its skipped ones counted as done.

#### Scenario: [pLCQs6N7SihNTh8Z7Eagqa] Only a proposal
- **GIVEN** a change whose proposal is done, without specs, design and tasks yet
- **WHEN** its row is shown
- **THEN** its line is filled to 15%
- **AND** the line's accessible name reads "1 of 3 planning artifacts done"

#### Scenario: [3oitW2nDJZXeHTXPDJCq1C] Just created
- **GIVEN** a change whose folder holds no artifact yet
- **WHEN** its row is shown
- **THEN** its line is empty
