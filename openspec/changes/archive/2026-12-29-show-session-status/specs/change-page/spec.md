# Spec Delta

## ADDED Requirements

### Requirement: Session's status in the progress row
While an open session of the focused worktree is on an active change (see change-list's "The change a session is on"), the change's progress row SHALL start, under its line, with that session's dot and, muted, its status in words, both as on the session's row in the Sessions footer: "working", "needs you" or "idle". Of several sessions, it SHALL be the one that change-list's "Several sessions on one change" names. An archived change's page SHALL show no status.

#### Scenario: [OWTVtcv8Ryy7RcIMqbvLyt] An agent works
- **GIVEN** an active change with 2 of its 11 tasks checked, and an open session on it whose agent works
- **WHEN** its page shows
- **THEN** its progress row starts with a yellow dot and "working", and reads "2/11 · 18%" at the end

#### Scenario: [x5P2SD5fNBHgEC9iAUJZtl] An idle session
- **GIVEN** an open session on an active change whose agent finished its turn an hour ago
- **WHEN** the change's page shows
- **THEN** its progress row starts with a gray dot and "idle"

#### Scenario: [zR3SesnRSxeDnmFXuTjNPL] One works and one waits
- **GIVEN** two open sessions on an active change, one working and one waiting for the person to allow a command
- **WHEN** the change's page shows
- **THEN** its progress row starts with one dot, yellow and pulsing, and "needs you"

#### Scenario: [tnu7cLG2ciR2xcWan0yVXq] A session on another change
- **GIVEN** an open session that worked on "add-about-page" and then started on "add-session-footer", both active
- **WHEN** the page of "add-about-page" shows
- **THEN** its progress row shows no status, though the footer lists that change under the session

#### Scenario: [XU4uiSnHYCiBhCbGAVXsxL] The footer is collapsed
- **GIVEN** a change's progress row starts with a session's status
- **WHEN** the person collapses the Sessions footer
- **THEN** the row still starts with it

#### Scenario: [e7PomskCOYEcX5JyYJD8h8] A change without tasks
- **GIVEN** an active change with a proposal and no tasks, and an open session on it whose agent works
- **WHEN** its page shows
- **THEN** its progress row starts with a yellow dot and "working", with nothing at the end

#### Scenario: [Uz1wXvSL0Y9l19ncut4uuc] An archived change
- **GIVEN** an open session that just archived the change "tidy-up"
- **WHEN** the page of "tidy-up" shows
- **THEN** its progress row starts with its time, and shows no status

#### Scenario: [Q7U9yNoarxKPahN2IlnYUK] Sample changes
- **GIVEN** the sample changes show, one of them with a sample session on it that needs the person
- **WHEN** that change's page shows
- **THEN** its progress row starts with that session's dot and "needs you"

### Requirement: Following a session's status
The status in a change's progress row SHALL change, and go, when the Sessions footer's does (see the `sessions` spec's "Keeping the footer current"), and its dot SHALL pulse in step with the footer's. Once no open session is on the change, the row SHALL start with the change's time and cost again (see "Change time").

#### Scenario: [Ob8CAlIxr5TgivAbsHCLA8] An agent asks for permission
- **GIVEN** a change's page is open, its progress row starting with "working"
- **WHEN** that session's agent asks the person to allow a command
- **THEN** within a second the row starts with "needs you", after a yellow dot that shrinks and grows back, a second each, in step with the footer's

#### Scenario: [VrBlLoNOPIjrQ0s5j9Jnrw] An agent finishes its turn
- **GIVEN** a change's page is open, its progress row starting with "working"
- **WHEN** that session's agent finishes its turn
- **THEN** within a second the row starts with a gray dot, which doesn't move, and "idle"

#### Scenario: [5iVFR3g30MVrFEP1QgTaDn] The session is closed
- **GIVEN** the page of a change with 1 hour 13 minutes of busy time costing $12.35 is open, its progress row starting with the status of the only session on it
- **WHEN** the person closes that session's terminal
- **THEN** within 5 seconds the row starts with "1h 13m · $12"

#### Scenario: [xFV1LyRRMITIQyabX4kouF] The session goes on to another change
- **GIVEN** a change's page is open, its progress row starting with the status of the only session on it
- **WHEN** that session's log goes on in another change
- **THEN** within 5 seconds the row starts with the change's time again

#### Scenario: [Kbyju9m7XU6Y5NnZH4GHkP] A failed read
- **GIVEN** a change's progress row starts with "working"
- **WHEN** the next read of the sessions fails
- **THEN** the row still starts with "working"

### Requirement: Room for a session's status
In a panel 220 px wide or wider, the dot, the status and the count of a change's progress row SHALL show whole, on one line. Nothing else on the page SHALL move as the dot pulses, as the status changes, or as it takes the place of the time and cost or gives it back.

#### Scenario: [3U9yGYUqKgK3wS7DHyPHLp] A narrow panel
- **GIVEN** a panel 220 px wide, and a change with 12 of its 48 tasks checked and a session on it that needs the person
- **WHEN** its page shows
- **THEN** its progress row shows the dot, "needs you" and "12/48 · 25%", none of them shortened

#### Scenario: [Xiu9tEileKAD7TpXlts3h8] The status changes
- **GIVEN** a change's page is open, its progress row starting with "idle"
- **WHEN** the session's agent starts its next turn, and later needs the person
- **THEN** the progress line, the count and everything under them stay where they are
- **AND** the word after the dot starts at the same place each time

## MODIFIED Requirements

### Requirement: Change time
A change's progress row SHALL start, under its line, with the change's time, muted, written as change-list's "Times in words" says, then, when it has a cost (see panel-data's "Costs read with the changes"), a dot and the cost, written as change-list's "Costs in words" says. A change with no time SHALL show neither, its count still at the end. Neither SHALL show while a session's status stands there (see "Session's status in the progress row").

#### Scenario: [iqFa1q8abqBROeI5uCwTlh] Logged work
- **GIVEN** a change with 2 of its 11 tasks checked and 1 hour 13 minutes of busy time, costing $12.35, and no open session on it
- **WHEN** its page shows
- **THEN** its progress row reads "1h 13m · $12" at the start and "2/11 · 18%" at the end
- **AND** "1h 13m · $12" is muted

#### Scenario: [dA4lqZmqdZJDJ0WYsN1739] Short spans of work
- **GIVEN** changes with 37 seconds, 125 seconds and 13 minutes of busy time, whose requests can't be priced
- **WHEN** their pages show
- **THEN** their progress rows start with "1m", "2m" and "13m"

#### Scenario: [F6n4LiGj15IvBsAAWerrla] No log
- **GIVEN** a change with no busy time and a rough span of 3 days
- **WHEN** its page shows
- **THEN** its progress row starts with "~3d"

#### Scenario: [BaMeyj4Z5DhHH7NOuYGi9a] Less than a day
- **GIVEN** a change with no busy time, created and archived on the same day
- **WHEN** its page shows
- **THEN** its progress row starts with "<1d", its archive date in the middle (see "Archive date in the progress row")

#### Scenario: [hD3SHLv1i4FG29LhCfKqUJ] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked and 2 minutes 5 seconds of busy time, costing $0.36
- **WHEN** its page shows
- **THEN** "16 · 100%" and "2m · $0.36" are both muted

#### Scenario: [Z7087zxFcTtZlaRhuO1HL4] No time at all
- **GIVEN** a change with 2 of its 11 tasks checked, no timing log and no creation date
- **WHEN** its page shows
- **THEN** its progress row shows nothing at the start and "2/11 · 18%" at the end

#### Scenario: [5fGQ8eKRT0N9CcypvA5Hue] A session on the change
- **GIVEN** an active change with 2 of its 11 tasks checked and 1 hour 13 minutes of busy time, costing $12.35, and an open session on it whose agent works
- **WHEN** its page shows
- **THEN** its progress row shows neither "1h 13m" nor "$12", and "2/11 · 18%" at the end
- **AND** its dashboard still shows "1h 13m" and "$12" under "Spent" while rows show nothing at their end

### Requirement: Change dashboard
Between its title row and its artifact strip, a change's page SHALL show a dashboard: a row of cells, each a muted heading over a larger value, then its progress row. An active change's cells are "Spent", "Tasks" and, while it has an unchecked task, "Next"; an archived one's are "Spent", "Archived" and "Tasks". Its cells SHALL be equally wide, and a text too long for its cell SHALL end in an ellipsis. Once a reload no longer finds the change, no dashboard SHALL show.

#### Scenario: [HdgZCWks3t85XnANVcnfU4] A change under way
- **GIVEN** an active change with 2 of its 11 tasks checked, the first unchecked one being 2.1, and 1 hour 13 minutes of busy time costing $12.35, no open session is on it, and rows show nothing at their end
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

### Requirement: Change progress row
A change's dashboard SHALL end with a progress row: a progress line as wide as the artifact strip (see "Progress line in parts"), with "<count> · <percent>%" under its right end, muted: the change's count as `<checked>/<total>`, or `<total>` once all are checked, and the share of its tasks alone that are checked, in whole percent, 0 only for none and 100 only for all. A change without tasks SHALL show nothing there, and no progress row at all if its artifacts aren't known.

#### Scenario: [HyGu70piZH4v1zN6qGUkHX] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard ends with a progress row, its line followed by "2/11 · 18%" under the line's right end
- **AND** "2/11 · 18%" is muted

#### Scenario: [OXt1lqO1rU2tOmp13LRMe8] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** its page shows
- **THEN** the progress row shows a full line and reads "16 · 100%"
- **AND** "16 · 100%" is muted

#### Scenario: [lJvILkT5ubOgkz2F5W2ZOH] A share that rounds to an end
- **GIVEN** a change with 1 of its 300 tasks checked, and another with 299 of its 300 tasks checked
- **WHEN** their pages show
- **THEN** their progress rows read "1/300 · 1%" and "299/300 · 99%"

#### Scenario: [fdVJbR2Vn7sjNEKVb0JM32] A change without tasks
- **GIVEN** an active change with no tasks, no timing log and no open session on it, created today, whose proposal is done
- **WHEN** its page shows
- **THEN** its dashboard ends with a progress row, with "<1d" under its line's left end and nothing under its right end

#### Scenario: [RJRtzgQjcYTxDLqJJuZUzn] Nothing checked
- **GIVEN** a change whose proposal, specs and design are done, with 0 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its progress row reads "0/11 · 0%" at the end, under a line whose first three parts are full

#### Scenario: [p544dTXUvyQzLGz7wgxbBg] Without tasks on another schema
- **GIVEN** a change on a schema other than spec-driven, with no tasks
- **WHEN** its page shows
- **THEN** its dashboard has no progress row
