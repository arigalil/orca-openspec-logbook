---
"openspec-logbook": minor
---

Times and costs no longer need a second install. Press the (i) button, then **Turn on** under "Times and costs", and the plugin logs what Claude Code spends on each change by itself, with nothing to install in Claude Code. That holds for all worktrees of the project on your computer, for sessions in Orca's terminals and in Orca's own chat, and also while the panel is closed. The log is the same `timing.jsonl` in each change's folder as before, so commit it along with the change.

It is off until you turn it on. While nothing logs times in a project, a list without any has a button that leads there, "Turn on times". Once it is on, the plugin reads the files that Claude Code keeps of its sessions in that project, and writes times, token counts and names, never text. It needs Claude Code 2.1.350 or later.

The timing hook goes on as it did, and is still what has Claude write each change's goal. With both on, nothing counts twice: the panel shows what the hook logs, which is too little for work in Orca's own chat. If you don't need the goals, turn the hook off.

This version asks Orca for more access: a storage of its own, to remember where you turned this on and how far it has read, and word of when an agent's status changes. So Orca keeps the version you have until you review the update in **Settings → Plugins**.
