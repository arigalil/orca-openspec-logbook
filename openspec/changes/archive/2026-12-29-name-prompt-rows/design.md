# Design

## Context

See `proposal.md` for the motivation. What shapes the approach:

- **The hook sees the name and drops it.** On `UserPromptSubmit`, `openspec-timing.mjs` looks in the prompt for a command only to find the OpenSpec phase that it starts (`phaseOf()`). A phase's line has the command as `skill`. A prompt's line has only its time, its session and what was spent.
- **What the hook gets,** tried on 2026-12-29 with Claude Code 2.1.358 in a throwaway project: a typed command as the line that was typed, `/code-review low` too, and a background job's notice as its text, which starts with `<task-notification>`. Commands that Claude Code answers itself start no turn: the three typed while a change was logged here, such as `/model`, left no line.
- **What can be a command's name.** In the same version `/dev`, beside a folder of that name, `/speckit.plan` and `/план` ran as commands of the project. "/index.html looks broken", without such a command, and `/apps/web:deploy` went to the model as text. So the characters of a name don't tell the two apart.
- **Not every notice is one of an end.** A monitor sends one for each event too, without a `<status>`, and the notice of its end has one, as those of other jobs do. By its code, Claude Code also sends one without a status for an agent that the person resumed and for an MCP task that it can't follow any more.
- **What the transcript has.** It records a command in tags, `<command-message>` and `<command-name>`, but `/code-review` as typed. The hook reads a turn's first entry there where the prompt had to wait for its turn.
- **A `/code-review` gets no `Stop` in an interactive session.** Its turn is still open when the review's notice comes, so the hook has that notice wait and opens its turn from the transcript, on its next run. All 17 reviews in the archived logs went this way. The other 22 notices there opened their turns at once.
- **A prompt's line is written in three places:** as the turn starts (`begin()`), ahead of the turn's first line in a further log (`promptFor()`), and ahead of a line on the way (`write()`).

## Goals / Non-Goals

**Goals:**

- One rule for the text of a prompt, wherever the hook reads it.
- Old and new versions of the hook, the panel and the logs work together in any mix.

**Non-Goals:**

- Telling apart other turns that nobody typed, such as those of a scheduled task or of another session's message. The hook's input doesn't say where a prompt comes from, and no transcript here has one to learn from. They show as "Prompt" or, where their text is a command, by its name. A monitor's event shows as "Prompt" as well.
- A row for each prompt. One that the running turn takes in starts no turn, so it has no line, as before.

## Decisions

### Two fields on a prompt's line

```jsonl
{"t":"…","s":"3fbe290c","e":"prompt","skill":"code-review","ms":0}
{"t":"…","s":"3fbe290c","e":"prompt","by":"job","ms":0}
{"t":"…","s":"3fbe290c","e":"prompt","ms":0}
```

`skill` is the command as it was typed, without the slash and with a plugin's prefix. A line has one of the two fields or neither.

- *Why on this line:* readers pass over fields they don't know, so no version of the panel or of `pnpm run timing` breaks. A line of a new kind would also count as something the turn did on its change (`hasWorked()`), which decides where the turn's time goes when it moves on to another change.
- *Why `skill`:* phase lines call it that already.
- *Why `by`:* it leaves room for other senders later.

### The start of the text decides

A new function in the hook, `openerOf(text)`, gives the two fields:

| The text starts with | It is |
|---|---|
| `<task-notification>`, with a `<status>` ahead of its `<summary>` that is `completed`, `failed`, `killed` or `stopped` | a background job that ended |
| `<command-name>`, maybe after `<command-message>` | that command, as the transcript records it |
| `/name`, then white space or the text's end, where the name can only be a command's or there is a command of that name | that command, as typed |
| anything else | a plain prompt |

It reads `input.prompt` on `UserPromptSubmit` and, for a prompt that waited, the first entry of its turn (`started()`). Only the start counts, so a prompt that quotes a notice or a command stays a plain one. `phaseOf()` stays as it is.

A name can only be a command's where it has no other characters than `[\w:-]` and the machine has no file or folder `/name`. Any other could be text, so `isCommand()` looks for a command of that name: `commands/<name>.md` or `skills/<name>/SKILL.md` in the project's `.claude` and in the person's, which `CLAUDE_CONFIG_DIR` can move. Claude Code's own `/run` and `/init` have no such file, so the hook lists them: Linux has a folder `/run`, and WSL and some containers have a file `/init`.

What follows a notice's `<summary>` doesn't count, as a monitor's event is any line that its command prints. Claude Code 2.1.358 escapes a tag in it, but the rule doesn't count on that.

