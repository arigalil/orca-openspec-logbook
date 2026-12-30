# Spec Delta

## MODIFIED Requirements

### Requirement: What is read of a session
Of a session, the plugin SHALL read only what Orca lists of it: its title, agent, status, id and times. It SHALL ask Orca for the sessions of the focused worktree alone, also while a change's page shows. It SHALL never read a session's messages. What it reads SHALL stay on the person's machine, and the plugin SHALL write none of it to a file of the project.

#### Scenario: [VSG8baAn62mlPmpMvEfiI8] A session's messages
- **GIVEN** a session in the focused worktree with a long conversation
- **WHEN** the panel reads the worktree's sessions
- **THEN** no file outside the worktree's `openspec` folder is read, the session's saved transcript included
- **AND** no file in the worktree changes

#### Scenario: [6nV610qh6E2ffVxqYbrp55] Sessions of other projects
- **GIVEN** the page of a change shows, and there are sessions in other projects, and one in another worktree that worked on that change
- **WHEN** the panel reads the sessions
- **THEN** the panel shows none of those sessions, and is sent none of their titles

## REMOVED Requirements

### Requirement: Sessions of a change
**Reason**: Only the list of sessions on a change's page showed them.
**Migration**: None in the panel: a change's timing log still holds each session's lines. The changes that a session worked on still show in the Sessions footer (see "Changes of a session").
