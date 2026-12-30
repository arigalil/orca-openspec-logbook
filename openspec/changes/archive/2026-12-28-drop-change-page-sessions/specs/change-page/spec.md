# Spec Delta

## MODIFIED Requirements

### Requirement: Change dashboard
Between its title row and its artifact strip, a change's page SHALL show a dashboard: a row of cells, each a muted heading over a larger value, then its progress row. An active change's cells are "Spent", "Tasks" and, while it has an unchecked task, "Next"; an archived one's are "Spent", "Archived" and "Tasks". Its cells SHALL be equally wide, and a text too long for its cell SHALL end in an ellipsis. Once a reload no longer finds the change, no dashboard SHALL show.

#### Scenario: [HdgZCWks3t85XnANVcnfU4] A change under way
- **GIVEN** an active change with 2 of its 11 tasks checked, the first unchecked one being 2.1, and 1 hour 13 minutes of busy time costing $12.35, and rows show nothing at their end
- **WHEN** its page shows
- **THEN** its dashboard shows "1h 13m" and "$12" under "Spent", "2/11" and "+9" under "Tasks" and "2.1" under "Next"
- **AND** the progress row under them reads "1h 13m · $12" at the start and "2/11 · 18%" at the end

#### Scenario: [l3CCSSKEwiOkA1hFixV6tf] An archived change
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-17-show-actual-changes` has 15 of its 15 tasks checked, no timing log and the creation date 2026-12-16
- **WHEN** its page shows
- **THEN** its dashboard shows "~1d" under "Spent", "Dec 17" under "Archived" and "15" under "Tasks", and nothing more but its progress row
- **AND** the progress row reads "~1d" at the start, "Dec 17" in the middle and "15 · 100%" at the end

#### Scenario: [CjN9u5lLVhve57cM5F2Y7E] A narrow panel
- **GIVEN** a panel too narrow for every cell's text
- **WHEN** a change's page shows
- **THEN** every cell keeps as much of the row as the others
- **AND** each heading or value that doesn't fit its cell ends in an ellipsis

#### Scenario: [W421q6HJS4DRdHRlIUMShR] A change no longer found
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** a reload finishes without "add-data-worker" among the active changes
- **THEN** its dashboard no longer shows

## REMOVED Requirements

### Requirement: Sessions on a change's page
**Reason**: The rows part the dashboard's numbers from the progress row that sums them up, and push the change's tasks down.
**Migration**: The Sessions footer under the page lists the focused worktree's sessions. A change's timing log still names every session that worked on it.

### Requirement: A session's row on a change's page
**Reason**: A change's page lists no sessions.
**Migration**: A session's row in the Sessions footer has its mark and its title (see `sessions`).

### Requirement: Amount of a session on a change's page
**Reason**: A change's page lists no sessions.
**Migration**: None in the panel. The change's own time and cost show in its dashboard and its Spent view, and its timing log keeps each session's.

### Requirement: Status of a session on a change's page
**Reason**: A change's page lists no sessions.
**Migration**: A session's row in the Sessions footer shows its status (see `sessions`' "Status of an open session").

### Requirement: Order of a change's sessions
**Reason**: A change's page lists no sessions.
**Migration**: None: the Sessions footer keeps its own order.

### Requirement: Going to a session from a change's page
**Reason**: A change's page lists no sessions.
**Migration**: The button on a session's row in the Sessions footer (see `sessions`' "Going to a session"), for one open in the focused worktree. One in another worktree shows in the footer once Orca focuses that worktree.

### Requirement: A session that can't be shown from a change's page
**Reason**: A change's page has no button that shows a session.
**Migration**: The Sessions footer says why it couldn't open a session (see `sessions`' "Going to a session").

### Requirement: Keeping a change's sessions current
**Reason**: A change's page lists no sessions.
**Migration**: None: the Sessions footer keeps itself current (see `sessions`' "Keeping the footer current").

### Requirement: Sessions that can't be looked up
**Reason**: The panel looks up no sessions of a change.
**Migration**: None: the Sessions footer says when its sessions can't be read (see `sessions`' "Failed reads of sessions").

### Requirement: Sessions on a sample change's page
**Reason**: A change's page lists no sessions, nor does a sample change's.
**Migration**: The Sessions footer lists the sample sessions (see `sessions`' "Sample sessions").
