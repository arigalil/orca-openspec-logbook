# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Badge of a change's kind
**Reason**: "Active" says nothing that the person needs on the page they open most, and "Archived" stood beside the workspace's name, away from the change it describes.
**Migration**: None for the person. "Badge of an archived change" takes its place.
