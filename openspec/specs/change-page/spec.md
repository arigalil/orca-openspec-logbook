# change-page Specification

## Purpose
The page for one change, active or archived, in the OpenSpec panel: the only place that shows the change's tasks, time and planning artifacts. It gives them the panel's full width and height, opened from the lists or the Sessions footer and closed back to where it was opened from.

## Requirements

### Requirement: Opening a change's page
Pressing the open button in a change's row in the Changes view SHALL open that change's page, which takes the place of the tabs, the dashboard under them and the list. Every change, active or archived, SHALL have a page, whether or not it has tasks.

#### Scenario: [qnCseqInnOn9GFgurqBjxy] Opening from the Changes view
- **GIVEN** the Changes view lists "add-data-worker"
- **WHEN** the person presses the open button in its row
- **THEN** the page for "add-data-worker" shows
- **AND** the tabs, the dashboard under them and the list no longer show

#### Scenario: [li8cVLhkdtTYIkHX417FYZ] A change without tasks
- **GIVEN** the Changes view lists "add-view-switcher", which has no tasks
- **WHEN** the person presses the open button in its row
- **THEN** the page for "add-view-switcher" shows

### Requirement: Workspace's name on a change's page
A change's page, active or archived, SHALL show the name of the workspace that its change is in on the header's first line, over the change's name: the name that the title row above the tabs shows (see `sidebar-panel`), muted, in smaller text than the change's name, starting at the panel's left edge, and without the "Workspace" badge. A name too long for the room before the header's buttons SHALL be shortened with an ellipsis, on one line.

#### Scenario: [IU6lTTWtUvLjYSCg0hYcPb] An active change
- **GIVEN** Orca focuses the workspace "OSLB-11"
- **WHEN** the person opens the page for "add-data-worker"
- **THEN** "OSLB-11" shows over "add-data-worker", muted and in smaller text, with no "Workspace" badge
- **AND** "OSLB-11" starts at the panel's left edge, over the back button, where it starts above the tabs

#### Scenario: [O4mbVBt1tkXxu1FKLiC4mq] An archived change
- **GIVEN** Orca focuses the workspace "OSLB-11"
- **WHEN** the person opens the page of the archived change "2026-12-17-tidy-up"
- **THEN** "OSLB-11" shows over "tidy-up"

#### Scenario: [lk0CJTPJcxDI8lkNAxdKYP] A workspace without a name of its own
- **GIVEN** the focused worktree has no name of its own, and its branch is "main"
- **WHEN** a change's page shows
- **THEN** "main" shows over the change's name

#### Scenario: [5jfXRaDrz0kC3YfJfEXAJk] Another workspace focused
- **GIVEN** the person left the page for "add-scan" open in the workspace "OSLB-6", and the page for "add-data-worker" in "OSLB-11", which Orca focuses
- **WHEN** Orca focuses "OSLB-6"
- **THEN** the page for "add-scan" shows, with "OSLB-6" over its name

#### Scenario: [CP4vJ3AMQAeUZUvaoPkJnw] A sample change
- **GIVEN** the sample changes show, and Orca focuses the workspace "OSLB-11"
- **WHEN** the person opens the page of a sample change
- **THEN** "OpenSpec Logbook", the name of the sample project, shows over the change's name, and "OSLB-11" doesn't show

#### Scenario: [FitGu8DeOryrK96jLQlNpC] A long name
- **GIVEN** a workspace whose name is longer than the room before the header's buttons
- **WHEN** a change's page shows
- **THEN** the name is shortened with an ellipsis on a single line
- **AND** the header's buttons show in full at the end of that line

#### Scenario: [cZhBDAofcUHR4RVpSvOl7S] A change no longer found
- **GIVEN** a change's page shows in the workspace "OSLB-11"
- **WHEN** a reload finds the change neither among the active ones nor in the archive
- **THEN** "OSLB-11" still shows over the change's name

#### Scenario: [C3ypQ7pk6xZBmbaCnVcoZm] No workspace known yet
- **GIVEN** the person opened a change's page before Orca named the focused workspace
- **WHEN** Orca names it
- **THEN** its name shows on the header's first line, which showed the buttons alone until then
- **AND** nothing else on the page moves

### Requirement: Badge of an archived change
An archived change's page SHALL show an "Archived" badge in its title row, right after the change's name. The badge SHALL always show in full, on the line of the name. An active change's page SHALL show no badge.

#### Scenario: [3lhsNGlg23ZMa4ff57KfsX] An archived change
- **WHEN** the page of the archived change "2026-12-17-tidy-up" shows
- **THEN** an "Archived" badge shows right after "tidy-up", on the same line
- **AND** no badge shows on the line of the workspace's name

#### Scenario: [1650GPQQVv6TIBm10nC8YD] An active change
- **WHEN** the page for the active change "add-data-worker" shows
- **THEN** no badge shows in the header, neither beside "add-data-worker" nor on the line of the workspace's name

#### Scenario: [pGoSMAwo6P6sRLmec7uq6X] A long name
- **GIVEN** an archived change whose name is longer than the title row has room for
- **WHEN** its page shows
- **THEN** the name is shortened with an ellipsis on a single line
- **AND** the "Archived" badge shows in full right after it

#### Scenario: [DXnbVeOuh8x1KvM7oxop0x] A change's badge once it isn't found
- **GIVEN** the page of an archived change shows
- **WHEN** a reload finds the change neither in the archive nor among the active ones
- **THEN** the "Archived" badge still shows right after its name

### Requirement: Change page header
While a change's page shows, the panel's header SHALL start with the workspace's name (see "Workspace's name on a change's page"), on a line that ends with the header's buttons, and under that line SHALL show the change's title row (see "Change page title row"), in place of the one above the tabs. Once the page closes, the header SHALL show the title row above the tabs again.

#### Scenario: [mCSANlmUgJEMOJXlHTuWZu] Header on a change's page
- **GIVEN** the page for "add-data-worker" shows, opened from the changes of the worktree "main"
- **WHEN** the person looks at the header
- **THEN** its first line shows "main", and at its end the header's buttons, Refresh and About
- **AND** the title row of "add-data-worker" comes right under that line, and no "Workspace" badge shows

#### Scenario: [7yfz4vyZjLo7smPLVNa0B9] Leaving the page
- **GIVEN** the page for "add-data-worker" shows, opened from the changes of the worktree "main"
- **WHEN** the person presses the back button
- **THEN** the header reads "main", then a "Workspace" badge

### Requirement: Change page title row
A change's page SHALL show a title row under the header's first line: a back button, then the change's name, in larger text than the names in the list, and after an archived change's name its badge (see "Badge of an archived change"). The name SHALL start right after the back button, where an active change's name starts in its row in the Changes view, and SHALL be shortened with an ellipsis when it is too long, on one line. The row SHALL show no task count.

#### Scenario: [FCHk4ZjR7WMlqEcgYRQVOU] Title row contents
- **GIVEN** the page for "add-data-worker", which has artifacts and 2 of its 11 tasks checked
- **WHEN** the page shows
- **THEN** the title row shows a back button, then "add-data-worker", and under them come the change's facts (see "Facts under a change's name")
- **AND** the row shows no "2/11" count

#### Scenario: [CX8Dgg5c8sqebmdaI2t9eD] An archived change's badge
- **GIVEN** the page of the archived change "2026-12-17-tidy-up"
- **WHEN** the page shows
- **THEN** the title row shows "tidy-up", without the date, then the "Archived" badge

#### Scenario: [VttcxpKcLuk350mgHkt9lt] Name lined up with the list
- **GIVEN** the Changes view lists "add-data-worker"
- **WHEN** the person opens its page
- **THEN** the name in the title row starts as far from the panel's left edge as the name in its row did in the list

#### Scenario: [ZNYFrTn3SaC3oxqJqyqCPc] A long name
- **GIVEN** an active change whose name is longer than the title row has room for
- **WHEN** its page shows
- **THEN** the name is shortened with an ellipsis on a single line
- **AND** it takes the room under the header's buttons too, as far as the panel's right edge

#### Scenario: [3BvX4xb0h161UUSRgziwvl] A change without artifacts
- **GIVEN** an active change without artifacts, with task groups
- **WHEN** its page shows
- **THEN** its title row shows its back button and its name, and nothing after them

### Requirement: Change page back button
The title row's back button SHALL be a 24px "×" icon button whose tooltip reads "Back" and whose accessible name reads "Back to Changes".

#### Scenario: [Lt6iItdB7jrUEPqVdFw97N] Back button name
- **WHEN** the person points at or focuses the back button
- **THEN** its tooltip reads "Back"
- **AND** its accessible name reads "Back to Changes"

### Requirement: Goal under a change's name
A change's page SHALL show the change's goal in the header, under its name, in full color and in smaller text than the name, and its facts, muted, right after the goal in the same paragraph, apart by " · ". The goal SHALL show in full, going on to further lines where it doesn't fit on one. A change without a goal SHALL show its facts right under its name.

#### Scenario: [Ozoim2eELutHjRnexSJ1LY] A change with a goal
- **GIVEN** the active change "add-data-worker", whose goal is "Read changes in the worker"
- **WHEN** its page shows
- **THEN** the header shows its name, under it "Read changes in the worker", in full color, and on the same line " · " and its facts, muted

#### Scenario: [2XGJmGXuzJYGD9f6CAZmk7] An archived change
- **GIVEN** an archived change with a goal
- **WHEN** its page shows
- **THEN** its goal shows under its name, with its facts after it, as an active change's does

#### Scenario: [mRAbYFM9KLXhZZEwcfScWU] A goal longer than a line
- **GIVEN** a panel 280px wide and a change whose goal has 80 characters
- **WHEN** its page shows
- **THEN** the whole goal shows on several lines, each from where the name starts to under the middle of the header's last button
- **AND** the workspace's name and the header's buttons stay on the first line, and the back button and the change's name on the second

#### Scenario: [aHQwOHOfOmoXwDQq4CjjIb] A change without a goal
- **GIVEN** a change without a goal
- **WHEN** its page shows
- **THEN** its facts show right under its name, with no empty line between them

#### Scenario: [tkqOrMFY5WG2wLjCg8BInu] Scrolling the page
- **GIVEN** the page of a change with a goal, longer than the panel is tall
- **WHEN** the person scrolls it
- **THEN** the goal stays in place with the header

#### Scenario: [n79vWSXYEtMEg2xHtvSNgX] Once on the page
- **GIVEN** the page of a change with a goal
- **WHEN** the page shows
- **THEN** the goal shows in the header alone, and not again above the artifact strip

#### Scenario: [RVsvI5Zf3lIgFLmzqDhkQ2] A change no longer found
- **GIVEN** the page of a change with a goal shows
- **WHEN** a reload finds the change neither among the active ones nor in the archive
- **THEN** the header keeps its name, with no goal under it

### Requirement: Facts under a change's name
Under a change's name and goal, its page SHALL show muted facts its dashboard doesn't, apart by " · ", starting with a capital unless after a goal: the day the change was created, for an archived change how many days it stayed open, from that day to the date its folder's name starts with, how many of its artifacts are done, then when its list, the active changes or the archive, was last synced, or the sample changes loaded (see `panel-data`). A fact without data SHALL be left out.

#### Scenario: [VMkQcI4n7Sptq4pEUG0kw9] An active change
- **GIVEN** the active change "add-scan", created on Dec 14, with 3 of its 4 artifacts done
- **AND** the active changes were last synced at 14:32
- **WHEN** its page shows
- **THEN** the line under its name reads "Created Dec 14 · 3/4 artifacts · synced 14:32"

#### Scenario: [rRTJX0pKGT5Ht9CDE5ecLx] An archived change
- **GIVEN** the archived change "2026-12-17-tidy-up", created on Dec 14, with its 4 artifacts done
- **AND** the archive was last synced at 14:30
- **WHEN** its page shows
- **THEN** the line under its name reads "Created Dec 14 · archived after 3 days · 4/4 artifacts · synced 14:30"

#### Scenario: [t9wr8ZscULTmG1lEkaIra5] Archived on the day it was created
- **GIVEN** an archived change created on the date its folder's name starts with
- **WHEN** its page shows
- **THEN** its facts say "archived the same day"

#### Scenario: [7TESAG1BHG4VpHX0Smusxx] No creation date
- **GIVEN** an active change without a `created:` date and without artifacts, while the sample changes show, loaded at 11:53
- **WHEN** its page shows
- **THEN** the line under its name reads "Loaded 11:53"

#### Scenario: [ECR708QsChbXwALXQNu3Lh] A change no longer found
- **GIVEN** a change's page shows
- **WHEN** a reload no longer finds the change
- **THEN** the header keeps its name, with no line of facts under it

