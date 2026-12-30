# Spec Delta

## ADDED Requirements

### Requirement: Current part of a progress line
The current part of a page's progress line SHALL take half of the line, and the others SHALL share the rest equally. The current part is the first, in the line's order, that has something left: an artifact's until it counts as done, the tasks' until every task is checked, also while there are none. An archived change, and one with every task checked, SHALL have no current part, and each of its parts SHALL take a quarter of the line, whatever it counts for.

#### Scenario: [PAGE-423] Tasks under way
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** the tasks' part takes half of its progress line
- **AND** the first three parts are of one width

#### Scenario: [PAGE-424] Specs to write
- **GIVEN** a change whose proposal is done, without specs, design and tasks yet
- **WHEN** its page shows
- **THEN** the specs' part takes half of its progress line, and is empty

#### Scenario: [PAGE-510] Design written before the specs
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its page shows
- **THEN** the specs' part takes half of its progress line

#### Scenario: [PAGE-425] Skipped specs
- **GIVEN** a change that skips specs, whose proposal is done, without a design and tasks yet
- **WHEN** its page shows
- **THEN** the design's part takes half of its progress line

#### Scenario: [PAGE-426] Planned, without tasks yet
- **GIVEN** a change whose proposal, specs and design are done, without tasks yet
- **WHEN** its page shows
- **THEN** the tasks' part takes half of its progress line, and is empty

#### Scenario: [PAGE-511] Going on to the next part
- **GIVEN** the page of a change whose proposal is done is open, without specs, design and tasks yet
- **WHEN** a reload finds its specs written
- **THEN** the design's part takes half of its progress line, and the specs' part is as wide as the proposal's
- **AND** everything under the line stays where it is

#### Scenario: [PAGE-428] Last task checked
- **GIVEN** the page of a change with 10 of its 11 tasks checked is open
- **WHEN** a reload finds the last one checked
- **THEN** each of the four parts takes a quarter of its progress line

#### Scenario: [PAGE-429] Archived with tasks left
- **GIVEN** an archived change with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** each of the four parts takes a quarter of its progress line

## MODIFIED Requirements

### Requirement: Progress line in parts
The progress line of a change's page SHALL be drawn as the parts of the change's progress (see change-list's "Parts of a change's progress"), apart by small gaps, in the order of the Artifacts row with the tasks last, and as wide as "Current part of a progress line" says. An artifact's part SHALL be full once the artifact counts as done, and empty before. The tasks' part SHALL be filled as a group's line is. A change with its tasks as the only part SHALL have one unbroken line.

#### Scenario: [PAGE-418] Work under way
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its progress line shows three full parts, then one filled to 18%

#### Scenario: [PAGE-419] Still being planned
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its page shows
- **THEN** the first and the third part of its line are full, and the second and the last are empty

#### Scenario: [PAGE-420] Skipped and missing artifacts
- **GIVEN** a change that skips specs and has no design, with 0 of its 4 tasks checked
- **WHEN** its page shows
- **THEN** the first three parts of its line are full and the last is empty

#### Scenario: [PAGE-421] Another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its progress line is one unbroken line, filled to 33%

#### Scenario: [PAGE-422] The lists' lines
- **GIVEN** the same changes in the lists and in the Sessions footer
- **WHEN** their rows show
- **THEN** each has one unbroken line, filled to the change's progress

### Requirement: Headers of a progress line's parts
Each part of a page's progress line SHALL have a header right over it, from where the part starts, in small muted text: "Proposal", "Specs", "Design" and "Tasks". A header too long for its part SHALL stay on one line and end in an ellipsis, and SHALL NOT change the part's width. One unbroken line SHALL have no header.

#### Scenario: [PAGE-430] Parts of a change
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its page shows
- **THEN** the parts of its line have the headers "Proposal", "Specs", "Design" and "Tasks" over them, full or empty

#### Scenario: [PAGE-431] Narrow panel
- **GIVEN** a panel 280px wide and a change whose tasks are under way, where "Proposal" is wider than its part
- **WHEN** the change's page shows
- **THEN** that header ends in an ellipsis over its part
- **AND** the part is still as wide as the specs' and the design's

#### Scenario: [PAGE-512] Current part in a narrow panel
- **GIVEN** a panel 220px wide and a change without any artifact yet
- **WHEN** the change's page shows
- **THEN** "Proposal" shows whole over its part

#### Scenario: [PAGE-433] Another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its progress line has no header
