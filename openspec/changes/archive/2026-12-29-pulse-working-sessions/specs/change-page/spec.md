# Spec Delta

## MODIFIED Requirements

### Requirement: Session's status in the progress row
While an open session of the focused worktree is on an active change (see change-list's "The change a session is on"), the change's progress row SHALL start, under its line, with that session's dot and, muted, its status in words, both as on the session's row in the Sessions footer: "working", "needs you" or "idle". Of several sessions, it SHALL be the one that change-list's "Several sessions on one change" names. An archived change's page SHALL show no status.

#### Scenario: [OWTVtcv8Ryy7RcIMqbvLyt] An agent works
- **GIVEN** an active change with 2 of its 11 tasks checked, and an open session on it whose agent works
- **WHEN** its page shows
- **THEN** its progress row starts with a yellow dot that pulses and "working", and reads "2/11 · 18%" at the end

#### Scenario: [x5P2SD5fNBHgEC9iAUJZtl] An idle session
- **GIVEN** an open session on an active change whose agent finished its turn an hour ago
- **WHEN** the change's page shows
- **THEN** its progress row starts with a gray dot and "idle"

#### Scenario: [zR3SesnRSxeDnmFXuTjNPL] One works and one waits
- **GIVEN** two open sessions on an active change, one working and one waiting for the person to allow a command
- **WHEN** the change's page shows
- **THEN** its progress row starts with one dot, yellow and blinking, and "needs you"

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
The status in a change's progress row SHALL change, and go, when the Sessions footer's does (see the `sessions` spec's "Keeping the footer current"), and its dot SHALL pulse or blink in step with the footer's. Once no open session is on the change, the row SHALL start with the change's time and cost again (see "Change time").

#### Scenario: [Ob8CAlIxr5TgivAbsHCLA8] An agent asks for permission
- **GIVEN** a change's page is open, its progress row starting with "working"
- **WHEN** that session's agent asks the person to allow a command
- **THEN** within a second the row starts with "needs you", after a yellow dot that blinks, a second there and a second out, in step with the footer's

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
In a panel 220 px wide or wider, the dot, the status and the count of a change's progress row SHALL show whole, on one line. Nothing else on the page SHALL move as the dot pulses or blinks, as the status changes, or as it takes the place of the time and cost or gives it back.

#### Scenario: [3U9yGYUqKgK3wS7DHyPHLp] A narrow panel
- **GIVEN** a panel 220 px wide, and a change with 12 of its 48 tasks checked and a session on it that needs the person
- **WHEN** its page shows
- **THEN** its progress row shows the dot, "needs you" and "12/48 · 25%", none of them shortened

#### Scenario: [Xiu9tEileKAD7TpXlts3h8] The status changes
- **GIVEN** a change's page is open, its progress row starting with "idle"
- **WHEN** the session's agent starts its next turn, and later needs the person
- **THEN** the progress line, the count and everything under them stay where they are
- **AND** the word after the dot starts at the same place each time
