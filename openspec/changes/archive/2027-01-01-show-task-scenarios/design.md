# Design

## Context

See `proposal.md` for the motivation. What shapes the approach:

- **Tasks name scenarios by ID.** Of the 864 tasks in the 61 archived changes, 334 do: 4 scenarios at the median and 166 at most, of 2 requirements at the median and 55 at most. Of these 2,084 mentions, 2,057 are of scenarios in the change's own specs, 24 of ones in the main specs alone and 3 of none.
- **The worker reads no spec file today.** It only sees that a change has some, for the artifact's status. The panel has the text of every task, in `change.taskGroups`.
- **Three views show a task's text:** Tasks, whole or as a first line, and Spent and Events as a first line. All three get it from `taskLine()` and `taskText()` in `src/widgets/changes/details.tsx`.
- **There is a way to read what one view shows.** `viewReads()` in `src/entities/change/view-reads.ts` reads it only while the view shows, one read at a time, and again for a change modified since, on Refresh and after a failure. The documents and the events use it.
- **Orca refuses a layout over 5,000 nodes.** The Tasks view counts each task with the most that it may take after one press on it (`taskNodes()`, `rowsThatFit()`), so that no press takes away the row it is on.

## Goals / Non-Goals

**Goals:**

- The panel gets no more of the specs than a change's tasks name.
- Nothing is read for a change whose tasks have no word in brackets, and a read that finds nothing new draws nothing.
- In no archived change do scenarios that nobody opened push a task out of the list.
- The parser of a spec knows nothing of tasks, so a Specs view can use it.

**Non-Goals:**

- Following a main spec that changes while no file of the change does.
- Telling an ID by its form. Only a spec says what is one.

## Decisions

### The worker looks the scenarios up, in a request of its own

`openspec.scenarios` takes `{ key }` and answers:

```ts
/** A scenario that a change's tasks name. `text` is what its spec says under its title. */
type NamedScenario = {
  id: string
  capability: string
  requirement: string
  title: string
  text: string
}
type ScenariosAnswer =
  | { kind: 'scenarios'; scenarios: NamedScenario[] }
  | Exclude<ChangesAnswer, { kind: 'changes' }>
```

`readScenarios()` in `src/openspec-reader/scan.ts` makes it:

1. It finds the folder with `changeFolder()`, as the other requests with a key do. A key that names no change gives an empty list.
2. It takes the words in brackets from the tasks of `tasks.md`, as `parseTasks()` gives them. Without any, it reads nothing more.
3. It looks them up in the change's own specs, and only those still missing in `openspec/specs`. Of two scenarios with one ID, the first counts, by the files' paths.

A spec is what OpenSpec takes for one: a `spec.md` in a capability's folder, at any depth, outside folders whose names start with a dot. No link is followed.

The scenarios come in the order in which the tasks first name them, each text cut after 10,000 characters, up to `ANSWER_LIMIT`. Those past it are left out, so to the panel no spec has them. The worker remembers nothing between two requests: reading and parsing this repository's main specs (439 kB) takes about 7 ms, and the largest change's own (126 kB) under 2 ms.

*Alternatives:*

- The scenarios on every `Change`. 100 archived changes would carry them for rows that one page shows.
- The spec files' texts, as `openspec.document` sends a proposal's, for the panel to look in. The largest change has twice what a document may have, and the main specs seven times that.

### A parser for specs

`parseSpec()` in the new `src/shared/openspec/spec.ts` splits a spec with `splitAt()`, at its `##`, `###` and `####` headings, into requirements with their scenarios: ID, title and text. `splitAt()` leaves headings in code blocks alone, and comments go before it, as in a proposal (`parseSections()`). As the split goes through all `##` sections, one function takes a main spec and a change's delta alike. A trial of it found all 1,111 scenarios of the main specs and all 2,736 of the archive, each with its ID.

The panel parses a scenario's text with `parseBlocks()`, the first time a row needs it, and keeps the result with the scenario.

`parseSections()` puts the address of a link that the file names elsewhere, `[name]: address`, in place, so that each part has its own. The headings of requirements and scenarios keep such a link as it is written. What they say shows as a title, which has no links, and a spec may link its IDs to an issue tracker in this way.

### The first word in brackets is the ID

An ID is the word in brackets at the start of a scenario's title. It has no space in it, so a title such as "[Happy path] Signing in" stays whole. In a task's text, each such word counts, but not a link's, `[text](address)`. `idsIn()` in the new `src/shared/openspec/scenario-ids.ts` finds them, for the worker and the panel alike.

*Alternative:* only 22 letters and digits, as this project has them. Other projects' IDs would do nothing, and nobody would learn why.

### IDs leave the text by three rules

