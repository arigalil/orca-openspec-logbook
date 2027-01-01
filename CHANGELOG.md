# openspec-logbook

## 0.31.0

### Minor Changes

- 15c0250: Times and costs no longer need a second install. Press the (i) button, then **Turn on** under "Times and costs", and the plugin logs what Claude Code spends on each change by itself, with nothing to install in Claude Code. That holds for all worktrees of the project on your computer, for sessions in Orca's terminals and in Orca's own chat, and also while the panel is closed. The log is the same `timing.jsonl` in each change's folder as before, so commit it along with the change.

  It is off until you turn it on. While nothing logs times in a project, a list without any has a button that leads there, "Turn on times". Once it is on, the plugin reads the files that Claude Code keeps of its sessions in that project, and writes times, token counts and names, never text. It needs Claude Code 2.1.350 or later.

  The timing hook goes on as it did, and is still what has Claude write each change's goal. With both on, nothing counts twice: the panel shows what the hook logs, which is too little for work in Orca's own chat. If you don't need the goals, turn the hook off.

  This version asks Orca for more access: a storage of its own, to remember where you turned this on and how far it has read, and word of when an agent's status changes. So Orca keeps the version you have until you review the update in **Settings → Plugins**.

## 0.30.0

### Minor Changes

- 79d3d2e: A task on a change's page now opens to the scenarios that it names. Press **+** to read the task in full, and they show under its text, below the titles of their requirements, each with its steps a press away. A task names a scenario by its ID, one word in brackets that the scenario's title starts with in your specs, such as `[PAGE-1]`. The tasks' texts now show without these IDs, so they read as sentences again. OpenSpec gives scenarios no IDs by itself: [three rules in the manual](https://github.com/arigalil/orca-openspec-logbook/blob/main/docs/manual.md#give-your-scenarios-ids) have your agent write them.

## 0.29.2

### Patch Changes

- 93c10f2: The plugin's cover in Orca's directory now shows its icon large, in front of the panel and on muted colors of its own, so you find it at a glance in the list of plugins. The name and the text beside it are larger too.

## 0.29.1

### Patch Changes

- a2a9bb2: The pictures on the plugin's page in Orca's directory have larger titles and texts, so you can read them without opening each picture.

## 0.29.0

### Minor Changes

- 78118d9: The plugin's icon has a new look. It is still a book with a tick on its cover, but the book now shimmers from mint to pink, on a square that runs from midnight blue to violet, in place of the two flat greens. The space around the book is now the same on all sides.

### Patch Changes

- 268035c: The plugin's page in Orca's directory now shows the panel before you install it: a cover, and five screenshots of what you can do with it, from comparing your changes to seeing which agent needs you.

## 0.28.1

### Patch Changes

- e92bf77: A change's page no longer shows an "Active" badge, as most pages you open are of active changes. An archived change's "Archived" badge now stands right after the change's name, not on the line of the workspace's name. That line has more room for a long workspace's name.

## 0.28.0

### Minor Changes

- e7fd9c0: A change's page now names the workspace that the change is in, in small gray text over the change's name. So when you switch workspaces in Orca and the panel shows the page that you left open there, you see where you are. Over the sample changes, it reads "OpenSpec Logbook".

  The "Active" or "Archived" badge has moved to the end of that line, right before Refresh and the (i) button, which stay where they were. The change's name has a line to itself, so a long one is cut later.

## 0.27.1

### Patch Changes

- f08a38b: The Active, Archived and Specs tabs have a little more space above them, as much as the Tasks, Log and Artifacts strip has on a change's page.

## 0.27.0

### Minor Changes

- ba18acb: You can now see at a glance that a session is working: its yellow circle pulses, shrinking and growing back each second, where it used to stand still. The circle of a session that needs you blinks instead of pulsing, so the two are easy to tell apart. The gray circle of an idle session stays still. This holds in the Sessions footer, on a change's row and on its page.

