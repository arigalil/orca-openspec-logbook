# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Change rows
The Active tab SHALL show one row per active change. Each row shows a details button at the row's start, the change's name and, at the row's end, its task count, its progress line and an open button. The count reads as "Count colors" says. While tasks are hidden, the row's end is as "Rows while tasks are hidden" says. The name SHALL show as plain text on one line, ending in an ellipsis when it is too long. A change without tasks SHALL show no count, nor a line if its artifacts aren't known.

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
Each count, a change's in the lists and a group's on the change's page alike, SHALL be followed by a progress line, but for a change's while tasks are hidden (see "Rows while tasks are hidden"). A group's line SHALL be filled to the share of its tasks that are checked, and a change's to its progress (see "Parts of a change's progress"). A line SHALL be full only once every task is checked, and a group's empty only while none is. Its accessible name SHALL read "<checked> of <total> tasks done".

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

### Requirement: Times at the end of rows
While rows show busy times, a change's row with a busy time SHALL show it before its count, muted, then a dot, or no dot without a count, unless tasks are hidden. On a change's page, a group's row SHALL show its tasks' busy times added up (see "A task's busy time") before its count in the same way, and a task's row its own busy time, muted, before its details expander. A row without one, or with one that rounds to 0 seconds, SHALL show none. Every list and change page SHALL share the choice.

#### Scenario: [tpCv3vvcBovZWq84mPYziQ] A change, a group and a task
- **GIVEN** the times show, and an archived change with 3 minutes 5 seconds of busy time and 2 of its 4 tasks checked, whose page shows a group "1. Work" with 2 of 3 tasks checked, of which task 1.1 has 1 minute and task 1.2 2 minutes 5 seconds of busy time
- **WHEN** the Archived tab shows, and then its page with that group open
- **THEN** the change's row ends with "3m · 2/4"
- **AND** the group's row ends with "3m · 2/3"
- **AND** task 1.1's row ends with "1m", task 1.2's with "2m", and task 1.3's with no time
- **AND** every time is muted

#### Scenario: [80xPTe7D6g5w4ScBA3wZmi] A change without a log
- **GIVEN** the times show, and an active change with no timing log and a rough span of 3 days
- **WHEN** its row is shown
- **THEN** its row ends with its count alone, with no rough span

#### Scenario: [E8PgMEVpxeGGs4J9mTpf7j] Active changes
- **GIVEN** the person showed the times on the Archived tab, and an active change has a busy time of 1 hour 13 minutes and 16 tasks, all checked
- **WHEN** the person shows the Active tab
- **THEN** the active change's row ends with "1h 13m · 16"

#### Scenario: [cri9l7QriwGtbsNe5yrEAH] A change without tasks
- **GIVEN** the times show, and an active change without tasks has 6 minutes of busy time and a proposal
- **WHEN** its row is shown
- **THEN** the row ends with "6m", with no dot after it, and the change's progress line
