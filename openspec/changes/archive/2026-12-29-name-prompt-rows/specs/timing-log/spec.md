# Spec Delta

## ADDED Requirements

### Requirement: What started a turn
The line of a prompt SHALL name what started its turn: the command, by its whole name, where the person typed one, or a background job that ended, where that job's notice did. The line of any other prompt SHALL name neither, also where the notice came from a job that is still at work, such as a monitor with an event. That SHALL hold for a prompt that waited while another turn ran, for one that waits for its session's change, and in each log that a turn's prompt is in.

#### Scenario: [I2binexxypIDrupG6yurY4] A code review
- **GIVEN** a session that works on a change
- **WHEN** the person types `/code-review`, which runs in the background, and its notice starts a turn once it has ended
- **THEN** the change's log gets a prompt that names `code-review`, and after it one that names a background job

#### Scenario: [yVXYSSlMwp9KYmHPL46WNY] A command in the background
- **GIVEN** a session that works on a change, whose last turn started a shell command in the background and ended
- **WHEN** the command ends, and its notice starts a turn
- **THEN** that turn's prompt in the change's log names a background job, and no command

#### Scenario: [l29qYGkQqDYvCWqLwC6Wld] A monitor
- **GIVEN** a session that works on a change, with a monitor in the background
- **WHEN** the monitor's notice of an event starts a turn, and later the notice of its end starts another
- **THEN** the first turn's prompt in the change's log names neither a command nor a background job, and the second's names a background job

#### Scenario: [SfGpQdsnf2yuLlgM5JJXcP] A plain prompt
- **GIVEN** a session that works on a change
- **WHEN** the person asks it a question
- **THEN** the turn's prompt in the change's log names neither a command nor a background job

#### Scenario: [qulbUJs4CqRXX6OdUu8nPf] An OpenSpec command
- **GIVEN** an active change
- **WHEN** the person types `/openspec-apply-change` with the change's name
- **THEN** the change's log gets a prompt that names `openspec-apply-change`, and after it the apply phase

#### Scenario: [OWtCUdHgVSKEiroBYzOCwo] A plugin's skill
- **GIVEN** a session that works on a change
- **WHEN** the person types `/design:ux-copy`
- **THEN** the turn's prompt in the change's log names `design:ux-copy`

#### Scenario: [Gx3LRwp8EmUusZKxkPMcO6] A command that waits for its turn
- **GIVEN** a session in the middle of a turn on a change, to which the person has sent `/code-review`
- **WHEN** the turn ends, and the command gets a turn of its own
- **THEN** that turn's prompt in the change's log names `code-review`

#### Scenario: [z3UGm5Jqubp3BUG2RIdO7v] On to another change
- **GIVEN** a session that works on a change
- **WHEN** the person types `/tidy-up`, a skill of theirs, and its turn edits a file of that change and then creates another one
- **THEN** the turn's prompt names `tidy-up` in the logs of both changes

#### Scenario: [swYbuuZlG7enEU6quu1TEY] An idea before its change
- **GIVEN** a session that works on no change
- **WHEN** the person types `/openspec-explore` with an idea, and the session creates a change for it two turns later
- **THEN** the change's log starts with a prompt that names `openspec-explore`

### Requirement: What the log keeps of a prompt
Of what the person sends, a change's log SHALL hold at most the name of the command that it starts with: neither the text of a prompt nor what follows a command's name. A name that Claude Code doesn't know, and so takes as text, MAY be logged like a command's, unless it counts as text by "A word after a slash".

#### Scenario: [TErrr0IKkuSyREFJDlFSLj] An idea after a command
- **GIVEN** a session that works on no change
- **WHEN** the person types `/openspec-explore could we sell the list to Acme`, and the session creates a change for the idea
- **THEN** the change's log names `openspec-explore`
- **AND** no file in the project's `openspec/` folder that the hook writes holds "Acme"

#### Scenario: [FYG5qSQ5B73AgC6uDja4a6] A command further on
- **GIVEN** a session that works on a change
- **WHEN** the person sends "fix the typo, then run /code-review"
- **THEN** the turn's prompt in the change's log names no command

### Requirement: A word after a slash
A prompt that starts with a path of more than one part SHALL count as text. So SHALL one whose first word, after its slash, is the name of a file or a folder at the machine's root, or has other characters than the letters A to Z, digits, `_`, `-` and `:`, unless there is a command of that name: a command or a skill of the project or the person, or `/run` or `/init`, which Claude Code brings along.

#### Scenario: [iNfaLuSaRrhqeS6JSK3QGs] A path at the start
- **GIVEN** a session that works on a change, on a machine with a folder `/tmp`
- **WHEN** the person sends "/tmp is full" and then "/tmp/shot.png looks wrong"
- **THEN** both turns' prompts in the change's log name no command

#### Scenario: [lZeKp8y1FxBiehm5q68hi0] A command with a folder's name
- **GIVEN** a session that works on a change, in a project with a command `dev`, on a machine with a folder `/dev`
- **WHEN** the person types `/dev`
- **THEN** the turn's prompt in the change's log names `dev`

#### Scenario: [U3vxKVCe29WxJj9BPdHFtv] A page at the start
- **GIVEN** a session that works on a change, in a project without a command `index.html`
- **WHEN** the person sends "/index.html looks wrong"
- **THEN** the turn's prompt in the change's log names no command

#### Scenario: [MQNdgruwvMcry1TViAdSra] A command with a dot in its name
- **GIVEN** a session that works on a change, in a project with a command `speckit.plan`
- **WHEN** the person types `/speckit.plan the list`
- **THEN** the turn's prompt in the change's log names `speckit.plan`
