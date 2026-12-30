# Spec Delta

## MODIFIED Requirements

### Requirement: Change rows
The Active tab SHALL show one row per active change. Each row shows a details button at the row's start, the change's name and, at the row's end, its task count, the count's progress line and an open button. The count reads `<checked>/<total>` in muted text, or only `<total>` in the success color once every task is checked. The name SHALL show as plain text on one line, ending in an ellipsis when it is too long. A change without tasks SHALL show neither a count nor a progress line.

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
- **AND** "2/11" is muted

#### Scenario: [gGyOsK2WjW0BATd2zPS0U2] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** its row is shown
- **THEN** the row shows "16" after the change's name, not "16/16"
- **AND** "16" shows in the success color

#### Scenario: [btQ12mffWTw2omPgToYVPl] A change without tasks
- **GIVEN** a change with no tasks
- **WHEN** its row is shown
- **THEN** the row shows no count and no progress line
- **AND** it still ends with an open button, as other changes' rows do

#### Scenario: [ktOVFk4vlhaLU0XxQ6hV70] Long names
- **GIVEN** a change whose name is longer than the row has room for
- **WHEN** its row is shown
- **THEN** the name ends in an ellipsis, on a single line
- **AND** the task count, its progress line and the open button keep their full width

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

### Requirement: Artifact strip
A change's details SHALL start with its planning artifacts on one row, each a pressable entry named after its artifact: Tasks first, then Proposal, Specs and Design. Each entry SHALL be as wide as its name needs, plus an equal share of the room left. When the names don't all fit, the longer ones SHALL be shortened first, with an ellipsis. The Tasks entry SHALL show as the current one, its name in full color and the others' muted. The entries of blocked and skipped artifacts SHALL be disabled.

#### Scenario: [EwQqEiv43pF9vwHdPPqbNG] Artifacts in progress
- **GIVEN** a change whose proposal, specs and design are done and whose tasks artifact is ready
- **WHEN** the person shows its details
- **THEN** the details start with "Tasks", "Proposal", "Specs" and "Design" in that order, on one row
- **AND** the Tasks entry shows as the current one
- **AND** no entry is disabled

#### Scenario: [HNyh9Yy7tyMIuTJgRfUGJK] Blocked and skipped artifacts
- **GIVEN** a change that skips specs and whose tasks artifact is blocked
- **WHEN** the person shows its details
- **THEN** the Specs and Tasks entries are disabled
- **AND** the Proposal and Design entries are not
- **AND** the Tasks entry still shows as the current one

#### Scenario: [ha3iDwoYCynwL3QzyrOjIL] A narrow panel
- **GIVEN** a panel too narrow for every artifact's full name
- **WHEN** the person shows a change's details
- **THEN** the four entries stay on one row
- **AND** "Proposal", the longest name, ends in an ellipsis before the others are shortened

### Requirement: Task groups
Below the artifact strip and the change's progress row, a change's details SHALL list the change's task groups in their order in the change's task list. Each group row shows the group's title, its leading number muted, and at the row's end its count of checked tasks and the count's progress line, in the same form as a change row's. A group without any tasks SHALL not be shown.

#### Scenario: [KpVWbPa0prVUNgmbLWXzrs] Group rows
- **GIVEN** a change whose task list has the groups "1. Worker entry" with 2 of 2 tasks checked and "2. Load changes" with 0 of 4 tasks checked
- **WHEN** the person shows its details
- **THEN** a row for "1. Worker entry" showing "2" in the success color and a full progress line comes before a row for "2. Load changes" showing a muted "0/4" and an empty progress line

#### Scenario: [fZ9rX54Et5nCCSNWHBCAmk] A group's number
- **GIVEN** a group titled "1. Worker entry"
- **WHEN** its row is shown
- **THEN** "1." is muted
- **AND** "Worker entry" shows in the same color as a change's name

#### Scenario: [nGFbzHtU972uSxySAcO61k] A title without a number
- **GIVEN** a group titled "2024 roadmap"
- **WHEN** its row is shown
- **THEN** the whole title shows in the same color as a change's name

#### Scenario: [5WpA5aD87Srf2MFqE65Snd] A group without tasks
- **GIVEN** a change whose task list ends with a group that has notes but no tasks
- **WHEN** the person shows its details
- **THEN** that group is not shown

### Requirement: Changes without artifacts
A change without artifacts to show, such as one on a schema other than spec-driven, SHALL show no artifact strip, in the list or on its page. In the list, its details SHALL start with its progress row, or with "No tasks yet." when it has no tasks.

#### Scenario: [9yzWjt9VaGyRs7xlirkMF3] A change on another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** the person shows its details
- **THEN** no artifact strip shows
- **AND** its details start with its progress row, reading "33%"