## 0.26.0

### Minor Changes

- 0f720e2: The Events view on a change's page now names what started a turn: the command that you typed, such as "/code-review", or "Background job ended". So you see where a code review ran, and which turns started by themselves. Any other prompt still shows as "Prompt", and so does every one that is in the log already.

  For this, the timing hook now logs the name of the command that you started a turn with, and which turns the end of a background job started. It logs nothing else that you type, neither what follows a command's name nor the text of any other prompt. This takes an update of the `openspec-timing` plugin, which the About page offers, and holds for the turns that start from then on.

## 0.25.0

### Minor Changes

- 57962a2: A change's page now sets what its rows show the way the lists do, in a header right over them, in place of the (i) button after "Spent". Over the tasks, it has "Tasks", "Busy" and "Cost", and over the Spent view, "Busy" and "Cost". Each is one press away, and the header names what you are looking at. A press still makes the choice of the change's tab, so its list follows. The first cell of a page's dashboard reads "Spent" throughout, with the time and the cost.

  While the rows show times or costs, a group of tasks ends as a change does in the lists: its number of tasks in gray, its time or cost, and a bar that compares it with the change's other groups. Each header says what a full bar stands for: the largest group, such as "Full: 5m", or, over the Spent view, the whole change.

  The buttons that expand all moved to the left, right over the chevrons of the rows they open: for the groups and the phases into the headers, and for a proposal's sections and a design's decisions to the start of the row with "Proposal", "Specs" and "Design". These rows now stay in place while the page scrolls, and a press on another view opens it at its top, however far the last one was scrolled. "Tasks", "Log" and "Artifacts" take the panel's whole width.

  The Spent view always shows times or costs now, times while the list shows its tasks. It no longer shows shares alone, with the model that each phase and task ran on. "Models" at its end still lists what the whole change ran on.

## 0.24.0

### Minor Changes

- 73979fb: The lists of changes have a header now, right over the ends of their rows, that sets what the rows show: "Tasks", "Busy" or "Cost". One press takes you to any of the three, and the header always names what you are looking at. It takes the place of the two (i) buttons in the lists' dashboards, after "Spent" and after "Tasks", whose cells now show the same whatever the rows do. Each tab keeps its own choice, so the archive can show costs while the active changes show their tasks. The (i) button after "Spent" on a change's page stays, and makes the choice of the change's tab.

  "Tasks" shows each change's tasks done and its progress bar. "Busy" and "Cost" show its number of tasks in gray, then its time or its cost, with a bar that compares it with the other changes. A time or a cost no longer shows beside the progress bar in the lists. The three are there once a change in the list has a time or a cost, and one that no change has anything for can't be pressed.

  The header also says what a full bar stands for, such as "Full: $37" for the highest cost in the list. It starts with the button that expands or collapses every change, which moved there from the end of the tabs, so the tabs now take the panel's whole width.

  What you had rows show stays: times or costs still show, now with their own bars. If you had hidden the tasks without choosing times or costs, the tasks show again until you press "Busy".

## 0.23.1

### Patch Changes

- 9d0f911: On a change's page, only the tasks' part of the progress line gets wider now: it takes half of the line from when the change is planned until its last task is done. While the proposal, the specs or the design is still to be written, the four parts are equally wide, as they are for a finished or archived change.

## 0.23.0

### Minor Changes

- 6d0c281: The progress line on a change's page now gives half of its width to the part that the change is on: the first of its proposal, specs and design that isn't written yet, and then its tasks. So you see at a glance where the work is, and each task done moves the line about twice as far. The other three parts share the rest equally, and in a narrow panel their names are cut a little sooner. Once every task is done, and for an archived change, the four parts are equally wide, as before.

## 0.22.0

### Minor Changes

