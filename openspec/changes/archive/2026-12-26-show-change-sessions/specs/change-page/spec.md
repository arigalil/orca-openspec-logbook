# Spec Delta

## ADDED Requirements

### Requirement: Sessions on a change's page
Between the cells of its dashboard and its progress row, a change's page SHALL list the change's sessions (see `sessions`' "Sessions of a change"), each on a row of its own, with no heading. A change without tasks, which has no progress row, SHALL list them under the cells all the same. Where the change has no session, or a reload no longer finds the change, no list SHALL show, and what follows SHALL take its room.

#### Scenario: [NKn7qEwFhL81DTRrm4LlQF] One session
- **GIVEN** an active change that one open session worked on, titled "Show the design"
- **WHEN** its page shows
- **THEN** a row "Show the design" stands under "Spent", "Tasks" and "Next" and above the progress row

#### Scenario: [vRXvIahw7fe0Er30lGtyHY] An archived change from another worktree
- **GIVEN** an archived change whose log names a session that ran in another worktree
- **WHEN** its page shows
- **THEN** a row for that session stands under its dashboard's cells and above its progress row
- **AND** the Sessions footer doesn't list that session

#### Scenario: [zupjhveUKrkJfkdaAD7pKR] No log
- **GIVEN** a change without a timing log
- **WHEN** its page shows
- **THEN** its progress row follows its dashboard's cells, with no row and no words about sessions between them

#### Scenario: [kNz9rSax2kgH2hx1MuOcpf] A change without tasks
- **GIVEN** a change without tasks that one session worked on
- **WHEN** its page shows
- **THEN** a row for that session stands under its dashboard's cells and above its artifact strip

#### Scenario: [t9JFAlkVrDEUu0QT5gbUPT] A change no longer found
- **GIVEN** a change's page shows with its sessions
- **WHEN** a reload finds the change neither among the active ones nor in the archive
- **THEN** no session shows between the title row and the warning

### Requirement: A session's row on a change's page
A session's row on a change's page SHALL start with a mark: for an open session the dot it has in the Sessions footer, pulsing in step with it while the session needs the person, and for a closed one a muted bullet. The session's title SHALL follow, starting under the change's name, on one line, and end in an ellipsis when it is too long. A session that Orca lists without a title SHALL show its agent's name, and one that Orca doesn't list "Session" and the first 8 characters of its id.

#### Scenario: [9vyfYumjsFFOfnO0CHsEV3] An open session that needs the person
- **GIVEN** a change's page lists a session of the focused worktree whose agent waits for the person
- **WHEN** a few seconds pass
- **THEN** the session's row starts with a yellow dot that pulses, in step with the one on its row in the footer

#### Scenario: [EE26EIVdtjyM5kBTSTZuIU] A closed session
- **GIVEN** a change that a closed session titled "Show the proposal" worked on
- **WHEN** its page shows
- **THEN** the row starts with a muted bullet, then reads "Show the proposal"

#### Scenario: [psynJyDI5xSZM4wWk5dpyH] A session that Orca doesn't list
- **GIVEN** a change's log names the session `1a923ee0`, which ran on another machine
- **WHEN** the change's page shows
- **THEN** a row reads "Session 1a923ee0", and ends as any closed session's does

#### Scenario: [CjAsWCX1lawh21AdCWhRRQ] A long title in a narrow panel
- **GIVEN** a panel 220 px wide, and a session whose title is longer than its row has room for
- **WHEN** the change's page shows
- **THEN** the title ends in an ellipsis, and what the row ends with shows whole

### Requirement: Amount of a session on a change's page
A session's row on a change's page SHALL end with the session's cost while rows show costs at their end (see "Times button in a change's Spent cell"), and otherwise with its busy time, also while rows show nothing, muted. Either SHALL be what its lines in this change's log record, and not what it spent on other changes. It SHALL be written as change-list's "Times in words" and "Costs in words" say.

#### Scenario: [NFujMCeviwGEA94INnjhG9] Busy times
- **GIVEN** rows show busy times, and a change that one session worked on for 75 minutes and another for 20 seconds
- **WHEN** its page shows
- **THEN** the sessions' rows end with "1h 15m" and "<1m"

#### Scenario: [20RObpFvbXH148H4ulgZzf] Before the person chose what rows show
- **GIVEN** rows show nothing at their end, as when the plugin was just installed, and that same change
- **WHEN** its page shows
- **THEN** the sessions' rows end with "1h 15m" and "<1m", and the first cell above them reads "Spent"

#### Scenario: [YuathrzkCLcViso0gu7eAt] Costs
- **GIVEN** rows show busy times, and a change of $17.27, of which one session spent $15.20 and another $2.07
- **WHEN** the person presses the button labeled "Show costs" after "Busy"
- **THEN** the sessions' rows end with "$15" and "$2"

#### Scenario: [BD35y9KDIWgc2TSN9W9HVR] A session on two changes
- **GIVEN** rows show busy times, and a session that spent 40 minutes on "add-about-page" and 10 on "add-session-footer"
- **WHEN** the page of "add-session-footer" shows
- **THEN** the session's row ends with "10m"

### Requirement: Status of a session on a change's page
The row of a session without the amount it would end with (see "Amount of a session on a change's page"), or with a busy time that rounds to 0 seconds, SHALL end, muted, with an open session's status in the Sessions footer's words, or with how long ago a closed session wrote its last line in the change's log.

#### Scenario: [IgsOyKCLNHC5J6zwI4UMps] A session that just started
- **GIVEN** an open session whose first turn on a change is still running, so its lines record no time yet
- **WHEN** the change's page shows
- **THEN** the session's row ends with "working"

#### Scenario: [TLANwcyO7AXIPUHjBnKwqr] A cost that isn't known
- **GIVEN** rows show costs, and a closed session with a request that can't be priced, which last worked on the change yesterday
- **WHEN** the change's page shows
- **THEN** the session's row ends with "1d ago"

### Requirement: Order of a change's sessions
A change's page SHALL list the change's open sessions first, then the closed ones, and of each kind the one with the most busy time on the change first. The order SHALL be the same whatever rows show at their end. At most three sessions SHALL show. Where there are more, a muted line in their place SHALL count them, as "2 more".

#### Scenario: [yvX87nJX5hK2rBkEnjaJVN] A session that only archived the change
- **GIVEN** a change that one closed session worked on for 75 minutes, and that another one archived later, in 20 seconds
- **WHEN** its page shows
- **THEN** the session with 75 minutes is listed first

#### Scenario: [FJrK4BKl7XZmJs8bvoWUAC] An open session with less time
- **GIVEN** a change that a closed session worked on for 2 hours, and an open one for 5 minutes
- **WHEN** its page shows
- **THEN** the open session is listed first

#### Scenario: [9UTJGkmEhu4weCp8sKXoFG] More than three
- **GIVEN** a change that five closed sessions worked on
- **WHEN** its page shows
- **THEN** the three with the most busy time show, then a muted line reads "2 more"

### Requirement: Going to a session from a change's page
An open session's row on a change's page SHALL end with the button that its row in the Sessions footer has, which shows the session in Orca, also where that is in another worktree. It SHALL be disabled where Orca knows no terminal for the session. A closed session SHALL have none, and what the rows end with SHALL line up all the same.

#### Scenario: [hQA5YT3l4y6Ap83HblUN7e] A session in another worktree
- **GIVEN** the page of an archived change shows in "main", and a session open in the worktree "active-sessions" worked on that change
- **WHEN** the person presses the button on that session's row
- **THEN** Orca shows that session's terminal, in "active-sessions"
- **AND** the session is sent nothing

#### Scenario: [QYdLJVjZEU39NljEezwsTW] Open and closed
- **GIVEN** rows show busy times, and a change that an open session and a closed one worked on
- **WHEN** its page shows
- **THEN** only the open session's row has a button
- **AND** both times end on one vertical line

### Requirement: A session that can't be shown from a change's page
Where Orca can't show a session whose button the person pressed on a change's page, "Couldn't open the session" SHALL show with the reason, muted, under the page's sessions and not in the footer, until the sessions change or the person goes to another. That the panel then finds the session closed SHALL not take the reason away.

#### Scenario: [dyGJ7VxG16ALTEIc3N97Z0] The session closed meanwhile
- **GIVEN** a session's terminal closed after the panel last read the sessions
- **WHEN** the person presses the button on its row
- **THEN** a muted line under the rows says that the panel couldn't open the session, and why
- **AND** the session shows as a closed one

### Requirement: Keeping a change's sessions current
While the panel is visible and a change's page shows, the list SHALL follow an open session's new status within a second, and any other difference, such as a new title, a new session or more time, within 5 seconds. The panel SHALL look up the sessions of a page's change at once when the page opens. A page that follows its change into the archive or back SHALL keep showing its sessions meanwhile. While no change's page shows, no session of another worktree SHALL be looked up.

#### Scenario: [oKH99DK4yB0Dv02H9YxAAG] An agent finishes its turn
- **GIVEN** a change's page shows, with a session's yellow dot
- **WHEN** that session's agent finishes its turn
- **THEN** within a second the dot is gray

#### Scenario: [glPOM4YPrBjJpdonkYsy4i] A terminal in another worktree
- **GIVEN** a session works in a terminal of "active-sessions", though Orca files it under "main" or under no worktree
- **WHEN** the page of a change that it worked on shows in "main"
- **THEN** its row has a yellow dot and the button that shows it

#### Scenario: [WItfetcgGXyghINiXLa3tx] Work goes on
- **GIVEN** a change's page shows, rows show busy times, and a session's row ends with "9m"
- **WHEN** that session finishes a turn of 4 minutes on the change
- **THEN** within 5 seconds its row ends with "13m", and "Busy" above it counts the same 4 minutes more

#### Scenario: [aKs9V09CtJ1nU65g4MpUtv] Archived while its page shows
- **GIVEN** a change's page shows with the titles of its sessions
- **WHEN** the change is archived and the page follows it
- **THEN** the same titles show on the archived page, without "Session" and an id in their place meanwhile
- **AND** a session open in another worktree keeps its mark and its button throughout

#### Scenario: [WOWu9MsQQGeBZaSnhxKP3A] Nothing new
- **GIVEN** a change's page shows, and nothing about its sessions changes
- **WHEN** further reads finish
- **THEN** the panel isn't drawn again for them

### Requirement: Sessions that can't be looked up
A change's sessions SHALL show with their times also where Orca's lists of sessions can't be read. Until a first read answers, a session whose title isn't known SHALL show as one that Orca doesn't list, and after a failed read each SHALL keep the title that an earlier one found. Where the panel can't look among other worktrees' sessions, those SHALL show as closed ones, and the Sessions footer SHALL go on showing those of the focused worktree, held up by no more than a second.

#### Scenario: [e9zpS91H50WIz0Gv3KWAG2] Orca's lists fail
- **GIVEN** a change that one session worked on for 75 minutes, and rows show busy times
- **WHEN** its page shows, and every read of Orca's sessions fails
- **THEN** a row "Session" with the session's id ends with "1h 15m"

#### Scenario: [LkmAHEdFh3RRGvtVFYY5am] A failure after a read that worked
- **GIVEN** a change's page shows the title of its session
- **WHEN** the next read of Orca's sessions fails
- **THEN** the title still shows

#### Scenario: [uRA3t4fagjVXd1xj72ndqx] Only the other worktrees' sessions fail
- **GIVEN** the footer lists the focused worktree's sessions, and a change's page shows
- **WHEN** Orca refuses the list of all worktrees' sessions
- **THEN** the footer shows no warning, and goes on following its sessions

#### Scenario: [Q3XAWcJDBFyy7SiK15KlsV] A status that can't be checked any more
- **GIVEN** a change's page shows a session of another worktree with a yellow dot and its button
- **WHEN** Orca refuses the list of all worktrees' sessions
- **THEN** the session's row keeps its title, with a closed session's bullet and no button
- **AND** its mark and its button are back once a read finds it open again

#### Scenario: [sSdKfU6G9z9S354YyHlZSc] Orca takes long
- **GIVEN** a change's page shows, and Orca takes 10 seconds to list all worktrees' sessions
- **WHEN** the panel reads the sessions
- **THEN** the footer shows what Orca says of the focused worktree's after about a second

### Requirement: Sessions on a sample change's page
While the sample changes show, the page of each sample change that has a busy time, or that a sample session in the footer worked on, SHALL list sample sessions. Their times and costs SHALL add up to the change's own, where it has them. Among the sample changes' sessions there SHALL be an open one, a closed one and one that Orca doesn't list. The panel SHALL then read no sessions.

#### Scenario: [GaBjNT6QFjCXX3Z2ntTL60] A sample change under way
- **GIVEN** the sample changes show
- **WHEN** the person opens the page of "add-data-worker"
- **THEN** it lists the sample session that the footer shows as working on that change, with a yellow dot
- **AND** nothing is read from Orca

#### Scenario: [i7gVyWfFarNl2vllWNCqjf] A sample change's time
- **GIVEN** the sample changes show, and rows show busy times
- **WHEN** the person opens the page of "show-change-time"
- **THEN** its sessions' times add up to the change's busy time, before they are rounded to minutes

## MODIFIED Requirements

### Requirement: Change dashboard
Between its title row and its artifact strip, a change's page SHALL show a dashboard: a row of cells, each a muted heading over a larger value, then its sessions, if any, and its progress row. An active change's cells are "Spent", "Tasks" and, while it has an unchecked task, "Next"; an archived one's are "Spent", "Archived" and "Tasks". Its cells SHALL be equally wide, and a text too long for its cell SHALL end in an ellipsis. Once a reload no longer finds the change, no dashboard SHALL show.

#### Scenario: [HdgZCWks3t85XnANVcnfU4] A change under way
- **GIVEN** an active change with 2 of its 11 tasks checked, the first unchecked one being 2.1, and 1 hour 13 minutes of busy time costing $12.35, and rows show nothing at their end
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