### Requirement: Change dashboard
Between its title row and its artifact strip, a change's page SHALL show a dashboard: a row of cells, each a muted heading over a larger value, then its progress row. An active change's cells are "Spent", "Tasks" and, while it has an unchecked task, "Next"; an archived one's are "Spent", "Archived" and "Tasks". Its cells SHALL fit a narrow panel as a list dashboard's do (see change-list's "Dashboard cells in a narrow panel"). Once a reload no longer finds the change, no dashboard SHALL show.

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
- **GIVEN** a panel too narrow for every cell's text, and a change without a timing log
- **WHEN** its page shows
- **THEN** every cell keeps as much of the row as the others
- **AND** each heading, and each value that stands alone, ends in an ellipsis where it doesn't fit its cell
- **AND** where a value and the small text beside it don't both fit, as "2/11" and "+9", the value keeps its width and that text ends in an ellipsis

#### Scenario: [W421q6HJS4DRdHRlIUMShR] A change no longer found
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** a reload finishes without "add-data-worker" among the active changes
- **THEN** its dashboard no longer shows

### Requirement: Change dashboard alignment
A change's dashboard SHALL have a vertical line before each of its cells, the first one included. Its first line SHALL be under the middle of the title row's back button and over the chevrons that start the groups' rows, the text of its first cell SHALL start under the change's name, and its progress row SHALL start at the page's left edge.

#### Scenario: [AmCpRGNC6f7L45htRo6vKh] Under the title row
- **GIVEN** the page of an active change with task groups
- **WHEN** it shows
- **THEN** a line comes before each of its dashboard's cells
- **AND** the first line is under the middle of the back button and over the groups' chevrons
- **AND** the first cell's heading and value start under the change's name, and the progress row under them at the left edge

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

### Requirement: Tasks on a change's page
A change dashboard's "Tasks" SHALL show `<checked>/<total>` in the warning color, with "+" and the number of unchecked tasks at the cell's right end in the same color, while any of the change's tasks is unchecked, even before one is checked, and only the total, in the default color, once every one is.

#### Scenario: [y4AyHrgSY2Uv6Pqm3emsNt] An active change under way
- **GIVEN** an active change with 4 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard shows "4/11" under "Tasks" in the warning color, and "+7" in the same color

#### Scenario: [JlkQg0ArIfBt5ApnyNNRsc] An active change not started
- **GIVEN** an active change with 0 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard shows "0/11" under "Tasks" in the warning color, and "+11" in the same color

#### Scenario: [EKJWme81kuU9Bmg1cTuVgR] An archived change not started
- **GIVEN** an archived change with 0 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard shows "0/3" under "Tasks" in the warning color, and "+3" in the same color

### Requirement: Archive dates in words
A dashboard SHALL write an archive date as the short name of its month and its day, such as "Dec 17". The year SHALL follow when it isn't the current one, as in "Dec 17, 2025". A date in a folder's name that isn't a real one SHALL show as the name has it.

#### Scenario: [4vOR5y8lxA1FhE8FG25ewn] Archived in another year
- **GIVEN** the year is 2027, and an archived change is in the folder `2026-12-17-show-actual-changes`
- **WHEN** its page shows
- **THEN** its dashboard shows "Dec 17, 2026" under "Archived"

#### Scenario: [Cmsgt3bCqZ6tAsHhIjbvSx] A date that isn't a real one
- **GIVEN** an archived change in the folder `2026-13-01-try-it`
- **WHEN** its page shows
- **THEN** its dashboard shows "2026-13-01" under "Archived"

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

### Requirement: Groups button's next step
A press of the groups button SHALL move on from the groups as they show, however they were last opened or collapsed: while the group holding the first unchecked task is collapsed, it SHALL open that group and collapse the others; while that group is open and another is collapsed, it SHALL open every group; while every group is open, it SHALL collapse every group. When every task is checked, a press SHALL open every group while any is collapsed.

#### Scenario: [av8RBYN7fbwXUqQHXl3cIg] Following the groups' own buttons
- **GIVEN** the page for a change whose second group holds its first unchecked task
- **AND** the person collapsed the second group and opened the first with their own buttons
- **WHEN** the person presses the groups button
- **THEN** the second group opens
- **AND** the first group collapses

#### Scenario: [X5e5tUgXFNV2kIzH5GZaM1] Every task checked
- **GIVEN** the page for a change with every task checked and every group collapsed
- **WHEN** the person presses the groups button twice
- **THEN** the first press opens every group
- **AND** the second press collapses every group

### Requirement: Groups button's tooltip and name
The groups button's tooltip SHALL name what a press does next, "Expand first incomplete", "Expand all" or "Collapse all", and its accessible name SHALL read "Expand the first incomplete group", "Expand all groups" or "Collapse all groups". With a single group, opening the first incomplete group opens every group, so the button SHALL say "Expand all".

#### Scenario: [iX96bPMvQEnc7eAMGboMNv] Tooltip and name
- **GIVEN** the page for a change with three groups, with only the group holding its first unchecked task open
- **WHEN** the person points at or focuses the groups button
- **THEN** its tooltip reads "Expand all"
- **AND** its accessible name reads "Expand all groups"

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

### Requirement: Going back
Pressing the back button SHALL close the change's page and show the Changes view, with the tab the page was opened from selected and its list as it was when the page opened, also where the page followed its change into the archive or back meanwhile. Changes whose details showed in the list SHALL still show them.

#### Scenario: [m5Stkm78F6BkdVeNLLTzMc] Back to the Changes view
- **GIVEN** the person opened the page for "add-data-worker" from the Active tab, where "update-readme" showed its details
- **WHEN** the person presses the back button
- **THEN** the Active tab shows, selected
- **AND** "update-readme" still shows its details

#### Scenario: [1mIvLQqnS9Mz40ytnFPGe3] Back to the archived changes
- **GIVEN** the person opened an archived change's page from the Archived tab
- **WHEN** the person presses the back button
- **THEN** the Archived tab shows, selected

#### Scenario: [9tJ2wd10g7hwMoAeFBXKfv] Back from a page that followed its change
- **GIVEN** the person opened the page for "add-data-worker" from the Active tab, and the page followed the change into the archive
- **WHEN** the person presses the back button
- **THEN** the Active tab shows, selected
- **AND** its list has no row for "add-data-worker"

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

### Requirement: Choices that follow a change
When a page follows its change into the archive or back, the choices the person made for the change SHALL go with it: its details shown or hidden, its groups, its tasks' details and the scenarios opened under them, its view, its artifact and its Log row's entry, its proposal's sections, its design's sections and decisions, and its Spent view's phases and footer branches. What the person made no choice about SHALL follow the change as it now is.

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

#### Scenario: [efMXAVkK2v0AvKYXN4m4bS] An opened scenario
- **GIVEN** the page for "add-data-worker" shows a task's details, its scenarios read and one of them open
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows that task's details, with that scenario open
- **AND** its scenarios show without a wait for another read

### Requirement: Following a change into the archive
When the page of an active change of a worktree shows and a reload no longer finds the change among the active ones, the panel SHALL look for it in the archive. Where the archive has it, its archived page SHALL show in place of the active one, without a press. An archived change SHALL count as the same change when its folder has the active one's name, alone or after an archive date. Of several, the first in the Archived tab's order SHALL show.

#### Scenario: [RcRZ9h5AgpjJoMDatCVscR] Archived while its page shows
- **GIVEN** the year is 2026, and the page for "add-data-worker" shows
- **WHEN** the change is archived into the folder `2026-12-24-add-data-worker` and a reload finishes
- **THEN** the title row reads "add-data-worker", then an "Archived" badge
- **AND** the dashboard shows "Dec 24" under "Archived"
- **AND** the "No longer active" warning showed at no time

#### Scenario: [pg4XOHi3Fqu0eeBSs16f74] Archived while the panel was hidden
- **GIVEN** the panel was hidden with the page for "add-data-worker" open, and the change was archived since
- **WHEN** the panel is shown again and its first reload finishes
- **THEN** the archived page of "add-data-worker" shows

#### Scenario: [lpYLCx9S1RvgIiS0K2gfOx] Archived while another worktree was focused
- **GIVEN** the page for "add-data-worker" was left open in the worktree "main", and the change was archived there while Orca had "show-actual-changes" focused
- **WHEN** Orca focuses "main" again and the reload finishes
- **THEN** the archived page of "add-data-worker" shows

#### Scenario: [9HLKaiAO7JFNIwTkpTNluC] A name that starts with a date
- **GIVEN** the page of the active change in the folder `2026-12-17-tidy-up` shows
- **WHEN** the change is archived under the same folder name and a reload finishes
- **THEN** its archived page shows

#### Scenario: [Iq3YMRl6rHhm7aYlx891Ot] An older archived change of the same name
- **GIVEN** the panel last read the archive when it held `2026-12-01-tidy-up` alone, and the page of an active change "tidy-up" shows
- **WHEN** the active one is archived into the folder `2026-12-24-tidy-up` and a reload finishes
- **THEN** the page shows the change archived on Dec 24, and at no time the one archived on Dec 1

#### Scenario: [dkqTth5AT0fVPkniZacDry] Under the About page
- **GIVEN** the About page shows over the page for "add-data-worker"
- **WHEN** the change is archived and a reload finishes
- **THEN** the About page still shows
- **AND** leaving it shows the archived page of "add-data-worker"

### Requirement: Looking in the archive before the warning
Until the archive was looked in for an open page's change, the page SHALL keep its title row and show a busy indicator labeled "Reading changes" in place of its details, and not the "No longer active" warning. An archive that can't be read SHALL count as not having the change. While the warning shows, every reload SHALL look again, and the warning SHALL stay in place meanwhile.

#### Scenario: [cbkPIKNAUdGRCQ7xBJj6y4] A slow archive
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** a reload finishes without "add-data-worker" among the active changes, and the archive hasn't been read yet
- **THEN** the page shows "add-data-worker" in its title row and a busy indicator labeled "Reading changes"
- **AND** no warning shows

#### Scenario: [TshgxcWF16HKSUKsDFoDzX] The archive can't be read
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** a reload finishes without "add-data-worker" among the active changes, and reading the archive fails
- **THEN** a warning titled "No longer active" takes the place of the details

#### Scenario: [zJU1GgmUxvLdtBo4a2BrMm] Found in the archive later
- **GIVEN** the page for "add-data-worker" shows the "No longer active" warning
- **WHEN** a reload finishes with `2026-12-24-add-data-worker` in the archive
- **THEN** the archived page of "add-data-worker" shows

#### Scenario: [lzAURqajU5EAqfFhMEGZtj] The warning stays in place
- **GIVEN** the page for "add-data-worker" shows the "No longer active" warning
- **WHEN** further reloads look for the change and don't find it
- **THEN** the warning keeps showing, with no busy indicator in its place meanwhile

### Requirement: A change no longer active
When the page of an active change shows and a reload finds the change neither among the active ones nor in the archive (see "Following a change into the archive"), the page SHALL stay open, keep its title row and show, in place of the details, a warning titled "No longer active" that reads "This change wasn't found in the last reload. It may have been archived or removed." When a later reload finds the change again, the page SHALL show its details again.

#### Scenario: [rBwWISTsoa2V4vMLB1Mglb] The change was archived
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** a reload finishes without "add-data-worker" among the active changes, and the archive has it
- **THEN** its archived page shows, and no warning

#### Scenario: [Jd0osOFEDQM8WFXCjLqFmx] The change was removed
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** a reload finishes without "add-data-worker" among the active changes or in the archive
- **THEN** the page still shows "add-data-worker" in its title row
- **AND** a warning titled "No longer active" takes the place of the details

#### Scenario: [YQtcuSlP4N7DK7khY7uQie] The change comes back
- **GIVEN** the page for "add-data-worker" shows the "No longer active" warning
- **WHEN** a reload finishes with "add-data-worker" among the active changes
- **THEN** the warning goes and the change's details show again

#### Scenario: [nBYXUt799xCudGCLRanfWi] Going back from the warning
- **GIVEN** the page for "add-data-worker" shows the "No longer active" warning
- **WHEN** the person presses the back button
- **THEN** the Changes view shows, without a row for "add-data-worker" among the active changes

### Requirement: An archived change's page
An archived change's page SHALL show the change's name in its title row without the archive date that starts its folder's name, and that date in its dashboard (see "Change dashboard"). In everything but the dashboard's cells the page SHALL work as an active change's does.

#### Scenario: [k5cFNOxq8XZSiDJlLLEOxc] The archive date
- **GIVEN** the year is 2026, and an archived change is in the folder `2026-12-17-show-actual-changes`
- **WHEN** its page shows
- **THEN** the title row shows the back button, then "show-actual-changes"
- **AND** the dashboard shows "Dec 17" under "Archived"

#### Scenario: [q3VmuLRzo5SbJOpHieeYpe] A long name
- **GIVEN** an archived change whose name is longer than the title row has room for
- **WHEN** its page shows
- **THEN** the name is shortened with an ellipsis

#### Scenario: [eMrdT0EhyVMWRRSHC6tcXv] Details on the page
- **GIVEN** an archived change with every task checked
- **WHEN** its page shows
- **THEN** the page shows its dashboard, its artifact strip and its task groups, every group collapsed

#### Scenario: [k6ufLRKDDJMP9NL1q3BZ5Z] An active change in a folder of the same name
- **GIVEN** an active change and an archived one, both in a folder named `2026-12-17-tidy-up`
- **WHEN** the person presses the open button in the archived change's row
- **THEN** the page that opens shows the archived change's tasks, not the active one's

### Requirement: Archive time on a change's page
Where an archived change has an archive time (see the `panel-data` spec), the middle of its page's progress row SHALL follow the archive date with a comma and that time's hours and minutes, on a 24-hour clock in local time. Where the time falls on another day, the folder's date, an arrow, then the time's own day and the time SHALL show. A folder without a date SHALL show the time's day and the time alone. The "Archived" cell SHALL still show the folder's date alone.

#### Scenario: [eleiJR1Q85tJVk0h6EIUxQ] The same day
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-19-show-spent-times` archived at 13:57 local time on Dec 19, with 1 hour 13 minutes of busy time and its one task checked
- **WHEN** its page shows
- **THEN** its progress row reads "1h 13m" at the start and "Dec 19, 13:57" in the middle
- **AND** its dashboard shows "Dec 19" under "Archived"

#### Scenario: [moor4xE6Uy05rWiEt1KmrP] Another day
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-19-tidy-up` archived at 00:03 local time on Dec 20, with 1 hour 13 minutes of busy time and its one task checked
- **WHEN** its page shows
- **THEN** its progress row shows "Dec 19 → Dec 20, 00:03" in the middle
- **AND** its dashboard shows "Dec 19" under "Archived"

#### Scenario: [V1iUPccrAqVzQm9jZIZIeL] Across a year
- **GIVEN** the year is 2027, and an archived change in the folder `2026-12-31-tidy-up` archived at 00:03 local time on Jan 1, 2027, with its one task checked
- **WHEN** its page shows
- **THEN** its progress row shows "Dec 31, 2026 → Jan 1, 00:03" in the middle

#### Scenario: [a5DNFBT3xOnxlnaFDuVn5B] A folder without a date
- **GIVEN** the year is 2026, and an archived change in the folder `old-experiment` archived at 16:40 local time on Dec 12, with 13 minutes of busy time and its one task checked
- **WHEN** its page shows
- **THEN** its progress row reads "13m" at the start and "Dec 12, 16:40" in the middle
- **AND** its dashboard shows "Unknown" under "Archived"

#### Scenario: [1JIY33ImKnMxGylxlroIzv] No archive time
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-17-show-actual-changes` with no timing log, its tasks checked and the creation date 2026-12-16
- **WHEN** its page shows
- **THEN** its progress row reads "~1d" at the start and "Dec 17" in the middle

#### Scenario: [723Z2eGfkH1XW4egz5KzvI] A change without tasks
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-18-tidy-up`, archived at 13:57 local time on Dec 18, with a proposal and no tasks
- **WHEN** its page shows
- **THEN** its progress row shows "Dec 18, 13:57" in the middle and nothing at the end
- **AND** its dashboard shows "Dec 18" under "Archived"

### Requirement: Following a change back from the archive
When the page of an archived change of a worktree shows and a reload no longer finds the change among the archived ones, but finds an active change with its folder's name, with or without the archive date, that change's page SHALL show in place of the archived one, without a press. While the archive still has the change, its archived page SHALL stay, also where the change may only be too old for the Archived tab's list.

#### Scenario: [05JDpO7jQjnPSc1TNvfrgV] An archive undone
- **GIVEN** the page for "add-data-worker" followed its change into the archive
- **WHEN** the folder is moved back among the active changes and the reloads that find it there finish
- **THEN** the title row reads "add-data-worker", with no badge
- **AND** the change's details show

#### Scenario: [cvCr8wM7XyOHhT9JmUpfNs] A new change of the same name
- **GIVEN** the page of the archived change in the folder `2026-12-01-tidy-up` shows
- **WHEN** an active change "tidy-up" is created and a reload finishes
- **THEN** the page still shows the archived change

#### Scenario: [Q7sGcsY1lGK8jEILUpMWTk] A change too old for the list
- **GIVEN** the archive has more changes than the Archived tab lists, `2026-01-10-tidy-up` among those left out, and an active change "tidy-up" exists
- **WHEN** the person opens the page of `2026-01-10-tidy-up` from the Sessions footer
- **THEN** the page keeps "tidy-up" and the "Archived" badge in its title row
- **AND** a warning titled "No longer in the archive" takes the place of the details, and the active change's page doesn't show

### Requirement: A change no longer in the archive
When the page of an archived change shows and a reload finds the change neither among the archived ones nor among the active ones (see "Following a change back from the archive"), the page SHALL stay open, keep its title row and show, in place of the details, a warning titled "No longer in the archive" that reads "This change wasn't found in the last reload. It may have been moved or removed." When a later reload finds the change again, the page SHALL show its details again.

#### Scenario: [OhIJ3oE0Malp91G85mEnrr] The change was moved
- **GIVEN** the page of the archived change "show-actual-changes" shows
- **WHEN** a reload finishes without it among the archived changes or the active ones
- **THEN** the page still shows "show-actual-changes" in its title row
- **AND** a warning titled "No longer in the archive" takes the place of the details

#### Scenario: [yC0tUBFKeEh2BpffW4XuCh] The change comes back
- **GIVEN** the page of the archived change "show-actual-changes" shows the "No longer in the archive" warning
- **WHEN** a reload finishes with it among the archived changes
- **THEN** the warning goes and the change's details show again

### Requirement: Guides on a change's page
While a group's tasks show on a change's page, a guide SHALL run under the group's chevron, as under an open change's details button in the lists: a vertical line, 1px wide and in the color of the panel's dividers, under the middle of the chevron, from right under the group's row down to the divider that ends the group (see "Dividers under open groups and phases"). As nothing on the page opens the groups themselves, no line SHALL run beside the groups' own rows.

#### Scenario: [dL8997avfFc94p7JpB1LK6] An open group
- **GIVEN** the page of a change whose second group is open
- **WHEN** it shows
- **THEN** a line runs under the middle of the second group's chevron, from right under its row, along its tasks, down to the divider that ends the group
- **AND** the line is in the column of the dashboard's first line
- **AND** the group's tasks' marks start to the right of the line, where the group's title starts

#### Scenario: [rqSZBs6deNPiWfjuce0sqL] Beside the groups
- **GIVEN** the page of a change with three groups, only the second one open
- **WHEN** it shows
- **THEN** no line runs beside the three groups' rows
- **AND** the second group's line runs along its tasks alone

#### Scenario: [5huhHxDYTZzmnwOiHlciC1] Every group collapsed
- **GIVEN** the page of a change whose groups are all collapsed
- **WHEN** it shows
- **THEN** no line shows under any group's chevron

#### Scenario: [sFETWNXmbOxt7EWPRIRoqc] A task's details
- **GIVEN** the page of a change with an open group whose first task shows its details
- **WHEN** it shows
- **THEN** the group's line runs past the first task's full text and the group's last task, down to the divider that ends the group
- **AND** no line runs under the task's details expander

### Requirement: Remembered change page
A change's page SHALL be remembered separately for the sample changes and for each worktree: the panel SHALL show the page left open for the changes that show, and the Changes view for changes whose page was closed or never opened. The page SHALL show again when the panel is shown again, after Orca restarts, when Orca focuses that worktree again, and when the person switches back to those changes. Going back SHALL close it, and the panel SHALL then not reopen it.

#### Scenario: [FTIbXeIOnpjunevqyFd4z7] Shown again
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** the panel is hidden and shown again
- **THEN** the page for "add-data-worker" shows
- **AND** pressing the back button shows the Changes view with the tab the page was opened from selected

#### Scenario: [3J6yHOkpL7jKENIVUI3Q2b] After a restart
- **GIVEN** the page of an archived change of the focused worktree shows
- **WHEN** Orca restarts with the same worktree focused, and the panel is shown
- **THEN** that archived change's page shows

#### Scenario: [TIHTIAWAdnw0nBi24Oav9t] Another worktree focused at the restart
- **GIVEN** the page of a change of the worktree "main" shows
- **WHEN** Orca restarts with "show-actual-changes" focused, and the panel is shown
- **THEN** the Changes view shows the changes of "show-actual-changes"
- **AND** no change's page shows
- **AND** when Orca then focuses "main", the page of its change shows

#### Scenario: [5c04palaj7z1t9MyR22f1w] Closed before the panel was hidden
- **GIVEN** the person opened the page for "add-data-worker" and went back
- **WHEN** the panel is hidden and shown again
- **THEN** the Changes view shows

#### Scenario: [k8fdOrixcQybAfZzcMwhpU] Moving between worktrees
- **GIVEN** the page of a change of "main" shows, and no page was left open in "show-actual-changes"
- **WHEN** Orca focuses "show-actual-changes"
- **THEN** the Changes view shows the changes of "show-actual-changes"
- **AND** when Orca focuses "main" again, the page of that change shows again

### Requirement: A reopened page waits for its first read
While the panel reopens a change's page of a worktree and the first read of that worktree's changes since the panel showed hasn't finished, the page SHALL show its title row and a busy indicator labeled "Reading changes" in place of its details, and not the "No longer active" or "No longer in the archive" warning. Once the read finishes, the page SHALL show the change's details or, if the read doesn't find it, what it shows after any other reload that doesn't.

#### Scenario: [2WG3KiyFE1wuyNg1TRHf4d] The first read finishes
- **GIVEN** the panel reopens the page for "add-data-worker" of the focused worktree
- **WHEN** the first read of the worktree's changes is still running
- **THEN** the page shows "add-data-worker" in its title row and a busy indicator labeled "Reading changes"
- **AND** once the read finishes with "add-data-worker" among the active changes, its dashboard and details show

#### Scenario: [MbTI3afOTMrjNeGoZsy9ho] The change was archived
- **GIVEN** the panel reopens the page for "add-data-worker" of the focused worktree, which has since been archived
- **WHEN** the first read of the worktree's changes finishes
- **THEN** the busy indicator stays until the archive was looked in
- **AND** the archived page of "add-data-worker" then shows, with no warning before it

#### Scenario: [Xcq9BBg0bgoUU6MweXZiMR] The change is gone
- **GIVEN** the panel reopens the page for "add-data-worker" of the focused worktree, which has since been removed
- **WHEN** the first read of the worktree's changes and the look in its archive finish
- **THEN** the page shows the "No longer active" warning in place of the details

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

### Requirement: Current group open
When a change's page first shows, the group holding the change's first unchecked task SHALL be open and every other group SHALL be collapsed. When every task is checked, every group SHALL be collapsed.

#### Scenario: [nHxhJJClfXLI1GvNU2Kaer] Work in the second group
- **GIVEN** a change whose first group's tasks are all checked and whose second group has unchecked tasks
- **WHEN** its page shows
- **THEN** the second group is open and lists its tasks
- **AND** every other group is collapsed

#### Scenario: [kKnmzvCjQcVA7MjmFVn8yz] Every task checked
- **GIVEN** a change with every task checked
- **WHEN** its page shows
- **THEN** every group is collapsed

### Requirement: Opening and closing groups
Each group row SHALL start with a button that opens a collapsed group and collapses an open one. Its accessible name SHALL read "Expand <title>" while the group is collapsed and "Collapse <title>" while it is open.

#### Scenario: [a1eSPWdB1PzWmTsBGLgSS2] Opening a collapsed group
- **GIVEN** a collapsed group titled "1. Worker entry"
- **WHEN** the person presses the button labeled "Expand 1. Worker entry"
- **THEN** the group opens and lists its tasks
- **AND** the button's accessible name reads "Collapse 1. Worker entry"

#### Scenario: [iSod4xOfqAIU4voAyUBLM2] Collapsing an open group
- **GIVEN** an open group
- **WHEN** the person presses its button
- **THEN** the group's tasks disappear

### Requirement: Remembered group choices
A group the person has opened or collapsed SHALL keep that state across reloads, while its change's page is closed and opened again, when the panel is hidden and shown again, and after Orca restarts. Groups the person has not opened or collapsed SHALL follow the current-group rule each time the changes are reloaded.

#### Scenario: [Sy9Lmr7CdjUZlMCSLAqMO8] The current group moves after a reload
- **GIVEN** the page of a change whose current group is group 2, and whose groups the person has not opened or collapsed
- **WHEN** a reload brings in the change with every task in group 2 checked and unchecked tasks in group 3
- **THEN** group 2 is collapsed and group 3 is open

#### Scenario: [NkyJe7fPkg1o4eYmaPEfJZ] A group the person opened
- **GIVEN** the person opened group 1 of a change, which is not the current group
- **WHEN** the changes are reloaded
- **THEN** group 1 is still open

#### Scenario: [wQWBC7e2rDc0kp0mZb5Unn] A group the person collapsed
- **GIVEN** the person collapsed the current group of a change
- **WHEN** the person goes back and opens the change's page again
- **THEN** that group is still collapsed

#### Scenario: [BjDjkGTGGChbxfLjc8rUep] After the panel was hidden
- **GIVEN** the person opened group 1 of a change and collapsed its current group, group 2
- **WHEN** the panel is hidden and shown again
- **THEN** group 1 is open and group 2 is collapsed

#### Scenario: [wN1QhhKIhLOleq7R14S7oM] After a restart
- **GIVEN** the person opened group 1 of a change, which is not the current group
- **WHEN** Orca restarts and the panel is shown again
- **THEN** group 1 is open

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

### Requirement: Full task text
A task's full text, as its row shows it while its details show, SHALL form one block with the task's number: the number, muted, SHALL start the first line, and every line after it SHALL start under the number. Each of the task's lines SHALL start on a line of its own, a line that does not fit SHALL wrap onto the next, and the text SHALL show no Markdown code marks. The task's mark and its details expander SHALL stay level with the first line.

#### Scenario: [MrCpJ3vyTR7pqYOTiO68k6] A long line
- **GIVEN** task 2.1, whose details show and whose first line is too long for its row
- **WHEN** its row is shown
- **THEN** the row shows "2.1", muted, then the line, wrapped over as many lines as it needs, with no ellipsis
- **AND** the wrapped lines start under "2.1"
- **AND** the task's mark and its expander stay level with the first line

#### Scenario: [5yprubRqHgEZYXE3MCUB5N] A task of several lines
- **GIVEN** task 2.1, whose details show and whose text has a second line that contains `` `inline code` ``
- **WHEN** its row is shown
- **THEN** the second line starts on a line of its own, under "2.1"
- **AND** the text shows no backticks

### Requirement: An open task's time
While rows show times or costs, a task whose details show SHALL end its full text with a dot and its amount, muted, instead of showing the amount before its details expander. The dot and the amount SHALL wrap together with the text's last word.

#### Scenario: [UEaLFfbQ1v9LNvyVuNeKfv] A task's details
- **GIVEN** the times show, and task 1.1 has 1 minute 25 seconds of busy time and the text "Draw the change list. Verify that it shows in Orca."
- **WHEN** the person shows task 1.1's details
- **THEN** its full text ends with "Verify that it shows in Orca. · 1m", " · 1m" muted
- **AND** no time shows before its details expander

#### Scenario: [YeoKiuIUy3w9ZKmXDl9x3A] Wrapping
- **GIVEN** a task whose details show, whose full text ends at the edge of its row while the times show
- **WHEN** its row is shown
- **THEN** the text's last word, the dot and the time move to the next line together

### Requirement: Scenarios under a task
While a task's details show, the scenarios that it names (see panel-data's "Scenarios that a task names") SHALL show under its text, each under the title of its requirement, muted. The requirements SHALL come in the order in which the task first names a scenario of theirs, and each one's scenarios in the order in which the task names them, each once. A requirement's title SHALL show whole, going on to further lines where it doesn't fit on one.

