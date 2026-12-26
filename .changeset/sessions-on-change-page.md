---
"openspec-logbook": minor
---

A change's page lists the sessions that worked on it, above its progress line: the open ones first, with the same circle as in the Sessions footer and a button that shows the session in Orca, then those that worked on it the longest. Each row ends with the time that session spent on the change, or its cost while the rows show costs. Three show at most, and a line counts the others.

They come from the change's timing log, so a change without one shows none. A session may have run in another worktree, or in one that is gone: the plugin finds its title in Orca's list of past sessions, for the sessions that the log names alone, and asks for no new access. One that Orca no longer lists shows by the start of its id.
