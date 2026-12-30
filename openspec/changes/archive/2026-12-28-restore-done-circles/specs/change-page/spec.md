# Spec Delta

## MODIFIED Requirements

### Requirement: Task rows
An open group SHALL list its tasks under its row, each with a mark, its number, muted, its text and, at the row's end, a details expander. A checked task's mark is a filled circle in the success color and an unchecked task's mark is a muted hollow circle. Each task's mark SHALL start where its group's title starts. While the task's details are hidden, the text SHALL be the first line of the task, without Markdown code marks, on one line shortened with an ellipsis when it does not fit.

#### Scenario: [xgHx6medC7fyQXZuuH3188] Checked and unchecked tasks
- **GIVEN** an open group whose task 2.1 is checked and whose task 2.2 is not
- **WHEN** the group's tasks are shown
- **THEN** task 2.1 shows "2.1" and a filled circle in the success color
- **AND** task 2.2 shows "2.2" and a muted hollow circle

#### Scenario: [pQDTUXzUDM2dChkh0AmWSk] Marks under the group's title
- **GIVEN** an open group titled "2. Load changes"
- **WHEN** its tasks are shown
- **THEN** each task's mark starts where the group title's "2." starts

#### Scenario: [0MUZf8hcxt4VFlOp7depVz] Long task text
- **GIVEN** a task whose details are hidden, and whose text runs over several lines and contains `` `inline code` ``
- **WHEN** its row is shown
- **THEN** the row shows only the task's first line, on one line, ending in an ellipsis where it is cut
- **AND** the text shows no backticks
- **AND** the details expander stays at the row's end

### Requirement: A done task's mark
On a change's page, a done task's mark SHALL be a filled circle in the success color of the theme that Orca has, a plugin's theme included. It SHALL take the same room as the hollow circle of a task that isn't done.

#### Scenario: [YGcZIglkdalBtLwTfSxYsS] One mark in every view
- **GIVEN** a change whose task 1.1 is done
- **WHEN** the person looks at the task in its Tasks, Spent and Events views
- **THEN** its row starts with the same filled circle, in the success color, in each of them

#### Scenario: [fkOVag7W0KdW9kzS11byE3] Marks in one column
- **GIVEN** an open group with a done task and one that isn't
- **WHEN** its tasks show
- **THEN** the numbers of both start in one column

#### Scenario: [7z3Hk8NiGmVg6smGbwxLMc] Another theme
- **GIVEN** a change's page shows a done task in a dark theme
- **WHEN** the person switches Orca to a light one
- **THEN** the filled circle shows in the light theme's success color

#### Scenario: [vXG04UiH7JMOfivKESF5Lr] Beside a session's circle
- **GIVEN** a change's page with a done task, over the Sessions footer with one session that works and one that is idle
- **WHEN** the page shows
- **THEN** the task's circle is green, and those of the sessions are yellow and gray

### Requirement: Task details
Pressing a task's details expander SHALL show the task's full text in its row, in place of its shortened first line (see "Full task text"), and pressing it again SHALL show the first line alone again. The expander's accessible name SHALL read "Show details for task <number>" while the details are hidden and "Hide details for task <number>" while they show, followed by ", done" for a done task. Several tasks can show their details at once.

#### Scenario: [MvKdPbIeEd9qMS49cphmUs] Showing a task's details
- **GIVEN** task 2.1, which isn't done, whose details are hidden and whose first line is too long for its row
- **WHEN** the person presses the button labeled "Show details for task 2.1"
- **THEN** task 2.1's row shows its number and its full text as one block, with no ellipsis
- **AND** no line reading "Details will show up here." appears
- **AND** the button's accessible name reads "Hide details for task 2.1"

#### Scenario: [ufc5Vrvm7vnAzwdHjzzBai] Hiding a task's details
- **GIVEN** task 2.1, whose details show
- **WHEN** the person presses its details expander
- **THEN** the row shows only the task's first line again, on one line, ending in an ellipsis where it is cut
- **AND** the task stays checked or unchecked as it was

#### Scenario: [eAVoa4VlGL8s7Rfh5WfE3h] Several tasks' details
- **GIVEN** task 2.1's details show
- **WHEN** the person shows task 2.2's details
- **THEN** both tasks' details show

