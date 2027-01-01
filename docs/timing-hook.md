# The timing hook

The busy times and costs in the panel come from `openspec/changes/<name>/timing.jsonl`, a log of an agent's work on a change. The panel can write it by itself, with nothing to install in Claude Code: see [Turn on times, and update](manual.md#turn-on-times-and-update).

This file is about another way, Claude Code hooks that write the same log. They are a Claude Code plugin of their own, `openspec-timing`, which this repository also holds. Orca doesn't install it along with the panel. How the hooks differ from the panel's own logging:

- They have Claude write each change's [goal](#goals).
- Their lines come at once, so a commit right after a tick has that tick's line.
- In Orca's own chat, they miss much of the work and its tokens, so the costs there are too low.

With both on, nothing counts twice: the panel shows what the hooks log, and its own logging adds only the turns that they miss altogether. So to see the full costs of work in Orca's chat, turn the hooks off:

```sh
claude plugin disable openspec-timing@openspec-logbook
```

An open session keeps them until you run `/reload-plugins` in it.

## Install

The hooks need Claude Code 2.1.335 or later and `node` on your `PATH`. To install them, press the (i) button at the top of the panel, then **Install**, or send this in a Claude Code chat:

```text
/plugin install openspec-timing --marketplace arigalil/orca-openspec-logbook
```

Then run `/reload-plugins`, or start a new session.

The About page looks for the hooks in Claude Code's default folder, `~/.claude`. If you set `CLAUDE_CONFIG_DIR` in your shell, use the commands here in place of its buttons.

## Update

Claude Code doesn't update the plugin by itself, unless you turn on auto-update for the `openspec-logbook` marketplace in `/plugin`. The panel's About page tells you when it is outdated and has a button that updates it. To update it from a terminal instead, refresh the marketplace first, then start a new session:

```sh
claude plugin marketplace update openspec-logbook
claude plugin update openspec-timing@openspec-logbook
```

## What the log holds

The log records the phases (explore, propose, apply, verify, archive), the artifacts written and the tasks ticked, with each step's working time and tokens. Where you start a turn with a command, such as `/code-review`, the log also records the command's name, and it marks the turns that a background job's end started. That name is all it holds of what you type: never what follows it, nor the text of any other prompt.

The panel prices the tokens at the API's list prices for the models in [`rates.ts`](../src/shared/openspec/rates.ts). That is an estimate, not a bill.

The hooks log every project that has an `openspec/changes/` folder and write nothing in the others. Commit each change's `timing.jsonl` along with the change. Archiving moves the log with it and ends it, so one prompt can archive a change and commit it. The hooks keep their own files in `openspec/.local/timing/`, which Git ignores.

## Which change a chat's time goes to

Each chat's time and cost go to its own change: the one it last named in an OpenSpec command, created or edited. When it goes on to another change, the time up to there stays with the first. So several chats can work in one folder at once, and a chat that works on no change isn't logged.

What a chat explores before it has a change waits, for up to 30 days, for the change that it goes on to. A chat that you start with `/clear` takes over nothing: neither the change nor the time that was still waiting for one.

## Goals

The same Claude Code plugin asks Claude for a change's goal. When Claude runs `openspec instructions proposal`, as OpenSpec's skills do before they write a proposal, the plugin tells it to set `goal` in the change's `.openspec.yaml` as well. That is the only thing it tells Claude, and it edits no change itself.

For another agent, or for Claude without the plugin, add this rule to the project's `openspec/config.yaml`. OpenSpec then gives it to every agent that asks how to write a proposal:

```yaml
rules:
  proposal:
    - >-
      When you write this proposal, also set `goal` in the change's `.openspec.yaml`:
      one sentence of at most 80 characters, in double quotes, that says what the
      change does, not the problem it solves. Leave a goal that still fits as it is, and
      update it when the proposal's scope changes.
```

You can also write a goal yourself, in that file or as you make the change: `openspec new change <name> --goal "<goal>"`. In the file, put it in quotes: without them, a colon in it is an error for OpenSpec, and a `#` after a space cuts it off. The panel shows at most 300 characters of a goal.

## Hooks that you copied by hand

If you copied the hooks into a project by hand before there was a plugin, your copy goes on logging there and the plugin stays out of its way. To switch, remove the entries that run `openspec-timing.mjs` from the project's `.claude/settings.json`, then delete `openspec-timing.mjs` and `openspec-transcript.mjs` from its `.claude/hooks/`. The logs stay.
