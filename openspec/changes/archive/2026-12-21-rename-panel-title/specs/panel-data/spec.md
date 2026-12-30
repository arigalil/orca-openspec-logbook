## MODIFIED Requirements

### Requirement: Marking the sample changes
While the sample changes show and no change's page is open, a title row under the header SHALL read "Sample changes" in place of the focused worktree's name. The header SHALL read "OpenSpec Logbook" alone, as it does while the worktree's changes show. The "Sample changes" row SHALL NOT show while the worktree's changes show.

#### Scenario: [EcJyBNAN7BAQowwcI9Qty0] Sample changes showing
- **GIVEN** the sample changes show
- **WHEN** the person looks at the top of the panel
- **THEN** the header reads "OpenSpec Logbook", with no " · Sample" after it
- **AND** the row under the header reads "Sample changes", above the tabs

#### Scenario: [7KL1aBM0mYmj8aCbEsuo4Q] A worktree focused
- **GIVEN** Orca focuses the worktree "show-actual-changes"
- **AND** the sample changes show
- **WHEN** the panel is shown
- **THEN** the title row reads "Sample changes", not "show-actual-changes"

#### Scenario: [wcb8Nel32FKMN98EUMTYNo] The worktree's changes showing
- **GIVEN** the sample changes show
- **WHEN** the person switches to the worktree's changes
- **THEN** "Sample changes" no longer shows
- **AND** the header still reads "OpenSpec Logbook"
