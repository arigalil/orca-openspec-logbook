# Proposal

## Why

Times, costs and the changes under each session come from a second install, the timing hook, which is a plugin of Claude Code's. Someone who installs the Orca plugin alone sees none of them, and a second plugin in another program is too much to ask of most people.

The Orca plugin can log them by itself. Orca tells it when an agent does something, and Claude Code keeps a file of each session on the person's computer, with the times and tokens that the hook reads there too.

## What Changes

- **The Orca plugin writes each change's `timing.jsonl` itself**, with nothing to install in Claude Code. The format stays, so the panel, `pnpm run timing` and all logs so far go on as they are, and a project still keeps its numbers by committing the file.
- **One press turns it on for a project**, with all its worktrees: "Turn on", on the About page. Until then the plugin reads no session and writes no file, as today. A list without times gets a button that leads there.
- **It works in Orca's terminals and in Orca's own chat**, also while the panel is closed. In that chat, the hook misses about half of the work.
- **A tick counts for the session that was running a call when the file was saved**, however the tick was made. One made by hand counts for nobody, as today.
- **It keeps nothing of what was said**, only times, token counts and names, such as the command that started a turn. The numbers are in the project's files alone.
- **Next to the hook, nothing counts twice.** Where the hook logs, the plugin writes its lines to a file of its own, which Git ignores, so the two can be compared on real work.

What this costs:

- Claude Code waits for a hook, but not for the plugin, so a line comes a moment after its step. A commit right after a tick can miss the tick's line, most likely in Orca's chat. The line then goes with the next commit.
- It needs Claude Code 2.1.350 or later. With an older one, waits for an approval count as work.

Left out, each for a change of its own:

- Removing the hook, once the comparison holds up, and having a change's goal written without it.
- Work from before the press, the tokens of subagents, which the hook leaves out too, other agents, such as Codex, and worktrees on other computers.

## Capabilities

### New Capabilities

- `session-timing`: how the Orca plugin itself logs what Claude Code spends on each change: in which projects, for which sessions and on which change, what a line holds, and how this goes with the timing hook.

### Modified Capabilities

- `about-page`: a new part with the switch for the focused worktree's project. The hook's part no longer says that there are no times without it.
- `change-list`: while a list has no times or costs and nothing logs them, its header leads to that switch.
- `sessions`: what is read of a session, as the plugin never read a session's own file so far. A session then lacks its changes only where nothing logs times, no longer wherever the hook isn't installed.
- `sidebar-panel`: the access that the plugin asks for, and what it reads and writes outside the focused worktree's `openspec` folder.

## Impact

- **Worker:** a new folder, `src/session-timing/`, and `src/worker.ts`, which so far writes no file.
- **Panel:** the About page and the header of the lists.
- **`orca-plugin.json`:** the capability `storage:own`, for the person's choice and for how far the plugin has read, and the event `agent.status.changed`. So Orca asks people once to approve this update, and keeps the version they have until then. The oldest Orca supported stays 1.4.260.
- **Memory:** while agents work, the plugin's worker runs also with the panel closed and in projects where this is off. It takes about 60 MB, and Orca stops it 5 minutes after the last event.
- **Unchanged:** the hook in `claude-plugin/` and its spec, `timing-log`, the log's format, and everything that reads a log.
- **Docs:** `README.md` with its picture of the About page, `docs/permissions.md`, `docs/timing-hook.md`, `docs/manual.md`, `CLAUDE.md`, and a changeset for a minor release.
- **Upkeep:** the form of Claude Code's session files is its own and can change with any release. The hook depends on it as well.
