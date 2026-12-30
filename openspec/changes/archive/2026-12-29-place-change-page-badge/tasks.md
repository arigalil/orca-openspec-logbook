# Tasks

## 1. The badge after an archived change's name

- [x] 1.1 Have `changePageTitle()` pass "Archived" to `badgedTitle()` for an archived change and no badge for an active one, and take `badge` out of `PageTitle` and its box out of `header()` (design: "The title's own line holds the badge"). Have `pageTitle()` in `src/testing/panel.ts` answer with the name alone where there is no badge, and turn the tests that compare it to that (design: "Tests tell the pages apart by the badge or its absence"). Verify that `pnpm run typecheck` and the tests in `src/app/`, `src/pages/` and `src/widgets/` pass. Covers [CX8Dgg5c8sqebmdaI2t9eD], [mRAbYFM9KLXhZZEwcfScWU], [RVsvI5Zf3lIgFLmzqDhkQ2], [ECR708QsChbXwALXQNu3Lh], [RcRZ9h5AgpjJoMDatCVscR], [05JDpO7jQjnPSc1TNvfrgV], [Q7sGcsY1lGK8jEILUpMWTk].
- [x] 1.2 Turn the tests of the header's first line and of the title row to the new places. Verify with a test for each scenario of change-page's "Badge of an archived change" ([3lhsNGlg23ZMa4ff57KfsX], [1650GPQQVv6TIBm10nC8YD], [pGoSMAwo6P6sRLmec7uq6X], [DXnbVeOuh8x1KvM7oxop0x]), for "A long name" ([FitGu8DeOryrK96jLQlNpC]) and "No workspace known yet" ([C3ypQ7pk6xZBmbaCnVcoZm]) of "Workspace's name on a change's page", for "Header on a change's page" ([mCSANlmUgJEMOJXlHTuWZu]), and for "A long name" ([ZNYFrTn3SaC3oxqJqyqCPc]) and "A change without artifacts" ([3BvX4xb0h161UUSRgziwvl]) of "Change page title row", and that no test still names "Badge of a change's kind".
- [x] 1.3 Add a scenario to `src/panel.check.ts`: the page of an archived change with a long name, in a workspace with a long name. Verify that `pnpm run check` draws it.
- [x] 1.4 Update the comments of `header()`, `PageTitle` and `changePageTitle()`, and `CLAUDE.md`'s notes on `src/app/` and `src/shared/`. Verify by searching `src/` and `CLAUDE.md` for "badge" that none still puts a change's badge before the header's buttons, or names "Active" as one.

## 2. Shots, README and release note

- [x] 2.1 Take shots of an active and an archived change's page at `--width 220`, `280` and `350`, in light and dark, with short and long names, from a copy of the plugin, with Orca's window hidden by the person. Verify by looking at them that:
  - "Archived" shows whole right after the name, on its line and in its middle, at 220px too;
  - an active change's page has no badge, and its name runs to the right edge;
  - the change's name, its goal and the header's buttons stand where they did.
- [x] 2.2 Cover the two "Active" badges in `images/panel.png` with the background around them (design: "The README's picture is corrected, not taken again"), and take the badge out of the picture's description in `README.md`. Verify that no pixel differs outside the two badges, and by looking at the picture.
- [x] 2.3 Add a changeset (`pnpm changeset`, patch) that says that the "Active" badge is gone and that "Archived" stands right after the change's name. Verify that `pnpm run lint` passes.

## 3. Checks of the whole

- [x] 3.1 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate place-change-page-badge --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
