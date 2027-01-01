# Manual

The details behind the README's [Using the panel](../README.md#using-the-panel), under the same headings. Two more files go with it: [what the plugin can access](permissions.md), and [the timing hook](timing-hook.md), another way to log the times and costs.

## Compare your changes

The **Active** tab lists every change that isn't archived yet, and the **Archived** tab the archived ones. Each has a dashboard that sums up its changes, such as how many of them are done. The **Specs** tab is a placeholder for now.

Each change takes one row. Expand it to read what the change is for and when it was created, or press the button at its end to open the change's page.

### What a row's bar means

The entries **Tasks**, **Busy** and **Cost** in the header over the list say what its rows show.

- **Tasks:** how many of the change's tasks are done, and a progress bar, which is yellow while tasks are left. The bar counts the planning too: the proposal, the specs and the design fill 15% each, and the tasks the rest. So a change that is still being planned has a bar already, and one with 2 of its 11 tasks done is 55% full, not 18%.
- **Busy** and **Cost:** the number of tasks in gray, then the time that the agent worked on the change or what that cost, and a bar for it. A full bar is the longest time or the highest cost of all active changes, or of the archived ones, and the header names it, such as "Full: $37". The time or cost is green for a finished change and yellow for any other.

The entries show once a change in the list has a time or a cost, and one that no change has can't be pressed. While nothing logs times in the project, a list without any has the button **Turn on times** in their place, which leads to [where you can](#turn-on-times-and-update). Each tab keeps its own choice. A change without a log shows a rough span in days since it was created.

### The circle after a name

