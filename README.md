# OpenSpec Logbook

[![CI](https://github.com/arigalil/orca-openspec-logbook/actions/workflows/ci.yml/badge.svg)](https://github.com/arigalil/orca-openspec-logbook/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/arigalil/orca-openspec-logbook)](https://github.com/arigalil/orca-openspec-logbook/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

An [Orca](https://github.com/stablyai/orca) plugin that follows [OpenSpec](https://github.com/Fission-AI/OpenSpec) work in Orca's right sidebar: what each change is for, how far along it is, and how much agent time and cost it took.

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/cover-light.png">
  <img src="images/manual/cover-dark.png" width="840" alt="The panel twice: the active changes with their costs, beside the page of one change with its goal, its progress from proposal to tasks, and its tasks in groups, with the plugin's icon, a book with a tick, in front">
</picture>
</p>

- **[Compare your changes](#compare-your-changes)** by progress, working time or cost.
- **[Look back at the archive](#look-back-at-the-archive)**, month by month.
- **[Follow one change](#follow-one-change)** from its proposal to its last task.
- **[See where time and money went](#see-where-time-and-money-went)**, by phase and task.
- **[Review the proposal and design](#review-the-proposal-and-design)** without leaving the panel.
- **[Keep an eye on your sessions](#keep-an-eye-on-your-sessions)**: which agent is working, and which one needs you.

## Install

You need Orca 1.4.260 or later and a worktree with an `openspec/` folder, as the OpenSpec CLI 2.x writes it.

On [the plugin's page](https://orca.dev/plugins/arigalil/orca-openspec-logbook) in Orca's directory, press **Open in Orca**, then **Install** in Orca. If you haven't added Orca's community catalog yet, Orca asks to add it first.

Or install it from its Git URL: in Orca, open **Settings → Plugins → Add plugin → From a Git URL…** and paste this URL:

```text
https://github.com/arigalil/orca-openspec-logbook
```

Add `#v<version>` to the URL to pin a [release](https://github.com/arigalil/orca-openspec-logbook/releases). From a terminal, `orca plugin install arigalil/orca-openspec-logbook` does the same (on Linux, Orca's command is `orca-ide`).

> [!IMPORTANT]
> Orca then shows what the plugin can access (see [Permissions](#permissions)). It runs only once you approve it.

Open the panel from its icon (book) in the right sidebar's activity bar.

To update, press the (i) button at the top of the panel, then the plugin's **Update** button. From a terminal, `orca plugin update arigalil.openspec-logbook` does the same. An update moves you to the latest release, also when you pinned one in the URL. If the new version asks for more access, Orca keeps the one you have until you review the update in **Settings → Plugins**.

## Using the panel

The panel shows the changes of the worktree you have focused in Orca, and keeps itself up to date. The numbers in each picture are those of the list under it. The [manual](docs/manual.md) has the details. The **Specs** tab is a placeholder for now.

> [!NOTE]
> Times, costs and which change a session is on come from the [timing hook](#time-and-cost), a separate install: press the (i) button, then **Install**. Everything else works without it.

### Compare your changes

Which changes are done, and which took the most?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/active-light.png">
  <img src="images/manual/active-dark.png" width="350" alt="The Active tab with costs: a row for each change with its tasks, cost and bar, and one row expanded to its goal">
</picture>
</p>

1. Press **Tasks**, **Busy** or **Cost** to choose what the rows show: progress, the agent's working time, or its cost.
2. What a full bar stands for, here the highest cost.
3. A yellow circle means that an open session is on the change.
4. Expand a row for the change's goal and creation day.
5. Press the button at a row's end to open the change's page.

[More details](docs/manual.md#compare-your-changes)

### Look back at the archive

What got finished, when, and what did it take?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/archive-light.png">
  <img src="images/manual/archive-dark.png" width="350" alt="The Archived tab with busy times: a month's totals over its changes, one of them expanded to its goal and days open">
</picture>
</p>

1. Press **Busy** or **Cost** to compare the archived changes.
2. Each month adds up the time and cost of its changes.
3. Expand a row to see how many days the change stayed open.

[More details](docs/manual.md#look-back-at-the-archive)

### Follow one change

How far along is it, and what comes next?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/change-light.png">
  <img src="images/manual/change-dark.png" width="350" alt="A change's page on its tasks: its goal, its progress in four parts, and its tasks in groups with the time of each">
</picture>
</p>

1. Its goal, the day it was created and how many of its artifacts are done.
2. Its progress, in four parts: proposal, specs, design and tasks.
3. Switch between its tasks, its log and its artifacts.
4. Its tasks, grouped as in `tasks.md`. The group with the next task is open.
5. Press **+** to read a task in full.

[More details](docs/manual.md#follow-one-change)

### Check a task against your specs

What does this task have to get right?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/scenarios-light.png">
  <img src="images/manual/scenarios-dark.png" width="350" alt="A task in full on a change's page, and under its text the title of a requirement and two of its scenarios, one of them open to its steps">
</picture>
</p>

1. A task in full, once you pressed its **+**.
2. The requirement that the scenarios under it belong to.
3. The scenarios that the task names. Open one to read its steps.

For this, your scenarios need IDs, such as `[PAGE-1]`, and your tasks have to name them. OpenSpec does neither by itself, but [three rules](docs/manual.md#give-your-scenarios-ids) have your agent do both.

[More details](docs/manual.md#the-scenarios-a-task-names)

### See where time and money went

Which phase or task was the expensive one?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/spent-light.png">
  <img src="images/manual/spent-dark.png" width="350" alt="The Spent view of a change's log: the cost of each phase and of the tasks in it, then rows for models, tokens and wall time">
</picture>
</p>

1. Press **Log**.
2. **Spent** shows first.
3. Press **Busy** for times or **Cost** for costs.
4. Open a phase for its artifacts and tasks. A bar shows the share of the whole change.
5. The models, tokens and wall time of the whole change.

[More details](docs/manual.md#see-where-time-and-money-went)

### See what happened

What did the agent do, and in what order?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/events-light.png">
  <img src="images/manual/events-dark.png" width="350" alt="The Events view of a change's log: ticked tasks, phases, documents and prompts, the latest first, each with its time">
</picture>
</p>

1. Press **Log**, then **Events**. The latest event comes first.
2. The time since the log's first line.
3. A command that you typed, and above it the phase it started.

[More details](docs/manual.md#see-what-happened)

### Review the proposal and design

Is this the change you asked for?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/documents-light.png">
  <img src="images/manual/documents-dark.png" width="350" alt="The Proposal view of a change: its sections, open, and a row for each capability that says whether it is new or modified">
</picture>
</p>

1. Press **Artifacts**.
2. Collapse or open all sections.
3. Choose the proposal or the design.
4. Open the file in an editor tab of Orca.
5. Each capability says whether it is new or modified.

[More details](docs/manual.md#review-the-proposal-and-design)

### Keep an eye on your sessions

Which agent is working, and which one waits for you?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/sessions-light.png">
  <img src="images/manual/sessions-dark.png" width="350" alt="The Sessions footer: three open sessions, one that needs you, one working and one idle, and an earlier one below">
</picture>
</p>

1. One circle for each open session: pulsing yellow while it works, blinking yellow when it needs you, gray when it is idle.
2. Each session says how it is doing.
3. Press this button to show the session in Orca.
4. The changes that the session worked on, each with a button that opens its page.
5. **Earlier** lists closed sessions that worked on a change.

[More details](docs/manual.md#keep-an-eye-on-your-sessions)

### Update the plugin and its hook

Are you on the latest version?

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/about-light.png">
  <img src="images/manual/about-dark.png" width="350" alt="The About page: the plugin and the timing hook, each with its version, a newer one, the command and an Update button">
</picture>
</p>

1. Press the (i) button. It gets a yellow frame when a newer release is out.
2. The exact command that the button under it runs.
3. Press **Update** to update the plugin.
4. The [timing hook](#time-and-cost) has a button of its own, which installs it the first time.

[More details](docs/manual.md#update-the-plugin-and-its-hook)

## Time and cost

The busy times and costs come from `timing.jsonl`, a log in each change's folder. Claude Code hooks write it: a plugin of their own, `openspec-timing`, which needs Claude Code 2.1.335 or later and `node` on your `PATH`. To install it, press the (i) button at the top of the panel, then **Install**, or send this in a Claude Code chat:

```text
/plugin install openspec-timing --marketplace arigalil/orca-openspec-logbook
```

Then run `/reload-plugins`, or start a new session. Commit each change's `timing.jsonl` along with the change.

The costs are the API's list prices for the tokens used: an estimate, not a bill. Of what you type, the log holds only the names of commands, such as `/code-review`.

[The timing hook](docs/timing-hook.md) says how to update it, what it logs and which change a chat's time goes to.

## Goals

A change's goal is one sentence that says what the change does. The timing hook's plugin has Claude write it, and [a rule for your project](docs/timing-hook.md#goals) has other agents do so too.

## Permissions

The plugin's worker runs with your account's access, so Orca asks you to approve the plugin first. It asks for:

- `workspace:read`, to find the worktree you have focused.
- `workspace:write`, to show a session in Orca or open a proposal or design in an editor tab, when you press the button for it.
- `agent:read`, to list the open sessions and hear how they are doing.
- `history:read`, to list the closed ones.

In your projects, it reads only the `openspec/` folder of the worktree you have focused. It installs or updates something only when you press a button for it, and it collects no data. [The full account](docs/permissions.md) names every command it runs and the one request it sends.

## Develop

The panel is written in TSX and the worker in TypeScript. Orca transpiles them when it loads them, so there's no build step: edit, save, and the plugin reloads. `pnpm install` installs only the development tools pinned in `package.json` (TypeScript, Biome and Changesets). None of them ships with the plugin.

```sh
pnpm install
pnpm run types        # Orca's typings into .orca/types/ (run first)
pnpm run dev          # load into Orca and reload on save; the About page then switches to sample changes and a component gallery
pnpm run typecheck    # tsc
pnpm run lint         # Biome (lint:fix applies its fixes)
pnpm test             # *.test.ts(x) with orca/testing
pnpm run check        # render the panel in the states of src/panel.check.ts and report errors
pnpm run validate     # Orca's manifest checks
```

The first load asks you to approve the plugin, as an install does. Orca installs a development folder as `local.openspec-logbook`. Use `orca plugin logs local.openspec-logbook` for the worker's logs and `orca plugin shot local.openspec-logbook` for a PNG of the panel.

[`CLAUDE.md`](CLAUDE.md) describes the architecture, the tests and Orca's limits. The plugin is planned spec-first with OpenSpec: the current behavior is in [`openspec/specs/`](openspec/specs), and each change's proposal, design and tasks are in [`openspec/changes/archive/`](openspec/changes/archive).

## Release

Versions and [`CHANGELOG.md`](CHANGELOG.md) come from [Changesets](https://changesets.dev). In a pull request whose change belongs in the changelog, add a changeset with `pnpm changeset`. On `main`, the Release workflow gathers the changesets into a "Version Packages" pull request, which bumps `package.json`, `orca-plugin.json` and the Claude Code plugin's `plugin.json`. Merging it tags `v<version>` and creates a GitHub Release. CI lints, type-checks, tests and validates each pull request with Orca's Linux build.

Orca names the publisher after where the plugin is installed from: the repository owner for a Git URL, or `local` for a folder. See [Writing an Orca plugin](https://github.com/stablyai/orca/blob/main/docs/reference/plugin-authoring.md).

## License

[MIT](LICENSE). The book in the plugin's icon follows the outline of [Lucide](https://lucide.dev)'s `book`, under the ISC license, whose text is in [`images/icon.svg`](images/icon.svg).
