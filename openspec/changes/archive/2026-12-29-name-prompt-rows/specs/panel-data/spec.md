# Spec Delta

## MODIFIED Requirements

### Requirement: A change's events
A change's events SHALL be the lines of its timing log, the latest first, each with its time and what it records: a prompt, with the command or the background job that its line names, the start of a phase, a document of the change created or edited, a task ticked or unticked, the end of a turn, or the change archived. Of two lines at one time, the one written later SHALL come first. Lines that record the same thing again SHALL each be an event.

#### Scenario: [bGjI6xDzUeDCI0YKTUf2Ae] A turn that starts a phase
- **GIVEN** a change whose log's first two lines, a prompt and the start of explore, have the same time
- **WHEN** its events are read
- **THEN** the last two are the start of explore and then the prompt

#### Scenario: [joHBD3DQsIeZJ1T106Dnyk] Lines rebuilt from a transcript
- **GIVEN** a change whose log holds lines added later from a session's transcript, between those the hook wrote
- **WHEN** its events are read
- **THEN** they stand among the others by their times

#### Scenario: [NssRxeDkI10WM7gQEuTj3A] A line the panel can't use
- **GIVEN** a change whose log holds a line that isn't JSON, a ticked task without a number and a line of a kind the panel doesn't know
- **WHEN** its events are read
- **THEN** none of the three is an event, and all the other lines are

#### Scenario: [qTwxt7eWokTfdQn9b6mnyh] What started a turn
- **GIVEN** a change whose log holds a prompt that names `code-review`, one that names a background job and one that names neither
- **WHEN** its events are read
- **THEN** the first prompt comes with the command's name, the second with the background job, and the third with neither

### Requirement: Sample changes' events
Every sample change with a busy time, active or archived, SHALL have events of its own, which show without reading the worktree and agree with its time tree: they start the same phases, and hold the same documents and the same ticked tasks. Among them SHALL be one of each kind that an Events view can show.

#### Scenario: [mfpk4X3z4HscvBnSeFMhgp] A sample change's events
- **GIVEN** the sample changes show, and the sample change "show-change-time" has a busy time
- **WHEN** the person shows its Events view
- **THEN** its events show at once, and the panel reads nothing from the worktree

#### Scenario: [5RvSySuMqyNiPSHxP5QmNl] Every look
- **WHEN** the person looks through the sample changes' events
- **THEN** they hold plain prompts, commands, a background job's end, ends of turns, phases, documents created and edited, tasks ticked and one unticked, and an archive