Tried on every prompt that this machine's transcripts hold, 1,198 of them and 152 notices: it named the 177 recorded commands and 26 reviews, took every notice for one of an end, as each is, and named nothing else. In two real sessions with the hook, the log named each command that Claude Code ran and none of the texts, and of a monitor's notices the end alone.

*Alternatives for a name that could be text:* taking any word after a slash for a command, which would log "/index.html" as one; and waiting for the transcript, which records a command in tags. That would be exact, but the prompt's line would have to wait for the hook's next run, with the times that hang on it.

*Alternative:* Claude Code's `UserPromptExpansion` hook, which gives a command's name and runs only for real ones. For a skill it runs after `UserPromptSubmit`, when the prompt's line is already in the log, which the hook only ever appends to. For `/code-review` it runs before. So the line would have to wait, the two runs would have to be matched by their `prompt_id`, and each command would start one more process. All this would gain is to rule out a name that Claude Code doesn't know, and to know one whose file the hook doesn't find.

### The turn keeps it

The turn in `state.json` gets the two fields as `opener`, and so does a prompt that waits (`queued`). Each of the three places adds them to the line it writes. A prompt's line outside any turn has none, and neither has one of a turn that an earlier version of the hook opened.

### The event and its row

`ChangeEvent` in `src/shared/openspec/events.ts` gets a kind of its own for a prompt:

```ts
| { kind: 'prompt'; command?: string; by?: 'job' }
| { kind: 'stop' | 'archived' }
```

`eventOf()` takes a `skill` that is a text and not empty, cut by `shortened()` as other names are, else a `by` that is `job`. Any other value gives a plain prompt, so a line that somebody edited by hand still shows.

`wordsOf()` puts `/<command>`, "Background job ended" or "Prompt" where "Prompt" is now, in the muted `prefix`, the command through `oneLine()` as a file's name is. So the row's count of nodes (`eventNodes()`) needs no change. Such a row can now be too long for its line, though, and Orca draws an ellipsis in the color of the text that it shortens, here the one around the `prefix`. So `inlineLine()` (`src/shared/ui/tree.tsx`) mutes a line without a text of its own as a whole, in the Spent view's "After the last of these" too.

- **"Job", not "task":** in this panel a task is one of `tasks.md`.
- **"Background job ended", not "Job ended":** beside a time such as "+1h 45m" it shows whole from 250px on and is cut to "Background job …" at 220px. The shorter words would fit there too, but say less at every width.
- **Muted, as before.** A command says who started the turn, not what the agent did. In full color, 101 more rows of the archived logs would stand out between the work, and 79 of them repeat the phase above them.
- **An OpenSpec command keeps its row under its phase.** Each line has a row, and this one tells a phase that the person typed from one that Claude started by itself, as it did 109 of the 188 here.

### The sample changes

In `sample-events.ts`, the turns that start explore, propose and apply start with `/openspec-explore`, `/openspec-propose` and `/openspec-apply-change`, and the others with a plain prompt. After the last task of `add-openspec-panel`, the table of extra events (`more`) adds the end of the turn, `/code-review` and the end of a background job, which fit in the two minutes that its apply phase has left.

The README's picture shows one of these prompts, the one under "Apply" in `show-change-time`. Its Events view is taken again, and callout 18 names commands too.

## Risks / Trade-offs

- [The names of commands are committed with the log, those of a private plugin too] → Names alone, and the README says so where it says what the log records. OpenSpec's were in there already.
- [In a headless session, Claude Code takes a name it doesn't know as text, and the log gets it] → It is one word after a slash, and none came up in 1,198 prompts. An interactive session refuses such a name.
- [The hook looks for a name that could be text in two places alone, so a plugin's command with a dot in its name, or one from a folder above the project's, isn't found] → That row says "Prompt". A name of the usual characters needs no file.
- [A command could reach the hook already expanded to its skill's text] → That row would say "Prompt" beside the phase, which the hook reads from the transcript. Not seen: each command here came as typed, and none of the 190 phases in the logs was written late, as such a one would be.
- [In VS Code, Claude Code can put the open file's path or a selection before a command, by its docs] → That row says "Prompt". Not tried there.
- [The tags of notices and recorded commands are Claude Code's own and may change] → The rows fall back to "Prompt". No time or cost depends on them.
- [After a review, "Background job ended" shows only once the hook runs again, for the next edit, command or end of the turn] → As with "Prompt" before. The row has the notice's own time.

## Migration Plan

- Nothing to convert, and no order to keep: the hook and the panel come in one release, and either may be older than the other.
- Names show once a person has updated the `openspec-timing` plugin, which the About page offers.
- Rollback: the release before this one. It shows "Prompt" for lines with names.
