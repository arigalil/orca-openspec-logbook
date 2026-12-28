# Proposal

## Why

A change's timing log records what happened on the change and when: each prompt, phase, document, ticked task and end of a turn. The panel shows only what these lines add up to, in the Spent view, so nobody can see in which order things happened, or what an agent did last.

## What Changes

- **A Log entry takes Spent's place on a change's strip:** "Tasks", "Log", "Artifacts". While it is the current entry, a row under the strip offers its two views, "Spent" and "Events", as the Artifacts row offers the artifacts. Log is disabled for a change without a timing log, as Spent was.
- **Spent stays as it is**, one level down. It is the view that Log shows until the person chooses Events for that change. A change whose page was left on Spent opens on it again.
- **A new Events view:** one flat list, with nothing to open and the latest event first. Every prompt, phase, document, task, end of a turn and the archive that the log records has a row.
- **A row** has a mark, then what happened: "Apply", "design.md · edited", "2.2 Read the events", and ends with the time since the log's first line, such as "+1h 05m". Prompts and ends of turns are muted, so the work stands out between them.
- **No amounts.** The rows show neither busy times nor costs, as Spent has them.
- **A done task gets a green check mark** in place of the green dot, in Events, Tasks and Spent alike. A dot also stands for a session, and there it means something else.

Left out:

- What a prompt said, edits of code, and commits. The log records none of them.
- A page for a session. An earlier attempt, `add-session-page`, was dropped before it was committed, and this view takes its place.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`: the strip's "Spent" entry becomes "Log", with a row for its two views. New requirements for the Events view: its rows, their times, how it is read and what happens when it doesn't fit. The remembered view covers the choice in Log's row. A done task's mark becomes a check mark.
- `panel-data`: new requirements for a change's events, what is read for them, and the sample changes' events.

## Impact

- **Panel:** the strip and its views in `src/widgets/changes/`, with a new file for the Events view, the remembered view in `src/entities/change/memory.ts`, and the row and mark in `src/shared/ui/tree.tsx`, with two small images for the check mark.
- **Worker:** a new request, `openspec.events`, which reads one change's `timing.jsonl`. It needs no new capability, so an update asks nobody for approval.
- **Timing hook:** unchanged. Logs written so far show in full.
- **Saved choices:** a view saved as Spent is read as Log with Spent, so nothing is lost.
- **Docs:** `README.md` with its picture, `CLAUDE.md`, and a changeset for a minor release.