`withoutIds()`, beside `idsIn()`, takes a task's text and the titles of the scenarios found, by ID:

1. In parentheses that hold nothing but a list of IDs, those found go, and the parentheses too once they are empty.
2. A sentence that is a list of found IDs, with "Covers" or "Also covers" before it or alone, goes whole, and so does such a part after a semicolon. The text's first sentence stays, as it is the task's name: without "Add parser [PAGE-1]", nobody would know the task.
3. Any other ID found becomes its scenario's title, in quotes.

Signs, "and" and "or" make a list. No words but these, "covers" and "also covers" ever go: any other, as in "([PAGE-1] replaces [PAGE-2])" or "Don't test [PAGE-1].", may say what to do with the scenario.

Where a sentence starts is a guess, and a wrong one should cost a title too many, not a part of the text:

- A full stop ends a sentence, but not that of a shortened word, as in "e.g. [PAGE-1]".
- A line break does so only before a capital letter. In a task that is wrapped at some width, an ID that starts a line goes on with the line above.

Where the rules leave nothing, the third one alone applies. The rest of the text, its blank lines too, stays as it is. All of it comes after the backticks are stripped, and before the first line is taken and a long text is cut.

In a trial on the 334 archived tasks, 327 lost their IDs without a trace. Six got a title, as in `("Three phases"; change-list)`, and one kept three IDs that no spec has. No text reads as broken, and at the median they got a quarter shorter.

*Alternatives:*

- Muted or shortened IDs. The person decided against any.
- Every ID out and nothing else. That leaves "()" and "Covers , ." behind.
- A title for every ID. The rows under the text say them already.
- Any sentence with at most two words beside its IDs, as the second rule was at first. "Don't test [PAGE-1]." went with it. In the archive, both take the same words.

### Names in an open task's text stand out

The names of what shows under an open task stand out where a line of its text has them in quotes, so the text points to the rows under it:

- **A scenario's title is yellow,** in medium weight and with the quotes around it, as the keywords of its steps are. So yellow marks what belongs to a scenario. The quotes stay, so that the color is not the only sign.
- **A requirement's name is in medium weight alone.** Of the 334 archived tasks that name a scenario, 226 quote 551 such names, and 410 of these are requirements'. In one color, the titles wouldn't stand apart from them, and a text that quotes 20 names, the most in the archive, would be mostly yellow.

Both had only the medium weight at first. The person asked for a title to stand out more, and chose this after seeing it beside the alternatives. A name that is both, as "Costs at the end of rows" in the main specs, is drawn as a title.

`treeNode()` takes the names along with a text that it wraps, each with its tone, and splits each line at those that stand between two quotes, straight ones or those of another script. A task's first line, all that shows while its details are hidden, stays as it is, in all three views, as nothing shows under it.

Each name takes 3 nodes: its text, the string in it and the string after it. `taskNodes()` counts them, and in a text with more than 100 names none stands out, as the names alone could otherwise fill a layout.

*Alternatives:*

- Yellow for both kinds: see above.
- Brackets in place of the quotes, in yellow or not, which the person proposed beside a color. They would replace marks that the task's author wrote, and look like an ID that no spec has, which stays in brackets. Without a color, they stand out little more than the weight alone.
- An underline, which the person asked for. Orca's text has none, and its links are only colored.
- The accent tone. The name would look like a link, but do nothing when pressed.
- Only the titles that the panel puts in place of an ID. Six of the 334 tasks have one.

### Read while a view with tasks shows

The new `src/entities/change/scenarios.ts` uses `viewReads()` as `events.ts` does, by the change's key, for its last-modified time and the number of its specs. That time is the one of its newest file, so it stays as it was when an older spec is deleted. The worker counts the specs in the list of files that it has of each change anyway, and the panel gets their number as `specFiles`. The Tasks, Spent and Events views note it as they draw, for a change with a word in brackets in a task's text. That is more than an open task needs, for two reasons: the IDs leave the first lines too, and the count of what fits has to know the scenarios of a task whose details are hidden, as the next press may show them.

`open()` in `src/app/navigation.ts` also reads them at once, where the page opens on one of these views. Other views wait for the next heartbeat, up to a second later. Here a text gets shorter once its IDs go, and what is under it moves up, so this should be over before the person presses anything.

*Alternative:* a read with the press that shows a task's details. The rows would then come late, and could turn out not to fit.

### The rows under a task

```
* 1.4 Start the header with the changes      [-]    the task, a leaf
  button. Verify with tests for ...
  What a full bar stands for                        a muted line
  v Over costs                                      a branch, open
  |   . GIVEN the archived changes cost ...         prose()
  > Following the choice                            a branch, collapsed
  When the list header shows
  > No list
```

