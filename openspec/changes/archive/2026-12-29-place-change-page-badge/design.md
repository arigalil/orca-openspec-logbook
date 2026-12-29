# Design

## Context

See proposal.md for why.

`changePageTitle()` (`src/widgets/changes/page-parts.tsx`) makes the title of a change's page, a `PageTitle` (`src/shared/ui/text.tsx`): its `line`, what comes `under` it, and the text of its `badge`, "Active" or "Archived". `header()` (`src/app/header.tsx`) draws that badge on its first line, before the buttons, and the `line` in a row under it.

The `line` already draws the name with `badgedTitle()`, which can put a badge right after a name: the title above the tabs uses it for "Workspace", and a change's page did until `show-workspace-on-change-page` moved the badge up. Today the page passes it an empty badge.

## Goals / Non-Goals

**Goals:**
- One way to draw a badge after a title: `badgedTitle()`.
- `header()` knows nothing of a change's kind.

**Non-Goals:**
- Another mark of an active change in the badge's place.
- A change to the header's rows, their heights or their buttons.

## Decisions

### The title's own line holds the badge

`changePageTitle()` passes `badgedTitle()` "Archived" for an archived change, and no badge for an active one. `badge` goes from `PageTitle`, and its box from `header()`, as nothing else sets it. The badge's box keeps the key `change-page-badge`, which `badgedTitle()` makes of the page's id.

`badgedTitle()` has the name give way and the badge keep its width, so a long archived name is cut up to 8px before the badge. An active one still runs to the panel's right edge.

Alternatives:

- *Keep the badge in `PageTitle`, and have `header()` draw it after the name:* `header()` would have to reach into the `line`, which it is given as a whole.
- *"Archived" where it is, and only "Active" gone:* the smaller change, but the badge would still stand beside the workspace's name, as if the workspace were archived.

### Nothing takes the place of "Active"

An active page is the usual one, and its dashboard differs from an archived one's: "Next" while a task is left, against "Archived" with its date. The badge's absence is enough beside that.

### Tests tell the pages apart by the badge or its absence

`pageTitle()` (`src/testing/panel.ts`) answers with the name and the badge, "add-data-worker Active". It will answer with the name alone where there is no badge, so an active page reads "add-data-worker", and an archived one still "add-data-worker Archived". The tests that compare it stay as strict: a badge on an active page fails them.

### The README's picture is corrected, not taken again

Two of its five views show the "Active" badge. It stands on the header's plain background, with nothing behind it, and nothing beside it moves once it is gone. So covering the two badges with that background gives what new shots would, without Orca's window hidden for them. No view shows an archived change's page.

## Risks / Trade-offs

- [A long archived name is cut earlier, by the badge's width and 8px, most in a narrow panel] → Accepted: it is so above the tabs, and shots at 220px show how much is left.
- [A change that moves to the archive under its open page now gets a badge after its name, which can shorten that name] → Accepted: it is what tells the person that the change was archived.
- [Orca takes shots only while its window is hidden] → The person hides it for the task that takes them.