#### Scenario: [XP4ROvnm97HFR9NDEMIpAv] On its page
- **GIVEN** a change on a schema other than spec-driven
- **WHEN** the person opens its page
- **THEN** no artifact strip shows under its dashboard

#### Scenario: [3NFn2d8QJ0WN8dKVizAazE] Without tasks either
- **GIVEN** a change on a schema other than spec-driven, without tasks
- **WHEN** the person shows its details
- **THEN** its details show only "No tasks yet."

### Requirement: Progress lines in one column
The progress lines of every count in the list, a change's and its groups' alike, SHALL sit in one column, right before the open buttons at the list's right edge, so counts of different lengths end at the same place. The tasks' details expanders SHALL sit in the open buttons' column. On a change's page, which has no open buttons, the groups' progress lines SHALL sit at the right edge, in the expanders' column.

#### Scenario: [mhZ7kaBqSxXXzwQbItBpkm] Progress lines lined up
- **GIVEN** a change showing "2/11", whose details show a group showing "2" and an open group showing "0/4"
- **WHEN** the list is shown
- **THEN** the three counts' progress lines line up in one column
- **AND** the change's open button and the open group's tasks' details expanders line up in the next one, at the right edge

#### Scenario: [7BliotXx2QUZa3cS30sz6V] On a change's page
- **GIVEN** a change with an open group
- **WHEN** its page shows
- **THEN** its groups' progress lines line up at the right edge
- **AND** the open group's tasks' details expanders sit in that same column

### Requirement: Change progress row
Below the artifact strip, the details of a change with tasks SHALL show a progress row in the list: a progress line filled as a count's line is, then "<percent>%", the share the line shows, rounded to a whole number. The two together SHALL be as wide as the strip. The percentage SHALL be muted until every task is checked and then show in the success color. A change without tasks SHALL show no progress row. On a change's page, the row SHALL show in the dashboard instead.

#### Scenario: [sEGrYDCeIYjSvx3CVwozew] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** the person shows its details
- **THEN** a progress row reading "18%" comes directly after the artifact strip and before the first group
- **AND** "18%" is muted

#### Scenario: [EcIXpuekuDCXBa3pzpFRIS] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** the person shows its details
- **THEN** the progress row shows a full line and reads "100%"
- **AND** "100%" shows in the success color

#### Scenario: [pi3lfWveryPDx7WCLAkvFM] A share that rounds to an end
- **GIVEN** a change with 1 of its 300 tasks checked, and another with 299 of its 300 tasks checked
- **WHEN** the person shows both changes' details
- **THEN** their progress rows read "1%" and "99%"

#### Scenario: [Vdcdc2VzMulCjoGB1xRyNv] A change without tasks
- **GIVEN** a change with no tasks
- **WHEN** the person shows its details
- **THEN** the details show no progress row

### Requirement: Archived change rows
The Archived tab SHALL show one row per archived change, in the same form as an active change's row: a details button, the name, the task count with its progress line, and an open button. Before the name, the row SHALL show the archive date, muted, taken from the start of the change's folder name. The accessible names of the two buttons SHALL use the whole folder name.

#### Scenario: [vtQxGKDPxzBZOThSaHLOL5] An archived change's row
- **GIVEN** an archived change in the folder `2026-12-17-show-actual-changes`, with 15 of its 15 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its row shows "2026-12-17" muted, then "show-actual-changes", then "15", a full progress line and an open button

#### Scenario: [8BWSRocyWP784b5nInThh2] The details button's name
- **GIVEN** the archived change in the folder `2026-12-17-show-actual-changes`, whose details are hidden
- **WHEN** the person points at or focuses its details button
- **THEN** the button's accessible name reads "Show details for 2026-12-17-show-actual-changes"

#### Scenario: [zPlka1Tthwxfr0vmbri0Vz] A folder without a date
- **GIVEN** an archived change in the folder `old-experiment`
- **WHEN** the Archived tab is shown
- **THEN** its row shows the name "old-experiment" with no date before it

#### Scenario: [WYzkGAKCOeHzw93UQI2wSg] A long name
- **GIVEN** an archived change whose name is longer than the row has room for
- **WHEN** its row is shown
- **THEN** the name ends in an ellipsis, on a single line
- **AND** the date, the task count and the open button keep their full width

#### Scenario: [gBu0NFmKFw2RqMDBh9uvHF] Showing its details
- **GIVEN** an archived change whose details are hidden
- **WHEN** the person presses its details button
- **THEN** its artifact strip, progress row and task groups show under its row, as an active change's do

#### Scenario: [sVT0ZuG52AwImC4hcCcS7S] Opening its page
- **WHEN** the person presses an archived change's open button
- **THEN** the change's page opens

