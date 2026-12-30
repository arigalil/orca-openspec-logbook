# Spec Delta

## MODIFIED Requirements

### Requirement: Prompts and ends of turns
In a change's Events view, a prompt SHALL show as the command that its line names, after a slash, such as "/code-review", as "Background job ended" where it names such a job, and otherwise as "Prompt". The end of a turn SHALL show as "Turn ended". All of these SHALL be muted and without a mark. The panel SHALL not say what else a prompt was about, as the log doesn't hold it.

#### Scenario: [L5FqppRNSTtKSlmIcyagAl] A question
- **GIVEN** a change's Events view shows, and the person asks the session that works on it a question
- **WHEN** the agent answers and stops, having written no document and ticked no task
- **THEN** two rows come on top, "Turn ended" over "Prompt", both muted

#### Scenario: [ZhRwnCiywMH5BxIAEwcL2W] Work between them
- **GIVEN** a turn that a plain prompt started and that ticked task 1.1
- **WHEN** the change's Events view shows
- **THEN** the row of task 1.1 stands between a muted "Turn ended" and a muted "Prompt", its text in full color

#### Scenario: [84nU073i4ZYn035I1aCVKb] A code review
- **GIVEN** a change whose log ends with a prompt that names `code-review`, one that names a background job and the end of a turn
- **WHEN** its Events view shows
- **THEN** its rows are, from the top, "Turn ended", "Background job ended" and "/code-review", all muted and without a mark

#### Scenario: [V9iDtw6fJPQozQYrAlcLnC] An OpenSpec command
- **GIVEN** a change whose log ends with a prompt that names `openspec-apply-change` and the start of apply
- **WHEN** its Events view shows
- **THEN** "Apply", a little bolder, stands over a muted "/openspec-apply-change"

#### Scenario: [yCfLVIgKEyivQ7cEPiKLlt] A log from before
- **GIVEN** a change whose log an earlier version of the timing hook wrote, in which no prompt names what started its turn
- **WHEN** its Events view shows
- **THEN** each of its prompts shows as "Prompt"
