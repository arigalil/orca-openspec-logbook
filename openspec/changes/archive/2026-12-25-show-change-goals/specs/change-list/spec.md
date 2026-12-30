# Spec Delta

## ADDED Requirements

### Requirement: A change's goal under its row
While a change's details show in a list, they SHALL start with the change's goal, muted, where its name starts and above its progress row. The goal SHALL show in full, going on to further lines where it doesn't fit on one. A change without a goal SHALL show no line for it. A change's row SHALL not show the goal while its details are hidden.

#### Scenario: [uMQSiRAr3pgkW7p20qJQIt] Showing a change's details
- **GIVEN** the change "add-data-worker", whose goal is "Read changes in the worker" and whose details are hidden
- **WHEN** the person presses its details button
- **THEN** "Read changes in the worker" shows right under its row, then its progress row, its artifact strip and its groups

#### Scenario: [tYKzi4XhKIHLXn2PgFv5Yw] Details hidden
- **GIVEN** a change with a goal, whose details show
- **WHEN** the person presses its details button
- **THEN** the goal goes with the details, and the row alone is left, as for a change without a goal

#### Scenario: [jcHSwFlTQUMgAKlNHezjfI] A goal longer than a line
- **GIVEN** a panel 280px wide and a change whose goal has 80 characters
- **WHEN** its details show
- **THEN** the whole goal shows on several lines, each starting where the first does, and nothing of it is cut

#### Scenario: [c6pPs5B3LYuyg7IZ8VYfSI] A change without a goal
- **GIVEN** a change with tasks and no goal
- **WHEN** its details show
- **THEN** they start with its progress row, as far under the change's row as before

#### Scenario: [QYzFzxxeFdzVaTpMruAMbH] An archived change
- **GIVEN** an archived change with a goal, on the Archived tab
- **WHEN** the person shows its details
- **THEN** they start with its goal

#### Scenario: [2BYDTYl1DCYEcn87zXTMlV] Whichever view shows
- **GIVEN** a change with a goal, whose details show
- **WHEN** the person presses "Spent" in its artifact strip
- **THEN** the goal stays where it is

## MODIFIED Requirements

### Requirement: Change progress row
The details of a change with tasks SHALL start with a progress row in the list, after its goal and above the artifact strip: a progress line filled as a count's line is and as wide as the strip, with "<count> · <percent>%" under its right end, the change's count as `<checked>/<total>`, or `<total>` once all are checked, and the line's share in whole percent. These SHALL stay muted. A change without tasks SHALL show no progress row. On a change's page, the row SHALL show in the dashboard instead.

#### Scenario: [sEGrYDCeIYjSvx3CVwozew] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** the person shows its details
- **THEN** the details start with a progress row, followed by the artifact strip and then the first group, its line followed by "2/11 · 18%" under the line's right end
- **AND** "2/11 · 18%" is muted

#### Scenario: [EcIXpuekuDCXBa3pzpFRIS] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** the person shows its details
- **THEN** the progress row shows a full line and reads "16 · 100%"
- **AND** "16 · 100%" is muted, while the row's count shows in the success color

#### Scenario: [pi3lfWveryPDx7WCLAkvFM] A share that rounds to an end
- **GIVEN** a change with 1 of its 300 tasks checked, and another with 299 of its 300 tasks checked
- **WHEN** the person shows both changes' details
- **THEN** their progress rows read "1/300 · 1%" and "299/300 · 99%"

#### Scenario: [Vdcdc2VzMulCjoGB1xRyNv] A change without tasks
- **GIVEN** a change with no tasks
- **WHEN** the person shows its details
- **THEN** the details show no progress row

### Requirement: Changes without artifacts
A change without artifacts to show, such as one on a schema other than spec-driven, SHALL show no artifact strip, in the list or on its page. In the list, its details SHALL start with its progress row, or with "No tasks yet." when it has no tasks, after its goal if it has one.

#### Scenario: [9yzWjt9VaGyRs7xlirkMF3] A change on another schema
- **GIVEN** a change on a schema other than spec-driven, without a goal, with 1 of its 3 tasks checked
- **WHEN** the person shows its details
- **THEN** no artifact strip shows
- **AND** its details start with its progress row, reading "33%"

#### Scenario: [XP4ROvnm97HFR9NDEMIpAv] On its page
- **GIVEN** a change on a schema other than spec-driven
- **WHEN** the person opens its page
- **THEN** no artifact strip shows under its dashboard

#### Scenario: [3NFn2d8QJ0WN8dKVizAazE] Without tasks either
- **GIVEN** a change on a schema other than spec-driven, without tasks or a goal
- **WHEN** the person shows its details
- **THEN** its details show only "No tasks yet."
