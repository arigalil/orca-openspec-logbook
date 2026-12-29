# Design

## Context

See proposal.md for the why. What shapes the approach:

- `images/panel.png` is composed by hand: a page of HTML places Orca's shots in columns with numbers and captions, and headless Chrome draws it. Nothing in the repo holds that page or says how it is made.
- `orca plugin shot . --scenario "<name>"` takes a picture of a named state of `src/panel.check.ts`. It touches nothing in the person's live panel and needs no approval, but:
  - Orca's window has to be hidden (Cmd+H), and the person works in a terminal of that window;
  - images in the panel show as placeholders: the yellow dot of a working session, a proposal's bullets and the plugin's icon on the About page;
  - two shots taken at the same moment can swap their pictures, and only the answer's `width` and `theme` tell (seen with Orca 1.4.326);
  - a panel 350px wide gives a picture 383px wide, 1.095 times as much. That is one half step of Electron's zoom, 1.2^0.5, so the picture grows with Orca's zoom (tried since: see "Sharp shots, by Orca's zoom").
- The sample changes are dated from the day they load, and the panel shows when it loaded them ("loaded 17:24"). So two shots of one state differ from day to day.
- Orca refuses a plugin folder of more than 2,000 files and folders or 50 MiB, and the repo's root is that folder.
- The README's heading "Time and cost" is the target of `claude-plugin/.claude-plugin/plugin.json`'s homepage. Nothing else links to a heading of it, and no test reads its text.

## Goals / Non-Goals

**Goals:**
- A reader learns one thing per section, on a phone too.
- A change to the panel redoes the pictures it touches with one command, and no others.
- Every fact of today's README is still in the README or in `docs/`.

**Non-Goals:**
- Pictures that are the same to the pixel on each run.
- A check that finds pictures that no longer match the panel.

## Decisions

### What stays in the README, and what moves

| README now | Stays | Moves to |
|---|---|---|
| Features | One picture, highlights, eight sections | `docs/manual.md`, with the same eight headings |
| Install | All of it, before the manual | – |
| Time and cost | What the hook does, how to install it, "an estimate, not a bill" | `docs/timing-hook.md` |
| Goals | One sentence with a link | `docs/timing-hook.md` |
| Permissions | The four capabilities, a sentence each, and "It collects no data" | `docs/permissions.md` |
| Develop, Release, License | All of it | – |

The README ends up at about 1,200 to 1,500 words, from 3,400. Behavior that has no section of its own, such as how often the panel re-reads the changes and what it remembers for each worktree, goes to `docs/manual.md` under "How the panel behaves". So does the workspace's note.

Alternatives:
- Everything in the README: one file to keep current, but as long as today's. The person chose the folder.
- GitHub's wiki, which its docs suggest for long texts: it isn't in the repo, so a pull request couldn't change it along with the panel.

### One pattern for each section

```markdown
### See where time and money went

<one sentence: the question that the view answers>

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="images/manual/spent-light.png">
  <img src="images/manual/spent-dark.png" width="350" alt="<one sentence of 40 to 150 characters>">
</picture>
</p>

1. Press **Log**, then **Spent**.
2. ...

[More about this view](docs/manual.md#see-where-time-and-money-went)
```

There is one numbered list, and its numbers are those on the picture. So a step and what it points at are the same thing, and the list still reads as steps where pictures don't show. The numbers go from top to bottom in the picture and start at 1 in each section.

The paragraph around the picture is for GitHub: without it, the list starts right at the picture's edge.

The list comes under the picture. Beside it, with `align="right"`, it would save height on a wide screen, but on a phone it would leave a column a few words wide, or none.

### The nine pictures

| Picture | Section | View | What its numbers name |
|---|---|---|---|
| `overview` | The top of the README | Active tab with the Sessions footer | No numbers |
| `active` | Compare your changes | Active tab, costs, one change expanded | Tasks, Busy and Cost; what a full bar stands for; a session's circle; the goal; the button that opens the page |
| `archive` | Look back at the archive | Archived tab, busy times, one change expanded | Busy; a month's sums; how many days a change stayed open |
| `change` | Follow one change | `show-change-time`, Tasks | Its goal; the four parts of its progress; Tasks, Log and Artifacts; an open group; the button that shows a task in full |
| `spent` | See where time and money went | `show-change-time`, Spent, costs | Log; Spent; Busy and Cost; an open phase; Models, Tokens and Wall time |
| `events` | See what happened | `show-change-time`, Events | Events; the time since the log's first line; a command that started a turn |
| `documents` | Review the proposal and design | `add-data-worker`, Proposal | Artifacts; the button that folds the sections; Proposal and Design; the button that opens the file; a capability |
| `sessions` | Keep an eye on your sessions | The footer alone, open | The circles in its heading; a session that needs you; the button that shows it in Orca; its change; Earlier |
| `about` | Update the plugin and its hook | About page, both outdated | The (i) button; the command that Update runs; the plugin's Update; the hook's part |

Each is cropped to the part its section is about, so a change to one part of the panel touches few of them.

### Numbers in the picture, words outside it

A number is a circle of 16px, with a thin box around what it names where that is more than one element. There are at most five in a picture, and no other text. Reworded text then needs no new picture, can be searched, and stays readable at any width.

The numbers are `#58a6ff` with dark digits in the dark pictures, as today, and `#0969da` with white digits in the light ones: 7.5 to 1 and 5.2 to 1 between the circle and its digit.

