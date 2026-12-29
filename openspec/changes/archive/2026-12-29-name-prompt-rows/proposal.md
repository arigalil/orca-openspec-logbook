# Proposal

## Why

In a change's Events view, every turn starts with the same word, "Prompt". So nobody can see where a code review ran, or that a turn started by itself because a background job ended. A `/code-review` leaves two "Prompt" rows, and the person typed only one of them. Of the 568 prompts in this repository's archived logs, 101 were typed commands and 39 were notices of background jobs.

## What Changes

- **The timing log says what started a turn.** The line of a prompt that is a typed command gets the command's name, such as `code-review`. The line of a turn that started because a background job ended says that.
- **The Events view shows it in place of "Prompt"**: `/code-review`, or "Background job ended". A plain prompt still shows as "Prompt".
- **Nothing else of what the person typed is logged**, neither the text of a prompt nor what follows a command's name. The log is committed with its change, so in a public repository anyone can read it. In `/openspec-explore <idea>`, what follows the name is the whole prompt.
- **The sample changes' events have each of the three**, and so does the README's picture where it shows them.

Left out:

- **Logs written so far.** Their rows keep saying "Prompt", and so do the lines that `pnpm run timing:rebuild` adds.
- **Skills that Claude starts by itself.** Those of OpenSpec show as phases already. Of the 112 such calls in the archived changes' sessions, 3 were of other skills.
- **What a prompt was about.** The panel could read it from Claude Code's transcripts on the same machine, but these are large, are deleted after 30 days and have a format of their own.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `timing-log`: new requirements for what the line of a prompt says of what started its turn, what it never holds, and which word after a slash counts as text.
- `change-page`: "Prompts and ends of turns" names the command or the background job that started a turn, where the log does.
- `panel-data`: a change's events carry it, and the sample changes' events have one of each.

## Impact

- **Timing hook:** `claude-plugin/hooks/openspec-timing.mjs` alone. It needs no further hook of Claude Code, so `hooks.json` stays as it is. People see names once they update the plugin, for the turns that start from then on.
- **Panel and worker:** the events in `src/shared/openspec/events.ts`, their rows in `src/widgets/changes/events-view.tsx`, the ellipsis of a line that is all muted in `src/shared/ui/tree.tsx`, and the sample changes' events. No new capability, so an update asks nobody for approval.
- **Older versions:** a panel from before this change shows "Prompt" for a line with a name, and this one shows "Prompt" for a line without. Times and costs don't change.
- **Docs:** `README.md` with its picture, `CLAUDE.md`, the hook's header, and a changeset for a minor release.
