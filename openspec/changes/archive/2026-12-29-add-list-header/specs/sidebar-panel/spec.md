# Spec Delta

## MODIFIED Requirements

### Requirement: Selected view marking
The selected tab SHALL be filled and its label shown at full strength and bold, while the other tabs' labels SHALL be muted. Each tab SHALL be as wide as its label needs, plus an equal share of the room left. When the labels don't all fit, the longer ones SHALL be shortened first, with an ellipsis rather than by wrapping. They SHALL take the whole width of the panel, and keep their places whichever is selected.

#### Scenario: [tUwyvME30rQOeDf1tIHeJ1] Marking the selected view
- **GIVEN** the Specs tab is selected
- **WHEN** the tabs are shown
- **THEN** the Specs tab is filled, its label bold
- **AND** the Active tab's label and "Archived" are muted

#### Scenario: [q3rdaTvn25d8KsOSWmxwFL] A narrow panel
- **GIVEN** the panel is too narrow for the three labels
- **WHEN** the tabs are shown
- **THEN** they stay on one row, each label on a single line
- **AND** "Archived", the longest label, ends in an ellipsis before the Active tab's label and "Specs" are shortened

#### Scenario: [sNIWlXbs8P5ZhuUwfpEiFu] Without the changes button
- **GIVEN** the Active tab lists changes, so its list's header starts with the changes button
- **WHEN** the person presses "Specs"
- **THEN** the button no longer shows
- **AND** each tab keeps its place and its width, the last one up to the panel's right edge

### Requirement: Fixed views
The tabs SHALL stay right under the header, at the top of the panel, with any dashboard and any list header (see change-list's "List header") right below them, while the content below those scrolls.

#### Scenario: [2f68pYwc1b0WsEQm32kThd] Scrolling a long view
- **GIVEN** the selected tab's list is taller than the space the panel gives it
- **WHEN** the person scrolls the panel
- **THEN** the header with its title row, the tabs, the dashboard and the list's header stay visible at the top of the panel
- **AND** only the list moves
