# Spec Delta

## MODIFIED Requirements

### Requirement: Changes of a session
Under a session's row, the footer SHALL show a row for each change whose timing log has a line of that session, the one it logged on last first. The row SHALL show the change's name, without the date an archived one's folder starts with, then its task count and progress line as the lists show them, or "archived", muted, for an archived change. It SHALL start with a muted bullet.

#### Scenario: [PeH8dN0b2aDQL4XB336ZrB] A change in progress
- **GIVEN** a session that ticked 4 of the 12 tasks of "add-session-footer"
- **WHEN** the footer shows
- **THEN** a row under the session reads "add-session-footer" and ends with "4/12" and its progress line

#### Scenario: [qBDAlpsAlHAHnUqNuLgQgh] Two changes
- **GIVEN** a session that archived "add-about-page" and then started "add-session-footer"
- **WHEN** the footer shows
- **THEN** the rows under the session read "add-session-footer", with its count, then "add-about-page", with "archived"

#### Scenario: [Rmx3dMVbrC5i5k6FWX5S9i] A change just created
- **GIVEN** a session that explored an idea and worked on no change yet
- **WHEN** its agent creates the change "add-session-footer"
- **THEN** within 5 seconds a row under the session reads "add-session-footer"

#### Scenario: [fhOuGshv9wLV2EcHrDIVt6] Without the timing hook
- **GIVEN** nothing logs times in the worktree's project, neither the plugin nor the timing hook, or the session is with an agent other than Claude Code
- **WHEN** the footer shows
- **THEN** the session's row shows with its title and status, and no change under it

### Requirement: What is read of a session
For the footer, the plugin SHALL read of a session only what Orca lists of it: its title, agent, status, id and times. It SHALL ask Orca for the sessions of the focused worktree alone, also while a change's page shows. It SHALL read a session's messages only to log times where the person turned that on (see `session-timing`). What it reads SHALL stay on the person's machine, and the plugin SHALL write none of it to a file of the project but that log's lines.

#### Scenario: [VSG8baAn62mlPmpMvEfiI8] A session's messages
- **GIVEN** a session in the focused worktree with a long conversation, in a project where logging is off
- **WHEN** the panel reads the worktree's sessions
- **THEN** no file outside the worktree's `openspec` folder is read, the session's saved transcript included
- **AND** no file in the worktree changes

#### Scenario: [6nV610qh6E2ffVxqYbrp55] Sessions of other projects
- **GIVEN** the page of a change shows, and there are sessions in other projects, and one in another worktree that worked on that change
- **WHEN** the panel reads the sessions
- **THEN** the panel shows none of those sessions, and is sent none of their titles
