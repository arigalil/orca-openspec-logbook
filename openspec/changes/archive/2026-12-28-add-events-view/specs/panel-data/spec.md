# Spec Delta

## ADDED Requirements

### Requirement: A change's events
A change's events SHALL be the lines of its timing log, the latest first, each with its time and what it records: a prompt, the start of a phase, a document of the change created or edited, a task ticked or unticked, the end of a turn, or the change archived. Of two lines at one time, the one written later SHALL come first. Lines that record the same thing again SHALL each be an event.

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

### Requirement: Reading one change's events
The panel SHALL read a change's events on their own, from the timing log in that change's folder of the focused worktree, active or archived, reading no other folder. A change the worktree doesn't hold, or one without a log, SHALL read as having no log, and its Events view SHALL show "No timing log.", muted.

#### Scenario: [60dzIwunJNRwxv4wjzYxVa] An archived change
- **GIVEN** the archived change `2026-12-20-add-change-views` with a timing log
- **WHEN** its events are read
- **THEN** they come from `openspec/changes/archive/2026-12-20-add-change-views/timing.jsonl`

#### Scenario: [3wt6UwonStLiVuB83BVCjZ] A name outside the changes
- **GIVEN** a request for the events of a change named `../specs`
- **WHEN** it is read
- **THEN** it reads as having no log, and no file outside the changes' folders is read

#### Scenario: [TGK278biWUl2qzMuOdSdab] Another worktree's answer
- **GIVEN** a change's Events view shows for the worktree "show-actual-changes", and a read of its events is running
- **WHEN** Orca focuses "main" and the read is answered for "main" before the panel learns of the focus
- **THEN** the view still shows the events of "show-actual-changes"

### Requirement: Number of a change's events
Where a log holds more events than Orca passes on to the panel at once, the panel SHALL get the latest ones and the number of the others, which count among those that its Events view says aren't shown. Their times SHALL count from the log's first line all the same.

#### Scenario: [mctgCFUAcruRE8QEb7RYGr] A log of 20,000 lines
- **GIVEN** a change whose log ticks 20,000 tasks
- **WHEN** its Events view shows
- **THEN** its latest events show, and the line under them counts all the others of the 20,000

### Requirement: Sample changes' events
Every sample change with a busy time, active or archived, SHALL have events of its own, which show without reading the worktree and agree with its time tree: they start the same phases, and hold the same documents and the same ticked tasks. Among them SHALL be one of each kind that an Events view can show.

#### Scenario: [mfpk4X3z4HscvBnSeFMhgp] A sample change's events
- **GIVEN** the sample changes show, and the sample change "show-change-time" has a busy time
- **WHEN** the person shows its Events view
- **THEN** its events show at once, and the panel reads nothing from the worktree

#### Scenario: [5RvSySuMqyNiPSHxP5QmNl] Every look
- **WHEN** the person looks through the sample changes' events
- **THEN** they hold prompts, ends of turns, phases, documents created and edited, tasks ticked and one unticked, and an archive
