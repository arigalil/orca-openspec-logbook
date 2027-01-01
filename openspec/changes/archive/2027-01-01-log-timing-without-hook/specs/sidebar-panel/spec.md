# Spec Delta

## ADDED Requirements

### Requirement: Access for logging
In its own storage, the plugin SHALL keep only in which projects logging is on, and since when, and for these how far it has read each session and the changes' files, with the times, counts and names that wait for their line. It SHALL ask Orca to tell it when an agent's status changes, for that logging alone (see `session-timing`), and do nothing on it in a project where logging is off.

#### Scenario: [KJ9c1yffpSVPncGvDAKMVL] What the storage holds
- **GIVEN** the person turned logging on in one project, where a session's turn on a change has ended
- **WHEN** they look at the data that Orca keeps for the plugin
- **THEN** it holds that project, the time of the press, and how far the session and the change's files are read
- **AND** it holds no text of the session or of a file, and the turn's time and tokens are in the change's `timing.jsonl` alone

## MODIFIED Requirements

### Requirement: Requested access
The plugin SHALL ask Orca for five capabilities: reading the person's projects and workspaces, their agents' status and the list of their past sessions, changing workspaces, only to show a session (see `sessions`), and storing its own data. It SHALL run its own code in a separate process to read the focused worktree's `openspec` folder and note, and for the About page (see `about-page`). But for logging times, that code SHALL change no file, and read none but that folder's and the plugin's own.

#### Scenario: [4NoHQ8FGlOezBsgE6vcMAS] Approving the plugin
- **WHEN** Orca asks the person to approve the plugin
- **THEN** the approval says that the plugin runs its own code in a separate process
- **AND** the only capabilities it lists are reading the person's projects and workspaces, reading their agents' status, reading the list of their past sessions, changing workspaces, and storing its own data
- **AND** the only event it lists is a change of an agent's status

#### Scenario: [DPtXGm13lIPjNSHsdmJHB1] Reading the worktree
- **GIVEN** the worktree's changes show, in a project where logging is off
- **WHEN** the panel reads them
- **THEN** no file in the worktree changes
- **AND** no file outside the worktree's `openspec` folder is read

#### Scenario: [EJKPLXjUwhsFlWpE2EmDJI] Checking versions
- **GIVEN** the person has pressed no install or update button
- **WHEN** the plugin checks which versions are installed and which release is the latest
- **THEN** the plugin and the timing hook stay as they are
- **AND** no file in the worktree changes

#### Scenario: [zXcYcU6O7hQYjo3nCci7JS] Reading the note
- **GIVEN** the focused workspace has a note (see `panel-data`)
- **WHEN** the panel reads it
- **THEN** the note stays as it is in Orca, and no file in the worktree changes
- **AND** the approval that Orca asks for lists no capability for it
