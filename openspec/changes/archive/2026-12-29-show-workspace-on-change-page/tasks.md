# Tasks

## 1. The workspace's name in the header

- [x] 1.1 Move the choice between the sample project's name and the worktree's out of `tabsLayout()` into a function in `src/app/layouts.tsx` (design: "The layout gives the header the name"). Verify that the tests in `src/app/` pass unchanged.
- [x] 1.2 Give `header()` the workspace's name as an optional second argument, and draw it on the first line, muted, `xs` and truncated, with the buttons at its end and the title's line in a row under it, and have `changeLayout()` pass it (design: "The buttons go with the workspace's name", "No gap between the two lines", "Keys"). Verify with a test for each scenario of change-page's "Workspace's name on a change's page" ([IU6lTTWtUvLjYSCg0hYcPb], [O4mbVBt1tkXxu1FKLiC4mq], [lk0CJTPJcxDI8lkNAxdKYP], [5jfXRaDrz0kC3YfJfEXAJk], [CP4vJ3AMQAeUZUvaoPkJnw], [FitGu8DeOryrK96jLQlNpC], [cZhBDAofcUHR4RVpSvOl7S], [C3ypQ7pk6xZBmbaCnVcoZm]) and "Change page header" ([mCSANlmUgJEMOJXlHTuWZu], [7yfz4vyZjLo7smPLVNa0B9]), and for "A long name" ([ZNYFrTn3SaC3oxqJqyqCPc]) and "A change without artifacts" ([3BvX4xb0h161UUSRgziwvl]) of "Change page title row", with the test in `src/app/layouts.test.tsx` on the order of the header's buttons turned to the new one. Also covers [mRAbYFM9KLXhZZEwcfScWU].
- [x] 1.3 Verify sidebar-panel's "Place of the header's buttons" ([BlweAdpGSRmcErOcNTLXpT], [8V6OxWvFBI3cyjbGU9U4q1]) and "No plugin name" ([PJrEoNKAVjNSxqCrPSwzzY]) with tests: over the tabs, a change's page, the About page and the gallery, the buttons end the header's first line, and "OpenSpec Logbook" shows on a change's page over the sample changes alone.
- [x] 1.4 Name a workspace in the test "draws no more than `pageNodes` around the rows of a page" (`src/widgets/changes/details.test.tsx`), so it counts the new line with its text. Verify that it passes with `pageNodes` at 200, and that the tests of lists too long to fit still pass.
- [x] 1.5 Add a scenario to `src/panel.check.ts`: a change's page with a long workspace's name and a long change's name. Verify that `pnpm run check` draws it.
- [x] 1.6 Update the comments of `header()`, `tabsLayout()`, `changeLayout()` and `changePageTitle()`, and `CLAUDE.md`'s notes on `src/app/`. Verify by reading that none still puts the buttons on the line of a change's name.
- [x] 1.7 Start the workspace's name at the panel's left edge, in place of 24px in (design: "The name starts at the left edge"), which the person asked for once 1.2 was built. Verify with the test for "An active change" ([IU6lTTWtUvLjYSCg0hYcPb]) of "Workspace's name on a change's page", and that the test on `pageNodes` still passes.
- [x] 1.8 Move the "Active" or "Archived" badge from after the change's name to the right end of the header's first line, before the buttons (design: "The badge stands before the buttons"), which the person asked for once 1.7 was built, and update the comments and `CLAUDE.md` with it. Verify with a test for each scenario of change-page's "Badge of a change's kind" ([3lhsNGlg23ZMa4ff57KfsX], [1650GPQQVv6TIBm10nC8YD], [DXnbVeOuh8x1KvM7oxop0x], [htFhy3WCxG8lyua77LcNmU]), with the tests that read the badge after the name turned to its new place, and that the test on `pageNodes` still passes. Also covers [FCHk4ZjR7WMlqEcgYRQVOU], [CX8Dgg5c8sqebmdaI2t9eD], [Ozoim2eELutHjRnexSJ1LY], [mRAbYFM9KLXhZZEwcfScWU], [RVsvI5Zf3lIgFLmzqDhkQ2], [ECR708QsChbXwALXQNu3Lh], [RcRZ9h5AgpjJoMDatCVscR], [05JDpO7jQjnPSc1TNvfrgV], [Q7sGcsY1lGK8jEILUpMWTk].

## 2. Shots, README and release note

- [x] 2.1 Take shots of a change's page at `--width 220`, `280` and `350`, in light and dark, with short and long names, from a copy of the plugin, with Orca's window hidden by the person. Verify by looking at them that:
  - the workspace's name starts where it does above the tabs, and the change's name and its goal start at one place;
  - the workspace's name stands as far from the change's name as the goal does;
  - Refresh and (i) are where they are over the tabs, and the badge shows whole before them, at 220px too;
  - in a low panel, with a goal of three lines and the Sessions footer open, rows are left to scroll.
- [x] 2.2 Say in `README.md`, under "A page per change", that the page names its workspace, draw the two change pages in `images/panel.png` again, from shots of the sample changes, and correct the picture's description. Verify by looking at the picture that "OpenSpec Logbook" shows over both names and that each callout still points at what it names.
- [x] 2.3 Add a changeset (`pnpm changeset`, minor) that says that a change's page names its workspace and that a long change's name has more room. Verify that `pnpm run lint` passes.

## 3. Checks of the whole

- [x] 3.1 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate show-workspace-on-change-page --strict`. Verify that all pass.
- [x] 3.2 In the live panel, with the person: press (i) twice on a change's page without moving the pointer, then switch between two workspaces that each have a page open. Verify that the About page opens and closes, and that each page shows its own workspace's name.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
