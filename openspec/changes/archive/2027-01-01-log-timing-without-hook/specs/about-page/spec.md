# Spec Delta

## ADDED Requirements

### Requirement: Times and costs on the About page
Between the plugin's part and the timing hook's, the About page SHALL have a part "Times and costs", on the plugin's own logging in the focused worktree's project (see `session-timing`). It SHALL say whether that is on there, with a button that turns it on or off, and, while it is off, what the plugin reads and writes once it is on. Where no worktree on this computer is focused, it SHALL say so and have no button.

#### Scenario: [ATOEtVq25K86WtTGrhgEco] Off
- **GIVEN** logging is off in the focused worktree's project
- **WHEN** the About page shows
- **THEN** the part says that it is off in this project, and has a "Turn on" button
- **AND** above the button it says that the plugin then reads the files that Claude Code keeps of its sessions in this project, and writes times, token counts and names, never text, to a `timing.jsonl` in each change's folder

#### Scenario: [bmjdiKCgp7O5oNCZr68M2r] Turning it on
- **GIVEN** the part says that logging is off in this project
- **WHEN** the person presses "Turn on"
- **THEN** the part says that it is on in all worktrees of this project, with a "Turn off" button in place of the other

#### Scenario: [FFlnuXP2sr8xaMhOQlFiVO] Turning it off
- **GIVEN** the part says that logging is on
- **WHEN** the person presses "Turn off"
- **THEN** the part says that it is off in this project, with its "Turn on" button
- **AND** the logs that the project has stay as they are

#### Scenario: [LQW5m7p8KNNjDQqAI1aybQ] No worktree on this computer
- **GIVEN** Orca focuses a worktree on another computer
- **WHEN** the About page shows
- **THEN** the part says to focus a worktree on this computer, and has no button

#### Scenario: [m1nhG6hrOd4IyFV5mmYqth] Next to the hook
- **GIVEN** logging is on, and the timing hook is installed and turned on
- **WHEN** the About page shows
- **THEN** the part says that the hook logs here too, that the panel shows what the hook logs, and where the plugin writes its own lines

## MODIFIED Requirements

### Requirement: The timing hook on the About page
The About page SHALL say what the timing hook does, and show the version that Claude Code has installed for the focused worktree, or why there is none to show: it isn't installed there, it is turned off, or Claude Code wasn't found. While it isn't installed there, the page SHALL say that times and costs don't need it, and what it adds to the plugin's own logging.

#### Scenario: [iej6fLw2oomO6sJmfuf2hY] Installed
- **GIVEN** Claude Code has version 0.4.4 of the hook, turned on
- **WHEN** the About page shows
- **THEN** the hook's part reads "Timing hook" with "v0.4.4" beside it

#### Scenario: [DZNotTRIIXy0GXW5WfWb4X] Not installed
- **GIVEN** Claude Code doesn't have the hook
- **WHEN** the About page shows
- **THEN** the hook's part says that it isn't installed, and that the plugin can log times and costs without it
- **AND** it says that the hook also asks Claude to write each change's goal

#### Scenario: [s5IbXY90gRyqFegTe3jLlq] Installed for another project only
- **GIVEN** the hook is installed for one project, and Orca focuses a worktree of another
- **WHEN** the About page shows
- **THEN** the hook's part says that it isn't installed

#### Scenario: [tT9OBBnoxIByLUCdrMBYBw] Turned off
- **GIVEN** the hook is installed for the person and turned off in Claude Code
- **WHEN** the About page shows
- **THEN** the hook's part shows its version and says that it is turned off
- **AND** it has no button

#### Scenario: [7vt0k9iuKHrZjqFCIDbDkF] Claude Code not found
- **GIVEN** the plugin can't find Claude Code on the person's machine
- **WHEN** the About page shows
- **THEN** the hook's part says so, and shows the command that installs the hook, with no button