- 3e38a64: A change's page now says how the session that works on the change is doing. While an open session is on an active change, the row under the page's progress line starts with the session's circle and "working", "needs you" or "idle", as the session's row in the Sessions footer does, and the circle pulses while the session needs you. The change's time and cost, which stood there, come back once no session is on the change. Either way, the page's first cell shows the time, the cost or both, as its (i) button is set. As the circle in the list does, the status needs the timing hook.

## 0.21.0

### Minor Changes

- db250ab: A change's progress now counts its planning. The proposal, the specs and the design fill 15% of its line each, and the tasks the other 55%, so a change that has no tasks yet shows how far its planning is, in the lists and in the Sessions footer, and one with 2 of its 11 tasks done is 55% full. On a change's page the line is drawn in those four parts, all equally wide and each under its name, the planning's in the accent color once done, and the count and the percent under it are still about the tasks alone. Specs that a change skips, and a design that it does without, count as done, so a change with every task done is always full. Every progress bar is also 1px thicker.

## 0.20.1

### Patch Changes

- 9aa195f: A finished task has a green circle again in place of the check mark, among a change's tasks, in its time spent and in its events. The circle takes the green of your theme. For screen readers, the button that shows a task's details now says when the task is done.

## 0.20.0

### Minor Changes

- acf0a10: A change's page no longer lists the sessions that worked on the change: its progress line stands right under the dashboard's cells again. The Sessions footer still lists the sessions of the worktree you focused, each with the changes it worked on and a button that shows it in Orca.

  The plugin also no longer looks at the sessions of other worktrees, which it did only for that list.

## 0.19.0

### Minor Changes

- 094c0fa: A change's page shows what happened on the change, event by event. **Log** takes the place of Spent beside Tasks and Artifacts, and has two views. **Spent** is the time and cost as before. **Events** is one list, the latest first, of every prompt, phase, document, ticked task and end of a turn that the change's log records, each with the time since the log's first line.

### Patch Changes

- 094c0fa: A finished task has a green check mark in place of a green dot, among a change's tasks and in its time spent. Screen readers now say that it is done.

## 0.18.0

### Minor Changes

- 0893e41: The Active tab lists every active change, and always reads "Active". Its "Todo" and "Done" states are gone: the tab opened on "Todo" while any change had tasks left, so finished changes and those without tasks were hidden until you pressed the tab again. A finished change still stands out by its green count, and the dashboard's "Changes" says how many are done.

## 0.17.0

### Minor Changes

- 91361af: The plugin has an icon: a green book with a tick on its cover. It shows beside the plugin's name in Orca's settings and at the top of the About page. The panel's tab in the right sidebar now shows a book too, where it showed layers before.

## 0.16.0

### Minor Changes

- 4e05f71: A change's page lists the sessions that worked on it, above its progress line: the open ones first, with the same circle as in the Sessions footer and a button that shows the session in Orca, then those that worked on it the longest. Each row ends with the time that session spent on the change, or its cost while the rows show costs. Three show at most, and a line counts the others.

  They come from the change's timing log, so a change without one shows none. A session may have run in another worktree, or in one that is gone: the plugin finds its title in Orca's list of past sessions, for the sessions that the log names alone, and asks for no new access. One that Orca no longer lists shows by the start of its id.

## 0.15.0

### Minor Changes

- a2b38a9: The panel shows the note of the workspace you have focused, under its name above the tabs: the first paragraph of the Notes field in the workspace's details in Orca, as you wrote it. Orca gives plugins that field in no other way, so the plugin runs `orca worktree show` for it every few seconds while the tabs show. It changes nothing and asks for no new access.

### Patch Changes

- 834b3f4: On a change's page, the goal under its name shows in full color, so it stands out from the muted facts after it. What is under a title has a little space above it now, and in the lists a change's goal comes right under its name.

## 0.14.1

### Patch Changes

