# Permissions

The plugin's worker ([`src/worker.ts`](../src/worker.ts)) runs as a `trusted-worker`: Orca runs it in a separate Node.js process with your account's access, so it asks you to approve the plugin first. The plugin asks for four capabilities:

- `workspace:read`, to find the worktree you have focused.
- `workspace:write`, to show a session in Orca when you press its button in the Sessions footer, and to open a change's `proposal.md` or `design.md` in an editor tab when you press the button for it. Orca has no narrower capability for either: this one would also let a plugin rename workspaces, hide projects and run Orca's own actions, none of which this one does.
- `agent:read`, to list the sessions open in that worktree for the Sessions footer, and to hear when one starts working, needs you or is done.
- `history:read`, to list that worktree's closed sessions there too.

What it does with them, and with your account's access:

- Of a session, it reads what Orca lists: its title, agent, status, id and times. A title can be the start of the session's first message. It never reads a session's messages, and it writes nothing about your sessions to a file or a log.
- In your projects, the worker reads only that worktree's `openspec/` folder, and follows no links in it. It writes no files itself.
- To show the note of the workspace you have focused, the worker runs `orca worktree show --worktree <id> --json`, which changes nothing, every few seconds while the panel shows its tabs over your changes. Orca gives plugins a workspace's Notes field in no other way. The worker takes the note's first paragraph from the answer and passes over the rest, and it writes no note to a file or a log.
- Once a day while the panel shows, and each time the About page needs it, the worker looks up versions. It runs `claude plugin list --json` and `orca plugin list --json`, which change nothing, and sends GitHub one request for this repository's latest release. The request names neither you, nor your projects, nor the version you have.
- It installs or updates something only when you press a button on the About page, which shows the exact command first: `claude plugin install`, `claude plugin marketplace update` and `claude plugin update` for the hooks, and `orca plugin update` for the panel. It never approves more access for itself.
- It collects no data.
- Changes in remote worktrees can't be read yet.
