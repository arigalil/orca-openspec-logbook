# Design

## Context

See proposal.md for why.

`header()` (`src/app/header.tsx`) draws the top of every layout from the `PageTitle` that its layout gives it: a row keyed `header-line` with the title's `line` and, at its end, the buttons, and 4px under that row what the title has `under` its line. A change's page makes its title in `changePageTitle()` (`src/widgets/changes/page-parts.tsx`), and `changeLayout()` (`src/app/layouts.tsx`) hands it on.

Three facts shape the approach:

- **Layers.** The workspace's name is `worktreeName` in `src/app/setup.ts`, and the buttons act on `src/app/navigation.ts`. Both are in `app/`, which no page or widget can import from.
- **(i) is a toggle.** It opens the About page, whose header has it on its first line, and closes it again. Where it stands on another line, a second press without moving the pointer misses it.
- **Room in a layout.** `pageNodes` (`src/widgets/changes/room.ts`) keeps 200 nodes for all that a change's page draws around its view's rows. Its fullest page draws 189 today.

The change `move-title-into-header` gave titles the place beside the buttons, to save a row of 32px that said only the plugin's name. This one gives 24px of it back on a change's page, for a line that says something there.

## Goals / Non-Goals

**Goals:**
- One `header()` for the three layouts, with the buttons drawn in one place in it.
- The pages stay as they are, and `PageTitle` grows by no more than the badge's text.

**Non-Goals:**
- A second line in the header of the tabs, the About page or the gallery.
- Any new read or event: the panel already knows the name.

## Decisions

### The buttons go with the workspace's name

The name takes the header's first line, with the buttons at its end, and the change's title row comes under it:

```
+--------------------------------------+
| OSLB-11              [Active] (R)(i) |  24px
| [x] add-data-worker                  |  24px
|     Read changes in the worker ·     |  4px under it, as today
|     created Dec 14 · 3/4 artifacts   |
+--------------------------------------+
```

The buttons then stand in the same place on every view, and the change's name gets their 48px and the gap of 8px before them.

Alternatives:

- *The name in a row of its own, over the title and the buttons:* 16px of text and a gap of 4px, so 4px less than this. But both buttons would sit 20px lower on a change's page than anywhere else, and (i) would move from under the pointer with each press.
- *The name over the title, both beside the buttons:* only 16px more, but the buttons, 24px tall, would stand level with neither line, and the change's name would stay as short as it is.
- *The name as the first of the facts,* "OSLB-11 · created Dec 14 · …": no new line, but it would stand after the goal, muted among other facts, where it is easy to miss.

### The layout gives the header the name

`header()` takes the name as a second, optional argument, and `changeLayout()` alone passes it. Without it, the header draws what it draws today. With it, `header-line` holds the name in place of the title's `line`, and that `line` comes in a row under it.

`tabsLayout()` already picks between the sample project's name and the worktree's for its title. That choice moves into a function that both layouts call, so the two can't differ.

Alternative: *`changePageTitle()` draws it:* the name would have to pass from `routes.ts` through both change pages, which have no other use for it, and `PageTitle` would need a third part.

### No gap between the two lines

The name is 12px text on a line 16px tall, in the middle of a row of 24px, the buttons' height, which leaves 4px under it. The title row follows with no gap, so the name stands as far from the change's name as the goal does on its other side. A box around the two rows, without a gap, keeps the header's own 4px for what comes under the title.

The name is cut 8px before the badge.

### The name starts at the left edge

It starts where it does above the tabs, so it only gets smaller as a page opens, and doesn't move sideways. The change's name and its goal stay 24px in, after the back button.

Alternative: *24px in, over the change's name:* the three texts of the header stand in one column. It was built so first, and then the person asked for the left edge.

### The badge stands before the buttons

The page's kind, "Active" or "Archived", comes at the right end of the first line, 8px before the buttons, where the person asked for it once the name was there. The change's name then has its line to itself. The badge keeps its width, and the workspace's name gives way, as the change's name did so far.

`PageTitle` gets an optional `badge`, the text alone, which `changePageTitle()` sets and `header()` draws, so a page still says what it is, and `app/` where that shows. `badgedTitle()` draws the change's name without a badge, as it can already.

Alternatives:

- *Right after the workspace's name,* as the "Workspace" badge is above the tabs: there it says what the name before it is, and "OSLB-11 [Active]" would read as an active workspace.
- *`changeLayout()` works the badge out from the page's key:* it would need the key for this alone, and what a kind is called would be in `app/`, away from the page's other words.

### The first line stays without a name

While no workspace is known, the line shows the badge and its buttons alone. This is rare: a page left open shows only once Orca has named the workspace that it belongs to, so only a page opened before that meets it. As the row keeps its 24px, nothing moves when the name arrives.

### Keys

`header`, `header-line`, `header-title`, `header-buttons` and `change-page-title` stay. `change-page-title` is no longer inside `header-line`, and `change-page-badge` now is. New are `change-page-workspace`, for the name's box, and `header-lines`, for the box around the two rows.

## Risks / Trade-offs

- [The view under the header has 24px less, one row of tasks] → Accepted, as the price of the line. Shots of a panel 600px high, with a goal of 80 characters and the longest Sessions footer open, show two rows at 350px wide and one at 280px. At 220px the goal takes four lines, and half a row is left to scroll until the person collapses the footer.
- [The badge leaves the workspace's name less room, the least on an archived change's page in a narrow panel] → Accepted: the name ends in an ellipsis, and the shots at 220px show how much is left of it.
- [Refresh and (i) now come before the back button in keyboard order] → Accepted: the order follows what shows, from the top. The back button comes right after (i).
- [The new line takes 4 nodes, so the fullest page draws 193 of the 200 that `pageNodes` keeps] → Measured: 193, with `pageNodes` as it is. The test that holds pages to it draws each with a workspace named, and checks that it does, so the line counts with its text.
- [Where the workspace is named after its change, the two lines say the same] → Accepted: hiding the name then would make the header's height depend on it.
- [The README's picture goes stale in two of its five views] → A task draws them again. The shots need Orca's window hidden, so the person has to take part.
