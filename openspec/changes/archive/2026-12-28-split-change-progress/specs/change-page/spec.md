# Spec Delta

## ADDED Requirements

### Requirement: Progress line in parts
The progress line of a change's page SHALL be drawn as the parts of the change's progress (see change-list's "Parts of a change's progress"), apart by small gaps, in the order of the Artifacts row with the tasks last, all of one width, whatever each counts for. An artifact's part SHALL be full once the artifact counts as done, and empty before. The tasks' part SHALL be filled as a group's line is. A change with its tasks as the only part SHALL have one unbroken line.

#### Scenario: [jhHcPolTP1SDfQUnaezkJQ] Work under way
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its progress line shows three full parts, then one filled to 18%
- **AND** each of the four takes a quarter of the line

#### Scenario: [Kc8dxnEs5BgpDZfgipx5Fv] Still being planned
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its page shows
- **THEN** the first and the third part of its line are full, and the second and the last are empty

#### Scenario: [Kpmb3Vx3rIJWdoFSOcCXeP] Skipped and missing artifacts
- **GIVEN** a change that skips specs and has no design, with 0 of its 4 tasks checked
- **WHEN** its page shows
- **THEN** the first three parts of its line are full and the last is empty

#### Scenario: [J3FsMniXpn8feZtFq8jNKz] Another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its progress line is one unbroken line, filled to 33%

#### Scenario: [rU8BVHoNQbAa82QBmdlPql] The lists' lines
- **GIVEN** the same changes in the lists and in the Sessions footer
- **WHEN** their rows show
- **THEN** each has one unbroken line, filled to the change's progress

### Requirement: Headers of a progress line's parts
Each part of a page's progress line SHALL have a header right over it, from where the part starts, in small muted text: "Proposal", "Specs", "Design" and "Tasks". A header too long for its part SHALL stay on one line and end in an ellipsis, and SHALL NOT change the part's width. One unbroken line SHALL have no header.

#### Scenario: [EbMSlGG0cFpBbWpjydPZyV] Parts of a change
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its page shows
- **THEN** the parts of its line have the headers "Proposal", "Specs", "Design" and "Tasks" over them, full or empty

#### Scenario: [5xbsN9o3PYciyO3hLKLR83] Narrow panel
- **GIVEN** a panel 220px wide, where "Proposal" is wider than its part
- **WHEN** a change's page shows
- **THEN** that header ends in an ellipsis over its part
- **AND** the part is still as wide as the others

#### Scenario: [qahIHYvBsKYhTntCXC80gn] Another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its progress line has no header

### Requirement: Colors of a progress line's parts
An artifact's part of a page's progress line SHALL be filled in the theme's accent color, whatever color the tasks' part has. The tasks' part SHALL be filled as change-list's "Progress line colors" says.

#### Scenario: [Osfm6dYUoLMIfHwuLBgpdt] Tasks left
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** the first three parts of its progress line are in the accent color
- **AND** the filled share of the last is in the warning color

#### Scenario: [GXo6GBROpTXwp4UUltKFaG] Every task checked
- **GIVEN** a change whose proposal, specs and design are done, with every task checked
- **WHEN** its page shows
- **THEN** all four parts of its progress line are in the accent color

### Requirement: Names of a progress line's parts
Each part of a page's progress line that isn't empty SHALL have an accessible name: an artifact's its name and "done", as in "Proposal done", or its name and "skipped" where the artifact is skipped, or missing from a change with tasks, and the tasks' "<checked> of <total> tasks done".

#### Scenario: [mbJnlFVg6CtltGiOVIGFu7] Work under way
- **GIVEN** a change that skips specs, whose proposal and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** the parts of its line are named "Proposal done", "Specs skipped", "Design done" and "2 of 11 tasks done"

## MODIFIED Requirements

### Requirement: Change progress row
A change's dashboard SHALL end with a progress row: a progress line as wide as the artifact strip (see "Progress line in parts"), with "<count> · <percent>%" under its right end, muted: the change's count as `<checked>/<total>`, or `<total>` once all are checked, and the share of its tasks alone that are checked, in whole percent, 0 only for none and 100 only for all. A change without tasks SHALL show nothing there, and no progress row at all if its artifacts aren't known.

#### Scenario: [HyGu70piZH4v1zN6qGUkHX] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard ends with a progress row, its line followed by "2/11 · 18%" under the line's right end
- **AND** "2/11 · 18%" is muted

#### Scenario: [OXt1lqO1rU2tOmp13LRMe8] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** its page shows
- **THEN** the progress row shows a full line and reads "16 · 100%"
- **AND** "16 · 100%" is muted

#### Scenario: [lJvILkT5ubOgkz2F5W2ZOH] A share that rounds to an end
- **GIVEN** a change with 1 of its 300 tasks checked, and another with 299 of its 300 tasks checked
- **WHEN** their pages show
- **THEN** their progress rows read "1/300 · 1%" and "299/300 · 99%"

#### Scenario: [fdVJbR2Vn7sjNEKVb0JM32] A change without tasks
- **GIVEN** an active change with no tasks and no timing log, created today, whose proposal is done
- **WHEN** its page shows
- **THEN** its dashboard ends with a progress row, with "<1d" under its line's left end and nothing under its right end

#### Scenario: [RJRtzgQjcYTxDLqJJuZUzn] Nothing checked
- **GIVEN** a change whose proposal, specs and design are done, with 0 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its progress row reads "0/11 · 0%" at the end, under a line whose first three parts are full

#### Scenario: [p544dTXUvyQzLGz7wgxbBg] Without tasks on another schema
- **GIVEN** a change on a schema other than spec-driven, with no tasks
- **WHEN** its page shows
- **THEN** its dashboard has no progress row

### Requirement: Change dashboard's values
"Spent" SHALL show the change's time, written as in "Change time", or "–" without one, and its cost, as change-list's "Spent cell by what rows show" says. "Archived" SHALL show the change's archive date (see "Archive dates in words"), or "Unknown" without one. "Tasks" SHALL count the change's checked tasks of all of them, as change-list's "Dashboard counts" says, or show "0" without tasks. "Next" SHALL show the number of the change's first unchecked task.

#### Scenario: [bLKnbmF0uYSMkxZxF69tRu] Every task checked
- **GIVEN** an active change with 16 of its 16 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard shows "16" under "Tasks", with no "Next"

#### Scenario: [GrrVOD0Wq6TYrn4HeYqsCC] A change without tasks
- **GIVEN** an active change without tasks
- **WHEN** its page shows
- **THEN** its dashboard shows "0" under "Tasks", with no "Next"

#### Scenario: [9d1A3IrNY7dNHrqtxrHeAw] Archived with tasks left
- **GIVEN** an archived change with 2 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard shows "2/3" under "Tasks" in the warning color and "+1" in the same color, with no "Next"

#### Scenario: [7YLcRnEL04htM3c054mjO6] A folder without a date
- **GIVEN** an archived change in the folder `old-experiment`
- **WHEN** its page shows
- **THEN** its dashboard shows "Unknown" under "Archived"

#### Scenario: [ltcCiGlc9DA2iKNB4bS01a] No time
- **GIVEN** an active change with no timing log and no creation date
- **WHEN** its page shows
- **THEN** its dashboard shows "–" under "Spent"

### Requirement: Archive time on a change's page
Where an archived change has an archive time (see the `panel-data` spec), the middle of its page's progress row SHALL follow the archive date with a comma and that time's hours and minutes, on a 24-hour clock in local time. Where the time falls on another day, the folder's date, an arrow, then the time's own day and the time SHALL show. A folder without a date SHALL show the time's day and the time alone. The "Archived" cell SHALL still show the folder's date alone.

#### Scenario: [eleiJR1Q85tJVk0h6EIUxQ] The same day
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-19-show-spent-times` archived at 13:57 local time on Dec 19, with 1 hour 13 minutes of busy time and its one task checked
- **WHEN** its page shows
- **THEN** its progress row reads "1h 13m" at the start and "Dec 19, 13:57" in the middle
- **AND** its dashboard shows "Dec 19" under "Archived"

#### Scenario: [moor4xE6Uy05rWiEt1KmrP] Another day
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-19-tidy-up` archived at 00:03 local time on Dec 20, with 1 hour 13 minutes of busy time and its one task checked
- **WHEN** its page shows
- **THEN** its progress row shows "Dec 19 → Dec 20, 00:03" in the middle
- **AND** its dashboard shows "Dec 19" under "Archived"

#### Scenario: [V1iUPccrAqVzQm9jZIZIeL] Across a year
- **GIVEN** the year is 2027, and an archived change in the folder `2026-12-31-tidy-up` archived at 00:03 local time on Jan 1, 2027, with its one task checked
- **WHEN** its page shows
- **THEN** its progress row shows "Dec 31, 2026 → Jan 1, 00:03" in the middle

#### Scenario: [a5DNFBT3xOnxlnaFDuVn5B] A folder without a date
- **GIVEN** the year is 2026, and an archived change in the folder `old-experiment` archived at 16:40 local time on Dec 12, with 13 minutes of busy time and its one task checked
- **WHEN** its page shows
- **THEN** its progress row reads "13m" at the start and "Dec 12, 16:40" in the middle
- **AND** its dashboard shows "Unknown" under "Archived"

#### Scenario: [1JIY33ImKnMxGylxlroIzv] No archive time
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-17-show-actual-changes` with no timing log, its tasks checked and the creation date 2026-12-16
- **WHEN** its page shows
- **THEN** its progress row reads "~1d" at the start and "Dec 17" in the middle

#### Scenario: [723Z2eGfkH1XW4egz5KzvI] A change without tasks
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-18-tidy-up`, archived at 13:57 local time on Dec 18, with a proposal and no tasks
- **WHEN** its page shows
- **THEN** its progress row shows "Dec 18, 13:57" in the middle and nothing at the end
- **AND** its dashboard shows "Dec 18" under "Archived"