- 144f6ef: On Linux, the About page now finds Orca's command, so it can update the plugin. It looked for `orca`, which is GNOME's screen reader there, and could start that one. Orca's own command on Linux is `orca-ide`, and the page now runs and shows that.
- 1eb05d2: A change with a very long task list no longer stops its page. Orca draws a panel only up to a certain size, about 370 tasks with every group open, or fewer with times and sessions, and past it the page stopped updating and didn't open again. Now the page shows as many tasks as fit, the group at work first, and says under a group how many it leaves out: "13 tasks aren't shown. Collapse other groups to make room." Its Spent view does the same with the items of a phase.

## 0.14.0

### Minor Changes

- 6ebf49c: A change's design shows in the panel, next to its proposal: press **Artifacts** on the change's page, then **Design**. Each decision under "Decisions" is a row with its whole title, so together they say what was decided, and a press opens one to read its reasons and the alternatives. The button at the end of the tabs steps through the sections alone, everything open and everything closed.

  The view follows the agent's edits to `design.md`, the panel remembers what you opened, and a button opens the file in an editor tab of Orca.

### Patch Changes

- 6ebf49c: A proposal's italics, numbered lists and code blocks show in the size of its other text, no longer in Orca's larger one. A code block is colored by the language it names, and its long lines scroll sideways. A numbered step right after a bullet keeps a row of its own, where it used to join the bullet's text.

## 0.13.0

### Minor Changes

- 52cedf9: The lists can show what each change took instead of its progress. A new button after "Tasks" in the dashboard, "Hide tasks", turns each row around: its count of tasks is muted, and its busy time or cost, whichever "Spent" is set to, shows with a bar of its own, green for a finished change and yellow for any other. A full bar is the longest time or the highest cost of the active changes, or of the archived ones, so the changes that took the most stand out.

  "Show tasks" brings the counts back. The changes in the Sessions footer follow the lists, a change's page stays as it is, and the panel remembers the choice.

## 0.12.0

### Minor Changes

- 72d93d6: The lists are shorter. An expanded row says what the change is for and when it was created, and for an archived one how many days it stayed open. Its tasks, time, artifacts and proposal show on the change's page alone, as before. The button that opens the page is now at the end of every row, expanded or not.

  The button at the end of the tabs has two steps, "Expand all" and "Collapse all", and expands many more changes at once.

  In the dashboards, the number of changes or tasks left, such as "+7", is yellow, as the count before it, and no longer red. The text under a title ends under the middle of the buttons above it.

## 0.11.0

### Minor Changes

- d28460d: A change's proposal shows in the panel, so you can review it before work starts: press **Artifacts** under a change, in a list or on its page. Its sections fold, one by one or all at once, and stay as you leave them, each capability has a row with a "New" or "Modified" badge, and "BREAKING" stands out in red. The view follows the agent's edits to `proposal.md`, and a button at the end of the row opens the file in an editor tab of Orca. The specs and the design don't show yet.

  The names of rows that open, such as changes, task groups, phases and sessions, are a bit bolder, and the bullets in the Spent view and the Sessions footer a bit larger. What a change's tabs show starts a little further under them.

## 0.10.0

### Minor Changes

- 9639aa4: A change shows its goal, one sentence that says what it does: under its name on its page, and at the top of its details in the lists. The panel reads it from `goal` in the change's `.openspec.yaml`. A change without one shows nothing in its place.

  What stands under a title at the top of the panel, a change's goal and facts and a worktree's facts, now uses the panel's whole width.

  The Claude Code plugin now asks Claude to write that goal along with a change's proposal. For other agents, the README has a rule to add to `openspec/config.yaml`.

## 0.9.0

### Minor Changes

- fb86434: The circle of a session shows that it needs you by pulsing, and nothing else moves. It is yellow while the session works, yellow and pulsing while it needs you, and gray while it is idle, all three of the same size. The pulsing one shrinks and grows back, where it used to go out every other second. That goes for the Sessions footer and for the circle after a change's name alike.

  While your sessions only work, the panel no longer redraws every second.