#### Scenario: [OSCpqh0Wh7WNObDdnwTR4C] An active change in a folder of the same name
- **GIVEN** an active change and an archived one, both in a folder named `2026-12-17-tidy-up`, and both with their details hidden
- **WHEN** the person shows the archived change's details
- **THEN** they show on the Archived tab
- **AND** the active change's details stay hidden on the Active tab

### Requirement: Changes button
While the Active or the Archived tab lists a change, the row of tabs SHALL end with the changes button, after a divider. It steps the details of the changes listed there through three states: only the first incomplete change's shown, then every change's, then none, and round again. The first incomplete change is the first active one with an unchecked task. Without one, and so always on the Archived tab, a press SHALL show every change's details while any are hidden.

#### Scenario: [k303wZ5Y1bVIeBdgXktBGr] Stepping through the changes
- **GIVEN** three active changes, the second of which has the first unchecked task, with only that change's details shown
- **WHEN** the person presses the changes button three times
- **THEN** the first press shows every active change's details
- **AND** the second press hides them all
- **AND** the third press shows only the second change's details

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
- **THEN** the row of tabs ends with the changes button on the Archived tab
- **AND** it shows neither the button nor a divider on the Active tab

## ADDED Requirements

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

### Requirement: Groups button in the list
While a change's details show in the list, its artifact strip SHALL end with the groups button, after a divider. A press SHALL step that change's groups alone, as the groups button on its page does (see "Groups button's next step" in `change-page`). Without task groups, the strip SHALL show neither the button nor the divider, and its entries SHALL keep their places. A change without an artifact strip SHALL show no groups button in the list.

#### Scenario: [hXp2VLDYu4AAUm6qcR45Vg] Stepping one change's groups
- **GIVEN** two changes show their details, each with only the group holding its first unchecked task open
- **WHEN** the person presses the first change's groups button
- **THEN** every group of the first change opens
- **AND** the second change's groups stay as they are

#### Scenario: [BJbOjGJqVtv5iMuczB7jwp] No task groups
- **GIVEN** a change with artifacts and no task groups
- **WHEN** the person shows its details
- **THEN** its artifact strip shows no groups button and no divider
- **AND** its entries are as wide as those of a change with task groups

#### Scenario: [8zqBXUItxRKLdGAe18nNjH] No artifact strip
- **GIVEN** a change on a schema other than spec-driven, with task groups
- **WHEN** the person shows its details in the list
- **THEN** they show no groups button

### Requirement: Changes button's next step
A press of the changes button SHALL move on from the details as they show, however they were last shown or hidden: while the first incomplete change's are hidden, it SHALL show them, with only that change's current group open, and hide the others'; while they show and another change's don't, it SHALL show every change's; while every change's show, it SHALL hide them all. It SHALL leave the changes on the other tab as they are.

#### Scenario: [FxzQgPjiZ0J86VIuYY6rwQ] Following the changes' own buttons
- **GIVEN** three active changes, the second of which has the first unchecked task
- **AND** the person hid that change's details and showed the first one's with their own buttons
- **WHEN** the person presses the changes button
- **THEN** the second change's details show
- **AND** the first change's details are hidden

#### Scenario: [ucZScEN67f5B5WF25Fl6Q6] Back to the current group
- **GIVEN** every change's details are hidden, and the person had opened every group of the first incomplete change
- **WHEN** the person presses the changes button
- **THEN** that change's details show, with only the group holding its first unchecked task open

#### Scenario: [Tw8L65PnaCyTVFRdjFhO94] The other tab's changes
- **GIVEN** every active change's details show
- **WHEN** the person shows every archived change's details on the Archived tab and then hides them again
- **THEN** the active changes' details still show on the Active tab

### Requirement: Changes button's tooltip and name
The changes button's tooltip SHALL name what a press does next, "Expand first incomplete", "Expand all" or "Collapse all", and its accessible name SHALL read "Expand the first incomplete change", "Expand all changes" or "Collapse all changes". With a single change listed, showing the first incomplete change's details shows every change's, so the button SHALL say "Expand all".

#### Scenario: [kNH6h6ZiQ3LcOLHgwmSs5t] Tooltip and name
- **GIVEN** three active changes, with only the first incomplete one's details shown
- **WHEN** the person points at or focuses the changes button
- **THEN** its tooltip reads "Expand all"
- **AND** its accessible name reads "Expand all changes"

#### Scenario: [wCR07jUiJbxNliUdDnmtPr] A single change
- **GIVEN** one active change, with unchecked tasks and its details hidden
- **WHEN** the person points at the changes button
- **THEN** its tooltip reads "Expand all", not "Expand first incomplete"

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
Between the tabs and the list, the Active and Archived tabs SHALL show a dashboard that sums up the list: a row of cells, each a muted heading over a larger value, and under them a progress row for the tasks of all the changes listed, in the form of a change's own. The Active tab's cells are "Updated", "Changes", "Done" and "Tasks"; the Archived tab's are "Last archived", "Changes" and "Tasks". In a narrow panel, the time or the date SHALL end in an ellipsis before any number is shortened.

