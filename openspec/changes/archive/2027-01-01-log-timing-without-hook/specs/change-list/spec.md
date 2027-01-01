# Spec Delta

## ADDED Requirements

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
