# Tasks

## 1. The current part

- [x] 1.1 Add `currentPart()` to `src/entities/change/progress.ts` and export it from the slice's `index.ts` (design: "The current part comes from the artifacts and the tasks"). Verify with tests in `progress.test.ts` for the state that each scenario of change-page's "Current part of a progress line" ([tzWtn1EoxLo2NVhfuHRRZk], [5gC5RcJmWpXRhhKc9QgUMM], [mvBbVYL2d57roTdjTDoDPc], [pWiU8kIy1CswzoBCfsycPZ], [FJkqHu4IOlaAT5y9vpqbF5], [HNHeQtzE1jqJbmx7SZfVkt], [qNDffZjfyZNsDU41RR1A8s], [GedYlFu8Py0N1rqLW2FOXc]) starts or ends with, and for a change without any artifact yet, whose current part is the proposal's.
- [x] 1.2 Name `currentPart()` in `CLAUDE.md`, where it says what `progress.ts` works out, under `src/entities/change/`. Verify that it says when there is none.

## 2. The wide part on a change's page

- [x] 2.1 Let `progressRow()` in `src/shared/ui/progress.tsx` take `wide`, the key of a part or `'tasks'`, and hand it on in `dashboard()` (design: "`progressRow()` takes the key of the wide part"). Verify with tests in `progress.test.tsx` for the parts' widths with a planning part wide, with the tasks' part wide and with none, and that a row without `parts` draws as before. Covers [5xbsN9o3PYciyO3hLKLR83].
- [x] 2.2 Pass `currentPart()` from `src/pages/active-change/page.tsx` and `src/pages/archived-change/page.tsx`. Verify with tests in both pages' `page.test.tsx` for the scenarios of "Current part of a progress line" ([tzWtn1EoxLo2NVhfuHRRZk], [5gC5RcJmWpXRhhKc9QgUMM], [mvBbVYL2d57roTdjTDoDPc], [pWiU8kIy1CswzoBCfsycPZ], [FJkqHu4IOlaAT5y9vpqbF5], [HNHeQtzE1jqJbmx7SZfVkt], [qNDffZjfyZNsDU41RR1A8s], [GedYlFu8Py0N1rqLW2FOXc]), those with a reload included, and that the test "draws no more than `pageNodes` around the rows of a page" passes with `pageNodes` unchanged.
- [x] 2.3 Update what `CLAUDE.md` says of the progress row, under `src/widgets/changes/`: its parts are no longer all equally wide. Verify that no sentence there, nor a comment in `src/`, still says that they are.
- [x] 2.4 Add the page of a change without any artifact and that of one archived with tasks left to the scenarios in `src/panel.check.ts`. Verify that `pnpm run check` draws them.
- [x] 2.5 Take shots of the scenarios of a change's page that show a step of its progress, at `--width 220`, `280` and `340`, in light and dark, from a copy of the plugin, with Orca's window hidden by the person. Verify by looking at them that:
  - the current part takes half of the line, the others are of one width, and the line is as wide as the strip under it;
  - the current part's name shows whole at every width, and of the others only "Proposal" is cut at 340px, and only it and "Design" at 280px;
  - the parts of a finished change and of an archived one are equal;
  - what is under the line is at the same height whichever part is the current one, on pages with the same rows of text there.

  Covers [5xbsN9o3PYciyO3hLKLR83], [dFQ1p5cm6TZQJGK6cOcWrS].

## 3. What people read

- [x] 3.1 Say in `README.md`, in "A page per change", that the part the change is on takes half of the line. Verify that it says that a finished or archived change has four equal parts.
- [x] 3.2 Draw the progress lines of the two change pages in `images/panel.png` again, from shots of the same sample changes, and leave the rest of the picture, which this change doesn't touch, as it is. Correct its description in `README.md`, which says "four bars of one width". Verify by looking at it that both change pages show the tasks' part at half of the line, and that each callout points at something that shows.
- [x] 3.3 Add a changeset (`pnpm changeset`, minor) that says that a change's page now gives the current phase half of its progress line. Verify that `pnpm run lint` passes.

## 4. Checks of the whole

- [x] 4.1 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate widen-current-phase --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