#### Scenario: [JEGizd5h4l4vf1R3NbuMIw] A done task's expander
- **GIVEN** task 1.1, which is done and whose details are hidden
- **WHEN** a screen reader reads its details expander
- **THEN** it reads "Show details for task 1.1, done"
- **AND** once the person has pressed it, "Hide details for task 1.1, done"

### Requirement: Spent items
An item that ticks a task SHALL show the done mark (see "A done task's mark"), the task's number, muted, and its text's first line, as a task row does. An item that writes an artifact SHALL show a muted bullet, its file and, muted after a dot, how it was written. A phase with time left after its last item SHALL end with "After the last of these", muted, without a mark. A task ticked in the same edit as the one before it SHALL show "with <number>", muted, in place of its amount and line.

#### Scenario: [XjeNnbn7Kl8VuKCKOvxWTg] A task item
- **GIVEN** an apply phase whose item ticks task 2.1, "Add the Spent view's rows", done
- **WHEN** the phase is open
- **THEN** its row shows a filled circle in the success color, "2.1", muted, and "Add the Spent view's rows"

#### Scenario: [84On5duQNgJOsDei7vuM8k] An artifact item
- **GIVEN** an explore phase whose first item created `proposal.md` and whose second edited `design.md`
- **WHEN** the phase is open
- **THEN** its first row shows a muted bullet, "proposal.md" and "created", muted
- **AND** its second row shows a muted bullet, "design.md" and "edited", muted

#### Scenario: [OwciHzAhtBYk5OBFdPdffb] Time after the last item
- **GIVEN** an apply phase with 1 minute 11 seconds of busy time after its last task was ticked, and rows showing busy times
- **WHEN** the phase is open
- **THEN** its last row reads "After the last of these", muted, and ends with "1m"

#### Scenario: [vAMPHo2t4z1JDS5Ls2mrHX] Ticked in the same edit
- **GIVEN** an apply phase whose tasks 1.2 and 1.3 were ticked in one edit, and rows showing busy times
- **WHEN** the phase is open
- **THEN** task 1.2's row ends with its amount and line
- **AND** task 1.3's row ends with "with 1.2", muted, and no line

### Requirement: What an event's row says
A task SHALL show its mark, its number, muted, and its text's first line, as a task row does, or its number alone once the change's tasks no longer hold it. A document SHALL show a muted bullet and its file. After a dot, "created", "edited" or "unticked" SHALL end what it says, muted. A phase SHALL show by its name, such as "Apply", and the archive as "Archived", both a little bolder and without a mark.

#### Scenario: [zQPqAWIN6YTo5l0dDc9esx] A phase
- **GIVEN** a change whose apply phase started 33 minutes after its log's first line
- **WHEN** its Events view shows
- **THEN** a row reads "Apply", a little bolder than the tasks' texts, with no mark, and ends with "+33m"

#### Scenario: [ie8WgWdloLwFgTXIKb2jKH] A document
- **GIVEN** a change whose `design.md` was created 26 minutes after its log's first line
- **WHEN** its Events view shows
- **THEN** a row reads a bullet and "design.md · created", and ends with "+26m"

#### Scenario: [v0ZtG17smC7wq9aRH6WUzn] A ticked task
- **GIVEN** a change whose task 2.2, "Read the events", was ticked 2 hours and 5 minutes after its log's first line
- **WHEN** its Events view shows
- **THEN** a row shows a filled circle in the success color, "2.2" and "Read the events", and ends with "+2h 05m"

#### Scenario: [1GVIEo9wJszPjQX1KGcrlf] A task unticked
- **GIVEN** a change whose task 2.1, "Read the folders", was ticked and later unticked
- **WHEN** its Events view shows
- **THEN** the upper of its two rows has a muted hollow circle and reads "2.1 Read the folders · unticked", and the lower one has a filled circle in the success color

#### Scenario: [mEZTOUzyTM4zQyPkB7do6i] A task gone from the list
- **GIVEN** a change whose log ticks task 3.4, which its `tasks.md` no longer holds
- **WHEN** its Events view shows
- **THEN** that event's row names "3.4", with no text
