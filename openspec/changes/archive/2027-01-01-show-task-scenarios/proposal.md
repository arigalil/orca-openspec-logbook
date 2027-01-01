# Proposal

## Why

A change's tasks name the spec scenarios they cover by ID, 22 random letters and digits each, which take up about a fifth of such a task's text and mean nothing to a reader. What they stand for is in spec files that the panel doesn't show, so nobody can tell from a task in the panel what it has to prove.

## What Changes

- **An expanded task shows its scenarios.** Under its text stand the scenarios that it names, each under the title of its requirement, in the order in which the task names them.
- **Each scenario opens to its steps.** Its row shows its title and starts closed. A press shows its GIVEN, WHEN and THEN lines, with these words in yellow. The panel remembers which ones the person opened, like their other choices.
- **IDs disappear from the tasks' texts**, in the Tasks, Spent and Events views alike. Parentheses and sentences that hold nothing else go with them, and an ID inside a sentence gives way to its scenario's title.
- **The names of what shows under a task stand out in its text.** Where the text quotes a scenario's title, it is yellow, as the keywords of its steps are. The name of its requirement is a little bolder.
- **The scenarios come from the specs.** An ID is looked up in the change's own specs first, which word the scenario as the change leaves it, and then in the project's main specs. An ID that is in neither stays in the text.
- **Any form of ID works.** What stands in brackets at the start of a scenario's title counts as its ID, such as `[PAGE-003]`. A project without IDs sees no difference.
- **Long lists stay within Orca's limits.** Where a task names more scenarios than fit, a line under them counts the others.
- **Some sample tasks name scenarios**, so the rows show without a worktree too.

Not covered:

- The Specs view of a change's page, which still says "Specs will show here." It needs a design of its own, and can use the same parser.
- Showing or copying an ID, and whether a test covers a scenario.
- IDs of whole requirements. This project has none.
- IDs in a bulleted list under a task, as the panel doesn't show such lists. 120 IDs in 12 archived changes stand only there.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-page`: a task's details show its scenarios under its text, and a page that follows its change keeps the opened ones open. New requirements for the scenarios' rows, for opening and remembering them, for the IDs and the names in a task's text, for reading the scenarios, and for those that don't fit.
- `panel-data`: new requirements for which scenarios a task names, what is read for them, how long one may be, and the sample changes' scenarios.

## Impact

- **Worker:** a new request, `openspec.scenarios`, which reads one change's spec files and, for IDs that they lack, the main specs. It still reads nothing outside the `openspec` folder, and needs no new capability, so an update asks nobody for approval.
- **Panel:** a parser for spec files in `src/shared/openspec/`; the reads, the remembered choices and the samples in `src/entities/change/`; the tasks' rows and their room in `src/widgets/changes/`; the yellow keywords and the names that stand out in `src/shared/ui/`.
- **Saved choices:** those of earlier versions stay as they are.
- **Docs:** `README.md`, `docs/manual.md` and `CLAUDE.md`, and a changeset for a minor release. No picture changes.
