# session-timing Specification

## Purpose
How the Orca plugin itself logs what Claude Code spends on each OpenSpec change, with nothing installed in Claude Code: in which projects, for which sessions and on which change, what a line holds, and how this goes with the timing hook, which logs the same (see `timing-log`).

## Requirements

### Requirement: Logging with the Orca plugin alone
Where logging is on (see "Turned on for each project"), the plugin SHALL itself write what Claude Code spends on each active change to that change's `timing.jsonl`, in the format of the timing hook's log, with nothing installed in Claude Code. It SHALL do so for sessions in Orca's terminals and in Orca's own chat, in all worktrees of the project that Orca has on this computer, also while the panel is closed.

#### Scenario: [bwFDPwKDsjzlaLhACFVTB1] A task ticked in a terminal
- **GIVEN** logging is on, the timing hook isn't installed, and a session in one of Orca's terminals applies "add-notes"
- **WHEN** it ticks task 1.1
- **THEN** the log of "add-notes" has the turn's prompt, the start of the apply phase and the tick, once each, with the working time and the tokens up to there
- **AND** the change's page shows that time and its cost

#### Scenario: [1hefZKQVCeKKwV2c050JDw] In Orca's own chat
- **GIVEN** logging is on, and a session in Orca's own chat works on "add-notes"
- **WHEN** it writes `design.md` and its turn ends
- **THEN** the log has the turn's prompt, the document and the turn's end, which add up to the time and the tokens of the whole turn

#### Scenario: [GQMMDNcOT3DhPoSr3j6Lvo] The panel closed
- **GIVEN** logging is on in a project, the panel is closed, and Orca shows another project
- **WHEN** a session ticks a task in a worktree of the first one
- **THEN** the tick is in the change's log before the panel opens again

#### Scenario: [dh4rEkv7lsU3QNdM1ooCef] Before the first edit
- **GIVEN** logging is on
- **WHEN** the person sends `/openspec-apply-change add-notes` to a session
- **THEN** the log has the turn's prompt and the start of the apply phase before the session changes a file
- **AND** the Sessions footer lists the session under "add-notes"

