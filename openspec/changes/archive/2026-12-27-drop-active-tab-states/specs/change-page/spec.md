# Spec Delta

## MODIFIED Requirements

### Requirement: Going back
Pressing the back button SHALL close the change's page and show the Changes view, with the tab the page was opened from selected and its list as it was when the page opened, also where the page followed its change into the archive or back meanwhile. Changes whose details showed in the list SHALL still show them.

#### Scenario: [m5Stkm78F6BkdVeNLLTzMc] Back to the Changes view
- **GIVEN** the person opened the page for "add-data-worker" from the Active tab, where "update-readme" showed its details
- **WHEN** the person presses the back button
- **THEN** the Active tab shows, selected
- **AND** "update-readme" still shows its details

#### Scenario: [1mIvLQqnS9Mz40ytnFPGe3] Back to the archived changes
- **GIVEN** the person opened an archived change's page from the Archived tab
- **WHEN** the person presses the back button
- **THEN** the Archived tab shows, selected

#### Scenario: [9tJ2wd10g7hwMoAeFBXKfv] Back from a page that followed its change
- **GIVEN** the person opened the page for "add-data-worker" from the Active tab, and the page followed the change into the archive
- **WHEN** the person presses the back button
- **THEN** the Active tab shows, selected
- **AND** its list has no row for "add-data-worker"