#### Scenario: [5nbgSIulU7rwYgcVyFWXUj] Scenarios of two requirements
- **GIVEN** task 1.4, which names the scenarios "Over costs" and "Following the choice" of the requirement "What a full bar stands for", then "No list" of "When the list header shows"
- **WHEN** the person shows its details
- **THEN** under its text show "What a full bar stands for", muted, over rows for "Over costs" and "Following the choice", then "When the list header shows", muted, over a row for "No list"
- **AND** all of them go when the person hides the details

#### Scenario: [DkgXuQSzymdjhJs3Z7u6Zc] Requirements named in turns
- **GIVEN** a task that names a scenario of one requirement, then one of another, then a second one of the first
- **WHEN** its details show
- **THEN** each requirement's title shows once, the first one's over both of its scenarios

#### Scenario: [FD41EDQmStEX1ogBj6trxP] A scenario named twice
- **GIVEN** a task that names "Over costs" in its first sentence and again in its last one
- **WHEN** its details show
- **THEN** one row for "Over costs" shows under its text

#### Scenario: [mcqRIMSlgcsed3fXWdEbYA] No scenario named
- **GIVEN** a task whose text names no scenario
- **WHEN** its details show
- **THEN** its text shows alone, with nothing under it

### Requirement: A scenario's row
A scenario's row SHALL show its whole title, going on to further lines where it doesn't fit on one, without its ID and without Markdown marks. It SHALL start with a button that opens the scenario while it is collapsed and collapses it while it is open, named "Expand <title>" or "Collapse <title>". Every scenario SHALL be collapsed until the person opens it, and opening one SHALL leave the others as they are.

#### Scenario: [ggOlx24UPBXoNIIO6EBtzH] Opening and collapsing
- **GIVEN** task 1.4's details show, with every scenario under its text collapsed
- **WHEN** the person presses "Expand Over costs"
- **THEN** that scenario's steps show under its title, the others stay collapsed, and the button is named "Collapse Over costs"
- **AND** once the person presses it again, the steps are gone

#### Scenario: [rSAtTSLu3IucjVlhrhnR0Y] A long title
- **GIVEN** a panel 280px wide and a scenario titled "The archive answered for the newly focused worktree"
- **WHEN** its row shows
- **THEN** all of the title shows, on several lines that start under its first word, with the chevron level with the first line

### Requirement: A scenario's steps
An open scenario SHALL show what its spec says under its title, such as its GIVEN, WHEN and THEN steps, from where the title starts and in the form of a proposal's text (see "A proposal's text"). A guide SHALL run beside it, under the middle of the scenario's chevron, and no divider SHALL end it. A scenario with nothing under its title SHALL have its button disabled.

#### Scenario: [92EeSzQh247HxhaIp9pTij] Three steps
- **GIVEN** a scenario with the steps "**GIVEN** a change without a timing log", "**WHEN** its page shows" and "**THEN** the strip's `Log` is disabled", an item each
- **WHEN** the person opens it
- **THEN** three items show, each with a muted bullet and its keyword in bold, and "Log" as code
- **AND** no `**` and no backtick shows

#### Scenario: [06LqJ40StrmEYh8RcJwGMP] No steps
- **GIVEN** a scenario whose title the next heading follows at once
- **WHEN** its row shows
- **THEN** its chevron is disabled and points right

### Requirement: A step's keyword
The keyword of each step of an open scenario, the bold text that the step starts with, SHALL show in the warning color. A bold "BREAKING" SHALL show in the danger color wherever it stands in a step, as in a proposal (see "Breaking changes in a proposal"). Other bold text SHALL keep the color of the text around it.

#### Scenario: [ret6o9ldwQOQht6Sh9Dx6u] Keywords and other bold text
- **GIVEN** a scenario with the steps "**GIVEN** a list", "**WHEN** it shows" and "**THEN** it has **both** rows", and under the last one a list with the item "**First** the new one"
- **WHEN** the person opens it
- **THEN** "GIVEN", "WHEN" and "THEN" show in bold and in the warning color
- **AND** "both" and "First" show in bold, in the color of the text around them

#### Scenario: [2HYZLALo7U9N69iTCRj4JG] A breaking change in a step
- **GIVEN** a scenario with the step "**THEN** the item says **BREAKING** first"
- **WHEN** the person opens it
- **THEN** "THEN" shows in the warning color, and "BREAKING" in bold and in the danger color

### Requirement: Scenario IDs in a task's text
A task's text SHALL show no ID of a scenario that it names, whole or as a first line, in a change's Tasks, Spent and Events views alike. Parentheses that hold nothing but a list of such IDs SHALL go with it, and so SHALL a sentence after the text's first, or a part of one after a semicolon, that adds only "covers" or "also covers" to one. An ID beside any other word, or in a text of IDs alone, SHALL give way to its scenario's title in quotes. An ID of no scenario SHALL stay as it is.

#### Scenario: [axMWCmH6LzAoo1VdXETj9T] IDs in parentheses
- **GIVEN** a task that reads "Test "Log entry" ([PAGE-1], [PAGE-2]), and that no request is sent.", whose IDs are those of two scenarios
- **WHEN** its row shows
- **THEN** it reads "Test "Log entry", and that no request is sent."

#### Scenario: [biMK84HRmGY1pNfVqJhtjG] A sentence of IDs
- **GIVEN** a task that reads "Draw the rows. Covers [PAGE-1] and [PAGE-2].", whose IDs are those of two scenarios
- **WHEN** its row shows
- **THEN** it reads "Draw the rows."

#### Scenario: [kZtvWyqkzOJAZcIK3o4Ok2] An ID inside a sentence
- **GIVEN** a task that reads "Check [PAGE-1] in a shot.", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows
- **THEN** it reads "Check "Over costs" in a shot."

#### Scenario: [4q16wWINSLqnm4NKBpH9uT] A short sentence with words of its own
- **GIVEN** a task that reads "Draw the rows. Don't test [PAGE-1].", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows
- **THEN** it reads "Draw the rows. Don't test "Over costs"."

#### Scenario: [oqlxINJiEK3480PBO1W84H] An ID of no scenario
- **GIVEN** a task that reads "Test "Log entry" ([PAGE-1], [PAGE-9]).", of whose IDs only PAGE-1 is that of a scenario
- **WHEN** its row shows
- **THEN** it reads "Test "Log entry" ([PAGE-9])."

#### Scenario: [a462o2xiYqdxBKUVeIiv93] A text of IDs alone
- **GIVEN** a task that reads "Covers [PAGE-1].", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows
- **THEN** it reads "Covers "Over costs"."

#### Scenario: [dYyzMDcakdKJBxDavcq10U] The Spent and Events views
- **GIVEN** a done task that reads "Test "Log entry" ([PAGE-1]) with a log of one line", whose ID is that of a scenario
- **WHEN** the change's Spent view or Events view shows its row
- **THEN** the row reads "Test "Log entry" with a log of one line", as in the Tasks view

### Requirement: Names in an open task's text
While a task's details show, the names of what shows under it SHALL stand out wherever a line of its text has them in quotes, in its own words or in place of an ID: a scenario's title, with the quotes around it, in the warning color and a medium weight, and a requirement's name in a medium weight alone. The rest of the text SHALL keep its usual color and a regular weight, and so SHALL a task's first line while its details are hidden. In a text with more than 100 such names, none SHALL stand out.

#### Scenario: [QIlsIY9sUU4xReOIHzccbx] The name of a requirement
- **GIVEN** a task that reads "Test "What a full bar stands for" ([PAGE-1]), as "Bars" in the design says.", whose ID is that of a scenario of the requirement "What a full bar stands for"
- **WHEN** its details show
- **THEN** its text has "What a full bar stands for" in a medium weight, and the quotes around it, "Bars" and the rest in a regular one
- **AND** nothing in it shows in the warning color

#### Scenario: [mYqpFOYk9zQBnWVGFR0RZI] A title in place of an ID
- **GIVEN** a task that reads "Check [PAGE-1] in a shot.", whose ID is that of the scenario "Over costs"
- **WHEN** its details show
- **THEN** its text reads "Check "Over costs" in a shot.", with "Over costs" and the quotes around it in the warning color and a medium weight

#### Scenario: [SFQW1God5e3fIdLxGsrcH0] A title beside its requirement's name
- **GIVEN** a task that reads "Test "Over costs" of "What a full bar stands for" ([PAGE-1]).", whose ID is that of this scenario of this requirement
- **WHEN** its details show
- **THEN** its text has "Over costs" and the quotes around it in the warning color, and "What a full bar stands for" in the usual one, both in a medium weight

#### Scenario: [xdvRkWL9sxysxdSePX9rrT] A title that is its requirement's name too
- **GIVEN** a task that reads "Test "Costs at the end of rows" ([PAGE-1]).", whose ID is that of a scenario of that title, of a requirement of the same name
- **WHEN** its details show
- **THEN** its text has "Costs at the end of rows" and the quotes around it in the warning color and a medium weight

#### Scenario: [EqUneE6TRFofGzY1KNAsPj] Details hidden
- **GIVEN** a task that reads "Check [PAGE-1] in a shot.", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows with its details hidden
- **THEN** it reads "Check "Over costs" in a shot.", all of it in its usual color and a regular weight

### Requirement: Remembered scenario choices
The scenarios that the person opened SHALL stay open across reads, while their task's details are hidden and shown again, when the panel is hidden and shown again and after Orca restarts. They SHALL be remembered for each task on its own, separately for the sample changes and each worktree, and forgotten with the change's other choices.