`taskScenarios()` in the new `src/widgets/changes/task-scenarios.tsx` gives these rows, and `taskNode()` adds them after the task's own.

- **The task stays a leaf** with its mark and its details button. As a branch it would have a chevron in place of the mark.
- **A requirement is a heading, not a branch.** A branch would take one more press, and another step to the right that a step's text can't spare in a panel 220px wide.
- **A scenario is drawn as a design's decision is:** a branch in medium weight, its title whole, collapsed at first. With four scenarios at the median, steps that all showed at once would bury the next task. Unlike a decision, an open one ends without a divider, as its steps are only a few lines.
- **A step's keyword is yellow,** Orca's warning tone, and semibold as all bold text, so that the steps of an open scenario stand apart. The person chose it over the accent, a dark green in their theme, and over a color for each word, after seeing both. A keyword is the bold text that a step starts with, whatever it says, as another project may write its own in another language. In this repository each step of all scenarios, some 3,900, starts with GIVEN, WHEN, THEN or AND. `prose()` takes the tone as `keywordTone`, so the items of a proposal and a design stay as they are. A bold "BREAKING" keeps its red in a step too, so that the word looks the same everywhere.
- **Neither the capability nor the kind of the delta shows.** No archived task names two requirements of one title. The answer has the capability to keep two such apart.

Until the first answer, `mutedLine()` says "Reading the scenarios…" there, and after a failed read what went wrong.

*Alternative:* the scenarios in one flat list, without their requirements. 110 titles in the main specs belong to more than one scenario, "A failed read" to ten, so a title alone often says too little.

### Opened scenarios are remembered by task

`ChangeMemory` gets `scenarios?: readonly string[]`, with an entry for each open one: the task's place, `<n>:<i>`, as `tasks` has it, and the ID. A press then changes the height of one row alone, which the count of what fits relies on.

*Alternative:* by ID alone. A press would open the scenario under every task that names it.

### Room in the layout

- `taskNodes()` counts a task's scenarios with it: the rows that show while its details do, and in `most`, whether they show or not, all that may ever be under it, with every scenario open. `rowsThatFit()` draws a row only where its `most` fits, so that no press takes away the row it is on, and this holds only for a `most` that no press changes. With what one more press may add instead, a task near the end of the room would vanish as its first scenario opens, since the second could then grow too.
- The rows under one task take at most 1,500 nodes. `rowsThatFit()` shares them out as it does a tree's, and `leftOut()` counts the others. A requirement's title counts with the first scenario under it. A collapsed scenario takes 6 nodes, so about 200 fit. The largest task in the archive, which names 166, counts for 1,382. `rowNodes()` gets a kind of its own for these rows and one for such a title's line: with fewer elements than other rows, they leave less of a layout's size to their words.
- That leaves room for the rest of the task. Beside the longest usual footer, a page has 2,739 nodes for its rows, and a task's text takes 940 at most, 300 of them for its names.
- A scenario whose steps would take more than 400 nodes is drawn by one `Markdown`, as a document of many parts is. The largest in the main specs takes 62.

The 61 archived changes, each drawn with these counts, every group open, every task's details hidden and the longest usual footer, show all of their 864 tasks. With the details of the largest task shown, all of its 166 scenarios do too.

### The sample changes

Some tasks of the sample change `add-data-worker` get IDs of a short form, such as `[READ-1]`, and the new `sample-scenarios.ts` holds what they stand for, as `sample-events.ts` does for the events. The pictures that show this change's tasks have every task's details hidden, and without the IDs the first lines read as they do now, so none has to be made again.

## Risks / Trade-offs

- [The IDs show for a moment as a page opens] → `open()` reads the scenarios at once. A page that the panel itself opens on gets them with the first heartbeat after its change was read, within a second.
- [A main spec that changes while no file of the change does isn't noticed, as when another change is archived] → Refresh reads it, and so does the next line of the change's timing log. 99% of the archive's mentions are of scenarios in the change's own specs, which do count.
- [Words in brackets that are no IDs, such as `[x]`] → They stay in the text, and cost a look through the main specs at most.
- [The three rules could leave an odd sentence in another project's tasks] → They touch only IDs that a spec has, and take no words but "covers", "also covers" and what joins a list. Everywhere else the title in quotes still reads as a name.
- [Nobody can take an ID from the panel any more, to look for its test] → The person's decision. The change's files have them.
- [One more request for each page whose tasks name scenarios, again with each line of the timing log] → The worker reads the change's own specs in under 2 ms, and the main ones only for an ID that those lack. An equal answer draws nothing.

## Migration Plan

- No new capability, so an update asks for no approval.
- Memory saved before has no `scenarios`, so every scenario starts collapsed. An older version drops the field with its next write.
- Rollback: the release before this one.