On the Active tab, a circle after a change's name means that an open session is on it. It is the same circle as in the [Sessions footer](#keep-an-eye-on-your-sessions), for the change that the session logged on last. It comes from the changes' [logs](#turn-on-times-and-update), so a change without one may still have a session at work, such as one of another agent.

### Goals

A change's goal is one sentence that says what the change does. It shows in the change's expanded row and under its name on its page. The panel reads it from `goal` in the change's `.openspec.yaml`. The [timing hook](timing-hook.md) has Claude write it, and other agents can too: see [Goals](timing-hook.md#goals).

## Look back at the archive

The **Archived** tab lists the archive by day, newest first. A divider over each month adds up the time and the cost of its changes. The rows work as on the Active tab, and an expanded one also says how many days the change stayed open.

## Follow one change

Every change has a page, active or archived. From top to bottom, it shows:

- **The workspace** the change is in, over the change's name.
- **The change's name, its goal and a few facts:** its creation day, how many of its artifacts are done and, once it's archived, how many days it stayed open.
- **A dashboard,** whose first cell shows the change's time and cost.
- **Its progress,** as a line in four named parts for its proposal, specs, design and tasks, with the share of the tasks done under it. The four parts are equally wide, but while the change is on its tasks, theirs takes half of the line, so you see each task done move it.
- **How its session is doing.** While an open session is on an active change, the row under the progress line starts with that session's circle and says whether it is working, needs you or is idle, as the Sessions footer does. Without one, the change's time and cost stand there. Like the circle in the list, this comes from the changes' [logs](#turn-on-times-and-update).
- **A switch between its tasks, its log and its artifacts.** The next three sections are about the log and the artifacts.
- **Its tasks,** grouped as in its `tasks.md`. Press **+** to read one in full, with [the scenarios it names](#the-scenarios-a-task-names).

The header over the tasks stays in place while they scroll. It starts with the button that opens or collapses their groups, and its entries **Tasks**, **Busy** and **Cost** have each group and task show its time or cost, as in the lists. A full bar is then the group that took the most. The choice you make here is also that of the tab that the change is listed on.

### The scenarios a task names

A task can say which scenarios of your specs it is about, as in "Open the page from the list ([PAGE-1], [PAGE-2])." Once you press its **+**, they show under its text, below the titles of their requirements. Open one to read its steps. Where the text has the title of a scenario in quotes, it is yellow, and the name of its requirement is a little bolder, so you see which rows it is about.

The panel finds a scenario by its ID, one word in brackets that its title starts with:

```markdown
#### Scenario: [PAGE-1] Opening a page from the list
```

Any word without a space will do, such as a number or random letters. The panel looks for it in the change's own specs first, then in the main ones in `openspec/specs`.

The tasks' texts show without the IDs it finds, in the change's log too. An ID that no spec has stays in the text. An edit to the change's specs shows within seconds. After one to the main specs alone, press Refresh.

### Give your scenarios IDs

OpenSpec gives scenarios no IDs by itself, and doesn't have tasks name any. With these rules in your `openspec/config.yaml`, your agent does both in each change that it plans from then on:

```yaml
rules:
  specs:
    - "Start the title of each new scenario with an ID in brackets that no other scenario has: `#### Scenario: [PAGE-1] Opening a page from the list`"
    - "In a MODIFIED requirement, keep the title of each existing scenario as it is, its ID included"
  tasks:
    - "Name the scenarios that a task covers by their IDs, in brackets, such as ([PAGE-1], [PAGE-2])"
```

Numbers are easy to read, but two branches can take the same next one. Where that can happen, ask for random letters and digits instead.

To give IDs to the scenarios you already have, edit `openspec/specs` directly: OpenSpec refuses a change that renames a scenario. Do it while no change is open. An open one that copies a scenario under its old title is refused too, until you change the title there as well.

## See where time and money went

Press **Log** on a change's page. Its **Spent** view shows the time or the cost of each phase, artifact and task, whichever of **Busy** and **Cost** you press in its header. That choice, too, is the one of the change's tab. A full bar is all that the change took.

Under the phases, three rows open to the sums of the whole change: the models it ran on, its cost by kind of token, and its wall time, with how much of that the agent was busy.

All of it is read from the change's [log](#turn-on-times-and-update), `timing.jsonl`.

## See what happened

Press **Log** on a change's page, then **Events**. One list, the latest first, has a row for each prompt, phase, document created or edited, task ticked or unticked and end of a turn, and for the archive. It follows the agent as it works.

- A prompt's row names the command that you typed, such as "/code-review", or says "Background job ended" where that started the turn.
- Each row ends with the time since the log's first line, such as "+1h 05m".

The list comes from the same log. That doesn't hold what else a prompt said, which code was edited or what was committed, so the list doesn't show these.

## Review the proposal and design

Press **Artifacts** on a change's page to read its proposal, and then **Design** for its design, without leaving the panel. Both follow the agent's edits, and a button opens the file in an editor tab of Orca.

- **The proposal's** sections fold. Each capability has a row that says whether it is new or modified, and breaking changes stand out.
- **The design's** decisions show as a list of titles, so you see what was decided at a glance. Each one opens to its reasons and the alternatives it turned down.

**Specs** is a placeholder for now. A task shows [the scenarios it names](#the-scenarios-a-task-names), though.

## Keep an eye on your sessions

The Sessions footer, under the lists and a change's page, shows the sessions with coding agents in the worktree you focused, and the changes each one worked on, with their progress. A button on each session shows it in Orca, and one on each change opens its page. Closed sessions that worked on a change are listed under "Earlier".

The footer collapses to one line, with a circle for each open session:

| Circle           | The session |
| ---------------- | ----------- |
| Yellow, pulsing  | is working  |
| Yellow, blinking | needs you   |
| Gray             | is idle     |

The footer always lists your open sessions. Which changes a session worked on comes from the changes' [logs](#turn-on-times-and-update).

## Turn on times, and update

The (i) button at the top of the panel opens the About page. It has a part for the plugin, one for its times and costs, and one for its [timing hook](timing-hook.md).

### Times and costs

The plugin can log what Claude Code spends on each change. Press **Turn on**, and it does so in all worktrees that the project has on this computer, also while the panel is closed. **Turn off** ends that and leaves the logs as they are.

- **It counts from your press on.** A turn that is under way at that moment isn't logged, but the next one is.
- **It goes by the files that Claude Code keeps of your sessions,** those in Orca's terminals and in its chat. It needs Claude Code 2.1.350 or later. With an older one, the time that Claude waits for your approval counts as work.
- **A line comes a few seconds after its step.** So a commit right after a tick can leave that tick's line for the next commit.
- **It doesn't log** sessions that you start in a subfolder of the worktree or with a `CLAUDE_CONFIG_DIR` of your own, those on another computer, or those of other agents, such as Codex. Nor does it log anything where the `openspec/` folder is a link, though the panel shows the changes. The costs leave out the tokens of subagents.

[What the log holds](timing-hook.md#what-the-log-holds) and [which change a chat's time goes to](timing-hook.md#which-change-a-chats-time-goes-to) are the same as with the timing hook. With both on, nothing counts twice: the panel shows what the hook logs, which is [too little for work in Orca's own chat](timing-hook.md). [The full account](permissions.md#times-and-costs) says what the plugin reads and writes for this.

### Versions

The page shows which versions of the plugin and of its timing hook you have, with buttons that install and update them. Each shows the exact command it runs. The (i) button gets a yellow frame when a newer release is out.

## How the panel behaves

- **Always current.** While the panel shows, it re-reads the changes every few seconds and redraws only when something changed. It follows the worktree you focus in Orca.
- **Remembers your view per worktree:** the tab, the open page, the rows you expanded, and what you opened on each change's page.
- **Shows your workspace's note** under its name, above the tabs: the first paragraph of the Notes field in the workspace's details in Orca, as you wrote it. Edit it there, and the panel follows within seconds. It shows at most 300 characters.