#### Scenario: [0aOLEfj5fcmEdFZmO3UidU] Hidden and shown again
- **GIVEN** the person opened "Over costs" under task 1.4, then hid the task's details
- **WHEN** the panel is hidden and shown again, and the person shows the task's details
- **THEN** "Over costs" is still open, and the task's other scenarios are collapsed

#### Scenario: [LA2MzrqyuROBXtnc7zy3e1] Another task that names it
- **GIVEN** tasks 1.4 and 2.2 both name "Over costs", and the person opened it under task 1.4
- **WHEN** the person shows the details of task 2.2
- **THEN** "Over costs" is collapsed there

#### Scenario: [OAAXT7TYmr67FBduyRTyqq] A change removed and added again
- **GIVEN** the person opened a scenario under a task of "add-data-worker"
- **WHEN** a read finishes without "add-data-worker", a later read finds it again, and the person shows that task's details
- **THEN** every scenario under the task is collapsed

### Requirement: Reading a change's scenarios
A change's scenarios SHALL be read only while its Tasks, Spent or Events view shows and a task's text has a word in brackets: when such a view first shows, on Refresh, and again when a read finds the change modified since. Until the first answer, the tasks' texts SHALL show as the change's file has them, and "Reading the scenarios…", muted, SHALL show under each one with such a word whose details show.

#### Scenario: [1AAm9O4ACybMFKoBNtPKxM] Showing a page
- **GIVEN** a change with a task that names a scenario, and whose details the person left open
- **WHEN** the change's page opens on its Tasks view
- **THEN** "Reading the scenarios…" shows under the task's text until the scenario's requirement and row take its place, and the scenario's ID leaves the text

#### Scenario: [T5rAWc7Fm3qrniYbm2GZe0] An edit while they show
- **GIVEN** a scenario of the change's own specs that is open under a task
- **WHEN** an agent rewrites one of its steps
- **THEN** within a few seconds the new step shows, without a press on Refresh, and "Reading the scenarios…" doesn't show meanwhile

#### Scenario: [Hlf4g0coROppe2KO315zVX] A spec deleted while its scenarios show
- **GIVEN** a scenario under a task that the change's own spec and a main one both have, in different words
- **WHEN** an agent deletes the change's spec
- **THEN** within a few seconds the scenario shows as the main spec has it, without a press on Refresh

#### Scenario: [TLOPbsaEUaLTkC11p4C2lz] Nothing new
- **GIVEN** a change's Tasks view shows its tasks' scenarios, and no file of the change changes
- **WHEN** further reads of the changes finish
- **THEN** its scenarios aren't read again, and the panel isn't drawn again for them

#### Scenario: [JOTot8AOM7YrvD7llyh8Jv] A view without tasks
- **GIVEN** a change's Tasks view showed, then the person chose its Proposal view
- **WHEN** a file of the change changes
- **THEN** its scenarios aren't read

#### Scenario: [NVmDcoKBwsUb7CjUiE1OEH] No word in brackets
- **GIVEN** a change whose tasks' texts have no word in brackets
- **WHEN** its page shows its Tasks view, a task's details open
- **THEN** no scenarios are read, and the task's text shows alone

### Requirement: Scenarios that can't be read
A read of a change's scenarios that fails SHALL show "Couldn't read the scenarios: <reason>", muted, in the place of "Reading the scenarios…", or leave what an earlier answer gave. While such a view shows, the scenarios SHALL be read again after each further read of the changes until a read works.

#### Scenario: [s10c5JkgHzJdgzcuiygmlD] A failed read
- **GIVEN** a task whose details show and that names a scenario of a spec that the person's account may not read
- **WHEN** the change's scenarios are read
- **THEN** "Couldn't read the scenarios:" and the reason show under the task's text, muted, and the text keeps its IDs

#### Scenario: [6aYBmmMTWGJBWDntKns2uW] Working again
- **GIVEN** "Couldn't read the scenarios:" shows under a task's text
- **WHEN** the spec can be read again
- **THEN** within a few seconds the scenarios take its place, without a press on Refresh

### Requirement: Scenarios that don't fit
Where a task names more scenarios than the panel can set aside for one task, the first that fit SHALL show, and a muted line under them SHALL count the others, as "12 scenarios aren't shown.", and go on "Collapse other scenarios to make room." while one of those that show is open. Opening a scenario SHALL never take its own row away. Scenarios of any number and length, in any script, SHALL not keep the panel from updating.

#### Scenario: [7Wpo1B6YwfYjc5uDrllDIg] A task that names 1,000 scenarios
- **GIVEN** a task that names 1,000 scenarios, each collapsed
- **WHEN** the person shows its details
- **THEN** the first ones show under its text, then a muted line that counts all the others
- **AND** the panel goes on updating

#### Scenario: [xRnzmBXPwSMkiNzsG1JzU5] Making room
- **GIVEN** a task under which ten scenarios are open and a line counts those left out
- **WHEN** the person collapses the ten
- **THEN** more scenarios show than before, and the line counts fewer

### Requirement: Read-only checklist
The task checklist SHALL show tasks without letting the person check or uncheck them.

#### Scenario: [3YBjuuowSU52FUmOdBu0xK] Pressing a task
- **WHEN** the person presses a task's row or its mark
- **THEN** the task's checked state does not change

### Requirement: Tasks that don't fit
Orca draws a panel only up to a certain size. Where the tasks of a change's open groups don't all fit in it, its Tasks view SHALL show those that fit, each group's from its first, and leave out the others. Under each open group with tasks left out, a muted line SHALL count them, as "13 tasks aren't shown.", and go on "Collapse other groups to make room." while another group is open. How many fit depends on what else the panel shows, such as sessions and times, and on how long the texts are.

#### Scenario: [mOB3sz1OfTwLmmJKUA9Cyv] Every group opened
- **GIVEN** a change with 50 groups of 10 unchecked tasks each, with only the first group open
- **WHEN** the person presses "Expand all groups"
- **THEN** every group is open, and the tasks of the first ones show under them
- **AND** a muted line under the last group reads "10 tasks aren't shown. Collapse other groups to make room."

#### Scenario: [lAyvcdLdXDhsQh9CrNteni] Making room
- **GIVEN** every group of that change is open, and the last one's tasks are left out
- **WHEN** the person collapses every group and opens the last one
- **THEN** its 10 tasks show, and no line counts any left out

#### Scenario: [n8jJanbiB0LcHrJNkrCrAK] One group too long by itself
- **GIVEN** a change whose only group holds 1,000 tasks, of which 400 fit
- **WHEN** its page shows
- **THEN** the group's first 400 tasks show, then a muted line reads "600 tasks aren't shown."

#### Scenario: [FNKcyTgTqo6YodXhSIUo5D] One task left out
- **GIVEN** a change with one open group, whose tasks all fit but the last
- **WHEN** its page shows
- **THEN** the line under the others reads "1 task isn't shown."

#### Scenario: [UuxVL3uX5QIHZKWyswAKtw] More at a row's end
- **GIVEN** a change's open groups, whose tasks all fit while rows show nothing at their end
- **WHEN** the person has rows show times, and the tasks no longer all fit
- **THEN** the times show, and a line counts the tasks left out

#### Scenario: [7i167SYyEdEYC5Fn7W2FLz] Sessions collapsed
- **GIVEN** a change whose only group holds 400 tasks, which don't all fit over the sessions shown under them
- **WHEN** the person collapses the sessions
- **THEN** all 400 tasks show, and no line counts any left out

### Requirement: Which tasks show first
Where the tasks of a change's open groups don't all fit, those of the group holding the first unchecked task SHALL show before any other group's, then those of the other open groups from the top.

#### Scenario: [7HOIcct0V4rCom0PkLG9so] Work in a late group
- **GIVEN** a change with 50 groups of 10 tasks each, all open, whose first unchecked task is in the 49th
- **WHEN** its page shows
- **THEN** the 10 tasks of the 49th group show, as do those of the first groups
- **AND** the 48th and the 50th group each show a line that counts their 10 tasks

#### Scenario: [zXAFxVJfXVDKhpVffjL3KP] Every task checked
- **GIVEN** that change with every task checked and every group open
- **WHEN** its page shows
- **THEN** the tasks of the first groups show, and those of the last ones are left out

### Requirement: A task list of any length
A task list of any length, in any script, SHALL not keep the panel from updating, or its change's page from opening, whatever the person opened in it before.

#### Scenario: [Yjokj73QWuwvhZVgKjajvp] Shown again
- **GIVEN** the page of a change with 500 tasks shows, with every group open
- **WHEN** the panel is hidden and shown again
- **THEN** that page shows, with every group open
- **AND** a task that an agent checks after that shows as checked

#### Scenario: [OzNp75HNzIEm5uBH0aYU4a] A long list in Chinese
- **GIVEN** a change whose only group holds 1,000 tasks, each with a first line of 300 Chinese characters
- **WHEN** its page shows
- **THEN** the group's first tasks show, then a muted line that counts the others
- **AND** the panel goes on updating

### Requirement: Groups that don't fit
Every group's row SHALL show, also where all of its tasks are left out. Only where a change has so many groups that their rows don't fit beside the first tasks of the group holding the first unchecked task SHALL the last of them be left out too, but never that group. A muted line under the others SHALL count them, as "40 groups aren't shown.", and go on "Collapse other groups to make room." while a group is open.

#### Scenario: [lgys1BiYtdhbBWs7S7X4IJ] More groups than fit
- **GIVEN** a change with 1,000 groups, whose first unchecked task is in the 900th
- **WHEN** its page shows
- **THEN** the rows of the first groups show, then the 900th with its tasks, then a muted line that counts the others
- **AND** the panel goes on updating

#### Scenario: [z1baumVwcD8piPsAwqs7kB] Opening more groups than fit
- **GIVEN** a change with 200 groups, whose rows all show
- **WHEN** the person presses "Expand all groups", and the rows no longer all fit
- **THEN** the last groups are left out, and a muted line under the others counts them and ends with "Collapse other groups to make room."
- **AND** every group's row shows again once the person collapses them

### Requirement: Long texts in a task list
A group's title, and a task's first line while its details are hidden, SHALL be cut after 300 characters, and a task's full text after 10,000 characters or 200 lines. A text that is cut SHALL end in an ellipsis.

#### Scenario: [cfvh0vEYdSysyArfHVgmw1] A long first line
- **GIVEN** a task whose first line has 2,000 characters, and whose row shows at most the first 300 of them and an ellipsis
- **WHEN** the person shows its details
- **THEN** the row shows the whole line

#### Scenario: [clIC35IF9KBWwdyk6VPclu] A line longer than Orca takes
- **GIVEN** a task whose text is one line of 20,000 characters
- **WHEN** the person shows its details
- **THEN** the row shows the line's first 10,000 characters and an ellipsis
- **AND** the panel goes on updating

#### Scenario: [Z6CRFquZzaFA1N5i7sMPwN] More lines than a page takes
- **GIVEN** a task whose text has 3,000 lines
- **WHEN** the person shows its details
- **THEN** the row shows the first 200 lines and an ellipsis, with the button that hides them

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

### Requirement: A Spent view saved before the Log entry
A change's view saved as Spent, from a strip that showed Spent as an entry of its own, SHALL show as Log with Spent chosen.

#### Scenario: [lHbQBLhqw5EciFyh635nVH] After the update
- **GIVEN** the panel was last left on the Spent view of "add-data-worker", in a version whose strip had a "Spent" entry
- **WHEN** the panel shows that change's page again
- **THEN** Log is the strip's current entry, and its row shows Spent current, with the change's time tree under it

### Requirement: Spent view
A change's Spent view SHALL show, under its header, a row for each phase of the change's time breakdown (see panel-data's "A change's time breakdown"), in its order, then its footer (see "Footer of the Spent view"). An open phase SHALL list its items under its row. The rows SHALL be drawn as the task groups and tasks are: a phase like a group, with a chevron and a guide while open, and an item like a task, its mark where its phase's name starts.

#### Scenario: [WhN2CFIl6Eoup1ymq12EWB] Phases in order
- **GIVEN** a change whose log started explore, then apply, then verify
- **WHEN** the person shows its Spent view
- **THEN** rows for "Explore", "Apply" and "Verify" show first, in that order, then the footer

#### Scenario: [T5oiZGiLeZGDA4GKrdJyZS] An open phase
- **GIVEN** a change whose apply phase, followed by verify, holds tasks 1.1 and 1.2 and is open
- **WHEN** its Spent view shows
- **THEN** rows for tasks 1.1 and 1.2 show under the "Apply" row
- **AND** a guide runs under the phase's chevron, along both rows, down to the divider that ends the phase
- **AND** each task's mark starts where "Apply" starts

#### Scenario: [Mfrb3ruxX5lfWgchDYEP75] Lines before the first phase
- **GIVEN** a change whose log holds lines before its first phase started
- **WHEN** its Spent view shows
- **THEN** a phase row "Before a phase" shows first

### Requirement: Opening and closing phases
Each phase row SHALL start with a button that opens a collapsed phase and collapses an open one, named "Expand <phase>" or "Collapse <phase>". When a change's Spent view first shows, its latest phase SHALL be open and the others collapsed. A phase the person opened or collapsed, by its chevron or the phases button, SHALL stay so across reads, when the panel is hidden and shown again and after Orca restarts; the others SHALL follow the latest phase.

#### Scenario: [JWzrhkhxinCIQCSOl6lv5R] The latest phase
- **GIVEN** a change in its apply phase, after explore
- **WHEN** the person shows its Spent view for the first time
- **THEN** "Apply" is open and "Explore" collapsed

#### Scenario: [nA1Nuh0urREWn9rdqiqLcq] A new phase starts
- **GIVEN** a change whose Spent view shows apply open, a phase the person never pressed
- **WHEN** a read finds the verify phase started, with an item
- **THEN** "Verify" is open and "Apply" collapsed

#### Scenario: [5TPhGgF7WupHPncGyasJce] A phase the person opened
- **GIVEN** the person opened a change's explore phase
- **WHEN** the panel is hidden and shown again
- **THEN** "Explore" is still open

### Requirement: Remembered phase choices
The phases the person opened or collapsed SHALL be kept separately for the sample changes and each worktree, and forgotten with the change's other choices when a read no longer finds it (see change-list's "Forgetting the choices about changes gone").

#### Scenario: [05vu5EzYzqjboxztCJXRaB] Page closed and opened
- **GIVEN** the person collapsed the apply phase on the page of "add-data-worker"
- **WHEN** the person goes back and opens the page again
- **THEN** "Apply" is still collapsed

#### Scenario: [3ZtZ9PYxg2g3L2z0hbfoks] A change removed and added again
- **GIVEN** the person opened the explore phase of "add-data-worker", which is not its latest
- **WHEN** a read finishes without "add-data-worker", and a later read finds it again
- **THEN** its latest phase is open and "Explore" collapsed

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

### Requirement: Nothing to open
A branch of a tree on a change's page, such as a phase, with nothing under it SHALL show its chevron disabled and pointing right, open or not, and SHALL show no guide and no divider. A choice made for it before SHALL be kept, so it opens as chosen once it has something under it.

#### Scenario: [n3BTBch2f8GonzsGZQShMy] A phase without items
- **GIVEN** a change's Spent view whose archive phase holds no items
- **WHEN** it shows
- **THEN** the "Archive" row's chevron is disabled and points right
- **AND** nothing shows under it

#### Scenario: [be7VPhj3X1J98Pen2NjnZo] The latest phase without items
- **GIVEN** a change whose latest phase, verify, holds no items yet, and which the person never opened or collapsed
- **WHEN** its Spent view shows
- **THEN** "Verify" shows collapsed, its chevron disabled

#### Scenario: [YjdZoQhut8EELtTtGaAhJ0] Items come later
- **GIVEN** a change whose latest phase, verify, holds no items, its chevron disabled, and which the person never opened or collapsed
- **WHEN** a read finds an item in it
- **THEN** "Verify" is open, showing the item

### Requirement: Dividers under open groups and phases
An open group, and an open phase or footer branch of a Spent view, SHALL end with a divider, as a change's details do in the lists (see change-list's "Details divider"), with the same space around it, also where nothing follows it on the page. An open phase that is the last SHALL draw none, as the footer's divider follows it, so two dividers never stand together, and its guide SHALL end with its last item's row.

#### Scenario: [OOk6FxPoxQdXeg1WVB2sOg] An open group
- **GIVEN** a change with two groups, the first one open
- **WHEN** its page shows
- **THEN** a divider follows the first group's last task, before the second group's row

#### Scenario: [zbNypbZxJmhbhY3cKRTkCm] The last group
- **GIVEN** a change with two groups, the second one open
- **WHEN** its page shows
- **THEN** one divider follows the second group's last task

#### Scenario: [vJ6v3JYVGTHwGcPEqOVu6G] An open phase
- **GIVEN** a change's Spent view, its apply phase open and followed by verify
- **WHEN** it shows
- **THEN** a divider follows apply's last item

