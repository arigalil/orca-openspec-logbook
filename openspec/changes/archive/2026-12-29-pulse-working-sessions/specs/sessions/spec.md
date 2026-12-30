# Spec Delta

## MODIFIED Requirements

### Requirement: Footer heading
The footer's heading SHALL read "Sessions" and end with the marks of the open sessions, the same as on their rows and in their order. It SHALL show the first six at most, and count the others after them, as "+2". The last mark SHALL stand over the middle of the buttons that end the open sessions' rows, while a count SHALL end at the right edge, as that of "Earlier" does. It SHALL be the same while the footer is collapsed. Without an open session it SHALL read "Sessions" alone.

#### Scenario: [SESSION-010] A session waits for an answer
- **GIVEN** two open sessions, one working and one waiting for the person to allow a command
- **WHEN** the footer shows
- **THEN** its heading ends with two yellow dots, of which the first blinks and the second pulses

#### Scenario: [SESSION-011] More sessions than marks
- **GIVEN** eight open sessions, none of which needs the person
- **WHEN** the footer shows
- **THEN** its heading ends with the marks of the first six and "+2"

#### Scenario: [SESSION-012] Marks over the buttons
- **GIVEN** two open sessions
- **WHEN** the footer shows
- **THEN** the heading's last mark and the buttons at the end of both rows are centered on one vertical line

#### Scenario: [SESSION-013] Only earlier sessions
- **GIVEN** no session is open, and a closed one worked on a change
- **WHEN** the footer shows
- **THEN** its heading reads "Sessions" alone

### Requirement: Status of an open session
An open session's row SHALL start with a mark and end with its status in words: "working" with a yellow dot that pulses while its agent works, "needs you" with a yellow dot that blinks while it waits for the person, and "idle" with a gray dot that stays still once it is done with its turn. All three dots SHALL be filled and of the same size, the pulsing one at its largest (see "Pulsing mark" and "Blinking mark").

#### Scenario: [SESSION-017] An agent finishes its turn
- **GIVEN** a session whose row ends with "working"
- **WHEN** its agent finishes its turn
- **THEN** the row ends with "idle", after a filled gray dot, as large as the yellow one was at its largest

#### Scenario: [SESSION-018] An agent asks for permission
- **GIVEN** a session whose row ends with "working"
- **WHEN** its agent asks the person to allow a command
- **THEN** the row ends with "needs you", after a yellow dot that blinks

#### Scenario: [SESSION-019] Three sessions in the heading
- **GIVEN** three open sessions, one that needs the person, one working and one idle
- **WHEN** the footer shows
- **THEN** its heading ends with a yellow dot that blinks, a yellow one that pulses and a gray one that stays still, their middles evenly spaced on one line

#### Scenario: [SESSION-020] Light and dark
- **GIVEN** a session that needs the person and one whose agent works
- **WHEN** Orca switches between its light theme and its dark one
- **THEN** both dots take the yellow that the task counts of unfinished changes have in that theme

### Requirement: Pulsing mark
While an open session's agent works, its yellow mark SHALL pulse, on its row and in the heading alike: the full dot for a second, then a smaller one around the same middle for the next. It SHALL never go out. Nothing around it SHALL move meanwhile. It SHALL stop as soon as the panel learns that the agent no longer works. The marks of idle sessions SHALL stay as they are.

#### Scenario: [SESSION-021] A session waits
- **GIVEN** two open sessions, one waiting for the person and one whose agent works
- **WHEN** a few seconds pass
- **THEN** only the second one's mark pulses, and the first one's blinks in step with it: it is out while the other is small

#### Scenario: [SESSION-022] The person answers
- **GIVEN** a session's mark blinks
- **WHEN** the person answers and its agent works on
- **THEN** its mark pulses in the same place, and no longer goes out

#### Scenario: [SESSION-023] A session works
- **GIVEN** the footer is collapsed, and an open session's agent works
- **WHEN** a few seconds pass
- **THEN** its mark in the heading, a filled yellow dot, shrinks and grows back, a second each
- **AND** it shows at every moment

#### Scenario: [SESSION-024] The agent is done
- **GIVEN** a session whose mark is a yellow dot that pulses
- **WHEN** its agent finishes its turn
- **THEN** its mark is a gray dot that stays still, as large as the yellow one at its largest and around the same middle
- **AND** its title stays where it starts

#### Scenario: [SESSION-025] Only idle sessions
- **GIVEN** open sessions, all of them idle
- **WHEN** a few seconds pass
- **THEN** no mark in the panel moves

## ADDED Requirements

### Requirement: Blinking mark
While an open session needs the person, its yellow mark SHALL blink, on its row and in the heading alike: the full dot for a second, then nothing in its place for the next. Nothing around it SHALL move meanwhile. It SHALL stop as soon as the panel learns that the session no longer needs the person.

#### Scenario: [SESSION-026] The footer is collapsed
- **GIVEN** the footer is collapsed, and an open session waits for the person to allow a command
- **WHEN** a few seconds pass
- **THEN** its mark in the heading, a filled yellow dot, goes out and comes back, a second each
- **AND** the marks beside it stay in their places

#### Scenario: [SESSION-027] An agent asks for permission
- **GIVEN** a session whose mark pulses
- **WHEN** its agent asks the person to allow a command
- **THEN** its mark blinks from then on, in the same place
- **AND** its title stays where it starts