#### Scenario: [jRtEe8D0mOMeDhnAo3c2hp] The active changes' dashboard
- **GIVEN** three active changes, one of them with every task checked, the last of them edited two days ago, and 5 of their 9 tasks checked
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "2d ago" under "Updated", "3" under "Changes", "1" under "Done" and "5/9" under "Tasks"
- **AND** the progress row under them reads "56%"

#### Scenario: [2HAvbknd7IuVU62kg5WfYL] The archived changes' dashboard
- **GIVEN** four archived changes, the newest archived on December 17 of the current year, with 6 of their 8 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "Dec 17" under "Last archived", "4" under "Changes" and "6/8" under "Tasks"
- **AND** the progress row under them reads "75%"

#### Scenario: [PryNkJBYDEeojIq9rI5Uiw] An empty list
- **GIVEN** a worktree with no active change
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "–" under "Updated", and "0" under "Changes", "Done" and "Tasks"
- **AND** the progress row shows an empty line and a muted "0%"

#### Scenario: [MOm9q2eTbVvVOVgbAw0toW] A narrow panel
- **GIVEN** a panel too narrow for every cell's text
- **WHEN** the Active tab is shown
- **THEN** the time under "Updated" ends in an ellipsis
- **AND** the numbers show in full

### Requirement: List dashboard's values
"Updated" SHALL say how long ago a file of any active change last changed, and "Last archived" the newest archive date, written as on a change's page, or "Unknown" when no archived change has one. "Changes" SHALL count the tab's changes, including older archived ones left out of the list. "Done" SHALL count the active changes with every task checked. "Tasks" SHALL count the listed changes' tasks, as `<checked>/<total>`, or only `<total>` once every task is checked.

#### Scenario: [GSAmDOpipxtgNDE4CwT3MH] Every task checked
- **GIVEN** archived changes with 92 of their 92 tasks checked
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "92" under "Tasks"
- **AND** the progress row shows a full line, and "100%" in the success color

#### Scenario: [ddqnd27vwbaKL82IziIMML] A change without tasks
- **GIVEN** two active changes, one with every task checked and one without tasks
- **WHEN** the Active tab is shown
- **THEN** its dashboard shows "2" under "Changes" and "1" under "Done"

#### Scenario: [H2i6XckTluoat6REWeOTcT] Older changes left out
- **GIVEN** a worktree with 112 archived changes, of which the list shows 100
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "112" under "Changes"
- **AND** "Tasks" counts the tasks of the 100 listed ones

#### Scenario: [tFvPzCAQQvJcmg5IYA3AuY] No archive date
- **GIVEN** a worktree whose only archived change is in the folder `old-experiment`
- **WHEN** the Archived tab is shown
- **THEN** its dashboard shows "Unknown" under "Last archived"

### Requirement: When the list dashboard shows
The dashboard SHALL show once the tab's changes have been read, and SHALL keep the last numbers read while a later read runs or after one fails. Before a first read has worked, while there is nowhere to read changes from, and on the Specs tab, no dashboard SHALL show. The tabs SHALL stay in place as it comes and goes.

#### Scenario: [zpNNJ577OHJmC6STlERYwW] During the first read
- **GIVEN** the Active tab shows the busy indicator of its first read, with no dashboard
- **WHEN** the read finishes
- **THEN** the dashboard shows between the tabs and the list
- **AND** the tabs stay where they were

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

## REMOVED Requirements

### Requirement: Archive button
**Reason**: It added the archived changes to the active ones in one list, where they couldn't be looked at on their own. The Active and Archived tabs show one or the other.
**Migration**: Select the Archived tab for the archived changes and the Active tab for the active ones (see "Views" in `sidebar-panel`).

### Requirement: Remembered Archive choice
**Reason**: There is no Archive button to remember. The panel remembers the selected tab instead.
**Migration**: See "Remembered tab" in `sidebar-panel`. The old choice isn't carried over, so the panel opens on the Active tab until another one is pressed.

### Requirement: No archived changes
**Reason**: The archived changes have a tab of their own, so an empty archive shows that tab's empty state instead of a line under the active changes.
**Migration**: See "Empty states" in `sidebar-panel`.

### Requirement: Changes button and archived changes
**Reason**: Active and archived changes no longer show together, so the changes button steps whichever list shows, the archived one included.
**Migration**: See "Changes button", and "Expanding only what fits" for what keeps a long archive from outgrowing what Orca draws.
