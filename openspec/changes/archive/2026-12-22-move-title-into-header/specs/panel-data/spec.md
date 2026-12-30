# Spec Delta

## MODIFIED Requirements

### Requirement: Marking the sample changes
While the sample changes show and no change's page is open, the header's title row SHALL read "OpenSpec Logbook", the name of the sample project, in place of the focused worktree's name. It SHALL NOT read so while the worktree's changes show.

#### Scenario: [EcJyBNAN7BAQowwcI9Qty0] Sample changes showing
- **GIVEN** the sample changes show
- **WHEN** the person looks at the top of the panel
- **THEN** the header reads "OpenSpec Logbook", above the tabs

#### Scenario: [7KL1aBM0mYmj8aCbEsuo4Q] A worktree focused
- **GIVEN** Orca focuses the worktree "show-actual-changes"
- **AND** the sample changes show
- **WHEN** the panel is shown
- **THEN** the title row reads "OpenSpec Logbook", not "show-actual-changes"

#### Scenario: [wcb8Nel32FKMN98EUMTYNo] The worktree's changes showing
- **GIVEN** the sample changes show, and Orca focuses the worktree "show-actual-changes"
- **WHEN** the person switches to the worktree's changes
- **THEN** "OpenSpec Logbook" no longer shows
- **AND** the title row reads "show-actual-changes"