## 0.8.1

### Patch Changes

- ffb6693: The progress lines are thinner: 5px tall instead of 8px.

  A change's line, and a group's, is now orange while tasks are left, as the count beside it.

## 0.8.0

### Minor Changes

- 85e87a2: The Active tab now shows which changes have a session on them: a circle after the change's name, the same as the session's in the Sessions footer. It pulses in blue while the session works, blinks in orange while it needs you, and is gray while it is idle. A session counts for the change it logged on last, and with several on one change, the most urgent shows. It takes the timing hook, as the footer's changes do.

  The gray circle of an idle session is smaller, in the footer too.

## 0.7.1

### Patch Changes

- 8623045: In the Sessions footer, the circle of a working session is now blue and pulses, and that of an idle one is filled with gray instead of hollow. The circles at the end of the heading line up with the buttons under them.

## 0.7.0

### Minor Changes

- 4c914e4: A change's page follows its change into the archive. When a change is archived while its page is open, the page now shows the archived change, with its groups, view and other choices as you left them, in place of the "No longer active" warning. That also works for a change archived while the panel was hidden or another worktree was focused, and the other way round when an archive is undone. The tab you were on stays, so the back button takes you where you were.

## 0.6.1

### Patch Changes

- c5b733d: The Sessions footer no longer ends with a divider when there are no earlier sessions.

## 0.6.0

### Minor Changes

- 11b846c: Add a Sessions footer: the sessions with coding agents in the focused worktree, which of them need you, are working or are idle, and the changes each one worked on. Closed sessions that worked on a change are listed under "Earlier". A button on each open session shows it in Orca.

  Orca asks you to approve the plugin again, as the footer needs three more capabilities: `agent:read`, to list the open sessions and hear when their status changes, `history:read`, to list the closed ones, and `workspace:write`, to show a session in Orca when you press its button. The last one would also let a plugin rename workspaces, hide projects and run Orca's own actions, none of which this one does. The plugin reads a session's title, agent, status, id and times, never its messages. Until you approve it in **Settings → Plugins**, Orca runs the version you have.

  The plugin now needs Orca 1.4.260 or later.

## 0.5.0

### Minor Changes

- c0ce012: The (i) button at the top of the panel opens an About page: which versions of the plugin and of the hook that logs time and cost you have, with buttons that install the hook and update both. The button gets a yellow frame when a newer release is out. For this, the plugin now does more than read your `openspec` folder, and Orca doesn't ask you to approve it again: once a day while the panel shows, and as you open the page, it asks `claude` and `orca` which plugins are installed and GitHub for the latest release, and it runs an install or update command only when you press its button.

## 0.4.4

### Patch Changes

- 5ff4f85: The hook that logs time and cost keeps chats apart, so several can work in one project at once. Each chat's time goes to its own change: the one it last named in an OpenSpec command, created or edited. When a chat goes on from one change to another in the middle of a turn, each gets its part of that turn. A chat that works on no change is no longer logged, so a question on the side doesn't count on the change in progress. What a chat explores waits for that chat's own change, for up to 30 days, and a chat that starts with `/clear` takes over nothing. A merge or an edit by hand no longer moves a chat to another change. What a command wrote before it failed is logged too, and a prompt sent in the first seconds of a turn no longer has that turn's start logged twice. After the update, a chat that is still open may count again only once it names or edits its change.

## 0.4.3

### Patch Changes

- f8a9ac8: The hook that logs time and cost ends a change's log when the change is archived, so one prompt can archive a change and commit it, and its `timing.jsonl` no longer shows up as modified right after. What the turn does after the archive counts towards the change it goes on to, if any. An archive that is already committed when the hook first sees it, as after a pull, stays as it is. An archive started before any change was worked on is logged with the change it archives, and no longer with the next one.

## 0.4.2

### Patch Changes

