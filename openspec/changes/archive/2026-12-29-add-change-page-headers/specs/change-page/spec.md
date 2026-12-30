# Spec Delta

## ADDED Requirements

### Requirement: Header of the Tasks view
Over its task groups, a change's Tasks view SHALL show a header on one row, drawn as a list's is (see change-list's "List header"): the groups button (see "Expanding the change's groups"), a muted text (see "What a full bar stands for on a page"), and at its right edge the entries "Tasks", "Busy" and "Cost", in that order. Where they don't all fit, the text SHALL be shortened, with an ellipsis. A divider across the page SHALL follow it. Without task groups, no header SHALL show.

#### Scenario: [O2VMhdRZerhdmta3PmvmeY] Over the groups
- **GIVEN** a change with a timing log and tasks ticked in it
- **WHEN** its Tasks view shows
- **THEN** its header's button stands over the groups' chevrons, and its text starts where the groups' titles do
- **AND** "Cost", its last entry, ends at the page's right edge, and a divider comes between the header and the first group

#### Scenario: [auAteOTLmmGevCsFFeRK6o] A narrow panel
- **GIVEN** a panel too narrow for the header's text beside its entries
- **WHEN** the header shows
- **THEN** the text ends in an ellipsis, on one line, and the three entries show whole

#### Scenario: [sx6nohC2GuvQIzzSDVkq4K] No tasks yet
- **GIVEN** a change without tasks
- **WHEN** its Tasks view shows
- **THEN** "No tasks yet." shows, with no header over it

### Requirement: Choosing what a page's rows show
The current entry of a header on a change's page SHALL be the one that names what the rows under it show. A press on another entry SHALL have them show what it names. It SHALL be the same choice as in the header of the change's own list (see change-list's "Choosing what rows show"), so it holds for that list and for the pages of all its changes, and leaves the other list's as it is.

#### Scenario: [q3manmLCBUXjNK81VL63px] Straight to the costs
- **GIVEN** an active change's Tasks view, whose rows show their tasks, and whose tasks have busy times and costs
- **WHEN** the person presses "Cost" in its header
- **THEN** its groups' and tasks' rows show their costs, and "Cost" is the current entry

#### Scenario: [fItTCuQ5vZ8Tg4Kc7r1d5k] Back to the tasks
- **GIVEN** the same view, whose rows show costs
- **WHEN** the person presses "Tasks"
- **THEN** every group's row ends with its count and progress line, in their colors, and no task's row shows a cost

#### Scenario: [GIs2ifwFM2ZDR0PPUlG5IS] The same choice as the list's
- **GIVEN** the rows of both lists show their tasks, and the person pressed "Busy" on an archived change's page
- **WHEN** the person goes back to the Archived tab
- **THEN** "Busy" is the current entry of its header, and its rows show their busy times
- **AND** the Active tab's rows still show their tasks

#### Scenario: [SpADztouYQF61g7rr73TWO] From one view to the other
- **GIVEN** the person pressed "Cost" in the header of a change's Tasks view
- **WHEN** the person presses "Log" in its strip, with "Spent" current in its Log row
- **THEN** "Cost" is the current entry of its Spent view's header too, and its phases' rows show their costs

### Requirement: Groups with times or costs
While rows show busy times or costs, a group's row SHALL end with its count of tasks, muted, then a dot, its tasks' times or costs added up, and a bar filled to its share of the largest group's. The amount and the bar SHALL have the colors of a change's in a list (see change-list's "Colors of a row's time or cost"), by the group's tasks. The bar SHALL be named "<share>% of the longest time" or "<share>% of the highest cost". A group without that amount SHALL show its muted count alone.

#### Scenario: [CozwpY9kagwffeAbRE7JCL] Busy times
- **GIVEN** rows show busy times, and a change whose group "1. Setup" has its 2 tasks checked, with 1 minute of busy time added up, and "2. Load" 2 of its 4, with 5 minutes
- **WHEN** its Tasks view shows
- **THEN** the first group's row ends with "2 · 1m", "1m" in the success color, and a bar filled to 20% in the accent color, named "20% of the longest time"
- **AND** the second one's ends with "2/4 · 5m", "5m" in the warning color, and a full bar in the warning color

#### Scenario: [ffSzkXigTBFmLkXObkBRHs] Costs
- **GIVEN** rows show costs, and the same change, whose groups cost $0.50 and $2
- **WHEN** its Tasks view shows
- **THEN** their rows end with "2 · $0.50" and "2/4 · $2", and bars filled to 25% and to the end

#### Scenario: [v0drFqy3E8uPJmVjK46qy5] A group not started
- **GIVEN** rows show busy times, and the same change has a third group, "3. Order", with none of its 5 tasks checked
- **WHEN** its Tasks view shows
- **THEN** the third group's row ends with "5", muted, with no bar, where the other rows' texts end

### Requirement: Tasks without the chosen time or cost
While no group of a change has a busy time that doesn't round to 0 seconds, "Busy" SHALL be disabled in the header of its Tasks view, and while none has a cost, "Cost". With neither, the header SHALL show without its entries. While what the person chose can't show so, the rows SHALL show their tasks, with "Tasks" as the current entry. The choice SHALL stay as it is, for the list and for the other pages, until the person presses an entry, "Tasks" too.

#### Scenario: [GrHIrMtLE5R88i1HVa4Pji] No log
- **GIVEN** the person chose "Busy" for the active changes
- **WHEN** the page of an active change with tasks and no timing log shows
- **THEN** its header shows the groups button and "Full: all done", and no entries
- **AND** its groups' rows show their counts and progress lines, in their colors

#### Scenario: [Myvii8y3xzMlJSBZd7hj8E] No task ticked in the log
- **GIVEN** a change with 6 minutes of busy time, none of whose tasks is ticked in its log
- **WHEN** its Tasks view shows
- **THEN** its header shows no entries
- **AND** once an agent ticks a task and the log holds 40 seconds for it, the header shows them

#### Scenario: [vjxDeKTOs7TDlksX5mD1SX] No cost
- **GIVEN** the person chose "Cost", and a change whose tasks have busy times, but whose requests can't be priced
- **WHEN** its Tasks view shows
- **THEN** its header shows "Cost" disabled and "Tasks" as the current entry
- **AND** back on its list, whose other changes have costs, the rows still show their costs

### Requirement: Header of the Spent view
Between its Log row and its phases, a change's Spent view SHALL show a header, drawn as its Tasks view's is, with a divider after it: the phases button (see "Phases button"), a muted text (see "What a full bar stands for on a page"), and at its right edge the entries "Busy" and "Cost", in that order. "Cost" SHALL be disabled for a change none of whose requests can be priced. Until the change's time is read, and for a change without a timing log, no header SHALL show.

#### Scenario: [Dmni1fPupP2kiPOtiSvKcR] Over the phases
- **GIVEN** a change with a timing log, whose requests can be priced
- **WHEN** its Spent view shows
- **THEN** a header follows its Log row, its button over the phases' chevrons, and its text where the phases' names start
- **AND** it reads "Busy" and "Cost" at its right edge, and no "Tasks"

#### Scenario: [gE6ELI6uwW1adcEw8XhXV8] Nothing priced
- **GIVEN** the person chose "Cost", and a change whose every request was made on a model the rates don't list
- **WHEN** its Spent view shows
- **THEN** "Cost" is disabled in its header and "Busy" the current entry, and its rows show busy times

#### Scenario: [4fU55JOZiyvj0Nl3vDEc7a] Before the first answer
- **GIVEN** a change whose time isn't read yet
- **WHEN** its Spent view shows
- **THEN** "Reading the time…" shows under its Log row, with no header

#### Scenario: [ChzGFa0v1LBJ4T3dGMH0YN] Events
- **GIVEN** a change's Spent view shows, with its header
- **WHEN** the person presses "Events" in the Log row
- **THEN** the change's events come right under the Log row, with no header between them

### Requirement: What a full bar stands for on a page
The header of a change's Tasks view SHALL say what a full bar stands for in its groups' rows: "Full: all done" while they show their tasks, else the longest time or the highest cost of a group, as "Full: 5m" or "Full: $2", written as that group's row writes it. The header of its Spent view SHALL name what its rows' bars are shares of: the change's busy time, as "Full: 13m", or the cost of its requests that can be priced, as "Full: $6".

#### Scenario: [xZkOTmbdEkChjDCLXrkXwv] Over the groups
- **GIVEN** a change whose groups took 1 minute and 5 minutes, and whose rows show their tasks
- **WHEN** the person presses "Busy" in the header of its Tasks view, and then "Tasks"
- **THEN** its text reads "Full: all done", then "Full: 5m", and then "Full: all done" again

#### Scenario: [hnBPYvoLSvSoRR1GNALcrv] Over the phases
- **GIVEN** a change with 13 minutes of busy time, costing $6.20, whose Spent view shows busy times
- **WHEN** the person presses "Cost" in its header
- **THEN** its text reads "Full: 13m" and then "Full: $6"

#### Scenario: [Qq0bftpaRbmwJLzib14Dkr] A long time
- **GIVEN** a change with 13 hours 55 minutes of busy time
- **WHEN** its Spent view shows busy times
- **THEN** its header reads "Full: 13h 55m"

### Requirement: Place of the buttons that expand all
The button that expands or collapses all that a change's view folds SHALL stand at the page's left edge, right over the chevrons of the view's rows: it starts the header of the Tasks and of the Spent view, and the Artifacts row over the Proposal and the Design view. In a header or an Artifacts row without such a button, its place SHALL stay empty, so what comes after it keeps its own.

#### Scenario: [xhWIeRDOIzpNS2D3OzGalr] Over the sections
- **GIVEN** a change's Proposal view shows, with its sections
- **WHEN** the person looks at its Artifacts row
- **THEN** the row starts with "Collapse all sections", right over the sections' chevrons, then "Proposal", "Specs" and "Design", then the button that opens the file

#### Scenario: [dqQwwQLQgRA42oUKYAybjD] From Proposal to Specs
- **GIVEN** a change's Proposal view shows
- **WHEN** the person presses "Specs" in its Artifacts row
- **THEN** the button at the row's start goes, and "Proposal", "Specs" and "Design" keep their places

#### Scenario: [d1XGqpN82S8CxrnHMyI4um] Phases without items
- **GIVEN** a change none of whose phases holds an item
- **WHEN** its Spent view shows
- **THEN** its header shows no button, and its text still starts where the phases' names do

### Requirement: A view opens at its top
Each view of a change's page SHALL open at its top, however far the view before it was scrolled: those of the artifact strip, the Artifacts row and the Log row. The page of another change SHALL too. A press within a view and a reload SHALL leave the view where it is.

#### Scenario: [Oun3Otlz1t3kzMcVM11Pt8] Another view after scrolling
- **GIVEN** a change's Proposal view, scrolled to its end
- **WHEN** the person presses "Design"
- **THEN** the design shows from its first section

#### Scenario: [Q1PjcYA4TGWPkolSEAcInj] The other log view after scrolling
- **GIVEN** a change's Spent view, scrolled down
- **WHEN** the person presses "Events"
- **THEN** the latest events show first

#### Scenario: [QrD5T6Uq6dKTN7QZY3U3pA] Opening rows in a scrolled view
- **GIVEN** a change's Tasks view, scrolled down
- **WHEN** the person opens a group, or a reload brings a task that is done now
- **THEN** the view stays where it is scrolled to

#### Scenario: [5Nq6iqOAnbQnhdlGtR6Qnk] Another change after scrolling
- **GIVEN** a change's page, scrolled down, with the Sessions footer open under it
- **WHEN** the person opens another change's page from the footer
- **THEN** that page shows from its top

## MODIFIED Requirements

### Requirement: Change page title row
A change's page SHALL show a title row at the start of the header: a back button, then the change's name, in larger text than the names in the list, then a badge naming the change's kind, "Active" or "Archived". The name SHALL start right after the back button, where an active change's name starts in its row in the Changes view, and SHALL be shortened with an ellipsis when it is too long, on one line with the badge, which stays in view right after it. The row SHALL show no task count.

#### Scenario: [FCHk4ZjR7WMlqEcgYRQVOU] Title row contents
- **GIVEN** the page for "add-data-worker", which has artifacts and 2 of its 11 tasks checked
- **WHEN** the page shows
- **THEN** the header shows a back button, then "add-data-worker", then an "Active" badge, and under them the change's facts (see "Facts under a change's name")
- **AND** the row shows no "2/11" count

#### Scenario: [CX8Dgg5c8sqebmdaI2t9eD] An archived change's badge
- **GIVEN** the page of the archived change "2026-12-17-tidy-up"
- **WHEN** the page shows
- **THEN** the title row shows "tidy-up", then an "Archived" badge

#### Scenario: [VttcxpKcLuk350mgHkt9lt] Name lined up with the list
- **GIVEN** the Changes view lists "add-data-worker"
- **WHEN** the person opens its page
- **THEN** the name in the title row starts as far from the panel's left edge as the name in its row did in the list

#### Scenario: [ZNYFrTn3SaC3oxqJqyqCPc] A long name
- **GIVEN** a change whose name is longer than the title row has room for
- **WHEN** its page shows
- **THEN** the name is shortened with an ellipsis on a single line
- **AND** the badge shows in full right after it
- **AND** the header's buttons show in full at the end of the same line

#### Scenario: [3BvX4xb0h161UUSRgziwvl] A change without artifacts
- **GIVEN** a change without artifacts, with task groups
- **WHEN** its page shows
- **THEN** its title row shows its name and badge, and nothing between them and the header's buttons

### Requirement: Change dashboard
Between its title row and its artifact strip, a change's page SHALL show a dashboard: a row of cells, each a muted heading over a larger value, then its progress row. An active change's cells are "Spent", "Tasks" and, while it has an unchecked task, "Next"; an archived one's are "Spent", "Archived" and "Tasks". Its cells SHALL be equally wide, and a text too long for its cell SHALL end in an ellipsis. Once a reload no longer finds the change, no dashboard SHALL show.

#### Scenario: [HdgZCWks3t85XnANVcnfU4] A change under way
- **GIVEN** an active change with 2 of its 11 tasks checked, the first unchecked one being 2.1, and 1 hour 13 minutes of busy time costing $12.35, and no open session is on it
- **WHEN** its page shows
- **THEN** its dashboard shows "1h 13m" and "$12" under "Spent", "2/11" and "+9" under "Tasks" and "2.1" under "Next"
- **AND** the progress row under them reads "1h 13m · $12" at the start and "2/11 · 18%" at the end

#### Scenario: [l3CCSSKEwiOkA1hFixV6tf] An archived change
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-17-show-actual-changes` has 15 of its 15 tasks checked, no timing log and the creation date 2026-12-16
- **WHEN** its page shows
- **THEN** its dashboard shows "~1d" under "Spent", "Dec 17" under "Archived" and "15" under "Tasks", and nothing more but its progress row
- **AND** the progress row reads "~1d" at the start, "Dec 17" in the middle and "15 · 100%" at the end

#### Scenario: [CjN9u5lLVhve57cM5F2Y7E] A narrow panel
- **GIVEN** a panel too narrow for every cell's text
- **WHEN** a change's page shows
- **THEN** every cell keeps as much of the row as the others
- **AND** each heading or value that doesn't fit its cell ends in an ellipsis

#### Scenario: [W421q6HJS4DRdHRlIUMShR] A change no longer found
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** a reload finishes without "add-data-worker" among the active changes
- **THEN** its dashboard no longer shows

### Requirement: Change dashboard's values
"Spent" SHALL show the change's time, written as in "Change time", or "–" without one, and its cost, as change-list's "Spent cell" says. "Archived" SHALL show the change's archive date (see "Archive dates in words"), or "Unknown" without one. "Tasks" SHALL count the change's checked tasks of all of them, as change-list's "Dashboard counts" says, or show "0" without tasks. "Next" SHALL show the number of the change's first unchecked task.

#### Scenario: [bLKnbmF0uYSMkxZxF69tRu] Every task checked
- **GIVEN** an active change with 16 of its 16 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard shows "16" under "Tasks", with no "Next"

#### Scenario: [GrrVOD0Wq6TYrn4HeYqsCC] A change without tasks
- **GIVEN** an active change without tasks
- **WHEN** its page shows
- **THEN** its dashboard shows "0" under "Tasks", with no "Next"

#### Scenario: [9d1A3IrNY7dNHrqtxrHeAw] Archived with tasks left
- **GIVEN** an archived change with 2 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard shows "2/3" under "Tasks" in the warning color and "+1" in the same color, with no "Next"

#### Scenario: [7YLcRnEL04htM3c054mjO6] A folder without a date
- **GIVEN** an archived change in the folder `old-experiment`
- **WHEN** its page shows
- **THEN** its dashboard shows "Unknown" under "Archived"

#### Scenario: [ltcCiGlc9DA2iKNB4bS01a] No time
- **GIVEN** an active change with no timing log and no creation date
- **WHEN** its page shows
- **THEN** its dashboard shows "–" under "Spent"

### Requirement: Expanding the change's groups
While a change with task groups shows its Tasks view on its page, the view's header SHALL start with the groups button. The button steps the groups through three states: only the group holding the first unchecked task open, then every group open, then every group collapsed, and round again. A change without task groups, or one the last reload no longer found, SHALL show no groups button.

#### Scenario: [OggSIEydSGiKv8VAfeqjG4] Stepping through the groups
- **GIVEN** the page for a change with three groups, whose second group holds its first unchecked task, with only that group open
- **WHEN** the person presses the groups button three times
- **THEN** the first press opens every group
- **AND** the second press collapses every group
- **AND** the third press opens only the second group

#### Scenario: [H4xg7TrHBeOv07qL6uATeB] At the end of the artifacts
- **GIVEN** a change with the four artifacts and task groups, showing its Tasks view
- **WHEN** its page shows
- **THEN** nothing comes after "Artifacts" in its artifact strip
- **AND** the groups button comes first in the header under the strip

#### Scenario: [1S2JH4KPYl9vVpTCjCf3vS] No artifacts
- **GIVEN** a change on a schema other than spec-driven, with task groups
- **WHEN** its page shows
- **THEN** the header under its dashboard starts with the groups button

#### Scenario: [vNWejLcBJOgCoXk5FVt3lv] No groups
- **GIVEN** a change without task groups
- **WHEN** its page shows
- **THEN** no groups button shows on it

#### Scenario: [LJqM8rZa7LPEVWwkEya33H] Another view
- **GIVEN** the page for a change with task groups
- **WHEN** the person presses "Artifacts" in its artifact strip
- **THEN** no groups button shows
- **AND** the strip's entries keep their places

### Requirement: Fixed title row and artifacts
A change's page SHALL keep the header, with the change's title row, and, under it, the change's dashboard, its artifact strip, the Log row or the Artifacts row that shows, and the header of the view at the top of the panel, while the content below them scrolls.

#### Scenario: [0pTvxpkSpIhHYwEI82lZPP] Scrolling a long page
- **GIVEN** a change's page on its Tasks view, whose content is taller than the space the panel gives it
- **WHEN** the person scrolls the panel
- **THEN** the header with its title row, the dashboard, the artifact strip and the header over the groups stay visible at the top of the panel
- **AND** only the groups and their tasks move

#### Scenario: [L5Bx0NAhD5hpusWxY3edgk] Scrolling a Spent view
- **GIVEN** a change's Spent view with more rows than the panel has room for
- **WHEN** the person scrolls the panel
- **THEN** "Spent" and "Events" and the header under them stay in place, with "Expand all phases" or "Collapse all phases"

#### Scenario: [d7NuetcOGQucs7gPGuMVch] Scrolling a proposal
- **GIVEN** a change's Proposal view with more text than the panel has room for
- **WHEN** the person scrolls the panel
- **THEN** the Artifacts row stays in place, with the buttons at its start and at its end

### Requirement: Change page content
Below its dashboard, which ends with its progress row, a change's page SHALL show all of the change's content, of which the lists show only a summary (see change-list's "What a change's details hold"): its artifact strip, then the view chosen in it, whose rows scroll under what stays in place (see "Fixed title row and artifacts"). It SHALL start at the page's left edge.

#### Scenario: [HuDblWQcRhlLC6sXsIZcke] Details on the page
- **GIVEN** a change with tasks, whose second group holds its first unchecked task, and whose view nobody chose
- **WHEN** its page shows
- **THEN** the page shows its dashboard, which ends with its progress row, then its artifact strip, then the header of its Tasks view, then its task groups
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
- **THEN** its Log row shows under the strip, starting at the page's left edge, then the header of its Spent view and its time tree, starting with its first phase, in place of the task groups
- **AND** the dashboard and its progress row stay as they were

#### Scenario: [E7nZ9COnb7ydcW2CgDc7bZ] Artifacts on the page
- **GIVEN** the page for a change with tasks and a proposal, whose artifact nobody chose
- **WHEN** the person presses "Artifacts"
- **THEN** its Artifacts row shows under the strip, starting at the page's left edge, then its proposal's sections
- **AND** when the page scrolls, the row stays in place under the strip

### Requirement: Spent view on a change's page
A change's Spent view SHALL start at the page's left edge: its phase chevrons and their guides start there. While it shows, its header stays in place over them (see "Header of the Spent view").

#### Scenario: [4Cgq1TRaSnKsFeTxgM9wOx] From the left edge
- **GIVEN** the page for a change with a timing log, showing its Spent view
- **WHEN** the page shows
- **THEN** its phases' chevrons start at the page's left edge
- **AND** the divider over its footer runs from the page's left edge to its right edge

#### Scenario: [mBG5v0QKYPVxwMKP6sK4sa] The measure carries over
- **GIVEN** the person pressed "Cost" in the header of the Spent view of "add-data-worker"
- **WHEN** the person goes back and opens the page of another change of the same list, on its Spent view
- **THEN** it shows costs

#### Scenario: [djDnjJZbideSmrdZpdZXEp] The wall time open on the page
- **GIVEN** a change's page showing its Spent view, "Wall time" open in its footer
- **WHEN** the page shows
- **THEN** a divider follows the last phase's row under "Wall time"

### Requirement: Artifact strip
A change's page SHALL show three pressable entries on one full-width row: "Tasks", "Log" and "Artifacts". Each entry SHALL be as wide as its name needs, plus an equal share of the room left; when the names don't all fit, the longer ones SHALL be shortened first, with an ellipsis. The view's entry SHALL show as the current one, its name in full color and bold and the others' muted. Tasks SHALL be disabled while its artifact is blocked or skipped, and Artifacts while every artifact under it is.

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

### Requirement: Changes without artifacts
A change without artifacts to show, such as one on a schema other than spec-driven, SHALL show no artifact strip on its page: the header of its Tasks view and its task groups, or "No tasks yet.", SHALL come right under its dashboard.

#### Scenario: [JCDRk0JSP5C510AKTDA4ub] A change on another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** no artifact strip shows under its dashboard
- **AND** the header, starting with the groups button, and then its task groups come right under the dashboard

#### Scenario: [9ICMSCCTtQY4XL9usideTg] Without tasks either
- **GIVEN** a change on a schema other than spec-driven, without tasks
- **WHEN** its page shows
- **THEN** "No tasks yet." alone shows under its dashboard

### Requirement: Task groups
Below its header, a change's Tasks view SHALL list the change's task groups in their order in the change's task list. Each group row shows the group's title, its leading number muted, and at the row's end its count of checked tasks and the count's progress line, in the same form as a change row's, or what takes their place while rows show times or costs (see "Groups with times or costs"). A group without any tasks SHALL not be shown.

#### Scenario: [x4Tzmp9GBlWAFsszZz53F3] Group rows
- **GIVEN** a change whose task list has the groups "1. Worker entry" with 2 of 2 tasks checked, "2. Load changes" with 2 of 4 tasks checked and "3. Order" with 0 of 3 tasks checked
- **WHEN** its page shows
- **THEN** a row for "1. Worker entry" showing "2" in the success color and a full progress line comes first
- **AND** a row for "2. Load changes" showing "2/4" in the warning color and a half-filled progress line comes next
- **AND** a row for "3. Order" showing a muted "3" and an empty progress line comes last

#### Scenario: [NTEpzNm4YIIEFfNK9eek5n] A group's number
- **GIVEN** a group titled "1. Worker entry"
- **WHEN** its row is shown
- **THEN** "1." is muted
- **AND** "Worker entry" shows in the same color as a change's name

#### Scenario: [hUIHHaam8oWAhvLYMZrqrs] A title without a number
- **GIVEN** a group titled "2024 roadmap"
- **WHEN** its row is shown
- **THEN** the whole title shows in the same color as a change's name

#### Scenario: [gWNnwg2YnKhP4FNz1tqiZs] A group without tasks
- **GIVEN** a change whose task list ends with a group that has notes but no tasks
- **WHEN** its page shows
- **THEN** that group is not shown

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
- **THEN** the row stays in place under the strip, and the view under it moves

### Requirement: Spent view
A change's Spent view SHALL show, under its header, a row for each phase of the change's time breakdown (see panel-data's "A change's time breakdown"), in its order, then its footer (see "Footer of the Spent view"). An open phase SHALL list its items under its row. The rows SHALL be drawn as the task groups and tasks are: a phase like a group, with a chevron and a guide while open, and an item like a task, its mark where its phase's name starts.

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

### Requirement: Phases button
While a change's Spent view shows, its header SHALL start with a button that opens every phase with items while any of them is collapsed, and collapses them all once every one is open. It SHALL be named "Expand all phases" or "Collapse all phases", with the tooltip "Expand all" or "Collapse all". Without a phase with items, the header SHALL show no such button.

#### Scenario: [dWOAQNqjnpYWpfhFRkKm0q] Expanding every phase
- **GIVEN** a change's Spent view shows explore, apply and verify, each with items, and only verify open
- **WHEN** the person presses "Expand all phases"
- **THEN** all three phases are open
- **AND** the button is named "Collapse all phases"

#### Scenario: [1JKJMcveSQnqMZNKCgQbW9] Collapsing them all
- **GIVEN** every phase with items is open
- **WHEN** the person presses "Collapse all phases"
- **THEN** every phase is collapsed

#### Scenario: [ztTM2gxoEYL9U9JTnLuOY0] Remembered as the chevrons' choices
- **GIVEN** the person expanded every phase of "add-data-worker" with the button
- **WHEN** the person goes back and opens its page again
- **THEN** every phase with items is still open

#### Scenario: [tHf1gHBgb9mKCjun0m5w5l] Another view
- **GIVEN** a change's page on its Tasks view
- **WHEN** it shows
- **THEN** its header starts with the groups button, and no phases button shows

### Requirement: Spent view's measure
A change's Spent view SHALL show costs while the choice for its change's list, the active changes' or the archived ones', is their costs (see "Choosing what a page's rows show"), and busy times otherwise: also while that list's rows show their tasks, which it SHALL leave as they are. A press on the current entry of its header SHALL change nothing, in the list either.

#### Scenario: [GLj3vVg73GhroX01XLaAGB] Costs
- **GIVEN** a change's Spent view shows busy times, and rows show busy times
- **WHEN** the person presses "Cost" in its header
- **THEN** its rows show costs

#### Scenario: [kIrwnnaIoSi9ahTFsFPnrY] Two Spent views
- **GIVEN** two active changes whose pages are on their Spent views, and rows show busy times
- **WHEN** the person presses "Cost" on the first one's page, then opens the second one's
- **THEN** its Spent view shows costs too

#### Scenario: [lU26fZHNHRhARnsd3SjasP] A list that shows its tasks
- **GIVEN** the Active tab's rows show their tasks
- **WHEN** the person opens an active change's Spent view, and presses "Busy" there
- **THEN** its rows show busy times, with "Busy" as the current entry, before the press and after it
- **AND** back on the Active tab, its rows still show their tasks

#### Scenario: [u2FGVE1OvWm0Sl8WMisCDf] Back to busy times
- **GIVEN** the Active tab's rows show their tasks, and the person pressed "Cost" in an active change's Spent view
- **WHEN** the person presses "Busy" there and goes back
- **THEN** the Active tab's rows show busy times, with "Busy" as the current entry of its header

### Requirement: Spent amounts
Each phase and item row SHALL end with its amount in the Spent view's measure (see "Spent view's measure"), muted, then a line in the task counts' column, filled to the row's share of the change's total in that measure; a share above 0 SHALL fill some of it and one under the whole SHALL not fill it all. Its accessible name SHALL read "<share>% of the busy time" or "<share>% of the cost".

#### Scenario: [dbn00ilGpAtxt7BaTIlYjy] Busy times
- **GIVEN** a change with 32 minutes of busy time, whose apply phase took 24 minutes and whose task 1.1 took 1 minute 54 seconds
- **WHEN** its Spent view shows busy times, with apply open
- **THEN** the "Apply" row ends with "24m" and a line filled to 75%
- **AND** task 1.1's row ends with "2m" and a line filled to 6%

#### Scenario: [fxf05mCWkfmSC1SjfOhCL5] Costs
- **GIVEN** a change costing $17.27, whose apply phase cost $13.36
- **WHEN** its Spent view shows costs
- **THEN** the "Apply" row ends with "$13" and a line filled to 77%, named "77% of the cost"

#### Scenario: [8NSkcTXqVLQt4GSkeU8e14] A tiny share
- **GIVEN** a change of 2 hours whose archive phase took 4 seconds
- **WHEN** its Spent view shows busy times
- **THEN** the "Archive" row's line is filled, if only a little

#### Scenario: [NE8CZVBXnHmpuQKcfcNJIK] Lines in one column
- **GIVEN** a change's Spent view, with a phase open
- **WHEN** it shows
- **THEN** every row's line ends at the right edge, in the column where the task groups' count lines end

### Requirement: Change time
A change's progress row SHALL start, under its line, with the change's time, muted, written as change-list's "Times in words" says, then, when it has a cost (see panel-data's "Costs read with the changes"), a dot and the cost, written as change-list's "Costs in words" says. A change with no time SHALL show neither, its count still at the end. Neither SHALL show while a session's status stands there (see "Session's status in the progress row").

#### Scenario: [iqFa1q8abqBROeI5uCwTlh] Logged work
- **GIVEN** a change with 2 of its 11 tasks checked and 1 hour 13 minutes of busy time, costing $12.35, and no open session on it
- **WHEN** its page shows
- **THEN** its progress row reads "1h 13m · $12" at the start and "2/11 · 18%" at the end
- **AND** "1h 13m · $12" is muted

#### Scenario: [dA4lqZmqdZJDJ0WYsN1739] Short spans of work
- **GIVEN** changes with 37 seconds, 125 seconds and 13 minutes of busy time, whose requests can't be priced
- **WHEN** their pages show
- **THEN** their progress rows start with "1m", "2m" and "13m"

#### Scenario: [F6n4LiGj15IvBsAAWerrla] No log
- **GIVEN** a change with no busy time and a rough span of 3 days
- **WHEN** its page shows
- **THEN** its progress row starts with "~3d"

#### Scenario: [BaMeyj4Z5DhHH7NOuYGi9a] Less than a day
- **GIVEN** a change with no busy time, created and archived on the same day
- **WHEN** its page shows
- **THEN** its progress row starts with "<1d", its archive date in the middle (see "Archive date in the progress row")

#### Scenario: [hD3SHLv1i4FG29LhCfKqUJ] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked and 2 minutes 5 seconds of busy time, costing $0.36
- **WHEN** its page shows
- **THEN** "16 · 100%" and "2m · $0.36" are both muted

#### Scenario: [Z7087zxFcTtZlaRhuO1HL4] No time at all
- **GIVEN** a change with 2 of its 11 tasks checked, no timing log and no creation date
- **WHEN** its page shows
- **THEN** its progress row shows nothing at the start and "2/11 · 18%" at the end

#### Scenario: [5fGQ8eKRT0N9CcypvA5Hue] A session on the change
- **GIVEN** an active change with 2 of its 11 tasks checked and 1 hour 13 minutes of busy time, costing $12.35, and an open session on it whose agent works
- **WHEN** its page shows
- **THEN** its progress row shows neither "1h 13m" nor "$12", and "2/11 · 18%" at the end
- **AND** its dashboard still shows "1h 13m" and "$12" under "Spent"

### Requirement: Events view
A change's Events view SHALL show the change's events (see panel-data's "A change's events") as one flat list under its Log row, a row for each, the latest first, with no heading between the rows and nothing to open. While it shows, no header SHALL come between them and the Log row. The rows SHALL show neither busy times nor costs, whatever rows show at their end elsewhere.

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

### Requirement: Sections button
While a change's Proposal view shows, its Artifacts row SHALL start with a button that opens every section with something in it while any of them is collapsed, and collapses them all once every one is open. It SHALL be named "Expand all sections" or "Collapse all sections", with the tooltip "Expand all" or "Collapse all". While no such section's row shows, the row SHALL show no such button.

#### Scenario: [BTgWsWT1XmQ9Vt0DMywua3] Collapsing every section
- **GIVEN** a change's Proposal view shows for the first time, every section open
- **WHEN** the person presses "Collapse all sections"
- **THEN** every section is collapsed
- **AND** the button is named "Expand all sections"

#### Scenario: [5jH5Qw4Lku4yc5Qru69reT] One section collapsed
- **GIVEN** the person collapsed "Why" alone
- **WHEN** the person presses "Expand all sections"
- **THEN** every section with something in it is open

#### Scenario: [uE00Cstx2NYeDKv2scGqpk] Remembered as the chevrons' choices
- **GIVEN** the person collapsed every section of "add-data-worker" with the button
- **WHEN** the person goes back and opens its page again
- **THEN** every section is still collapsed

#### Scenario: [hB4vhUd25iEO4jLvIqurbV] Nothing to collapse
- **GIVEN** a change whose proposal isn't read yet, has no sections, or shows whole as Orca draws Markdown
- **WHEN** its Proposal view shows
- **THEN** its Artifacts row shows no sections button, and the row's entries keep their places

#### Scenario: [ZLk5vbsq7TLk7RDH8OAYpo] Another artifact
- **GIVEN** a change's Proposal view shows
- **WHEN** the person presses "Specs" in its Artifacts row
- **THEN** the row shows no sections button

### Requirement: Design button
While a change's Design view shows, its Artifacts row SHALL start with a button that steps the design's rows through three states: every section open and every decision collapsed, then everything open, then everything collapsed, and round again. For a design without decisions it SHALL step between every section open and every section collapsed. While no row with something in it shows, the Artifacts row SHALL show no such button, its entries keeping their places.

#### Scenario: [E6SYr7Sn8yhz4YPxvXDgHE] Stepping through the rows
- **GIVEN** a change's Design view shows for the first time
- **WHEN** the person presses the button three times
- **THEN** the first press opens every decision too
- **AND** the second press collapses every section
- **AND** the third press opens every section, with every decision collapsed

#### Scenario: [UUPTUhRwI1EoVcnV7Zxy2y] Without decisions
- **GIVEN** a design whose "Decisions" section has no `###` heading, every section open
- **WHEN** the person presses the button twice
- **THEN** the first press collapses every section, and the second opens them all

#### Scenario: [GCVwTcDTCH0KxMS4JsIuTN] Nothing to open
- **GIVEN** a change whose design isn't read yet, has no sections, or shows whole as Orca draws Markdown
- **WHEN** its Design view shows
- **THEN** its Artifacts row shows no such button

## REMOVED Requirements

### Requirement: Times button in a change's Spent cell
**Reason**: The button names only what its next press shows, and the lists already have a header with an entry for each choice.
**Migration**: The entries of the headers over the Tasks and the Spent view make the same choice (see "Choosing what a page's rows show"). What was chosen with the button stays chosen.

### Requirement: What a Spent row's requests ran on
**Reason**: Nearly every change runs on one model and effort throughout, so the rows repeated one name. The Spent view shows busy times where it showed this.
**Migration**: "Models", in the view's footer, lists each model and effort of the whole change, and a row's bar still shows its share.

### Requirement: Footer shares alone
**Reason**: It described the footer while rows show neither times nor costs, which the Spent view no longer does.
**Migration**: The rows under the footer's branches end with their amounts, as "Models by output tokens", "Models by cost" and "Tokens in the Spent view" say, and a line filled to their shares.
