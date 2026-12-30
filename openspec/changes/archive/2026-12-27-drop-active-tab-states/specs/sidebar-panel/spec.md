# Spec Delta

## ADDED Requirements

### Requirement: Press on the selected tab
A press on the tab that is already selected SHALL change nothing: the tab SHALL keep its name, its content and how far that is scrolled.

#### Scenario: [spikcNwZhV4MOPSDMOjaE3] The Active tab
- **GIVEN** the Active tab is selected, its list scrolled down
- **WHEN** the person presses "Active"
- **THEN** the tab still reads "Active", and lists the same changes, as far scrolled

### Requirement: Empty tabs
A tab with nothing to show SHALL show, below the tabs, an empty state that says so and names what the tab will list. Without changes of their kind, the Active tab and the Archived tab SHALL each show a button under that text that selects the other of the two.

#### Scenario: [0LF6dD8XTdN5KigGhhyhBD] An empty list on first show
- **GIVEN** the person chose the worktree's changes, and the Active tab is selected
- **AND** the focused worktree's `openspec/changes` folder holds no active change
- **WHEN** the panel is shown for the first time after Orca starts, and its first read finishes
- **THEN** an empty state titled "No active changes" appears below the tabs, with the description "New changes will show up here."

#### Scenario: [6rasmVGIzuzUwZ7ypPooK3] Each tab's empty state
- **GIVEN** there is somewhere to read changes from, but no active or archived change
- **WHEN** each tab is selected in turn
- **THEN** the Active tab's empty state reads "No active changes" and "New changes will show up here.", over a button reading "Archived changes"
- **AND** the Archived tab's reads "No archived changes" and "Changes you archive will show up here.", over a button reading "Active changes"
- **AND** the Specs tab's reads "Nothing to show yet" and "Specs will show up here.", with no button

#### Scenario: [VxPRldFESvJO5Iszpd9mgH] To the other list
- **GIVEN** the Active tab shows "No active changes"
- **WHEN** the person presses "Archived changes" in it
- **THEN** the Archived tab is selected, as it is when the person presses the tab itself

#### Scenario: [DiazZ1Qc2TlJkgHpFyeKFb] After a reload
- **GIVEN** the selected tab has nothing to show
- **WHEN** a reload finishes and the tab still has nothing to show
- **THEN** the panel shows the same empty state

#### Scenario: [rFC8DwCsr5TTJynvn4YaIw] A tab with content
- **WHEN** the selected tab has something to show
- **THEN** no empty state appears

## MODIFIED Requirements

### Requirement: Views
The panel SHALL show three tabs, Active, Archived and Specs, in that order, as a row right under the header, and SHALL show the selected tab's content below that row, from its top. Active lists every active change and Archived the archived ones, never both; the two together are the Changes view. While a change's page shows, the tabs and the selected tab's content SHALL be hidden, and closing the page SHALL show them again with the same tab selected.

#### Scenario: [l0eb92nKTIJP7fpOTbTjIO] Views on first show
- **WHEN** the panel is shown for the first time
- **THEN** a row under the header shows the tabs "Active", "Archived" and "Specs", and no other tab
- **AND** the Active tab is selected and its content shows below the row

#### Scenario: [XSqhntwAc2dO9iGPoJUI7J] Switching views
- **GIVEN** the Active tab is selected, its list scrolled down
- **WHEN** the person presses "Archived"
- **THEN** the Archived tab is selected, and the archived changes show in place of the active ones
- **AND** their list shows from its top

#### Scenario: [0ppXb5njQAZnKsjt22ID9Q] A change's page
- **GIVEN** the Archived tab is selected
- **WHEN** the person opens a change's page
- **THEN** the tabs and the Archived tab's content no longer show
- **AND** closing the page shows them again, with the Archived tab selected

#### Scenario: [EktuiWe6bNdy3qNEjFkoR3] Under a title row
- **GIVEN** the header shows a title row, such as "open-change-view", with its facts under the name
- **WHEN** the panel is shown
- **THEN** the tabs come directly under those facts

#### Scenario: [PuitGPqbk3TaqvXtrSMhay] Every active change
- **GIVEN** three active changes: one with an unchecked task, one with every task checked and one without tasks
- **WHEN** the Active tab is shown
- **THEN** it lists all three, in their order
- **AND** it still reads "Active" and lists all three once a reload finds the last unchecked task checked

## REMOVED Requirements

### Requirement: Empty states
**Reason**: It also covered the empty states of "Todo" and "Done", which go with the Active tab's states.
**Migration**: See "Empty tabs", which keeps the rest of it as it was.

### Requirement: Active tab states
**Reason**: The Active tab has no states any more: it lists every active change, as a row's count and its color already tell finished changes from those under way.
**Migration**: None: "Views" says what the tab lists, and "Press on the selected tab" what a press on it does.

### Requirement: Active tab's starting state
**Reason**: Without states there is none to start on.
**Migration**: None: the state was never kept from one showing of the panel to the next.