Alternatives:
- Captions in the picture, as today: they shrink with it, and each correction redoes it.
- Numbers alone, without boxes: enough for a button, but not for "the four parts of the line".

### Light and dark, by the reader's theme

`<picture>` with `prefers-color-scheme` shows the light version to readers with a light theme, and the dark one to all others, also where `<picture>` isn't supported. The command takes both anyway.

Alternative: one theme. Half the files, but readers with the other theme get a dark block on a white page, or the other way round.

### `pnpm run pictures` makes them

`scripts/pictures.mjs` holds a list: for each picture its scenario, its crop, its numbers and boxes, and the images to put over placeholders, all in the panel's own pixels. `pnpm run pictures <name>…` makes those, in both themes, and without a name it makes them all. For each it:

1. takes the shot with `orca plugin shot . --scenario … --width 350 --theme … --out … --json`, one at a time, once no other `orca plugin shot` runs, as another session's could swap with it;
2. takes it again where the answer's theme isn't the one asked for, and stops where it holds errors, isn't settled, or is too low for the crop;
3. draws the crop, the images, the boxes and the numbers in headless Chrome, as `images/icon.png` is made, and writes `images/manual/<name>-<theme>.png`;
4. says how large it is, and fails at the end where one is over 250 KB, the limit in GitHub's own guide for screenshots.

Where Orca refuses a shot as its window shows, it asks once to hide it (Cmd+H) and tries again each second, for up to five minutes. The scenarios are in `src/panel.check.ts` under names that start with "readme, ", so `pnpm run check` draws them too, and says when one breaks.

The positions are found by hand, as a shot is only a picture and doesn't say where an element is.

Alternatives:
- Keep composing by hand: no script to keep, but it is what cost 23 versions of one picture.
- Playwright, or a tool such as shot-scraper: they take pictures of web pages, and only Orca draws this panel.
- In CI, failing where a picture is out of date: Orca's shots need its desktop app, and the dates in the samples would make each run differ.

### Images go back over their placeholders

Orca draws a placeholder in a shot of a scenario for each image: a bar as wide as the image and 9/16 of that high, in the middle of the image's place, or at its top where the place is taller. Measured in the panel's own pixels:

| Image | Its size | Its placeholder | Dark | Light |
|---|---|---|---|---|
| A working session's dot | 9 × 9 | 9 × 5 | `#0e1116` on `#020409` | `#ffffff` on `#f6f8fa` |
| A bullet of a proposal | 7 × 7 | 7 × 4 | the same | the same |
| The plugin's icon | 48 × 48 | 48 × 27, at its top | the same | the same |

A round dot doesn't cover the bar's ends, so the script first lays a piece of the panel's empty margin over the place, then the image itself, from its file in the repo. The panel's colors are those of the person's theme in Orca, so taking them from the shot holds for another theme too.

### Sharp shots, by Orca's zoom

Tried with Orca 1.4.326: a shot is as many times larger than the panel as Orca's UI zoom says, and has that much more detail. A panel 350px wide gives 383px at 110% and 726px at 207%. The screen's own two pixels for each point don't count.

But a shot is also cut off at the height of Orca's window, 1,072px here, whatever `--height` says. At 207% that leaves room for 516px of the panel, and seven of the nine pictures reach lower than that. So the zoom to use is the largest at which all fit:

| UI zoom | Pixels for each of the panel's | Room, in the panel's pixels | Too tall |
|---|---|---|---|
| 144% | 1.44 | 744 | None |
| **158%** | 1.58 | 679 | None |
| 173% | 1.73 | 620 | `change`, `spent`, `documents`, `sessions` |
| 207% | 2.07 | 516 | All but `active` and `archive` |

The pictures are shown 350px wide. At 158% they are a little softer than a high-density screen could show, and clearly sharper than at the usual zoom.

The zoom to change is Settings → Appearance → UI zoom. Cmd and + changes the terminal's or the editor's text where one of them has the focus.

The script reads the zoom from the shot's width and scales the positions with it. It says so where a shot has fewer than 1.5 pixels for each of the panel's, and stops where the crop reaches below the shot.

Alternatives:
- 207% with two shots of a tall view, scrolled and joined: sharper, but a scenario's shot can't scroll.
- 207% with shorter crops: the footer and the end of a page start too low for any crop.

## Risks / Trade-offs

- [A picture goes out of date and nothing notices] → `CLAUDE.md` says which command makes them, and that a change to the panel's look redoes the pictures that show it. Small pictures keep that cheap.
- [A layout change moves an element out of its box] → The command's output is looked at before each commit. The crops are small, so there is little to check.
- [Each run changes the dates in a picture] → Pictures are made by name, and only those that changed for a reason are committed.
- [Zoomed in, Orca's window has room for less of the panel, so a tall view is cut] → A UI zoom of 158%, at which the tallest fits, and a script that stops rather than write a cut picture.
- [18 pictures and 5 other files come closer to Orca's limit of 2,000] → The repo has 631 tracked files, and this adds about as many as two archived changes do. The limit needs an answer of its own, which this change doesn't give.
- [`docs/` and the README drift apart] → The README's sections hold steps, and `docs/manual.md` the rules behind them, under the same headings. What is said twice is only what the timing hook is for.
- [GitHub draws `<picture>` or relative links otherwise than expected] → Task 5.1 looks at the pushed branch on GitHub, in both themes and at a phone's width.
