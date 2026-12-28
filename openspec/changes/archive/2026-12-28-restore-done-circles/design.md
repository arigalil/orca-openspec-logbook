# Design

## Context

- Every view with tasks draws its marks with one function, `leafMark()` in `src/shared/ui/tree.tsx`. Until 0.19.0 it drew a done task's mark as `leafMark({ dot: 'success' })`, an `xs` ● in the success tone. `add-events-view` put the check mark's image in its place, and lowered what a row's text may take, `freeLength` in `src/widgets/changes/room.ts`, from 400 characters and 490 bytes to 350 and 400, as the image brought its path into each row.
- Geist, Orca's font, has ● and ○ but no ✓, ✔ or 🗸 (its character table in Orca's own bundle, read on 2026-12-28).
- Of Orca's components, only an image and the controls take a name for screen readers. `Text` and `Box` take none.
- The working copy holds an uncommitted first try: thicker check mark images, a sentence about them in `tree.tsx`, and `.changeset/bolder-check-mark.md`.

## Goals / Non-Goals

**Goals:**

- One place decides the mark, so the three views can't differ.
- A done task can still be told from an open one without seeing the mark.

**Non-Goals:**

- A mark that is its own size or shape among circles, as the sessions' images are.

## Decisions

### The mark is text again

`leafMark({ done: true })` returns `leafMark({ dot: 'success' })`, and `LeafMark`'s `dot` takes `'success'` again. The character takes Orca's success tone, so it follows any theme, and it needs no file, no place kept while a picture loads and no pair of colors to keep in step with Orca's.

- *A green circle as an image, named "Done"*: it would keep the name in all three views, but also the fixed greens and the path in each row.
- *The ultra bold check mark of the first try*: it has the weight, but the same limits as the image it replaces.
- *✓ as text*: it would come from another font on each system, and Orca's boldest text is `semibold`.

`checkImages` and both `green-check-*.png` files go. `dotWidth` stays for the dot that pulses.

### The details button says "done"

In the Tasks view, the name of a done task's details button ends with ", done": "Show details for task 2.1, done". Its tooltip stays "Expand" or "Collapse", so nothing changes on screen. The words come last, so the names still sort and read by their numbers.

The other two views need no such words. Every task in the Spent view was ticked, and the Events view writes "unticked" where one was not.

- *An invisible image named "Done" beside the circle*: it would bring back a file, two nodes and a path for each row.
- *"Done" as visible text*: it would take room from the task's text in a narrow panel, to say what the circle shows.

### A row may say more again

`freeLength` goes back to 400 characters and 490 bytes, the values that were measured for the ● before. The button's name is now 6 characters longer for a done task. The tests that hold a task's count to what its row uses up, for lengths around that limit, decide whether the values stand. If they fail, `taskNodes()` counts the 6 characters with the row's other texts, and the limits stay.

## Risks / Trade-offs

- [Green circles for tasks and yellow or gray ones for sessions show at once, over the footer] → They differ in color, no session's circle is green, and only the footer's rows have them on a change's page.
- [Someone who can't tell green from yellow or gray] → A done task's circle is filled and an open one's is hollow, and a session's row says its status in words.
- [A screen reader may read ● as "black circle"] → So it does for the hollow one, and did before 0.19.0. The button's name says what counts.
- [The picture in the README shows check marks until it is made again] → It is made again in this change, which needs the person's approval of the development copy.
