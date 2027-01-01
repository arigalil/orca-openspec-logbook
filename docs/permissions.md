# Permissions

The plugin's worker ([`src/worker.ts`](../src/worker.ts)) runs as a `trusted-worker`: Orca runs it in a separate Node.js process with your account's access, so it asks you to approve the plugin first. The plugin asks for five capabilities:

- `workspace:read`, to find the worktree you have focused and, where you turned on times and costs, the project's other worktrees.
- `workspace:write`, to show a session in Orca when you press its button in the Sessions footer, and to open a change's `proposal.md` or `design.md` in an editor tab when you press the button for it. Orca has no narrower capability for either: this one would also let a plugin rename workspaces, hide projects and run Orca's own actions, none of which this one does.
- `agent:read`, to list the sessions open in that worktree for the Sessions footer, and to hear when one starts working, needs you or is done.
- `history:read`, to list that worktree's closed sessions there too.
- `storage:own`, to remember in which projects you turned on times and costs, and how far it has read there.

It also has Orca tell the worker when an agent's status changes, in any of your projects. That is for times and costs alone, and where they are off, the worker does nothing about it. So the worker also runs while the panel is closed, until five minutes after an agent last did something, and takes about 60 MB of memory.

What it does with them, and with your account's access:

- Of a session, it reads what Orca lists: its title, agent, status, id and times. A title can be the start of the session's first message. It writes none of this to a file or a log. It reads a session's messages only where you turned on times and costs (see below).
- In your projects, the worker reads only that worktree's `openspec/` folder, and follows no links in it. It writes no files, but for times and costs (see below).
- To show the note of the workspace you have focused, the worker runs `orca worktree show --worktree <id> --json`, which changes nothing, every few seconds while the panel shows its tabs over your changes. Orca gives plugins a workspace's Notes field in no other way. The worker takes the note's first paragraph from the answer and passes over the rest, and it writes no note to a file or a log.
- Once a day while the panel shows, and each time the About page needs it, the worker looks up versions. It runs `claude plugin list --json` and `orca plugin list --json`, which change nothing, and sends GitHub one request for this repository's latest release. The request names neither you, nor your projects, nor the version you have.
- It installs or updates something only when you press a button on the About page, which shows the exact command first: `claude plugin install`, `claude plugin marketplace update` and `claude plugin update` for the hooks, and `orca plugin update` for the panel. It never approves more access for itself.
- It collects no data.
- Changes in remote worktrees can't be read yet.

## Times and costs

They are off in each project until you press **Turn on** in the part "Times and costs" of the About page. Then the plugin logs what Claude Code spends on each change, in all worktrees that Orca has of that project on this computer, until you press **Turn off**. There, and nowhere else, the worker:

- Reads the files that Claude Code keeps of its sessions, `~/.claude/projects/<worktree>/<session>.jsonl`. They hold all that was said in a session. The worker keeps only ids (the session's, and those of its last request and of the calls and subagents under way), times, token counts with their model, effort and speed, and names: of a command, a phase, a document and a change, and a task's number. It keeps no text of a prompt, of what follows a command's name, of a command that the agent runs or of an answer. To forget the sessions that are gone, it also lists the names of the other session files there, and opens none of them.
- Looks at the files in `openspec/changes/` for the tasks that were ticked and the documents that were written.
- Writes those times, counts and names to `timing.jsonl` in the change's folder. The lines of a turn that the [timing hook](timing-hook.md) logs too, which its own file in `openspec/.local/timing/` tells, go to the folder `plugin/` beside that file instead, which Git ignores. It writes to no other file, and follows no link in the project's `openspec/` folder. Where that folder is a link itself, it logs nothing.
- Looks whether a prompt that starts with a slash is a command or a path, such as `/tmp`: whether there is a file or folder of that name, and a command or skill in `.claude/`, in the project or your home folder. It opens none of these.
- Runs `git cat-file -e` once a change is archived, which changes nothing, to see whether that is committed already.
- Notes in the plugin's own storage in Orca since when it logs in the project, the folders of its worktrees, how far it has read each session, when each document of a change was saved and a checksum of it, the numbers of the ticked tasks, and the times, counts and names that don't have their line yet.

None of it leaves your computer, unless you push the logs that you commit. **Turn off** deletes what the storage has of the project, and leaves the logs as they are.