#### Scenario: [rSgSz3zMaCKrY9mtGXojOP] The last phase
- **GIVEN** a change's Spent view, its last phase open
- **WHEN** it shows
- **THEN** one divider follows that phase's last item: the footer's
- **AND** the phase's guide ends with that item's row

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
Each phase and item row SHALL end with its amount in the Spent view's measure (see "Spent view's measure"), muted, then a line in the task counts' column, filled to the row's share of the change's total in that measure; a share above 0 SHALL fill some of it and one under the whole SHALL not fill it all. A line that isn't empty SHALL have the accessible name "<share>% of the busy time" or "<share>% of the cost".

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

### Requirement: Unpriced time
A row whose requests can't all be priced SHALL show no amount and no line while its Spent view shows costs. A change none of whose requests can be priced SHALL show busy times in its Spent view while rows show costs, without changing the choice.

#### Scenario: [zOCGv7gYVwy1sbvY6eHMQp] A fast-mode request
- **GIVEN** rows show costs, and a change whose verify phase holds a request in fast mode, and whose other phases can be priced
- **WHEN** its Spent view shows
- **THEN** the "Verify" row ends with nothing, and the other phases' rows with their costs

#### Scenario: [pBQ1jjzkUNyMe7G6yyGi36] Nothing priced
- **GIVEN** rows show costs, and a change whose every request was made on a model the rates don't list
- **WHEN** its Spent view shows
- **THEN** its rows show busy times
- **AND** another change's Spent view still shows costs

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

### Requirement: Footer of the Spent view
A change's Spent view SHALL end, under its phases, with a footer: a divider across the view, then the branches "Models", "Tokens" and "Wall time", in that order. Each SHALL be drawn as a phase is, its chevron in the phases' chevrons' column, named "Expand <branch>" or "Collapse <branch>", and its rows as items, each starting with a muted bullet. A branch SHALL be collapsed until the person opens it. Models and Tokens SHALL not show for a change whose log records no requests.

#### Scenario: [VJFVugDtF1Oy1lkHznOngS] Shown for the first time
- **GIVEN** a change whose log records requests, and whose Spent view never showed
- **WHEN** the person shows its Spent view
- **THEN** a divider across the view follows its last phase
- **AND** "Models", "Tokens" and "Wall time" follow the divider, in that order, all collapsed

#### Scenario: [wo3qjERSoVjAmYubUL8AwE] No requests recorded
- **GIVEN** a change whose log records no requests
- **WHEN** its Spent view shows
- **THEN** its footer holds "Wall time" alone

#### Scenario: [3QyOh02YgLVLVDv9Rvj98t] Expanding every phase
- **GIVEN** a change's Spent view, its footer's branches collapsed
- **WHEN** the person presses "Expand all phases"
- **THEN** every phase with items is open, and the footer's branches are still collapsed

### Requirement: Remembered footer choices
The branches of a Spent view's footer that the person opened or collapsed SHALL be remembered for each change as its phases are (see "Remembered phase choices"): when the panel is hidden and shown again and after Orca restarts, separately for the sample changes and each worktree, and forgotten with the change's other choices.

#### Scenario: [RHlEqaqOvtx7NSGeP6k1Jt] Hidden and shown again
- **GIVEN** the person opened "Models" in a change's Spent view
- **WHEN** the panel is hidden and shown again
- **THEN** "Models" is still open, and "Tokens" and "Wall time" collapsed

#### Scenario: [kjpSm6sBD9JXmheVMaP7s4] Page closed and opened
- **GIVEN** the person opened "Tokens" on the page of "add-data-worker"
- **WHEN** the person goes back and opens the page again
- **THEN** "Tokens" is still open

### Requirement: Models in the Spent view
"Models" SHALL hold a row for each model, effort and speed the change's requests ran on, the most output tokens first, then the most requests. A row SHALL show the model's family and version, its effort and, for fast mode, "fast", then, muted after a dot, how many requests.

#### Scenario: [BTPkaHjmhG81GAhm7M8IJI] Two models
- **GIVEN** a change whose log records 40 requests on `claude-opus-5-5` at high effort, with 100,000 output tokens, and 223 on `claude-fable-5-2` at max effort, with 300,000
- **WHEN** the person opens "Models"
- **THEN** the first row under it reads "Fable 5.2 max · 223 requests" and the second "Opus 5.5 high · 40 requests"

#### Scenario: [28A9R8fLED6mTicRANf6Lp] Fast mode
- **GIVEN** a change whose log records one request on `claude-opus-5-5` at high effort in fast mode
- **WHEN** the person opens "Models"
- **THEN** a row reads "Opus 5.5 high fast · 1 request"

#### Scenario: [XVIn8pRXTSTFJrdXrwu2Vy] A model of another form
- **GIVEN** a change whose log records requests on a model named `local-model`, at no effort
- **WHEN** the person opens "Models"
- **THEN** its row starts with "local-model"

### Requirement: Models by output tokens
While a Spent view shows busy times (see "Spent view's measure"), which the log doesn't record by model, "Models" SHALL show output tokens in their place: "output tokens" after its name, muted after a dot, and the change's at its end, and each of its rows ending with its own, muted, and a line filled to its share of them, named "<share>% of the output tokens".

#### Scenario: [KAZUtzt6AopDipBuviYemz] Two models
- **GIVEN** rows show busy times, and a change with 300,000 output tokens on Fable at max effort and 100,000 on Opus at high effort
- **WHEN** "Models" is open
- **THEN** its row reads "Models · output tokens" and ends with "400k"
- **AND** the Fable row ends with "300k" and a line filled to 75%, and the Opus one with "100k" and a line filled to 25%

### Requirement: Models by cost
While a Spent view shows costs (see "Spent view's measure"), "Models" SHALL read alone, with nothing after it, and end with the cost of the change's requests that can be priced. Each of its rows SHALL end with its cost and a line filled to its share of that, named "<share>% of the cost", or with nothing when its requests can't be priced.

#### Scenario: [7zXeLDdeQqzOnhDYx09l6r] One that can't be priced
- **GIVEN** rows show costs, and a change whose requests cost $12 on Fable at max effort and $2 on Opus at high effort, and ran on Opus in fast mode too
- **WHEN** "Models" is open
- **THEN** its row reads "Models" and ends with "$14"
- **AND** the Fable row ends with "$12" and a line filled to 86%, and the Opus one with "$2" and a line filled to 14%
- **AND** the fast mode row ends with nothing

### Requirement: Tokens in the Spent view
"Tokens" SHALL split the cost of the change's requests that can be priced by kind of token: cache reads, cache writes, thinking, answers, which are the output but for the thinking, and input. It SHALL end with that cost, and hold a row for each kind, the most costly first: its name, its token count, muted after a dot, its cost, and a line filled to its share, named "<share>% of the cost". It SHALL show costs while rows show busy times too. A kind under 0.5% of the whole SHALL not show.

#### Scenario: [qjAhRosB8JcYpLFyyTptkW] Kinds by cost
- **GIVEN** rows show busy times, and a change whose requests, all on a model priced per million tokens at $20 for output, $0.20 for cache reads, $8 for cache writes and $4 for input, record 30,000 output tokens, 20,000 of them thinking, 1,000,000 read from the cache, 50,000 written to it and 400 of input
- **WHEN** the person opens "Tokens"
- **THEN** its row ends with "$1"
- **AND** its rows read "Cache writes · 50k", "Thinking · 20k", "Cache reads · 1M" and "Answers · 10k", and end with "$0.40", "$0.40", "$0.20" and "$0.20"
- **AND** no row shows for the input

#### Scenario: [k8uKLTDpVWKzuYFFfKFJ1C] Nothing priced
- **GIVEN** a change none of whose requests can be priced, which record 60,000 tokens read from the cache, 10,000 written to it and 30,000 of output, 20,000 of them thinking
- **WHEN** the person opens "Tokens"
- **THEN** its row ends with "100k"
- **AND** its first row reads "Cache reads", with nothing after it, and ends with "60k" and a line filled to 60%, named "60% of the tokens"

### Requirement: Wall time in the Spent view
A change's Spent view SHALL end with a row for its wall time (see panel-data's "A change's wall time"), a branch of its footer (see "Footer of the Spent view"): "Wall time", then, muted after a dot, its busy time's share of it in whole percent and "busy", and at its end the time, muted, with no line, whatever rows show at their end. The share SHALL pass 100% when sessions that worked at once add up to more. A wall time of nothing SHALL show no share.

#### Scenario: [E0acPw2yrK1P31mTktqqxM] The last row
- **GIVEN** a change whose log's first and last lines are 59 minutes apart, with 32 minutes of busy time, its phases and its footer's branches all collapsed
- **WHEN** its Spent view shows
- **THEN** its last row reads "Wall time · 54% busy" and ends with "59m"

#### Scenario: [uqE6Ik4BG6K4UurpRwdtXj] Sessions at once
- **GIVEN** a change with a wall time of 60 minutes and 90 minutes of busy time
- **WHEN** its Spent view shows
- **THEN** its wall time's row reads "Wall time · 150% busy" and ends with "1h 00m"

#### Scenario: [OkPxoq3Aq0i0rv89Y7vz8R] A log of one moment
- **GIVEN** a change whose log's lines all have the same time
- **WHEN** its Spent view shows
- **THEN** its wall time's row reads "Wall time" and ends with "0m"

