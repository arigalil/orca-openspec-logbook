# Spec Delta

## MODIFIED Requirements

### Requirement: Times button in a change's Spent cell
While a change has a busy time, even with no task ticked in its log, an info button SHALL follow the "Spent" heading of its page's dashboard. Each press SHALL step the choice that the header of the change's own list makes (see change-list's "Choosing what rows show"): nothing, then busy times, then costs, then nothing again. Its accessible name and tooltip SHALL say what a press shows: "Show times", "Show costs" or "Hide costs". It SHALL look pressed while rows show times or costs.

#### Scenario: [MNmZSQcgCT2D8EWJeyoXCF] Showing the times on a page
- **GIVEN** the page of an active change whose group "1. Work" has tasks with 3 minutes 5 seconds of busy time added up, with 2 of its 3 tasks checked, and rows show nothing at their end
- **WHEN** the person presses the button labeled "Show times" after "Spent"
- **THEN** the group's row ends with "3m · 2/3"
- **AND** the button's accessible name reads "Show costs", and it looks pressed

#### Scenario: [N62eKGFtYEh5qxDoX2kYAk] Showing the costs
- **GIVEN** the same page, whose tasks 1.1 and 1.2 cost $1.50 added up, and rows show busy times
- **WHEN** the person presses the button labeled "Show costs"
- **THEN** the group's row ends with "$2 · 2/3"
- **AND** the button's accessible name reads "Hide costs"

#### Scenario: [EtsAId37901L74h74vBWjQ] Hiding them
- **GIVEN** the same page, and rows show costs
- **WHEN** the person presses the button labeled "Hide costs"
- **THEN** the group's row ends with "2/3" and its progress line alone
- **AND** the button's accessible name reads "Show times", and it no longer looks pressed

#### Scenario: [GIs2ifwFM2ZDR0PPUlG5IS] The same choice as the list's
- **GIVEN** the person showed the times on an archived change's page, and the Active tab's rows show their tasks
- **WHEN** the person goes back to the Archived tab
- **THEN** "Busy" is the current entry of its header, and the times show at the end of its rows
- **AND** the Active tab's rows still show their tasks

#### Scenario: [TEJxouMQ2lZuaIqmVsuCpc] No task times
- **GIVEN** a change with a busy time but no task ticked in its timing log, and rows show nothing at their end
- **WHEN** the person presses the button labeled "Show times" after "Spent" on its page
- **THEN** its first cell reads "Busy" over the change's busy time, and its Spent view shows busy times

#### Scenario: [kNj1rQfuuEFab68w0LDUio] No log
- **GIVEN** a change with no timing log
- **WHEN** its page shows
- **THEN** no button follows "Spent"

### Requirement: Spent view's measure
A change's Spent view SHALL show costs while rows show costs at their end (see change-list's "Choosing what rows show"), and busy times while they show busy times. It SHALL follow the choice for its change's list, the active changes' or the archived ones'.

#### Scenario: [GLj3vVg73GhroX01XLaAGB] Costs
- **GIVEN** a change's Spent view shows busy times, and rows show busy times
- **WHEN** the person presses the Spent cell's "Show costs" button
- **THEN** its rows show costs

#### Scenario: [kIrwnnaIoSi9ahTFsFPnrY] Two Spent views
- **GIVEN** two active changes whose pages are on their Spent views, and rows show busy times
- **WHEN** the person steps rows to costs on the first one's page, then opens the second one's
- **THEN** its Spent view shows costs too