- e5a9035: The hook that logs time and cost keeps its own files in `openspec/.local/timing/`, the OpenSpec CLI's folder for what belongs to one machine, so it no longer makes an `.orca/` folder in projects that never open in Orca. Its first run in a project moves the files it had there: a turn under way and time that waits for its change still reach the log.

## 0.4.1

### Patch Changes

- f032128: The panel starts with the name of the worktree or change it shows, with Refresh at the end of that line. The row above it that read "OpenSpec Logbook" is gone, so everything under the name moves up.

## 0.4.0

### Minor Changes

- cd71bea: The hook that logs time and cost is a Claude Code plugin: `/plugin install openspec-timing --marketplace arigalil/orca-openspec-logbook` logs your own projects, with no files to copy and no settings to edit. It keeps its own files out of Git.

## 0.3.2

### Patch Changes

- 5ad6fb0: Changes worked on with Claude Sonnet 5.6, 5.5, 5 and 4.6, Opus 5, 4.8, 4.7 and 4.6, Fable 5.1 and 5, or Haiku 4.5 show their cost.

## 0.3.1

### Patch Changes

- 04a3889: Changes worked on with Claude Opus 5.6 show their cost.

## 0.3.0

### Minor Changes

- ac80bf2: A change's Spent view ends with a footer about the whole change, under a divider, in three branches that open: "Models", each model and effort its requests ran on, with their number and their output tokens or cost; "Tokens", the cost by kind of token, cache reads, cache writes, thinking and answers; and "Wall time", now with how much of it was busy, split by phase. A file's row in a phase starts with a bullet in place of "+" or "~": the text after its name says whether it was created or edited.

## 0.2.1

### Patch Changes

- 351af6f: The plugin is licensed under MIT, and its manifest names the license and the repository, which Orca's plugin directory needs to list it.

## 0.2.0

### Minor Changes

- bc8c609: The title under the header names the kind of page in a badge, "Workspace", "Active" or "Archived", on one line with the name, which is shortened with an ellipsis when too long. Under it, a muted line of facts the dashboard doesn't show: the worktree's branch and how many changes are active and archived, or a change's creation day, how many days it stayed open before it was archived and how many of its artifacts are done, ending with when the panel last synced the changes, or loaded the sample ones.

## 0.1.3

### Patch Changes

- b92646a: The panel is titled "OpenSpec Logbook", in its sidebar tab's tooltip and in its header, which now shows the name alone, with no " · Sample", " · Worktree" or " · Changes" after it.

## 0.1.2

### Patch Changes

- be6d388: Switching worktrees no longer loses the groups and details opened in the one left behind. Before, a read sent just before Orca focused another worktree could be answered for the new one, and the panel took that answer as the old worktree's.
- 2439a48: Keeping the Archived tab current costs the worker about half the CPU it did: the reader's file calls are synchronous and fewer. A folder named like `tasks.md`, `.openspec.yaml` or `timing.jsonl` inside a change now counts as a missing file instead of failing the read.

## 0.1.1

### Patch Changes

- 800eac1: Reads that find nothing new are cheap: the worker remembers what it read and answers "unchanged" in a few bytes, and the panel draws nothing for them. Rough spans and archive times still update after midnight or a change of time zone.

## 0.1.0

### Minor Changes

- First release: an OpenSpec panel in Orca's right sidebar for the worktree focused in Orca.
  - Active, Archived and Specs tabs, each with a dashboard that sums up the changes shown; the Active tab steps through all, to-do and done changes.
  - Each change's tasks grouped as in its `tasks.md`, its artifacts, and its progress; a page per change, active or archived.
  - Time and cost per change, phase, artifact and task from the `timing.jsonl` logs the repository's Claude Code hooks write, in a Spent view and at the end of rows.
  - The archive listed by day, newest first, with month dividers.
  - The panel remembers, per worktree, the tab, the open page and the groups and details opened.