### Requirement: Wall time by phase
"Wall time" SHALL hold a row for each phase of the change's time breakdown, in its order: the phase's name, its busy time and "busy", muted after a dot, then its wall time (see panel-data's "A phase's wall time"), muted, and a line filled to its share of the change's wall time, named "<share>% of the wall time".

#### Scenario: [1Fsj8rm28GzJDKtfJ68JnC] Three phases
- **GIVEN** rows show busy times, and a change with a wall time of 59 minutes, whose explore phase has 5 minutes of busy time and 26 of wall time, apply 24 and 28, and verify 3 and 5
- **WHEN** the person opens "Wall time"
- **THEN** its rows read "Explore · 5m busy", "Apply · 24m busy" and "Verify · 3m busy"
- **AND** they end with "26m", "28m" and "5m", and lines filled to 44%, 47% and 8%

### Requirement: Token counts in words
A count of tokens SHALL read in at most three digits: whole under a thousand, in whole thousands with "k" under a million, and from a million on in millions with "M", with one decimal under ten million unless it is 0.

#### Scenario: [ppofNxNtpCgLgOG7XYJmj9] Counts
- **GIVEN** counts of 940, 34,259, 999,600, 1,492,100, 2,000,000 and 12,345,678 tokens
- **WHEN** the panel shows them
- **THEN** they read "940", "34k", "1M", "1.5M", "2M" and "12M"

### Requirement: Spent items that don't fit
Where the items of a Spent view's open phases don't all fit in the panel, the view SHALL show those that fit, the latest phase's before any other's, then those of the others from the top, each phase's from its first. Under each open phase with items left out, a muted line SHALL count them, as "185 items aren't shown.", and go on "Collapse other phases to make room." while another phase is open.

#### Scenario: [78PSRc3xbwMxc33W3hwF5a] A long apply phase
- **GIVEN** a change whose latest phase, apply, holds 400 items, of which 200 fit, and whose other phases are collapsed
- **WHEN** its Spent view shows
- **THEN** the first 200 items show under "Apply", then a muted line reads "200 items aren't shown."

#### Scenario: [pEI8v5mVtYwTHPoTy73rxL] The latest phase
- **GIVEN** a change whose apply phase holds 400 items and whose latest phase, verify, holds 3, both open
- **WHEN** its Spent view shows
- **THEN** the 3 items of "Verify" show
- **AND** the line under the items of "Apply" ends with "Collapse other phases to make room."

### Requirement: A Spent view of any length
A change's time of any length SHALL not keep the panel from updating. Every phase's row and the footer SHALL show, however many items are left out, and the rows of the footer's open branches SHALL take their room before any item.

#### Scenario: [nhj7CYFLHD98E4EaQKdu2M] The footer under a long phase
- **GIVEN** a change whose apply phase holds more items than fit
- **WHEN** its Spent view shows
- **THEN** the footer follows the line that counts the items left out

#### Scenario: [vtq2mGkOqcVmYwce9LbhCz] Opening a branch of the footer
- **GIVEN** that Spent view, with "Models" collapsed
- **WHEN** the person opens "Models"
- **THEN** all of its rows show
- **AND** the panel goes on updating

### Requirement: Phases that don't fit
Only where a log names so many phases or models that their rows don't all fit SHALL a Spent view leave out the last of them, but never the latest phase. A muted line under the others SHALL count them, as "40 phases aren't shown.", and go on "Collapse other phases to make room." while a phase is open, or as "40 rows aren't shown." in the footer.

#### Scenario: [wCR978X6LoSPmIVwTzGG34] More phases than fit
- **GIVEN** a change whose log, edited by hand, names 1,000 phases
- **WHEN** its Spent view shows
- **THEN** the rows of the first phases show, then the latest with its items, then a muted line that counts the others, then the footer
- **AND** the panel goes on updating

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
- **THEN** a row shows a filled circle in the success color, "2.2" and "Read the events", and ends with "+2h 05m"

#### Scenario: [1GVIEo9wJszPjQX1KGcrlf] A task unticked
- **GIVEN** a change whose task 2.1, "Read the folders", was ticked and later unticked
- **WHEN** its Events view shows
- **THEN** the upper of its two rows has a muted hollow circle and reads "2.1 Read the folders · unticked", and the lower one has a filled circle in the success color

#### Scenario: [mEZTOUzyTM4zQyPkB7do6i] A task gone from the list
- **GIVEN** a change whose log ticks task 3.4, which its `tasks.md` no longer holds
- **WHEN** its Events view shows
- **THEN** that event's row names "3.4", with no text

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

### Requirement: Artifacts row
While a change shows its Artifacts view, a row of entries SHALL show right under its strip, drawn as the strip's entries are: one for each of the change's artifacts other than tasks, in their order, named after it. The entries of blocked and skipped artifacts SHALL be disabled. The current entry SHALL be the artifact last chosen in the row for that change while it is enabled, otherwise the first enabled one, and its view SHALL show under the row.

#### Scenario: [3wbdCzXtsmEl5LUDEDidl6] The row on a spec-driven change
- **GIVEN** a change whose proposal, specs and design are done, and whose artifact nobody chose
- **WHEN** the person presses "Artifacts"
- **THEN** a row shows "Proposal", "Specs" and "Design" in that order, under the strip
- **AND** Proposal is its current entry, and the change's proposal shows under the row

#### Scenario: [r1jFiXzVdaF9d62evDaDoE] Blocked and skipped artifacts in the row
- **GIVEN** a change that skips specs and whose design is blocked, showing its Artifacts row
- **WHEN** the person presses its "Specs" or "Design" entry
- **THEN** both entries are disabled, and the Proposal view still shows, with Proposal current

#### Scenario: [JNWPVSrnnNpODCRtGXarog] The last choice comes back
- **GIVEN** the person chose Design in a change's Artifacts row, then pressed "Tasks"
- **WHEN** the person presses "Artifacts" again
- **THEN** Design is the row's current entry, and the Design view shows under it

#### Scenario: [UgPYdraS1dT02zmon4xr8r] A choice disabled since
- **GIVEN** the person chose Specs in a change's Artifacts row, and the change is then marked to skip specs
- **WHEN** the change is read again
- **THEN** its Artifacts row shows Proposal as the current entry, and its Proposal view under it

#### Scenario: [X2t63Y3imC6eoZmCWDnrAK] A narrow row
- **GIVEN** a panel too narrow for every entry's full name
- **WHEN** a change shows its Artifacts row
- **THEN** its three entries stay on one row
- **AND** "Proposal", the longest name, ends in an ellipsis before the others are shortened

### Requirement: Proposal view
A change's Proposal view SHALL show, under its Artifacts row, a row for each `##` section of the change's proposal, named as the file names it, in the file's order. An open section SHALL show its text under its row. The rows SHALL be drawn as the task groups are: a chevron, a guide while open, the divider that ends an open group, and what is under the row starting where its name starts. Text before the first section, other than the file's title, SHALL show above the rows.

#### Scenario: [bSf7tYZpMt4MvLvmlk9wDG] A spec-driven proposal
- **GIVEN** a change whose `proposal.md` has the title "# Proposal" and the sections "## Why", "## What Changes", "## Capabilities" and "## Impact"
- **WHEN** its Proposal view shows for the first time
- **THEN** rows for "Why", "What Changes", "Capabilities" and "Impact" show in that order, each open, with its text under it
- **AND** "Proposal", the file's title, shows nowhere under the Artifacts row

#### Scenario: [Ye32HXgvOoFA8v4G60kghw] A section the schema doesn't name
- **GIVEN** a proposal with a section "## Rollout" after its "## Impact"
- **WHEN** its Proposal view shows
- **THEN** a row "Rollout" shows after "Impact", with its text under it

#### Scenario: [lzpzXkEKAtSIS3qO2JkOwr] A proposal without sections
- **GIVEN** a `proposal.md` that holds two paragraphs and no `##` heading
- **WHEN** its Proposal view shows
- **THEN** both paragraphs show under the Artifacts row, and no section's row

#### Scenario: [XhHIDmd6hMwPrIYP1WMcBc] A heading inside a code block
- **GIVEN** a proposal whose "## Impact" section holds a code block with the line `## Not a section`
- **WHEN** its Proposal view shows
- **THEN** that line shows in the code block under "Impact", and no row is named after it

#### Scenario: [uCETG8knI63h7jFg9XIbfZ] A section with nothing in it
- **GIVEN** a proposal whose "## Impact" section holds only an HTML comment, as OpenSpec's template has it
- **WHEN** its Proposal view shows
- **THEN** the "Impact" row's chevron is disabled, and no text of the comment shows

#### Scenario: [8Mfd8o5GquAiMyE0rw0yqU] From the left edge
- **GIVEN** a change with a proposal
- **WHEN** its Proposal view shows
- **THEN** its sections' chevrons start at the page's left edge

### Requirement: Item count of a proposal's section
The row of a section whose text has a list SHALL end with the number of the list's items, muted, those nested in another left out. The "Capabilities" section's row SHALL end with the number of its capabilities instead. A section without either SHALL show no number.

#### Scenario: [MdcryUJV8jr8LPGgRks47y] Changes counted
- **GIVEN** a proposal whose "What Changes" section lists six changes, one of them with three items under it, and whose "Why" section is one paragraph
- **WHEN** its Proposal view shows
- **THEN** the "What Changes" row ends with "6", muted
- **AND** the "Why" row ends with no number

#### Scenario: [ovDYJQl9Y82q35lqUdETHp] Capabilities counted
- **GIVEN** a proposal that names one new capability and two modified ones
- **WHEN** its Proposal view shows
- **THEN** the "Capabilities" row ends with "3"

### Requirement: A proposal's text
A proposal's paragraphs and bulleted lists, nested ones too, SHALL show whole, in the size of the panel's other rows, going on to further lines where they don't fit on one. Each item SHALL start with a muted bullet, and a nested one further in. Bold text SHALL show bold and inline code as code, without their Markdown marks. A heading inside a section SHALL show as a bold line of its own. HTML comments SHALL not show.

#### Scenario: [Ge3e3yTznkpGbjSBlD9MPs] Bold text and code
- **GIVEN** a proposal with the item "- **Reading.** The worker reads `proposal.md` on its own."
- **WHEN** its section shows
- **THEN** the item shows a muted bullet, "Reading." in bold, and "proposal.md" as code
- **AND** no `**` and no backtick shows

#### Scenario: [0LAZqBdw05Y05pHaa7T06X] Items under an item
- **GIVEN** a proposal whose last item is "- **Not covered:**", with two items indented under it
- **WHEN** its section shows
- **THEN** both show under "Not covered:", each with a bullet of its own that starts further in

#### Scenario: [DC6CFq3uKw3uYt6SJviUbF] A second paragraph in an item
- **GIVEN** a list whose first item has two items indented under it, then a paragraph indented as they are
- **WHEN** its section shows
- **THEN** the paragraph shows after the two items, under the first item's text and without a bullet, and the list goes on with its second item

#### Scenario: [wdSmZBUqc5CaaGQQ9RHpbg] Lines joined
- **GIVEN** a paragraph that `proposal.md` breaks over three lines
- **WHEN** its section shows
- **THEN** it shows as one paragraph, with a space where each line ended

#### Scenario: [Z6ykzMh7oBI8aDHEK9du9m] A narrow panel
- **GIVEN** a panel 280px wide and an item of 300 characters that names a file by a path longer than a line
- **WHEN** its section shows
- **THEN** all of the item shows, on several lines that start under its first word, and nothing is cut or reaches past the panel's edge

### Requirement: Signs in a proposal that look like Markdown's
A proposal's words SHALL show even where a line of it looks like something that Markdown hides. An HTML comment that starts inside a paragraph SHALL end in that paragraph, or else show as text; only one that starts a block MAY go on over blank lines. A line such as `[label]: text` SHALL be taken for a link's address, and left out, only where it is an address that a link of the proposal names.

#### Scenario: [mqBQblQByJNfNjxqRqigkX] A label in brackets
- **GIVEN** a "Why" section with the paragraph "[BREAKING]: The old API goes away in this release."
- **WHEN** its section shows
- **THEN** the whole paragraph shows, "[BREAKING]:" too

#### Scenario: [aAnu5HTmFi29BV7l65jR10] A comment's sign in a sentence
- **GIVEN** a paragraph that says "Each <!-- marker", and an arrow, "A --> B", in a later section
- **WHEN** the Proposal view shows
- **THEN** both show as they are written, and so do the sections between them

#### Scenario: [KncTb2mS1A3S93361qBzCK] A comment over several paragraphs
- **GIVEN** a line that starts with `<!--`, two paragraphs after it, and a line that ends with `-->`
- **WHEN** the section shows
- **THEN** nothing of the comment shows

### Requirement: Breaking changes in a proposal
A bold "BREAKING" in a proposal's text, alone or with more words in the same bold text, SHALL show in the danger color.

#### Scenario: [RgWHRe9WkfSZyaUF66rdiL] A breaking change
- **GIVEN** a proposal with the item "- **BREAKING** (for the spec): the button is gone."
- **WHEN** its section shows
- **THEN** "BREAKING" shows bold and in the danger color, and the rest of the item as other text

### Requirement: Other Markdown in a proposal
A paragraph or list that holds anything besides text, bold text, italics, inline code, bullets, numbers and code blocks, such as a link or a checkbox, and any other part of a proposal, such as a table or a quote, SHALL show whole in its place, as Orca draws Markdown, in Orca's larger text. The parts around it SHALL show as before.

#### Scenario: [hVdLnpZoh2oDuDTfbT9Ji4] A table between paragraphs
- **GIVEN** a section with a paragraph, a table of two columns and another paragraph
- **WHEN** the section shows
- **THEN** the table shows as a table between the two paragraphs
- **AND** both paragraphs show in the size of the panel's other rows

#### Scenario: [tmaPfCHFKA8MPIDD8jPOJp] A link in a list
- **GIVEN** a list one of whose items holds `[the issue](https://example.com/issues/12)`
- **WHEN** its section shows
- **THEN** the whole list shows as Orca draws Markdown, with "the issue" as a link

#### Scenario: [hokcTi2i1jWaZH5KxH36iv] Signs that aren't Markdown
- **GIVEN** a paragraph that holds "2 * 3", "snake_case_name" and "archive/<name>" as plain text
- **WHEN** its section shows
- **THEN** it shows in the size of the panel's other rows, with those signs as they are written

### Requirement: Italics in a proposal or a design
Text in italics SHALL show in a medium weight, between the weight of the text around it and that of bold text, without its Markdown marks, and SHALL not change the size of its paragraph or list.

#### Scenario: [pK47VIrX6EK6L4yx30JYNc] A label in italics
- **GIVEN** a decision with the paragraph "*Alternative:* one request for everything."
- **WHEN** the decision is open
- **THEN** "Alternative:" shows in a medium weight and the rest as other text, in the size of the panel's other rows, and no `*` shows

#### Scenario: [qwRyGA8VZjVEXcqvQ6RAmS] Bold text inside italics
- **GIVEN** a paragraph with "*keep **both** files*"
- **WHEN** its section shows
- **THEN** "both" shows bold, and "keep" and "files" in a medium weight

### Requirement: Numbered lists in a proposal or a design
A numbered list SHALL show as a bulleted one does, in the size of the panel's other rows, with each item's number, muted, in place of the bullet. The numbers SHALL count up from the list's first one. The items' texts SHALL start at one edge, also where the numbers have more than one digit.

#### Scenario: [S1vVgKLARfRw4IVYmT8xWk] Steps
- **GIVEN** a section with a list numbered 1 to 3, whose second item has two bulleted items under it
- **WHEN** the section shows
- **THEN** the items show after "1.", "2." and "3.", and the two bulleted ones further in, under the second

#### Scenario: [Rtp521KDEDkWkglLg2TZhu] Ten items
- **GIVEN** a list numbered 1 to 10
- **WHEN** its section shows
- **THEN** the texts of all ten items start at the same distance from the left edge

#### Scenario: [JVpXKngdU8uLQdAGOAGOUm] A list that goes on
- **GIVEN** a list whose first item is numbered 4
- **WHEN** its section shows
- **THEN** its items show after "4.", "5." and so on

### Requirement: Code blocks in a proposal or a design
A code block SHALL show as one block of code in the size of the panel's other rows, its lines and their indents as the file has them, without the lines that open and close it. It SHALL be colored by the language that its opening line names, where Orca knows it. Where a line is wider than the panel, the block SHALL scroll sideways to the line's end, and SHALL not widen the panel. A block taller than Orca lets one be SHALL scroll inside itself.

#### Scenario: [itEMjYBAtx58lDUTbqYCDp] Types in a decision
- **GIVEN** a decision with a code block of six lines, two of them indented
- **WHEN** the decision is open
- **THEN** the six lines show as code, the two still indented, and no line of backticks

#### Scenario: [w57EUo2Q2vxXvIemVfaNKo] A block that names its language
- **GIVEN** a code block opened with "```ts" and one opened without a language
- **WHEN** their section shows
- **THEN** the first one's code has the colors of TypeScript, and the second one's has a single color

#### Scenario: [zzwswbchMB7iNCN1aeBEdx] A wide line
- **GIVEN** a panel 280px wide and a code block with a line of 100 characters
- **WHEN** its section shows
- **THEN** the person can scroll the block sideways to the line's end, and the text around it still wraps at the panel's edge

#### Scenario: [7VJY97VhxOWIRqjOwatBoV] A code block under an item
- **GIVEN** a list whose second item has a code block indented under it
- **WHEN** its section shows
- **THEN** the list shows in the size of the panel's other rows, with the block under the second item's text

### Requirement: Capabilities in a proposal
The "Capabilities" section SHALL show a row for each capability that the proposal lists under "New Capabilities" or "Modified Capabilities", in the file's order: a bullet as a list's items have, its name, shortened with an ellipsis where it doesn't fit, and at the row's end a badge, "New" or "Modified". What the proposal says of the capability, its nested items too, SHALL show whole under the name, as the proposal's other text does. The two headings SHALL not show over the rows.

#### Scenario: [TrjAUB76VXxebB18fi4VE6] New and modified
- **GIVEN** a proposal that lists `sessions` under "New Capabilities" as "the footer that lists the sessions", and `change-list` under "Modified Capabilities" as "a new requirement for the goal"
- **WHEN** its "Capabilities" section shows
- **THEN** a row "sessions" with a bullet before it and the badge "New" shows, and "the footer that lists the sessions" under it, not muted
- **AND** then a row "change-list" with the badge "Modified", and "a new requirement for the goal" under it, not muted

#### Scenario: [VY3lsugJwIy7buGmqDp6Dw] Requirements listed under a capability
- **GIVEN** a proposal that lists `panel-data` under "Modified Capabilities" with two items indented under it
- **WHEN** its "Capabilities" section shows
- **THEN** both items show under "panel-data", each with a bullet of its own that starts further in

#### Scenario: [os536nlv2nAHygRKiKWDcV] A long name
- **GIVEN** a capability whose name is wider than a 280px panel
- **WHEN** its row shows
- **THEN** the name ends in an ellipsis, and the badge keeps its full width

### Requirement: Capabilities written another way
An item under "New Capabilities" or "Modified Capabilities" SHALL show as a capability's row where it starts with a name, as code, in bold or without marks, then a colon, a dash, a bracket or nothing. Without code, the name has to be in lower-case words joined by hyphens or slashes, such as "user-auth". Whatever else is under one of the two headings SHALL show after the rows, as other text does, with that heading over it.

#### Scenario: [aBqcTHkyiqUNqgWYp8EyKh] Names without marks
- **GIVEN** a proposal that lists "user-auth: people sign in" under "New Capabilities", and "billing: invoices need a signed-in person" under "Modified Capabilities"
- **WHEN** its "Capabilities" section shows
- **THEN** a row "user-auth" with the badge "New" and a row "billing" with the badge "Modified" show

#### Scenario: [ZJbEWDLOiTAqGjeLkVOtu2] Two capabilities in one item
- **GIVEN** a proposal that lists "`sessions` and `change-list`: a new mark" under "Modified Capabilities"
- **WHEN** its "Capabilities" section shows
- **THEN** the item shows as a list's item does, under the heading "Modified Capabilities"

### Requirement: Kinds of capability a proposal has none of
A "New Capabilities" or "Modified Capabilities" heading with "None" alone under it, or nothing, SHALL show nothing while the other lists a capability. A reason after "None." SHALL show as the proposal's other text does, without the heading. With no capability and no other text, the section SHALL show "None.", muted.

#### Scenario: [mGc3Y6PoN0HoE6Dzi7RG2l] No new capability
- **GIVEN** a proposal with "None." under "New Capabilities" and one capability under "Modified Capabilities"
- **WHEN** its "Capabilities" section shows
- **THEN** only the row of that capability shows

#### Scenario: [SjbZwvKCHr6ZkaQvd3tKmB] A reason
- **GIVEN** a proposal with "None." under "New Capabilities", and "None. No requirement changes, so the change sets `skip_specs`." under "Modified Capabilities"
- **WHEN** its "Capabilities" section shows
- **THEN** "None. No requirement changes, so the change sets skip_specs." shows, with "skip_specs" as code, and nothing else

#### Scenario: [7ieiMRBAPCFRgPp2PzwZr1] None at all
- **GIVEN** a proposal with "None." under both headings
- **WHEN** its "Capabilities" section shows
- **THEN** it shows "None.", once, muted, and its row ends with no number

### Requirement: Opening and closing a proposal's sections
Each section's row SHALL start with a button that collapses an open section and opens a collapsed one, named "Collapse <section>" or "Expand <section>". Every section SHALL be open until the person collapses it. A section the person collapsed or opened SHALL stay so across reads, when the panel is hidden and shown again and after Orca restarts.

#### Scenario: [SzBd7RKyxI4mf0uX0i1iQJ] Shown for the first time
- **GIVEN** a change whose Proposal view never showed
- **WHEN** the person shows it
- **THEN** every section with text is open, "Impact" too

#### Scenario: [UiQREu1PjLYFji3JDS0pEI] A section the person collapsed
- **GIVEN** the person collapsed "Impact" in a change's Proposal view
- **WHEN** the panel is hidden and shown again
- **THEN** "Impact" is still collapsed, and the other sections are open

#### Scenario: [Xy55dmoOBVL1Z7Ccs9oXIc] The proposal changes
- **GIVEN** the person collapsed "Why" in a change's Proposal view
- **WHEN** an agent adds an item to the proposal's "What Changes" section, and the proposal is read again
- **THEN** the new item shows, and "Why" is still collapsed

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

### Requirement: Remembered section choices
The sections of a proposal that the person collapsed or opened SHALL be remembered for each change on its own, as the phases of its Spent view are (see "Remembered phase choices"): separately for the sample changes and each worktree, and forgotten with the change's other choices.

#### Scenario: [xhXCBqUSywcNH1L4dvvSBi] Page closed and opened
- **GIVEN** the person collapsed "Impact" on the page of "add-data-worker"
- **WHEN** the person goes back and opens the page again
- **THEN** "Impact" is still collapsed

#### Scenario: [oiyz0FkRrdbMxIn5q1GTXf] Another change
- **GIVEN** the person collapsed "Impact" for "add-data-worker"
- **WHEN** the person shows the Proposal view of "update-readme"
- **THEN** its "Impact" is open

#### Scenario: [4hsUqeym8XbFwFGbShQQlV] A change removed and added again
- **GIVEN** the person collapsed "Impact" for "add-data-worker"
- **WHEN** a read finishes without "add-data-worker", and a later read finds it again
- **THEN** its "Impact" is open

### Requirement: Reading a change's proposal
A change's proposal SHALL be read only while its Proposal view shows: when it first shows, on Refresh, and again when a read finds that the change's last-modified time, or whether it has a proposal, changed. Until the first answer, the view SHALL show "Reading the proposal…", muted, under the Artifacts row.

#### Scenario: [Mpl6LH2WsC4opp8bS5VMZ6] Showing the view
- **GIVEN** a change with a proposal, whose Proposal view never showed
- **WHEN** the person presses "Artifacts", with Proposal the row's current entry
- **THEN** "Reading the proposal…" shows under the row until the proposal replaces it

#### Scenario: [x5dwzWVm26Tmbr5739taAc] An edit while it shows
- **GIVEN** a change's Proposal view shows
- **WHEN** an agent rewrites the first paragraph of the change's `proposal.md`
- **THEN** within a few seconds the new paragraph shows, without a press on Refresh, and "Reading the proposal…" doesn't show meanwhile

#### Scenario: [b4tjNezIm3Xt8rHA6ukzzJ] Nothing new
- **GIVEN** a change's Proposal view shows, and no file of the change changes
- **WHEN** further reads of the changes finish
- **THEN** its proposal isn't read again

#### Scenario: [Fnnz4IcC78ENOit9AlewKO] A hidden view
- **GIVEN** a change's Proposal view showed, then the person chose Design
- **WHEN** the change's `proposal.md` changes
- **THEN** its proposal isn't read

### Requirement: A proposal that can't be read
A read of a proposal that fails SHALL show "Couldn't read the proposal: <reason>", muted, in its place, or, while the proposal of an earlier answer shows, "Couldn't read the proposal again: <reason>", muted, over it. While the view shows, the proposal SHALL be read again after each further read of the changes until a read works, which takes the line away.

#### Scenario: [odWWgaKyXFaQxUKXtenSOW] A failed read
- **GIVEN** a change whose `proposal.md` the person's account may not read
- **WHEN** its Proposal view shows
- **THEN** it shows "Couldn't read the proposal:" and the reason, muted

#### Scenario: [F7glQmFEY3p5548PSAglZB] An edit whose read fails
- **GIVEN** a change's Proposal view shows
- **WHEN** an agent edits the proposal, and the read for that edit fails
- **THEN** the proposal of the earlier answer still shows, under "Couldn't read the proposal again:" and the reason

#### Scenario: [3dgj5WKBdFFOZDtMiSOMN1] Working again
- **GIVEN** "Couldn't read the proposal again:" shows over a proposal
- **WHEN** the proposal can be read again
- **THEN** within a few seconds the edited proposal shows, and the line goes, without a press on Refresh

### Requirement: A change without a proposal
The Proposal view of a change that has no `proposal.md` yet SHALL show "No proposal yet.", muted, under the Artifacts row.

#### Scenario: [zirGMIhzBbYFZLK50qzvic] Not written yet
- **GIVEN** a change folder that holds only `.openspec.yaml`
- **WHEN** the person presses "Artifacts" in its strip
- **THEN** Proposal is the current entry of its Artifacts row, and "No proposal yet." shows under it

#### Scenario: [esSC5zAHYJ5QEhauZy3Qoa] Written while it shows
- **GIVEN** a change's Proposal view shows "No proposal yet."
- **WHEN** an agent writes the change's `proposal.md`
- **THEN** within a few seconds the proposal shows in its place

#### Scenario: [brxVO3yKjrRaHywyN2IUvr] Removed while it shows
- **GIVEN** a change's Proposal view shows its proposal, and another file of the change is newer than its `proposal.md`
- **WHEN** the `proposal.md` is removed
- **THEN** within a few seconds "No proposal yet." shows in its place

### Requirement: Opening a proposal's file
While a change's Proposal view shows a proposal, or a line that says why it can't, its Artifacts row SHALL end with a button, after a divider, that opens the change's `proposal.md` in an editor tab of Orca. Its tooltip SHALL read "Open file" and its accessible name "Open proposal.md". For Specs, or without a proposal, the row SHALL show no such button, its entries keeping their places. Among the sample changes, which have no files, the button SHALL be disabled.

#### Scenario: [XcYqNTjCwDQIN7D3Q76h0C] Opening the file
- **GIVEN** the Proposal view of the active change "add-data-worker" shows
- **WHEN** the person presses "Open proposal.md"
- **THEN** Orca shows `openspec/changes/add-data-worker/proposal.md` of the focused worktree in an editor tab
- **AND** the panel stays as it is

#### Scenario: [ben8DiWGYZfd3HZ0jpMarn] An archived change
- **GIVEN** the Proposal view of the archived change in the folder `2026-12-20-add-change-views` shows
- **WHEN** the person presses "Open proposal.md"
- **THEN** Orca shows `openspec/changes/archive/2026-12-20-add-change-views/proposal.md`

#### Scenario: [2eAMdnjEXI4GOIbEGuaWow] Another worktree focused meanwhile
- **GIVEN** two worktrees that both have a change "add-data-worker", the first one's Proposal view showing
- **WHEN** the person presses "Open proposal.md", and Orca focuses the second worktree before the file opens
- **THEN** the second worktree's file isn't opened, and its Proposal view shows nothing about the press

#### Scenario: [HISh58NXaU3r25FJTX22S5] Another artifact
- **GIVEN** a change's Proposal view shows, its Artifacts row ending with the button
- **WHEN** the person presses "Specs" in the row
- **THEN** the button and its divider go, and the row's entries keep their places

#### Scenario: [D9gz8Pbf5FCJk21MAl3Xok] A sample change
- **GIVEN** the sample changes show, one with its Proposal view
- **WHEN** the person points at its "Open proposal.md" button
- **THEN** the button is disabled

### Requirement: A proposal's file that can't be opened
When Orca can't open a change's `proposal.md`, "Couldn't open the proposal: <reason>" SHALL show, muted, right under the change's Artifacts row, over its sections, until the person presses the button again or leaves the view.

#### Scenario: [X7PtLPQra7udZk05hjhyMq] The file is gone
- **GIVEN** a change's Proposal view shows, and its `proposal.md` was removed since it was read
- **WHEN** the person presses "Open proposal.md"
- **THEN** "Couldn't open the proposal:" and the reason show under the Artifacts row, and no editor tab opens

#### Scenario: [OKF31WNLyOkQBI0JmF8fX2] Pressed again
- **GIVEN** "Couldn't open the proposal:" shows for a change
- **WHEN** the person presses the button again and Orca opens the file
- **THEN** the line goes

### Requirement: A proposal of many parts
Orca draws a panel only up to a certain size. A proposal with more parts than the panel can set aside for one SHALL show whole as Orca draws Markdown, without its sections' rows. A proposal of any length SHALL not keep the panel from updating.

#### Scenario: [thgvMH93SjFiA9P5rAqZlT] Hundreds of items
- **GIVEN** a proposal whose "What Changes" section lists 2,000 items
- **WHEN** its Proposal view shows
- **THEN** all of its text shows as Orca draws Markdown, and no section's row
- **AND** the panel goes on updating

### Requirement: Design view
A change's Design view SHALL show, under its Artifacts row, a row for each `##` section of the change's design, named as the file names it, in the file's order, drawn as a proposal's sections are (see "Proposal view"). Text before the first section, other than the file's title, SHALL show above the rows. A section's text SHALL show as a proposal's does (see "A proposal's text").

#### Scenario: [YIaPG17jxhJAl75PP2icrC] A spec-driven design
- **GIVEN** a change whose `design.md` has the title "# Design" and the sections "## Context", "## Goals / Non-Goals", "## Decisions" and "## Risks / Trade-offs"
- **WHEN** its Design view shows for the first time
- **THEN** rows for the four sections show in that order, each open
- **AND** "Design", the file's title, shows nowhere under the Artifacts row

#### Scenario: [KDElDooUaUCo35b5S2WFXu] A section the schema's template doesn't have
- **GIVEN** a design with a section "## Migration Plan" after its risks
- **WHEN** its Design view shows
- **THEN** a row "Migration Plan" shows last, with its text under it

#### Scenario: [tyEgF1ksJmKwoYzioJfhO5] A design without sections
- **GIVEN** a `design.md` that holds two paragraphs and no `##` heading
- **WHEN** its Design view shows
- **THEN** both paragraphs show under the Artifacts row, and no section's row

### Requirement: Decisions in a design
In a design's "Decisions" section, each `###` heading SHALL show as a row under the section's, in the file's order, with what the file says up to the next one under it while the row is open. A decision's row SHALL be drawn as a section's is, one step further in. Text of the section before its first `###` heading SHALL show above the decisions' rows. In any other section, such a heading SHALL show as a bold line, as in a proposal.

#### Scenario: [uGt5t61UAHKFgUC444otpS] Two decisions
- **GIVEN** a design whose "Decisions" section has the headings "### The worker reads the file" and "### One request for both", each with two paragraphs
- **WHEN** the person opens the second one
- **THEN** both rows show under "Decisions", and the second one's paragraphs under its row
- **AND** the first one's paragraphs don't show

#### Scenario: [j4nmz2YcXmyTvZkiAz1elE] Decisions without headings
- **GIVEN** a design whose "Decisions" section is one list of six items
- **WHEN** its Design view shows
- **THEN** the six items show under "Decisions" as a list does, and no decision's row

#### Scenario: [h3vl0tcldpfS1bAlkzonYI] A heading inside a decision
- **GIVEN** a decision with a `####` heading "Rejected" between two paragraphs
- **WHEN** the decision is open
- **THEN** "Rejected" shows as a bold line between them

#### Scenario: [3e7HKy1hG8ROg9cBKBm4gq] A heading in another section
- **GIVEN** a design whose "Context" section has a heading "### Today's code"
- **WHEN** its Design view shows
- **THEN** "Today's code" shows as a bold line in the section's text, without a chevron

### Requirement: A decision's title
A decision's row SHALL show its whole title, going on to further lines where it doesn't fit on one, without its Markdown marks. Its chevron SHALL stay level with the first line.

#### Scenario: [lwDOt2ispJGHA5PdA4prTY] A long title
- **GIVEN** a panel 280px wide and a decision titled "The dashboard is under the tabs on the lists, and above them on a change's page"
- **WHEN** its row shows
- **THEN** all of the title shows, on several lines that start under its first word

#### Scenario: [kJobqqfnDe2yEttnawmnC0] Code in a title
- **GIVEN** a decision whose heading is "### `missingPage` says when the warning shows"
- **WHEN** its row shows
- **THEN** it reads "missingPage says when the warning shows"

### Requirement: Item count of a design's section
The row of a design's "Decisions" section SHALL end with the number of its decisions, muted, where it has any. Every other section's row SHALL end with the number of its lists' items, as a proposal's does (see "Item count of a proposal's section").

#### Scenario: [n4mxAtBAMiqFgJk0Q9aLkQ] Decisions counted
- **GIVEN** a design with seven decisions, two of which list alternatives, and four risks in one list
- **WHEN** its Design view shows
- **THEN** the "Decisions" row ends with "7" and the "Risks / Trade-offs" row with "4"

### Requirement: Opening and closing a design's rows
Each section's and each decision's row SHALL start with a button that opens it while it is collapsed and collapses it while it is open, named "Expand <title>" or "Collapse <title>". Every section SHALL be open and every decision collapsed until the person chooses otherwise. A row with nothing under it SHALL have its button disabled.

#### Scenario: [JQsPA0linCXQ2eO9qqCLZn] Shown for the first time
- **GIVEN** a change whose Design view never showed
- **WHEN** the person shows it
- **THEN** every section with something in it is open, and every decision under "Decisions" is collapsed

#### Scenario: [z2t8UKvmFmTqEjvRsPrhSS] The design changes
- **GIVEN** the person opened one decision and collapsed "Context"
- **WHEN** an agent adds a decision to the end of "Decisions", and the design is read again
- **THEN** the new decision shows collapsed, the one the person opened is still open, and "Context" is still collapsed

#### Scenario: [oHhAeWRuPSmmrJNaSaWBeO] A heading without text
- **GIVEN** a decision whose heading the next heading follows at once
- **WHEN** its row shows
- **THEN** its chevron is disabled and points right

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

### Requirement: Design button's next step
A press of the design button SHALL move on from the rows as they show, however they were last opened or collapsed: while any section is collapsed, it SHALL open every section and collapse every decision; while every section is open and a decision is collapsed, it SHALL open every decision; while everything is open, it SHALL collapse everything.

#### Scenario: [SbdzaY71X0ey0buyo2rK8r] One section collapsed
- **GIVEN** the person collapsed "Context" and opened two decisions
- **WHEN** the person presses the button
- **THEN** every section is open and every decision collapsed

#### Scenario: [v5c7fpBwr1MX0rByjXDqsf] One decision left
- **GIVEN** every section is open, and all decisions but one
- **WHEN** the person presses the button
- **THEN** that decision opens too

### Requirement: Design button's tooltip and name
The design button's tooltip SHALL name what a press does next, "Expand sections", "Expand all" or "Collapse all", and its accessible name SHALL read "Expand the sections alone", "Expand all sections and decisions" or "Collapse all sections". For a design without decisions, opening the sections opens everything, so the button SHALL say "Expand all", named "Expand all sections".

#### Scenario: [6npm0cQHVAB8QmvdUn7QDJ] Tooltip and name
- **GIVEN** a design with decisions, every section open and every decision collapsed
- **WHEN** the person points at the button
- **THEN** its tooltip reads "Expand all"
- **AND** its accessible name reads "Expand all sections and decisions"

### Requirement: Remembered design choices
The rows of a design that the person opened or collapsed, by their chevrons or the design button, SHALL stay so across reads, when the panel is hidden and shown again and after Orca restarts. They SHALL be remembered for each change on its own, apart from its proposal's sections, separately for the sample changes and each worktree, and forgotten with the change's other choices.

#### Scenario: [LH6s3bxD0Omxu5vAo0W6ob] Hidden and shown again
- **GIVEN** the person opened a change's second decision
- **WHEN** the panel is hidden and shown again
- **THEN** that decision is still open, and the others are collapsed

#### Scenario: [hBUKCPb664NvTbGSAl6DTZ] A section of the same name
- **GIVEN** a change whose proposal and design both have a section "Impact"
- **WHEN** the person collapses it in the Proposal view
- **THEN** it is still open in the Design view

#### Scenario: [6ag1vA3mQwu48kpR8T1TqH] A change removed and added again
- **GIVEN** the person opened a decision of "add-data-worker"
- **WHEN** a read finishes without "add-data-worker", and a later read finds it again
- **THEN** every decision of its design is collapsed

### Requirement: Reading a change's design
A change's design SHALL be read only while its Design view shows: when it first shows, on Refresh, and again when a read finds that the change's last-modified time, or whether it has a design, changed. Until the first answer, the view SHALL show "Reading the design…", muted, under the Artifacts row.

#### Scenario: [SQtakRl5xALsLA6QxUIyrI] Showing the view
- **GIVEN** a change with a design, whose Design view never showed
- **WHEN** the person presses "Design" in its Artifacts row
- **THEN** "Reading the design…" shows under the row until the design replaces it

#### Scenario: [4MJYN3PtdaEh6lTTqJo0Yy] An edit while it shows
- **GIVEN** a change's Design view shows, with one decision open
- **WHEN** an agent rewrites that decision's first paragraph
- **THEN** within a few seconds the new paragraph shows, without a press on Refresh, and "Reading the design…" doesn't show meanwhile

#### Scenario: [SOMHv3bAfhAtruPnkkYxrx] The proposal alone
- **GIVEN** a change's Proposal view shows, and its Design view never did
- **WHEN** a file of the change changes
- **THEN** its proposal is read again, and its design isn't read

### Requirement: A design that can't be read
A read of a design that fails SHALL show "Couldn't read the design: <reason>", muted, in its place, or, while the design of an earlier answer shows, "Couldn't read the design again: <reason>", muted, over it. While the view shows, the design SHALL be read again after each further read of the changes until a read works, which takes the line away.

#### Scenario: [yn9yI0q27hPr89cX9xMvPo] A failed read
- **GIVEN** a change whose `design.md` the person's account may not read
- **WHEN** its Design view shows
- **THEN** it shows "Couldn't read the design:" and the reason, muted

#### Scenario: [7FGADLyMxEonSMuicfGcLv] Working again
- **GIVEN** "Couldn't read the design again:" shows over a design
- **WHEN** the design can be read again
- **THEN** within a few seconds the edited design shows, and the line goes, without a press on Refresh

### Requirement: A change without a design
The Design view of a change that has no `design.md` SHALL show "No design yet.", muted, under the Artifacts row.

#### Scenario: [FLTNjqkVSrxNCUwmk9f1G4] Not written yet
- **GIVEN** a change with a proposal and no `design.md`
- **WHEN** the person presses "Design" in its Artifacts row
- **THEN** Design is the row's current entry, and "No design yet." shows under it

#### Scenario: [pHKYGKsNLoipuKbG6e96wg] Written while it shows
- **GIVEN** a change's Design view shows "No design yet."
- **WHEN** an agent writes the change's `design.md`
- **THEN** within a few seconds the design shows in its place

### Requirement: Opening a design's file
While a change's Design view shows a design, or a line that says why it can't, its Artifacts row SHALL end with a button, after a divider, that opens the change's `design.md` in an editor tab of Orca. Its tooltip SHALL read "Open file" and its accessible name "Open design.md". Without a design, the row SHALL show no such button, its entries keeping their places. Among the sample changes, which have no files, the button SHALL be disabled.

#### Scenario: [WYIVwnfw58TJ0qOvcwulvU] Opening the file
- **GIVEN** the Design view of the active change "add-data-worker" shows
- **WHEN** the person presses "Open design.md"
- **THEN** Orca shows `openspec/changes/add-data-worker/design.md` of the focused worktree in an editor tab
- **AND** the panel stays as it is

#### Scenario: [rwSahhOPbT2LlmpGnd87JP] Another worktree focused meanwhile
- **GIVEN** two worktrees that both have a change "add-data-worker", the first one's Design view showing
- **WHEN** the person presses "Open design.md", and Orca focuses the second worktree before the file opens
- **THEN** the second worktree's file isn't opened, and its Design view shows nothing about the press

#### Scenario: [5FqlkzcQkV5YtDChI1pZxF] From Proposal to Design
- **GIVEN** a change's Proposal view shows, its Artifacts row ending with "Open proposal.md"
- **WHEN** the person presses "Design" in the row, and the design is read
- **THEN** the row ends with "Open design.md", and its entries keep their places

### Requirement: A design's file that can't be opened
When Orca can't open a change's `design.md`, "Couldn't open the design: <reason>" SHALL show, muted, right under the change's Artifacts row, over its sections, until the person presses the button again or leaves the view.

#### Scenario: [e1dOzb1MLHMzOHFYAVC4Zl] The file is gone
- **GIVEN** a change's Design view shows, and its `design.md` was removed since it was read
- **WHEN** the person presses "Open design.md"
- **THEN** "Couldn't open the design:" and the reason show under the Artifacts row, and no editor tab opens

#### Scenario: [7sfLc0IGxuGjp9WXYqHgXl] Leaving the view
- **GIVEN** "Couldn't open the design:" shows for a change
- **WHEN** the person presses "Proposal" in the row
- **THEN** its Proposal view shows without such a line

### Requirement: A design of many parts
A design with more parts than the panel can set aside for one SHALL show whole as Orca draws Markdown, without rows for its sections and decisions, as a proposal does (see "A proposal of many parts"). A design as long as the longest of this project's own SHALL keep its rows. A design of any length SHALL not keep the panel from updating.

#### Scenario: [c562Uu1qB508YQJBCFtAhw] A long design
- **GIVEN** a design of 26,000 characters with eleven decisions, two tables and three code blocks
- **WHEN** the person opens all of its rows
- **THEN** every section's and decision's row shows, with its text under it

#### Scenario: [ZhCaVNCbJRYM6kX7no5za7] Thousands of items
- **GIVEN** a design whose "Decisions" section lists 2,000 items
- **WHEN** its Design view shows
- **THEN** all of its text shows as Orca draws Markdown, and no section's row
- **AND** the panel goes on updating

### Requirement: Change progress row
A change's dashboard SHALL end with a progress row: a progress line as wide as the artifact strip (see "Progress line in parts"), with "<count> · <percent>%" under its right end, muted: the change's count as `<checked>/<total>`, or `<total>` once all are checked, and the share of its tasks alone that are checked, in whole percent, 0 only for none and 100 only for all. A change without tasks SHALL show nothing there, and no progress row at all if its artifacts aren't known.

#### Scenario: [HyGu70piZH4v1zN6qGUkHX] Work under way
- **GIVEN** a change with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its dashboard ends with a progress row, its line followed by "2/11 · 18%" under the line's right end
- **AND** "2/11 · 18%" is muted

#### Scenario: [OXt1lqO1rU2tOmp13LRMe8] Every task checked
- **GIVEN** a change with 16 of its 16 tasks checked
- **WHEN** its page shows
- **THEN** the progress row shows a full line and reads "16 · 100%"
- **AND** "16 · 100%" is muted

#### Scenario: [lJvILkT5ubOgkz2F5W2ZOH] A share that rounds to an end
- **GIVEN** a change with 1 of its 300 tasks checked, and another with 299 of its 300 tasks checked
- **WHEN** their pages show
- **THEN** their progress rows read "1/300 · 1%" and "299/300 · 99%"

#### Scenario: [fdVJbR2Vn7sjNEKVb0JM32] A change without tasks
- **GIVEN** an active change with no tasks, no timing log and no open session on it, created today, whose proposal is done
- **WHEN** its page shows
- **THEN** its dashboard ends with a progress row, with "<1d" under its line's left end and nothing under its right end

#### Scenario: [RJRtzgQjcYTxDLqJJuZUzn] Nothing checked
- **GIVEN** a change whose proposal, specs and design are done, with 0 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its progress row reads "0/11 · 0%" at the end, under a line whose first three parts are full

#### Scenario: [p544dTXUvyQzLGz7wgxbBg] Without tasks on another schema
- **GIVEN** a change on a schema other than spec-driven, with no tasks
- **WHEN** its page shows
- **THEN** its dashboard has no progress row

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

### Requirement: Session's status in the progress row
While an open session of the focused worktree is on an active change (see change-list's "The change a session is on"), the change's progress row SHALL start, under its line, with that session's dot and, muted, its status in words, both as on the session's row in the Sessions footer: "working", "needs you" or "idle". Of several sessions, it SHALL be the one that change-list's "Several sessions on one change" names. An archived change's page SHALL show no status.

#### Scenario: [OWTVtcv8Ryy7RcIMqbvLyt] An agent works
- **GIVEN** an active change with 2 of its 11 tasks checked, and an open session on it whose agent works
- **WHEN** its page shows
- **THEN** its progress row starts with a yellow dot that pulses and "working", and reads "2/11 · 18%" at the end

#### Scenario: [x5P2SD5fNBHgEC9iAUJZtl] An idle session
- **GIVEN** an open session on an active change whose agent finished its turn an hour ago
- **WHEN** the change's page shows
- **THEN** its progress row starts with a gray dot and "idle"

#### Scenario: [zR3SesnRSxeDnmFXuTjNPL] One works and one waits
- **GIVEN** two open sessions on an active change, one working and one waiting for the person to allow a command
- **WHEN** the change's page shows
- **THEN** its progress row starts with one dot, yellow and blinking, and "needs you"

#### Scenario: [tnu7cLG2ciR2xcWan0yVXq] A session on another change
- **GIVEN** an open session that worked on "add-about-page" and then started on "add-session-footer", both active
- **WHEN** the page of "add-about-page" shows
- **THEN** its progress row shows no status, though the footer lists that change under the session

#### Scenario: [XU4uiSnHYCiBhCbGAVXsxL] The footer is collapsed
- **GIVEN** a change's progress row starts with a session's status
- **WHEN** the person collapses the Sessions footer
- **THEN** the row still starts with it

#### Scenario: [e7PomskCOYEcX5JyYJD8h8] A change without tasks
- **GIVEN** an active change with a proposal and no tasks, and an open session on it whose agent works
- **WHEN** its page shows
- **THEN** its progress row starts with a yellow dot and "working", with nothing at the end

#### Scenario: [Uz1wXvSL0Y9l19ncut4uuc] An archived change
- **GIVEN** an open session that just archived the change "tidy-up"
- **WHEN** the page of "tidy-up" shows
- **THEN** its progress row starts with its time, and shows no status

#### Scenario: [Q7U9yNoarxKPahN2IlnYUK] Sample changes
- **GIVEN** the sample changes show, one of them with a sample session on it that needs the person
- **WHEN** that change's page shows
- **THEN** its progress row starts with that session's dot and "needs you"

### Requirement: Following a session's status
The status in a change's progress row SHALL change, and go, when the Sessions footer's does (see the `sessions` spec's "Keeping the footer current"), and its dot SHALL pulse or blink in step with the footer's. Once no open session is on the change, the row SHALL start with the change's time and cost again (see "Change time").

#### Scenario: [Ob8CAlIxr5TgivAbsHCLA8] An agent asks for permission
- **GIVEN** a change's page is open, its progress row starting with "working"
- **WHEN** that session's agent asks the person to allow a command
- **THEN** within a second the row starts with "needs you", after a yellow dot that blinks, a second there and a second out, in step with the footer's

#### Scenario: [VrBlLoNOPIjrQ0s5j9Jnrw] An agent finishes its turn
- **GIVEN** a change's page is open, its progress row starting with "working"
- **WHEN** that session's agent finishes its turn
- **THEN** within a second the row starts with a gray dot, which doesn't move, and "idle"

#### Scenario: [5iVFR3g30MVrFEP1QgTaDn] The session is closed
- **GIVEN** the page of a change with 1 hour 13 minutes of busy time costing $12.35 is open, its progress row starting with the status of the only session on it
- **WHEN** the person closes that session's terminal
- **THEN** within 5 seconds the row starts with "1h 13m · $12"

#### Scenario: [xFV1LyRRMITIQyabX4kouF] The session goes on to another change
- **GIVEN** a change's page is open, its progress row starting with the status of the only session on it
- **WHEN** that session's log goes on in another change
- **THEN** within 5 seconds the row starts with the change's time again

#### Scenario: [Kbyju9m7XU6Y5NnZH4GHkP] A failed read
- **GIVEN** a change's progress row starts with "working"
- **WHEN** the next read of the sessions fails
- **THEN** the row still starts with "working"

### Requirement: Room for a session's status
In a panel 220 px wide or wider, the dot, the status and the count of a change's progress row SHALL show whole, on one line. Nothing else on the page SHALL move as the dot pulses or blinks, as the status changes, or as it takes the place of the time and cost or gives it back.

#### Scenario: [3U9yGYUqKgK3wS7DHyPHLp] A narrow panel
- **GIVEN** a panel 220 px wide, and a change with 12 of its 48 tasks checked and a session on it that needs the person
- **WHEN** its page shows
- **THEN** its progress row shows the dot, "needs you" and "12/48 · 25%", none of them shortened

#### Scenario: [Xiu9tEileKAD7TpXlts3h8] The status changes
- **GIVEN** a change's page is open, its progress row starting with "idle"
- **WHEN** the session's agent starts its next turn, and later needs the person
- **THEN** the progress line, the count and everything under them stay where they are
- **AND** the word after the dot starts at the same place each time

### Requirement: Archive date in the progress row
An archived change's progress row SHALL show its archive date, written as "Archive dates in words" says, in the middle of the row, between its time at the start (see "Change time") and its count at the end, whatever their lengths. Where its archive time (see the `panel-data` spec) falls on another day in local time, an arrow and that day SHALL follow the date. Without a date in the folder's name and without an archive time, the row SHALL show nothing in the middle.

#### Scenario: [cBKKkefW7mRlAC279X07Zg] Date and time
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-11-show-change-time` with 4 minutes 50 seconds of busy time, costing $1.35
- **WHEN** its page shows
- **THEN** its progress row reads "5m · $1" at the start and "Dec 11" in the middle

#### Scenario: [4Gy9QHeNxTwipBpeoysx3x] No time
- **GIVEN** the year is 2026, and an archived change in the folder `2026-12-11-tidy-up` with no timing log and no creation date
- **WHEN** its page shows
- **THEN** its progress row shows nothing at the start and "Dec 11" in the middle

#### Scenario: [nOaPF05KD8mqrd3u8BIsob] No date
- **GIVEN** an archived change in the folder `old-experiment` with 13 minutes of busy time, whose requests can't be priced
- **WHEN** its page shows
- **THEN** its progress row starts with "13m" and shows nothing in the middle

### Requirement: Narrow progress row
When an archived change's progress row can't hold its time, its archive date and its count, the time and the count SHALL be shortened with an ellipsis, the date kept whole in the middle.

#### Scenario: [aE16dEkOsY5U73aFkSIHha] A narrow panel
- **GIVEN** a panel too narrow for an archived change's progress row
- **WHEN** its page shows
- **THEN** its archive date shows whole in the middle, and the time and the count end in an ellipsis

### Requirement: Progress line in parts
The progress line of a change's page SHALL be drawn as the parts of the change's progress (see change-list's "Parts of a change's progress"), apart by small gaps, in the order of the Artifacts row with the tasks last, and as wide as "Widths of a progress line's parts" says. An artifact's part SHALL be full once the artifact counts as done, and empty before. The tasks' part SHALL be filled as a group's line is. A change with its tasks as the only part SHALL have one unbroken line.

#### Scenario: [jhHcPolTP1SDfQUnaezkJQ] Work under way
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** its progress line shows three full parts, then one filled to 18%

#### Scenario: [Kc8dxnEs5BgpDZfgipx5Fv] Still being planned
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its page shows
- **THEN** the first and the third part of its line are full, and the second and the last are empty

#### Scenario: [Kpmb3Vx3rIJWdoFSOcCXeP] Skipped and missing artifacts
- **GIVEN** a change that skips specs and has no design, with 0 of its 4 tasks checked
- **WHEN** its page shows
- **THEN** the first three parts of its line are full and the last is empty

#### Scenario: [J3FsMniXpn8feZtFq8jNKz] Another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its progress line is one unbroken line, filled to 33%

#### Scenario: [rU8BVHoNQbAa82QBmdlPql] The lists' lines
- **GIVEN** the same changes in the lists and in the Sessions footer
- **WHEN** their rows show
- **THEN** each has one unbroken line, filled to the change's progress

### Requirement: Widths of a progress line's parts
The parts of a page's progress line SHALL be equally wide, whatever each counts for, but while the change is on its tasks, their part SHALL take half of the line, and the others SHALL share the rest equally. An active change is on its tasks once each artifact before them counts as done, also while it has no tasks yet, and until every task is checked. An archived change SHALL NOT be on its tasks, also with some left.

#### Scenario: [tzWtn1EoxLo2NVhfuHRRZk] Tasks under way
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** the tasks' part takes half of its progress line
- **AND** the first three parts are of one width

#### Scenario: [5gC5RcJmWpXRhhKc9QgUMM] Specs to write
- **GIVEN** a change whose proposal is done, without specs, design and tasks yet
- **WHEN** its page shows
- **THEN** each of the four parts takes a quarter of its progress line

#### Scenario: [mvBbVYL2d57roTdjTDoDPc] Skipped specs
- **GIVEN** a change that skips specs, whose proposal and design are done, without tasks yet
- **WHEN** its page shows
- **THEN** the tasks' part takes half of its progress line, and is empty

#### Scenario: [pWiU8kIy1CswzoBCfsycPZ] Planned, without tasks yet
- **GIVEN** a change whose proposal, specs and design are done, without tasks yet
- **WHEN** its page shows
- **THEN** the tasks' part takes half of its progress line, and is empty

#### Scenario: [hE4RCX6wTyWiVFHgIgUM09] Going on to the tasks
- **GIVEN** the page of a change whose proposal and specs are done is open, without a design and tasks yet
- **WHEN** a reload finds its design written
- **THEN** the tasks' part goes from a quarter of its progress line to half of it
- **AND** everything under the line stays where it is

#### Scenario: [FJkqHu4IOlaAT5y9vpqbF5] Last task checked
- **GIVEN** the page of a change with 10 of its 11 tasks checked is open
- **WHEN** a reload finds the last one checked
- **THEN** each of the four parts takes a quarter of its progress line

#### Scenario: [HNHeQtzE1jqJbmx7SZfVkt] Archived with tasks left
- **GIVEN** an archived change with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** each of the four parts takes a quarter of its progress line

### Requirement: Headers of a progress line's parts
Each part of a page's progress line SHALL have a header right over it, from where the part starts, in small muted text: "Proposal", "Specs", "Design" and "Tasks". A header too long for its part SHALL stay on one line and end in an ellipsis, and SHALL NOT change the part's width. One unbroken line SHALL have no header.

#### Scenario: [EbMSlGG0cFpBbWpjydPZyV] Parts of a change
- **GIVEN** a change whose proposal and design are done, without specs and tasks yet
- **WHEN** its page shows
- **THEN** the parts of its line have the headers "Proposal", "Specs", "Design" and "Tasks" over them, full or empty

#### Scenario: [5xbsN9o3PYciyO3hLKLR83] Narrow panel
- **GIVEN** a panel 280px wide and a change whose tasks are under way, where "Proposal" is wider than its part
- **WHEN** the change's page shows
- **THEN** that header ends in an ellipsis over its part
- **AND** the part is still as wide as the specs' and the design's

#### Scenario: [bDeJe6eyeTt9iS6bOpi1b2] Tasks under way in a narrow panel
- **GIVEN** a panel 220px wide and a change whose tasks are under way
- **WHEN** the change's page shows
- **THEN** "Tasks" shows whole over its part

#### Scenario: [qahIHYvBsKYhTntCXC80gn] Another schema
- **GIVEN** a change on a schema other than spec-driven, with 1 of its 3 tasks checked
- **WHEN** its page shows
- **THEN** its progress line has no header

### Requirement: Colors of a progress line's parts
An artifact's part of a page's progress line SHALL be filled in the theme's accent color, whatever color the tasks' part has. The tasks' part SHALL be filled as change-list's "Progress line colors" says.

#### Scenario: [Osfm6dYUoLMIfHwuLBgpdt] Tasks left
- **GIVEN** a change whose proposal, specs and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** the first three parts of its progress line are in the accent color
- **AND** the filled share of the last is in the warning color

#### Scenario: [GXo6GBROpTXwp4UUltKFaG] Every task checked
- **GIVEN** a change whose proposal, specs and design are done, with every task checked
- **WHEN** its page shows
- **THEN** all four parts of its progress line are in the accent color

### Requirement: Names of a progress line's parts
Each part of a page's progress line that isn't empty SHALL have an accessible name: an artifact's its name and "done", as in "Proposal done", or its name and "skipped" where the artifact is skipped, or missing from a change with tasks, and the tasks' "<checked> of <total> tasks done".

#### Scenario: [mbJnlFVg6CtltGiOVIGFu7] Work under way
- **GIVEN** a change that skips specs, whose proposal and design are done, with 2 of its 11 tasks checked
- **WHEN** its page shows
- **THEN** the parts of its line are named "Proposal done", "Specs skipped", "Design done" and "2 of 11 tasks done"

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
