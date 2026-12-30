# Tasks

## 1. The mark

- [x] 1.1 Take back the uncommitted first try: restore `src/shared/ui/tree.tsx` and both `green-check-*.png` files, and delete `.changeset/bolder-check-mark.md`. Verify that `git status --short` lists nothing but this change's folder, and that `pnpm run typecheck`, `pnpm run lint` and `pnpm test` pass, and write the number of tests at the end of this line, as the baseline. Baseline: 1,098 tests.
- [x] 1.2 Draw a done task's mark as the green ● and delete the two images (design: "The mark is text again"): `leafMark()`, `LeafMark` and `checkImages` in `src/shared/ui/tree.tsx`, and `checkMark` in `src/testing/`. Verify with a test in `tree.test.tsx` that a done mark is one ● in the success tone and an open one a muted ○, with no image, with the tests of the marks in `details.test.tsx`, `spent-view.test.tsx` and `events-view.test.tsx`, that `grep -rnE "green-check|checkImages|checkMark" src` finds nothing, and that `pnpm run typecheck`, `pnpm run lint` and `pnpm test` pass. Covers [xgHx6medC7fyQXZuuH3188], [YGcZIglkdalBtLwTfSxYsS], [7z3Hk8NiGmVg6smGbwxLMc], [vXG04UiH7JMOfivKESF5Lr], [XjeNnbn7Kl8VuKCKOvxWTg], [v0ZtG17smC7wq9aRH6WUzn], [1GVIEo9wJszPjQX1KGcrlf].
- [x] 1.3 End the name of a done task's details button with ", done" in `src/widgets/changes/details.tsx` (design: "The details button says "done""). Verify with a test for change-page's "Task details" that the names of a done and an open task's buttons are right with the details hidden and shown, and that the tooltips are as before. Covers [MvKdPbIeEd9qMS49cphmUs], [JEGizd5h4l4vf1R3NbuMIw].
- [x] 1.4 Set `freeLength` in `src/widgets/changes/room.ts` back to 400 characters and 490 bytes, with its comment (design: "A row may say more again"). Verify that the tests that hold the rows' counts and the largest layouts in `details.test.tsx`, `spent-view.test.tsx` and `events-view.test.tsx` pass.

## 2. What people read

- [x] 2.1 Update `CLAUDE.md`'s "Orca limits", which describes the check mark's images. Verify each changed statement against the code, and that `grep -nE "check mark|green-check" CLAUDE.md` finds nothing.
- [x] 2.2 Add a patch changeset, `.changeset/restore-done-circles.md`, that says that a finished task has a green circle again, in the theme's own green, and that a screen reader hears "done" in the name of the task's details button. Verify that `pnpm exec changeset status` shows a patch bump and that `pnpm run lint` passes.
- [x] 2.3 With the person's approval of the development copy, run `pnpm run dev` and make `images/panel.png` again over the sample changes, in the form of the old one, with the green circles, and correct its description in `README.md`. Verify by looking at it that each callout points at what the text names, and that `grep -n "check mark" README.md` finds nothing.

## 3. Checks of the whole

- [x] 3.1 In the development copy, take shots at `--width 220`, `280` and `350`, in light and dark, of a sample change's Tasks, Spent and Events views. Verify that done and open tasks' numbers start in one column, that the circles look the same in all three views, and that they read apart from the sessions' in the footer. Covers [vXG04UiH7JMOfivKESF5Lr].
- [x] 3.2 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate`, `pnpm run release:check` and `openspec validate restore-done-circles --strict`, those that don't depend on each other at the same time. Verify that each exits 0, and that no test of the baseline is gone but those of the image.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
