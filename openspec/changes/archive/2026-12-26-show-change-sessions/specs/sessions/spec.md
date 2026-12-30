# Spec Delta

## ADDED Requirements

### Requirement: Sessions of a change
A change's sessions SHALL be all those whose timed lines its timing log holds, in whichever worktree or on whichever machine they ran, and whether or not they are still open. Each SHALL have the working time of its own lines (see `panel-data`'s "A change's busy time"), the price of the requests these record, where every one can be priced, and the time of its last line. The sessions' times SHALL add up to the change's busy time. A change without a timing log SHALL have no sessions.

#### Scenario: [bOkW8RCsa5TxiWSbjD9Iic] Two sessions on one change
- **GIVEN** a change whose log holds lines of one session that record 75 minutes, and lines of another that record 20 seconds
- **WHEN** the worktree's changes are read
- **THEN** the change has both sessions, one with 75 minutes and one with 20 seconds
- **AND** its busy time is 75 minutes and 20 seconds

#### Scenario: [U3briDFiCR88rlqsnHF5tY] One session on two changes
- **GIVEN** a session that spent 40 minutes on "add-about-page" and then 10 on "add-session-footer"
- **WHEN** the worktree's changes are read
- **THEN** the session has 40 minutes on "add-about-page" and 10 on "add-session-footer"

#### Scenario: [3O80c4unp4pv87bOdJGnXV] A change merged from another worktree
- **GIVEN** an archived change whose log names one session, which ran in a worktree that was removed since
- **WHEN** the worktree's changes are read
- **THEN** the change has that session, with its time

#### Scenario: [WcIdTuoRflP4NZeYquQpNo] A request that can't be priced
- **GIVEN** a change's log in which one session made a request in fast mode, and another only requests that can be priced
- **WHEN** the worktree's changes are read
- **THEN** the first session has a time and no cost, and the second has both

#### Scenario: [iLyX8BFUYNFzGrAjztPgfU] No log
- **GIVEN** a change without a timing log
- **WHEN** the worktree's changes are read
- **THEN** the change has no sessions

## MODIFIED Requirements

### Requirement: What is read of a session
Of a session, the plugin SHALL read only what Orca lists of it: its title, agent, status, id and times. For the change whose page shows, it SHALL look among the sessions of every worktree on the person's machine, but show only those that the change's timing log names. It SHALL never read a session's messages. What it reads SHALL stay on the person's machine, and the plugin SHALL write none of it to a file of the project.

#### Scenario: [VSG8baAn62mlPmpMvEfiI8] A session's messages
- **GIVEN** a session in the focused worktree with a long conversation
- **WHEN** the panel reads the worktree's sessions
- **THEN** no file outside the worktree's `openspec` folder is read, the session's saved transcript included
- **AND** no file in the worktree changes

#### Scenario: [6nV610qh6E2ffVxqYbrp55] Sessions of other projects
- **GIVEN** the page of a change shows, and Orca lists sessions of other projects, none of which the change's log names
- **WHEN** the panel reads the sessions
- **THEN** the panel shows none of those sessions, and is sent none of their titles
