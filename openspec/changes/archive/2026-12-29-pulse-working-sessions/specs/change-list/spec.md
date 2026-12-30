# Spec Delta

## MODIFIED Requirements

### Requirement: Session's dot on a change's row
While an open session of the focused worktree is on an active change, that change's row on the Active tab SHALL show the session's dot: the one that starts its row in the Sessions footer, yellow or gray, and pulsing or blinking in step with it. The dot SHALL show whether or not the footer is collapsed, and SHALL change and go when the footer's does. An archived change's row SHALL show none.

#### Scenario: [pNBUQhBvaWkzOSGHctaAc2] An agent works
- **GIVEN** the Active tab lists "add-session-footer" and "tidy-up", and an open session whose agent works is on "add-session-footer"
- **WHEN** a few seconds pass
- **THEN** the row of "add-session-footer" shows a yellow dot that shrinks and grows back, a second each, in step with the session's in the footer
- **AND** the row of "tidy-up" shows none

#### Scenario: [onZcWaVP0pLwU74iqqQu8E] An agent asks for permission
- **GIVEN** a change's row shows a yellow dot that pulses
- **WHEN** that session's agent asks the person to allow a command
- **THEN** within a second the row's dot blinks, a second there and a second out, in step with the session's in the footer

#### Scenario: [AZuBZDIUlKU4NcMYoiIijY] An agent finishes its turn
- **GIVEN** a change's row shows a yellow dot that pulses
- **WHEN** that session's agent finishes its turn
- **THEN** within a second the row shows a gray dot, as large as the yellow one at its largest, which doesn't move

#### Scenario: [DywVz6Nuop4wsX5KiawDm6] The footer is collapsed
- **GIVEN** a change's row shows a session's dot
- **WHEN** the person collapses the Sessions footer
- **THEN** the row still shows the dot

#### Scenario: [m3vrjjTkjKRIfY7kd6oIs2] The session is closed
- **GIVEN** a change's row shows the dot of the only session on it
- **WHEN** the person closes that session's terminal
- **THEN** within 5 seconds the row shows no dot

#### Scenario: [TeqU5rwKxtWdEIaYWSd633] Another worktree focused
- **GIVEN** a change's row shows a session's dot
- **WHEN** Orca focuses another worktree
- **THEN** no row shows a dot until the sessions of that worktree are read

#### Scenario: [t5PZhGwNsIQo2WX7gdhLNO] The Archived tab
- **GIVEN** an open session just archived the change "tidy-up"
- **WHEN** the person shows the Archived tab
- **THEN** the row of "tidy-up" shows no dot

#### Scenario: [8BHhgPhTz4lTA3ifzmzGEX] Sample changes
- **WHEN** the sample changes show
- **THEN** the dots of the sample sessions stand on the rows of the sample changes they are on

### Requirement: Several sessions on one change
With several open sessions on one change, its row SHALL show one dot: that of a session that needs the person, or without one, of a session whose agent works, or else of an idle one.

#### Scenario: [jXailZTqV8PXbB6loEEkpj] One works and one waits
- **GIVEN** two open sessions on "add-session-footer", one working and one waiting for the person to allow a command
- **WHEN** the Active tab shows
- **THEN** its row shows one dot, yellow and blinking

#### Scenario: [QJOqWG0MuFSk3r99IVQ9T2] The person answers
- **GIVEN** that blinking dot
- **WHEN** the person answers and that session's agent works on
- **THEN** the row's dot pulses, and no longer goes out

### Requirement: Place of a session's dot
The dot SHALL stand right after the change's name. Names SHALL start at the same place with a dot and without one. A name too long for its row SHALL end in an ellipsis before the dot, and the dot, the amount, the count and its progress line SHALL keep their full width. Nothing in the row SHALL move as the dot pulses or blinks, or as its session's status changes.

#### Scenario: [1EXgpe08Q006QoGts8Cxi7] A short name
- **GIVEN** two changes, one with a session on it, whose names fit in their rows
- **WHEN** the Active tab shows
- **THEN** both names start at the same place, and the dot stands right after the name it belongs to
- **AND** both counts' progress lines still line up at the right edge

#### Scenario: [su62VakhoUNyh7vDJ4Iv0u] A long name in a narrow panel
- **GIVEN** a panel 220 px wide, and a session on a change whose name is longer than its row has room for
- **WHEN** the Active tab shows
- **THEN** the name ends in an ellipsis, then come the dot and the change's whole count with its progress line

#### Scenario: [7P11FKeds7xqKYiQaG7bOt] From one status to the next
- **GIVEN** a change whose name ends in an ellipsis before a session's dot
- **WHEN** the session's agent finishes its turn, and later starts its next one
- **THEN** the name is shortened at the same place throughout
