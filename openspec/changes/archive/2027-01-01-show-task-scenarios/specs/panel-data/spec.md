# Spec Delta

## ADDED Requirements

### Requirement: Scenarios that a task names
A task names a scenario where its text, as the panel shows it, has the scenario's ID in brackets. A scenario's ID SHALL be the word in brackets that its title starts with, in any form without a space in it, such as `[PAGE-003]`. Its requirement, title and steps SHALL come from the change's own specs, or, where they have no scenario of that ID, from the project's main specs. A heading inside a code block SHALL not count as a scenario's.

#### Scenario: [smS6KJsGn8I1ZSi6hBUvlv] A scenario that the change rewords
- **GIVEN** a change whose specs modify a requirement and give the scenario PAGE-003 a new step, and whose task 2.1 names [PAGE-003]
- **WHEN** the person opens that scenario under task 2.1
- **THEN** it shows the steps as the change's specs have them, the new one included

#### Scenario: [xTCnaeAP2vwCjpZTP67k9s] A scenario of the main specs alone
- **GIVEN** a change whose own specs have no scenario PAGE-003, and whose task 2.1 names [PAGE-003], which a main spec has
- **WHEN** task 2.1's details show
- **THEN** the scenario shows under it as the main spec has it

#### Scenario: [TP00IZ23VU5G17r8kt7dCy] An ID that no spec has
- **GIVEN** a task that names [PAGE-999], which neither the change's specs nor the main ones have
- **WHEN** its details show
- **THEN** "[PAGE-999]" stays in its text, and no row shows for it

#### Scenario: [UL8DR3WRYttbl8Vs4vO638] Several words in brackets
- **GIVEN** a scenario titled "[Happy path] Signing in" and a task whose text has "[Happy path]"
- **WHEN** the task's details show
- **THEN** the task names no scenario by it, and its text shows as it is written

#### Scenario: [RrpAhDnD14rRDufk7F30Xp] An example in a code block
- **GIVEN** a spec with a code block that holds the line "#### Scenario: [PAGE-003] An example", and a task that names [PAGE-003], which no other line has
- **WHEN** the task's details show
- **THEN** no scenario shows under it, and "[PAGE-003]" stays in its text

### Requirement: Reading one change's scenarios
The panel SHALL read a change's scenarios on their own, by the change's name: from its `tasks.md`, the specs in its folder, active or archived, and the main specs in `openspec/specs`, all of the focused worktree. It SHALL get the scenarios that the change's tasks name and no others. A change that the worktree doesn't hold SHALL read as naming none. An answer for another worktree SHALL change nothing that shows (see "Answers for another worktree").

#### Scenario: [nlLaBu69YArN0fhOzByGSq] An archived change
- **GIVEN** the archived change `2026-12-20-add-change-views`, whose tasks name scenarios of its own specs that later changes reworded
- **WHEN** its scenarios are read
- **THEN** they come from the specs in `openspec/changes/archive/2026-12-20-add-change-views/specs`, as that change left them

#### Scenario: [5BdjDmx6rvUhl9OCT9cyB0] A name outside the changes
- **GIVEN** a request for the scenarios of a change named `../specs`, and another for one named `archive`
- **WHEN** each is read
- **THEN** it reads as naming none, and no file is read

#### Scenario: [pDEFHJtRFpAvCMPNvEWcK7] A linked spec
- **GIVEN** a change whose task names PAGE-003, and whose spec with that scenario is a symbolic link to a file elsewhere
- **WHEN** its scenarios are read
- **THEN** the link counts as absent, so PAGE-003 is looked up in the main specs

#### Scenario: [QQRRFNzT2oDILxQBokigkv] Another worktree's answer
- **GIVEN** a change's Tasks view shows its scenarios for the worktree "show-actual-changes", and a read of them is running
- **WHEN** Orca focuses "main" and the read is answered for "main" before the panel learns of the focus
- **THEN** the view still shows the scenarios of "show-actual-changes"

### Requirement: Length and number of a change's scenarios
What a scenario says SHALL be cut after 10,000 characters and end in an ellipsis then. Where a change's tasks name more scenarios than Orca passes on to the panel at once, the panel SHALL get the first ones, and the IDs of the others SHALL stay in the tasks' texts, as if no spec had them.

#### Scenario: [VKp1EC7mhXIG5lN7Q4jGlu] A very long scenario
- **GIVEN** a task that names a scenario whose text has 200,000 characters
- **WHEN** the person opens it
- **THEN** its first 10,000 characters show, then an ellipsis
- **AND** the panel goes on updating

#### Scenario: [bt4G8EXv67i4OILfrb71dO] More than Orca passes on
- **GIVEN** a change whose tasks name 20,000 scenarios
- **WHEN** its scenarios are read
- **THEN** the panel gets as many of the first ones as Orca passes on, and a task that names others keeps their IDs in its text

### Requirement: Sample changes' scenarios
Some tasks of the sample changes SHALL name scenarios, which show without reading the worktree. Among them SHALL be each way in which a task's IDs and scenarios can show.

#### Scenario: [KcEOUo77b5ESHtM6PQ80Bi] A sample task's scenarios
- **GIVEN** the sample changes show
- **WHEN** the person shows the details of a sample task that names scenarios
- **THEN** its scenarios show under its text at once, and the panel reads nothing from the worktree

#### Scenario: [aRQ31hnoNhpRS8njM4zmom] Every look
- **WHEN** the person looks through the sample changes' tasks
- **THEN** they hold one that names scenarios of two requirements, one with an ID inside a sentence, one with an ID of no scenario and one that names none
- **AND** the scenarios hold one with code in its steps and one whose title takes two lines in a panel 280px wide
