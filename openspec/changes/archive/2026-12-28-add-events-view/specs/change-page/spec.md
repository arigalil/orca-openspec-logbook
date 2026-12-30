# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Spent entry`
- TO: `### Requirement: Log entry`

## ADDED Requirements

### Requirement: Log row
While a change shows its Log view, a row of two entries SHALL show right under its strip, drawn as the strip's entries are: "Spent", for its Spent view (see "Spent view"), and "Events", for its Events view (see "Events view"), in that order. The current entry SHALL be the one last chosen in the row for that change, Spent until the person chooses, and its view SHALL show under the row.

#### Scenario: [uwgoZ59uOdrxNrtd4A2xFv] The row for the first time
- **GIVEN** a change with a timing log, in whose Log row nobody chose an entry
- **WHEN** the person presses "Log" in its strip
- **THEN** a row shows "Spent" and "Events" in that order, under the strip
- **AND** Spent is its current entry, and the change's time tree shows under the row

#### Scenario: [liyYZdF8K214tVqWma4zCx] Choosing Events
- **GIVEN** that row, with Spent current
- **WHEN** the person presses "Events"
- **THEN** the change's events show under the row, in place of its time tree
- **AND** Events is the row's current entry, and Log still the strip's

#### Scenario: [8f6EqpMdtbpngP4OzeFBZc] The last choice comes back
- **GIVEN** the person chose Events in a change's Log row, then pressed "Tasks"
- **WHEN** the person presses "Log" again
- **THEN** Events is the row's current entry, and the change's events show under it

#### Scenario: [Zp8lWnRTozQJaaHU3RZQmQ] Another change
- **GIVEN** the person chose Events for one change
- **WHEN** the person presses "Log" on the page of another change, in whose Log row nobody chose an entry
- **THEN** that change's time tree shows

#### Scenario: [0wmjvIWawomR7dttxwDuHV] Scrolling
- **GIVEN** a change's page showing its Log row
- **WHEN** the person scrolls the page
- **THEN** the row moves with the content while the strip stays in place

### Requirement: A Spent view saved before the Log entry
A change's view saved as Spent, from a strip that showed Spent as an entry of its own, SHALL show as Log with Spent chosen.

#### Scenario: [lHbQBLhqw5EciFyh635nVH] After the update
- **GIVEN** the panel was last left on the Spent view of "add-data-worker", in a version whose strip had a "Spent" entry
- **WHEN** the panel shows that change's page again
- **THEN** Log is the strip's current entry, and its row shows Spent current, with the change's time tree under it