### Requirement: Turned on for each project
Logging SHALL be off in every project until the person turns it on there (see about-page's "Times and costs on the About page"). Their choice SHALL hold for all worktrees of that project, those made later too, and stay until they change it, also after Orca restarts.

#### Scenario: [2CZAsznAuhslFnOPf2r3RM] A worktree made later
- **GIVEN** the person turned logging on in one worktree of a project, and Orca has restarted since
- **WHEN** they make another worktree of it, and a session there works on a change
- **THEN** that work is logged, with no other press

#### Scenario: [rcrRx7FxdJaevrGuHf0rSY] Another project
- **GIVEN** logging is on in one project alone
- **WHEN** a session works on a change of another one
- **THEN** no log is written there

### Requirement: While logging is off
While logging is off in a project, the plugin SHALL read no session's file for it and write no file in it. A turn that began before logging was turned on SHALL not be logged, then or later.

#### Scenario: [ABSIIDuUBKH7fFMGR8opAx] Before the first press
- **GIVEN** the person installed the plugin and never turned logging on
- **WHEN** a session works on a change
- **THEN** the plugin opens none of Claude Code's files, and changes none of the project's

#### Scenario: [SwrmzkSLKeaHxk4gTMTO9P] Turned on in the middle of a turn
- **GIVEN** a session has worked on "add-notes" for 10 minutes in its turn
- **WHEN** the person turns logging on, and sends the next prompt once that turn is over
- **THEN** the log starts with that prompt, and holds none of the 10 minutes

#### Scenario: [kfN6cb9OiC5Ra2t1ybIrT1] Turned off
- **GIVEN** logging is on, and "add-notes" has a log
- **WHEN** the person turns logging off, and a session goes on with the change
- **THEN** the log stays as it is, and the panel still shows its time and cost

### Requirement: The change that a session works on
A session's lines SHALL go to the change that this session works on, whatever others do: the one that it last named to an OpenSpec skill or in a command that works on a change, made, or changed a file of, until that one is archived. A look at another change SHALL leave it where it is. A session that works on no change SHALL not be logged, but for what waits for one (see "Exploring before there is a change").

#### Scenario: [GxK3u7uygFrCuMgtIoPh6x] A look at another change
- **GIVEN** a session that applies "add-notes"
- **WHEN** it reads the files of "fix-footer" and runs `openspec status --change fix-footer`, and its turn ends
- **THEN** the turn's end and all its time are in the log of "add-notes", and that of "fix-footer" gets no line

#### Scenario: [l1tY4rjAOEXhtOzjKKKZJ3] A chat about something else
- **GIVEN** the person sent `/clear` to a session that worked on "add-notes"
- **WHEN** they ask it something that concerns no change
- **THEN** no log gets a line for it

### Requirement: A turn on two changes
When a session goes on to another change in the middle of a turn, its time and tokens up to there SHALL stay with the first change, whose log ends the turn there. The other change's log SHALL start its part of the turn with a prompt of its own. Where the turn did nothing on the first change yet, all of it SHALL count on the other.

#### Scenario: [L4HfrsZZLGITPyNKlYg9Ah] A new change in the middle of a turn
- **GIVEN** a session worked on "add-notes" for 6 minutes of its turn
- **WHEN** it then makes the change "fix-footer", works on that for 4 minutes and ends its turn
- **THEN** the turn counts 6 minutes in the log of "add-notes" and 4 in that of "fix-footer", each with a prompt and an end

### Requirement: Exploring before there is a change
What a session spends from the start of its first OpenSpec phase on, while it works on no change, SHALL wait for the change that it goes on to, and then be in that change's log with the times at which it happened.

#### Scenario: [tKeyfqGshbPFINwr5XgoZP] Explored, then proposed
- **GIVEN** a session spent 12 minutes on `/openspec-explore`, before there was a change for it
- **WHEN** it makes "add-notes" with `/openspec-propose`
- **THEN** the log of "add-notes" has the explore phase with its 12 minutes, ahead of the propose phase

### Requirement: Which session made an edit
A task ticked or unticked, a document created or edited, and an archive SHALL be logged for the session that was running a call, or had a subagent at work, when the file was saved, and only on the change that this session works on. How the edit was made SHALL not matter. An edit that no such session can have made, as one by hand while all of them were at rest, SHALL not be logged, then or later.

#### Scenario: [XH3fBADSVf7jv3ruDKQpXB] Ticked by a script
- **GIVEN** a session that applies "add-notes"
- **WHEN** it runs a script that ticks tasks 1.1 to 1.3, in a command that names neither the tasks nor the change
- **THEN** the log has the three ticks

#### Scenario: [xfoNEQMN2E40kTQFSh03c4] Two sessions at once
- **GIVEN** two sessions in one worktree, each applying a change of its own, with calls that run at the same time
- **WHEN** the call of one ticks a task of its change
- **THEN** that change's log has the tick, for that session, and the other change's log has none

#### Scenario: [4D6xU62g791GTL7GoBbpHw] Ticked by hand
- **GIVEN** the person ticked task 1.2 of "add-notes" in an editor while no session ran a call
- **WHEN** a session that applies the change ticks task 1.3
- **THEN** the log has the tick of task 1.3 and none of task 1.2

#### Scenario: [PLwOjKTEUaYCeeBrFwkDdX] Ticked by a subagent
- **GIVEN** a session that applies "add-notes" started a subagent in the background, and its own turn is over
- **WHEN** the subagent ticks task 1.4
- **THEN** the log has the tick, for that session

### Requirement: Working time
Each line SHALL record the time that Claude Code worked for its session since the session's line before. The time in which it waited for the person SHALL not count: for a prompt, for an approval, or for the answer to a question. Nor SHALL the time after a turn's end in which only a subagent goes on in the background.

#### Scenario: [5HlBjWvQX6ABCyP1a3JHmF] A wait for an approval
- **GIVEN** a session asks to run a command that ticks a task
- **WHEN** the person approves it 10 minutes later, and the command then runs for 1 minute
- **THEN** the tick's line counts that minute and none of the 10

#### Scenario: [dvjSUZB9xzd6vIOxOW5iQQ] A question
- **GIVEN** a session on "add-notes" asks the person a question, which they answer after 5 minutes
- **WHEN** it goes on for 2 minutes and its turn ends
- **THEN** the turn counts those 2 minutes and none of the 5

#### Scenario: [5QvC32gqbEmlA51pPfdpjy] A subagent that goes on after the turn
- **GIVEN** a session on "add-notes" whose turn ended with a subagent still at work in the background
- **WHEN** the subagent goes on for 10 minutes, and Claude Code then works on its report for 1 minute
- **THEN** the log counts that minute and none of the 10

### Requirement: Tokens
Each line SHALL record the tokens of the requests that its session made since the session's line before, by model, effort and speed. A request SHALL count once, however many entries it has in the session's file. The requests of subagents SHALL not count, as in the hook's log.

#### Scenario: [StZZD1FV5kw7BVnykKrcJ4] A subagent
- **GIVEN** a turn that has a subagent work for 8 minutes
- **WHEN** the turn ends
- **THEN** its lines count those 8 minutes, and the tokens of the main conversation alone

### Requirement: Copied sessions
Where a session starts as a copy of another one, what it holds of that one SHALL not count again.

#### Scenario: [P6ZEM4T3mYjW9VCJfWdM7w] A session branched off
- **GIVEN** a session with 20 minutes in the log of "add-notes"
- **WHEN** the person branches off a copy of it, which works on the change for 3 minutes more
- **THEN** the log gains 3 minutes

### Requirement: What began a turn
A prompt's line SHALL name the command that the person typed to start the turn, by its whole name, or say that a background job that ended did. The line of any other prompt SHALL say neither.

#### Scenario: [jVLAVfYpIwWpFnWrSuwjP5] A command
- **WHEN** the person sends `/code-review high` to a session on "add-notes"
- **THEN** the change's Events view shows that turn's prompt as "/code-review"

#### Scenario: [NzGDrCLTNhOnw3nyX25Ql8] A background job
- **GIVEN** a session on "add-notes" that left a command running in the background
- **WHEN** that command ends, and Claude Code starts a turn for it
- **THEN** the Events view shows that turn's prompt as "Background job ended"

### Requirement: What is kept of a session
Of a session's file, the plugin SHALL keep only ids, times, token counts with their model, effort and speed, and names: of a command, a phase, a document and a change, and a task's number. No text of a prompt, of what follows a command's name, of a command that the agent runs or of an answer SHALL be in anything that the plugin writes, and none of the file SHALL leave the computer.

#### Scenario: [OHMYjZn6W79KPXiRFywySR] An idea after a command
- **WHEN** the person sends `/openspec-explore` with an idea in their own words to a session, which then makes a change for it
- **THEN** no word of the idea is in the change's log, in the plugin's storage or in what `orca plugin logs` prints

### Requirement: Nothing lost and nothing twice
What a session did while the plugin didn't run SHALL be logged once the plugin next looks at that worktree, with the times at which it happened, as long as Claude Code keeps the session's file. No line SHALL be written twice, and no time or request SHALL count on two lines.

#### Scenario: [YJTxBbrX7zAsljmGnwioNM] The plugin stops in the middle of a turn
- **GIVEN** the plugin logged a tick 4 minutes into a turn, and then stopped, as for an update
- **WHEN** the turn ends 3 minutes later, and the plugin runs again after that
- **THEN** the log gets the turn's end with those 3 minutes, and the tick is in it once

#### Scenario: [j2ltyRYy6NHfkKh3xUvnmc] Lines that the person discarded
- **GIVEN** the plugin logged a session's turn in "add-notes"
- **WHEN** the person discards the log's changes in Git, Orca restarts, and the session goes on with the change
- **THEN** the log gets the lines of the new turn, and none of those that were discarded

### Requirement: Lines after a commit
The plugin SHALL never make Claude Code wait. A line that so comes after the commit that followed its step SHALL stay in the file for the next commit.

#### Scenario: [bPlEMt1rs6CGd4DxiQJcHe] A commit right after a tick
- **GIVEN** a session in Orca's chat ticks a task and commits at once
- **WHEN** the tick's line is written after that commit
- **THEN** `git status` shows the log as changed, and the next commit of the change takes the line along

### Requirement: The archive ends a log
The line for a change's archive SHALL be the last of its log. What the session does after it SHALL count on the change that it goes on to, or nowhere. An archive that Git's last commit already has when the plugin finds it SHALL get no line.

#### Scenario: [18vQYMvIg781BRhFACG941] Archived, then committed
- **GIVEN** a session archived "add-notes", and the plugin has logged that
- **WHEN** the session commits the archive in the same turn, and the turn ends
- **THEN** the log still ends with the archive, and `git status` shows no change of it

#### Scenario: [q0qG6kN5Wrfvw6Gz5feUaa] Archived and committed in one command
- **WHEN** one command of a session archives "add-notes" and commits that
- **THEN** the log gets no line after the commit

### Requirement: Next to the timing hook
The plugin SHALL write no line to `timing.jsonl` for a turn that the timing hook logs. It SHALL write its own lines of that turn to a file for each change under `openspec/.local/`, which Git ignores and the panel doesn't read, so that the two can be compared.

#### Scenario: [L7ONZyqxTvH4UtlKoN9mjO] Both at once
- **GIVEN** logging is on in a project, and Claude Code has the timing hook, turned on
- **WHEN** a session ticks a task
- **THEN** `timing.jsonl` has the tick once, from the hook, and the panel's time and cost are those of the hook's lines
- **AND** the plugin's own line is in its file under `openspec/.local/`, which `git status` doesn't show

#### Scenario: [nlcH04De5iTY0mNbm6Riau] Once the hook is gone
- **GIVEN** a change that the hook has logged so far, in a project where logging is on
- **WHEN** the person uninstalls the hook, and a new session works on the change
- **THEN** the plugin logs that session in the change's `timing.jsonl`, with no other press

### Requirement: Session files that can't be read
An entry of a session's file that the plugin doesn't know SHALL be passed over. Where the whole file can't be read, or is gone, the logs SHALL stay as they are, and the panel SHALL show everything else as ever.

#### Scenario: [D6th7wXbtdIYLodco9sXZY] A new kind of entry
- **GIVEN** a newer Claude Code writes entries that the plugin doesn't know between those of a turn
- **WHEN** the turn ticks a task
- **THEN** the tick's line has the time and the tokens that it has without them

#### Scenario: [uHWAtpeUQbtJaZYYYKs0Jf] A folder that can't be opened
- **GIVEN** logging is on, and the person's account may not read Claude Code's folder
- **WHEN** a session works on a change
- **THEN** no log changes, the panel shows the changes as ever, and `orca plugin logs` prints the reason once