### Requirement: Events view
A change's Events view SHALL show the change's events (see panel-data's "A change's events") as one flat list under its Log row, a row for each, the latest first, with no heading between the rows and nothing to open. While it shows, the page's strip SHALL end with no button. The rows SHALL show neither busy times nor costs, whatever rows show at their end elsewhere.

#### Scenario: [HgOwYxAJhMQlwOjOjoBsoU] From an idea to its first task
- **GIVEN** a change whose log holds, in this order, a prompt, the start of explore, `proposal.md` created, the end of the turn, a prompt, the start of apply and task 1.1 ticked
- **WHEN** its Events view shows
- **THEN** its rows are, from the top, those of task 1.1, "Apply", "Prompt", "Turn ended", "proposal.md · created", "Explore" and "Prompt"

#### Scenario: [AAXcZx1fX2sxXFAmS537YT] The same document again and again
- **GIVEN** a change whose log holds three edits of `design.md` in a row
- **WHEN** its Events view shows
- **THEN** three rows read "design.md · edited", each with its own time

#### Scenario: [kguvtoQKKbtsPSewhVBJSG] Rows that show costs
- **GIVEN** rows show costs at their end
- **WHEN** a change's Events view shows
- **THEN** its rows end with their times, and no row shows a cost

#### Scenario: [u2mXyZZvPviBhlualyYYHO] Two sessions at once
- **GIVEN** a change that two sessions worked on at the same time
- **WHEN** its Events view shows
- **THEN** the events of both stand in one list, by their times

### Requirement: An event's row
An event's row SHALL show, from the left, a mark, then what happened (see "What an event's row says"), on one line that ends in an ellipsis where it is too long, and, at the panel's right edge, how long after the log's first line it happened, muted and always whole. The marks SHALL start where a group's title starts in the Tasks view. All marks SHALL stand in one column, all words SHALL start in one, and all times SHALL end in one.

#### Scenario: [NZwpCSvjeq0DnfgB3Dqsbu] Short and long times
- **GIVEN** a change with events from +0m to +10h 07m
- **WHEN** its Events view shows
- **THEN** the marks of all rows stand right under each other, so do the first letters of all words, and so do the last letters of all times

#### Scenario: [H9y6ssCKSRStJAHM21QCJQ] A long text
- **GIVEN** a panel 280px wide, and an event that ticked a task whose first line has 200 characters
- **WHEN** the change's Events view shows
- **THEN** the event's row is one line, whose text ends in an ellipsis before the time, which shows whole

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
- **THEN** a row reads a check mark in the success color, "2.2" and "Read the events", and ends with "+2h 05m"

#### Scenario: [1GVIEo9wJszPjQX1KGcrlf] A task unticked
- **GIVEN** a change whose task 2.1, "Read the folders", was ticked and later unticked
- **WHEN** its Events view shows
- **THEN** the upper of its two rows has a muted hollow circle and reads "2.1 Read the folders · unticked", and the lower one has a check mark

#### Scenario: [mEZTOUzyTM4zQyPkB7do6i] A task gone from the list
- **GIVEN** a change whose log ticks task 3.4, which its `tasks.md` no longer holds
- **WHEN** its Events view shows
- **THEN** that event's row names "3.4", with no text

### Requirement: Prompts and ends of turns
In a change's Events view, a prompt SHALL show as "Prompt" and the end of a turn as "Turn ended", both muted and without a mark. The panel SHALL not say what a prompt was about, as the log doesn't hold it.

#### Scenario: [L5FqppRNSTtKSlmIcyagAl] A question
- **GIVEN** a change's Events view shows, and the person asks the session that works on it a question
- **WHEN** the agent answers and stops, having written no document and ticked no task
- **THEN** two rows come on top, "Turn ended" over "Prompt", both muted

#### Scenario: [ZhRwnCiywMH5BxIAEwcL2W] Work between them
- **GIVEN** a turn that ticked task 1.1
- **WHEN** the change's Events view shows
- **THEN** the row of task 1.1 stands between a muted "Turn ended" and a muted "Prompt", its text in full color

### Requirement: Time of an event
The time in an event's row SHALL start with a plus and count whole minutes since the first line of the change's log, without the one under way: "+0m", "+57m", "+1h 05m", and from a day on "+1d 02h 10m".

#### Scenario: [NEJAaQt0nhpGZiOcf05612] Under a minute
- **GIVEN** an event 40 seconds after its log's first line
- **WHEN** the change's Events view shows
- **THEN** the event's row ends with "+0m"

#### Scenario: [BOO7QmP3cQ1dX5obHtPBtv] The next day
- **GIVEN** an event 26 hours, 10 minutes and 50 seconds after its log's first line
- **WHEN** the change's Events view shows
- **THEN** the event's row ends with "+1d 02h 10m"

### Requirement: Reading a change's events
A change's events SHALL be read only while its Events view shows: when it first shows, on Refresh, and again when a read finds the change modified since. Until the first answer, the view SHALL show "Reading the events…", muted, under its Log row. A read that fails SHALL show "Couldn't read the events: <reason>", muted, in its place, or keep the rows of an earlier answer.

#### Scenario: [QJdgDREijRB7JcEFXbEQE3] Showing the view
- **GIVEN** a change with a timing log, whose Events view never showed
- **WHEN** the person presses "Events" in its Log row
- **THEN** "Reading the events…" shows under the row until the change's events replace it

#### Scenario: [R72xd2HGN3aDBxZJsxFS2D] Work goes on
- **GIVEN** a change's Events view shows
- **WHEN** an agent ticks its task 2.1
- **THEN** within 7 seconds a row for it stands at the top of the list

#### Scenario: [uBpSRRl1sdfZHve3VFwLkt] Nothing new
- **GIVEN** a change's Events view shows, and no file of the change is written
- **WHEN** further reads of the changes finish
- **THEN** its events aren't read again, and the panel isn't drawn again for them

#### Scenario: [XCsMbX8l92bk4zGGDA7htj] A failed read
- **GIVEN** a change's Events view, whose log the person's account may not read
- **WHEN** its events are read
- **THEN** the view shows "Couldn't read the events:" and the reason, muted

#### Scenario: [o0pj6oZ2z7Qv8OS2MqIbxq] A hidden view
- **GIVEN** a change's Events view showed, then the person chose Spent
- **WHEN** its log grows
- **THEN** its events aren't read

### Requirement: Events that don't fit
Where a change's events don't all fit in the panel, its Events view SHALL show the latest ones that do, and a muted line under them SHALL count the others, as "12 earlier events aren't shown." A log of any length, in any script, SHALL not keep the panel from updating.

#### Scenario: [D2TXTgr1UvHDpnC2AyF2WM] A very long log
- **GIVEN** a change whose log ticks 1,000 tasks
- **WHEN** its Events view shows
- **THEN** its latest events show, then a muted line that counts the others
- **AND** the panel goes on updating

#### Scenario: [76JyfC8ynYBnpUpon2QiKf] The Sessions footer opened
- **GIVEN** an Events view that shows as many events as fit, with the Sessions footer collapsed
- **WHEN** the person expands the footer
- **THEN** the footer's rows show, and the line under the events counts those that made room for them

### Requirement: A done task's mark
On a change's page, a done task's mark SHALL be a green check mark, as wide as the hollow circle of a task that isn't done, in the theme's shade of the success color. A screen reader SHALL read it as "Done". No dot SHALL stand for a task, as dots stand for sessions.

#### Scenario: [YGcZIglkdalBtLwTfSxYsS] One mark in every view
- **GIVEN** a change whose task 1.1 is done
- **WHEN** the person looks at the task in its Tasks, Spent and Events views
- **THEN** its row starts with the same check mark in each of them

#### Scenario: [fkOVag7W0KdW9kzS11byE3] Marks in one column
- **GIVEN** an open group with a done task and one that isn't
- **WHEN** its tasks show
- **THEN** the numbers of both start in one column

#### Scenario: [7z3Hk8NiGmVg6smGbwxLMc] Another theme
- **GIVEN** a change's page shows a done task in a dark theme
- **WHEN** the person switches Orca to a light one
- **THEN** the check mark shows in the light theme's green

## MODIFIED Requirements

### Requirement: Expanding the change's groups
While a change with task groups shows its Tasks view on its page, its artifact strip SHALL end with the groups button, after a divider. The button steps the groups through three states: only the group holding the first unchecked task open, then every group open, then every group collapsed, and round again. A change without artifacts has no strip, so its title row SHALL end with the button instead. A change without task groups, or one the last reload no longer found, SHALL show no groups button.

#### Scenario: [OggSIEydSGiKv8VAfeqjG4] Stepping through the groups
- **GIVEN** the page for a change with three groups, whose second group holds its first unchecked task, with only that group open
- **WHEN** the person presses the groups button three times
- **THEN** the first press opens every group
- **AND** the second press collapses every group
- **AND** the third press opens only the second group

#### Scenario: [H4xg7TrHBeOv07qL6uATeB] At the end of the artifacts
- **GIVEN** a change with the four artifacts and task groups, showing its Tasks view
- **WHEN** its page shows
- **THEN** a divider and then the groups button come after "Artifacts" in its artifact strip

#### Scenario: [1S2JH4KPYl9vVpTCjCf3vS] No artifacts
- **GIVEN** a change on a schema other than spec-driven, with task groups
- **WHEN** its page shows
- **THEN** its title row ends with the groups button

#### Scenario: [vNWejLcBJOgCoXk5FVt3lv] No groups
- **GIVEN** a change without task groups
- **WHEN** its page shows
- **THEN** neither its artifact strip nor its title row shows a groups button

#### Scenario: [LJqM8rZa7LPEVWwkEya33H] Another view
- **GIVEN** the page for a change with task groups
- **WHEN** the person presses "Artifacts" in its artifact strip
- **THEN** its strip shows no groups button
- **AND** its entries keep their places

### Requirement: Change page content
Below its dashboard, which ends with its progress row, a change's page SHALL show all of the change's content, of which the lists show only a summary (see change-list's "What a change's details hold"): its artifact strip, which stays in place (see "Fixed title row and artifacts"), then the view chosen in it, which scrolls, the Log row and the Artifacts row included. It SHALL start at the page's left edge.

#### Scenario: [HuDblWQcRhlLC6sXsIZcke] Details on the page
- **GIVEN** a change with tasks, whose second group holds its first unchecked task, and whose view nobody chose
- **WHEN** its page shows
- **THEN** the page shows its dashboard, which ends with its progress row, then its artifact strip, then its task groups
- **AND** the second group is open and the others are collapsed

#### Scenario: [5NgpXXpoYnKjm4PN5oCkEi] Details from the left edge
- **GIVEN** the page for a change with tasks
- **WHEN** the page shows
- **THEN** its progress row, its artifact strip and its groups' buttons start at the page's left edge

#### Scenario: [4UMNnnfOOBDiSbhMU4BkBS] A change without tasks
- **GIVEN** a change without tasks, showing its Tasks view
- **WHEN** its page shows
- **THEN** the page shows its artifact strip followed by "No tasks yet."

#### Scenario: [4gjy0s8SvsuyP06pFk4FJN] Another view on the page
- **GIVEN** the page for a change with tasks and a timing log
- **WHEN** the person presses its "Log" entry
- **THEN** its Log row shows under the strip, starting at the page's left edge, then its time tree, starting with its first phase, in place of the task groups
- **AND** the dashboard and its progress row stay as they were

#### Scenario: [E7nZ9COnb7ydcW2CgDc7bZ] Artifacts on the page
- **GIVEN** the page for a change with tasks and a proposal, whose artifact nobody chose
- **WHEN** the person presses "Artifacts"
- **THEN** its Artifacts row shows under the strip, starting at the page's left edge, then its proposal's sections
- **AND** when the page scrolls, the row moves with the content while the strip stays in place

### Requirement: Choices that follow a change
When a page follows its change into the archive or back, the choices the person made for the change SHALL go with it: its details shown or hidden, its groups, its tasks' details, its view, its artifact and its Log row's entry, its proposal's sections, its design's sections and decisions, and its Spent view's phases and footer branches. What the person made no choice about SHALL follow the change as it now is.

#### Scenario: [AYc514eRfe4JdK1rkW6ldh] A group opened by hand
- **GIVEN** the person opened the first group of "add-data-worker" on its page, and every task is checked
- **WHEN** the change is archived and the page follows it
- **THEN** the first group is open and the others are collapsed

#### Scenario: [2jnsbFAd1sLl3qMXeFIYNZ] The Spent view
- **GIVEN** the page for "add-data-worker" shows its Spent view, its time read
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Spent view
- **AND** its time tree shows without a wait for another read

#### Scenario: [zI2OabAg9qrxLZjIs9Qlo0] The Proposal view
- **GIVEN** the page for "add-data-worker" shows its Proposal view, its proposal read and its "Impact" collapsed
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Proposal view, with "Impact" collapsed
- **AND** its proposal shows without a wait for another read

#### Scenario: [EglPnUnZ0sNDt2X8EekxHP] The Design view
- **GIVEN** the page for "add-data-worker" shows its Design view, its design read and one of its decisions open
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Design view, with that decision open
- **AND** its design shows without a wait for another read

#### Scenario: [d35KtBraAyc4VGqfQMvKQO] No choices made
- **GIVEN** the person made no choice about "add-data-worker", whose tasks are all checked
- **WHEN** the change is archived and the page follows it
- **THEN** its Tasks view shows, every group collapsed

#### Scenario: [kAnfyncgLh6YGUL46D4QCB] The Events view
- **GIVEN** the page for "add-data-worker" shows its Events view, its events read
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Events view
- **AND** its events show without a wait for another read, and "Archived" comes on top of them once they are read again

### Requirement: Artifact strip
A change's page SHALL show three pressable entries on one row: "Tasks", "Log" and "Artifacts". Each entry SHALL be as wide as its name needs, plus an equal share of the room left; when the names don't all fit, the longer ones SHALL be shortened first, with an ellipsis. The view's entry SHALL show as the current one, its name in full color and bold and the others' muted. Tasks SHALL be disabled while its artifact is blocked or skipped, and Artifacts while every artifact under it is.

#### Scenario: [qnQHlrHKtAEHHdi6uecQYb] Artifacts in progress
- **GIVEN** a change with a timing log, whose proposal, specs and design are done and whose tasks artifact is ready, and whose view nobody chose
- **WHEN** its page shows
- **THEN** its artifact strip shows "Tasks", "Log" and "Artifacts" in that order, on one row
- **AND** the Tasks entry shows as the current one, its name bold
- **AND** no entry is disabled

#### Scenario: [ZkrnHO3CnrzxnXHBkBWXod] Blocked and skipped artifacts
- **GIVEN** a change that skips specs and whose tasks artifact is blocked
- **WHEN** its page shows
- **THEN** the Tasks entry is disabled
- **AND** the Artifacts entry is not, as its proposal is done
- **AND** the Tasks entry still shows as the current one

#### Scenario: [t2dC9PgduXSIWlbIKXITWy] A narrow panel
- **GIVEN** a panel too narrow for every entry's full name
- **WHEN** a change's page shows
- **THEN** the three entries stay on one row
- **AND** "Artifacts", the longest name, ends in an ellipsis before the others are shortened

#### Scenario: [KTuuSV9YKuutKsKKCBgovJ] Every planning artifact blocked
- **GIVEN** a change on another schema, whose artifacts other than tasks are all blocked
- **WHEN** its page shows
- **THEN** its Artifacts entry is disabled

#### Scenario: [D41S9H52GAX6nmXH98cMlw] Tasks as the only artifact
- **GIVEN** a change with a timing log, whose only artifact is tasks
- **WHEN** its page shows
- **THEN** its strip shows "Tasks" and "Log", and no Artifacts entry

### Requirement: Change views
Pressing an enabled entry of a change's artifact strip SHALL show that entry's view under the strip, in place of the one that showed, and mark the entry as the current one. Tasks SHALL show the change's task groups and tasks, or "No tasks yet."; Artifacts SHALL show its row (see "Artifacts row") and the current artifact's view; Log SHALL show its row (see "Log row") and the view chosen in it. Specs SHALL show one muted line, "Specs will show here."

#### Scenario: [O04oVkUttEe2mk2UvDbAda] Choosing Design
- **GIVEN** a change with a design, whose page shows its task groups
- **WHEN** the person presses "Artifacts", then "Design" in its Artifacts row
- **THEN** the groups disappear and its design (see "Design view") shows under the row
- **AND** Artifacts is the strip's current entry and Design the row's, and the Tasks entry's name is muted

#### Scenario: [Tp8WLik5MC9bXwwXsr8P2o] Choosing Proposal
- **GIVEN** a change with a proposal, whose page shows its task groups, and whose artifact nobody chose
- **WHEN** the person presses "Artifacts"
- **THEN** its Artifacts row and its proposal (see "Proposal view") show under the strip, in place of the groups

#### Scenario: [0dwPJQ1OvolBLxsSjQGauf] Back to Tasks
- **GIVEN** a change whose page shows its Design view, with its second group open
- **WHEN** the person presses "Tasks"
- **THEN** its task groups show again, with the second group still open
- **AND** its Artifacts row no longer shows

#### Scenario: [la6qVjnpPaExlKTZcgNwK9] One change's view
- **GIVEN** two changes whose views nobody chose
- **WHEN** the person opens the first one's page and presses "Artifacts" in its strip, then "Specs" in its row
- **THEN** "Specs will show here." shows
- **AND** the second change's page still shows its task groups, and no Artifacts row

#### Scenario: [S4fXMMzoAkLrsDDkOB3A5G] A disabled entry
- **GIVEN** a change without a timing log, showing its task groups
- **WHEN** the person presses its disabled "Log" entry
- **THEN** its task groups still show, and Tasks stays the current entry

### Requirement: Task rows
An open group SHALL list its tasks under its row, each with a mark, its number, muted, its text and, at the row's end, a details expander. A checked task's mark is a check mark in the success color and an unchecked task's mark is a muted hollow circle. Each task's mark SHALL start where its group's title starts. While the task's details are hidden, the text SHALL be the first line of the task, without Markdown code marks, on one line shortened with an ellipsis when it does not fit.

#### Scenario: [xgHx6medC7fyQXZuuH3188] Checked and unchecked tasks
- **GIVEN** an open group whose task 2.1 is checked and whose task 2.2 is not
- **WHEN** the group's tasks are shown
- **THEN** task 2.1 shows "2.1" and a check mark in the success color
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

### Requirement: Remembered view
A change's chosen view, and the entries chosen in its Artifacts and Log rows, SHALL show again when its page opens again, when the panel is hidden and shown again, and after Orca restarts. They SHALL be kept separately for the sample changes and each worktree, and forgotten with the change's other choices. A change with no chosen view, or whose chosen entry is now disabled, SHALL show Tasks. A view saved as Proposal, Specs or Design SHALL show as Artifacts with that artifact chosen.

#### Scenario: [AzCViMAcvMflKoup8VyYu1] Hidden and shown again
- **GIVEN** the person chose Design in the Artifacts row of a change with a design
- **WHEN** the panel is hidden and shown again
- **THEN** that change's page shows its Artifacts row, Design current, and its design once it is read

#### Scenario: [xOo75DtIyHajpJaUAc8xeA] Page closed and opened
- **GIVEN** the person chose Specs in a change's Artifacts row, then went back
- **WHEN** the person opens its page again
- **THEN** it shows "Specs will show here."

#### Scenario: [QnazA2Hj7Oh1x6ocXntuLu] Two worktrees
- **GIVEN** worktrees "main" and "show-actual-changes" both have a change "add-data-worker", and the person chose Design for it in "main"
- **WHEN** Orca focuses "show-actual-changes"
- **THEN** the page of "add-data-worker" shows Tasks there
- **AND** when Orca focuses "main" again, it shows Design

#### Scenario: [tYAbcK6TpbsE6sBaUHnMMS] An entry disabled since
- **GIVEN** the person showed a change's Log view, and its timing log is then removed
- **WHEN** the change is read again
- **THEN** its page shows Tasks, and Tasks is the current entry

#### Scenario: [SvpkyoqcVumnV3eLcVshLa] A change removed and added again
- **GIVEN** the person chose Design for "add-data-worker"
- **WHEN** a read finishes without "add-data-worker", and a later read finds it again
- **THEN** its page shows Tasks

#### Scenario: [BBvBuVUf44yDBgUJN2M6tL] A view saved before the Artifacts entry
- **GIVEN** the panel saved Design as a change's view, from a strip that showed Design as an entry of its own
- **WHEN** that change's page shows
- **THEN** Artifacts is the current entry, and its row shows Design current, with the Design view under it

#### Scenario: [P2dezW33l1qS91YvYPfkPp] Events after a restart
- **GIVEN** the person chose Events in a change's Log row
- **WHEN** Orca restarts and the panel shows that change's page
- **THEN** Log is the current entry, and its row shows Events current, with the change's events under it once they are read

### Requirement: Log entry
A change's "Log" entry SHALL show its Log row (see "Log row") under its strip, and under that the view chosen in it. It SHALL be enabled only for a change with a timing log, and disabled for one whose time is only a rough span, or that has no time at all.

#### Scenario: [turmf34BVUF6SbnE5fkuQp] A change with a timing log
- **GIVEN** a change with 13 minutes of busy time from its timing log
- **WHEN** its page shows
- **THEN** its strip shows an enabled "Log" entry after "Tasks"

#### Scenario: [SjUrO5Uqn6TpQSEp5QOY88] Showing the time
- **GIVEN** a change with a timing log, whose page shows its task groups, and in whose Log row nobody chose an entry
- **WHEN** the person presses "Log"
- **THEN** its time tree shows under its Log row, starting with its first phase, in place of the groups
- **AND** Log is the current entry, and the names of Tasks and Artifacts are muted

#### Scenario: [aRfN132O7Pm8SjyY6Gsb7T] Back to Tasks from the time
- **GIVEN** a change whose page shows its Spent view
- **WHEN** the person presses "Tasks"
- **THEN** its task groups show again, and Tasks is the current entry

#### Scenario: [U9gxvmZ8ARJjHV2vfYOga1] A rough span only
- **GIVEN** a change without a timing log, created 3 days ago
- **WHEN** its page shows
- **THEN** its "Log" entry is disabled

#### Scenario: [T7m9HWmNuQhDtIjHMHgIFF] No time at all
- **GIVEN** a change with neither a timing log nor a creation date
- **WHEN** its page shows
- **THEN** its "Log" entry is disabled

### Requirement: Spent view
A change's Spent view SHALL show, under its Log row, a row for each phase of the change's time breakdown (see panel-data's "A change's time breakdown"), in its order, then its footer (see "Footer of the Spent view"). An open phase SHALL list its items under its row. The rows SHALL be drawn as the task groups and tasks are: a phase like a group, with a chevron and a guide while open, and an item like a task, its mark where its phase's name starts.

#### Scenario: [WhN2CFIl6Eoup1ymq12EWB] Phases in order
- **GIVEN** a change whose log started explore, then apply, then verify
- **WHEN** the person shows its Spent view
- **THEN** rows for "Explore", "Apply" and "Verify" show first, in that order, then the footer

#### Scenario: [T5oiZGiLeZGDA4GKrdJyZS] An open phase
- **GIVEN** a change whose apply phase holds tasks 1.1 and 1.2, and whose apply phase is open
- **WHEN** its Spent view shows
- **THEN** rows for tasks 1.1 and 1.2 show under the "Apply" row
- **AND** a guide runs under the phase's chevron to the end of task 1.2's row
- **AND** each task's mark starts where "Apply" starts

#### Scenario: [Mfrb3ruxX5lfWgchDYEP75] Lines before the first phase
- **GIVEN** a change whose log holds lines before its first phase started
- **WHEN** its Spent view shows
- **THEN** a phase row "Before a phase" shows first

### Requirement: Spent items
An item that ticks a task SHALL show the done mark (see "A done task's mark"), the task's number, muted, and its text's first line, as a task row does. An item that writes an artifact SHALL show a muted bullet, its file and, muted after a dot, how it was written. A phase with time left after its last item SHALL end with "After the last of these", muted, without a mark. A task ticked in the same edit as the one before it SHALL show "with <number>", muted, in place of its amount and line.

#### Scenario: [XjeNnbn7Kl8VuKCKOvxWTg] A task item
- **GIVEN** an apply phase whose item ticks task 2.1, "Add the Spent view's rows", done
- **WHEN** the phase is open
- **THEN** its row shows a check mark in the success color, "2.1", muted, and "Add the Spent view's rows"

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

### Requirement: Reading a change's time
A change's time breakdown SHALL be read only while its Spent view shows: when it first shows, and again when a read finds the change's busy time changed. Until the first answer, the view SHALL show "Reading the time…", muted, under its Log row. A read that fails SHALL show "Couldn't read the time: <reason>", muted, in its place, or keep the rows of an earlier answer.

#### Scenario: [3pLeDkkWGzpfbQgxp5RSUn] Showing the view
- **GIVEN** a change with a timing log, whose Spent view never showed
- **WHEN** the person presses its "Log" entry
- **THEN** "Reading the time…" shows under its Log row until its time tree replaces it

#### Scenario: [zGgduFryZaDM9GXq53eQyY] Work goes on
- **GIVEN** a change's Spent view shows, and an agent finishes a turn on the change
- **WHEN** the next read of the changes finds its busy time grown
- **THEN** its time tree is read again and shows the new amounts

#### Scenario: [HkIIp80Jx76kEZDVeiZqbQ] Nothing new
- **GIVEN** a change's Spent view shows, and nothing is written to its log
- **WHEN** further reads of the changes finish
- **THEN** its time breakdown isn't read again

#### Scenario: [6zumStWINjXktcQgiGIf9s] A failed read
- **GIVEN** a change's Spent view, whose log the person's account may not read
- **WHEN** its time is read
- **THEN** the view shows "Couldn't read the time:" and the reason, muted

#### Scenario: [ci9QoeKRxHaLDa2TgeCHdk] A hidden view
- **GIVEN** a change's Spent view showed, then the person chose Tasks
- **WHEN** its busy time grows
- **THEN** its time breakdown isn't read
