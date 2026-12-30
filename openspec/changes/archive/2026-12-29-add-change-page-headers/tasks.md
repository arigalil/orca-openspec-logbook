# Tasks

## 1. The parts that the headers share

- [x] 1.1 Move what draws a list's header into `amountHeader()` in a new `src/widgets/changes/amount-header.tsx`, with an empty 24px place for a header without a button (design: "One drawing for the three headers"). Verify that the tests in `list-header.test.tsx` pass unchanged, and with a new test that a header without a button keeps its caption's place.
- [x] 1.2 Give `tabStrip()` a `start`, a button or an empty place before the entries (design: "`tabStrip()` gets a start"). Verify with tests in `src/shared/ui/tab-strip.test.tsx`: a button, `null`, and no `start`, which draws what it draws today.
- [x] 1.3 Move what `amountStatus()` draws into a function that takes plain values, for a change's row and a group's alike (design: "The groups' rows take the form of a change's row"). Verify that the tests in `list.test.tsx` and `row-amounts.test.tsx` pass unchanged.
- [x] 1.4 Add `tasksAmount()` to `src/widgets/changes/state.ts` (design: "What each header shows"). Verify with tests in `state.test.ts`: each choice over a change that has it, a change without costs, one without either, a group whose tasks round to nothing one by one but not together, and the stored choice untouched by all of them.

## 2. The rows over a view

- [x] 2.1 Turn `changePageArtifacts()` into `changePageHead()`, which gives the strip and the Log row or the Artifacts row as rows to pin, take those rows and the gap under them out of `changeDetails()`, and work out what shows in one function for both (design: "The rows over a view are pinned by the page"). Verify with tests for change-page's "Fixed title row and artifacts" ([0pTvxpkSpIhHYwEI82lZPP], [L5Bx0NAhD5hpusWxY3edgk], [d7NuetcOGQucs7gPGuMVch]), "Log row" ("Scrolling" ([0wmjvIWawomR7dttxwDuHV])) and "Change page content" ([HuDblWQcRhlLC6sXsIZcke], [4gjy0s8SvsuyP06pFk4FJN], [E7nZ9COnb7ydcW2CgDc7bZ]) that those rows are outside the body that scrolls, on an active and an archived change's page.
- [x] 2.2 Start the Artifacts row with `sectionsToggle()` or `designToggle()`, and take them from the end of the strip. Verify with tests for each scenario of change-page's "Sections button" ([BTgWsWT1XmQ9Vt0DMywua3], [5jH5Qw4Lku4yc5Qru69reT], [uE00Cstx2NYeDKv2scGqpk], [hB4vhUd25iEO4jLvIqurbV], [ZLk5vbsq7TLk7RDH8OAYpo]), "Design button" ([E6SYr7Sn8yhz4YPxvXDgHE], [UUPTUhRwI1EoVcnV7Zxy2y], [GCVwTcDTCH0KxMS4JsIuTN]) and "Place of the buttons that expand all" ([xhWIeRDOIzpNS2D3OzGalr], [dqQwwQLQgRA42oUKYAybjD]) that is about that row, and that its entries keep their places over Specs.

## 3. The Tasks view

- [x] 3.1 Add `tasksHeader()` in a new `src/widgets/changes/page-headers.tsx`, with the groups button, its caption and its entries, and pin it with its divider, for a change without artifacts too, whose title line then ends without that button (design: "What each header shows"). Verify with a test for each scenario of change-page's "Header of the Tasks view" ([O2VMhdRZerhdmta3PmvmeY], [auAteOTLmmGevCsFFeRK6o], [sx6nohC2GuvQIzzSDVkq4K]), "Choosing what a page's rows show" ([q3manmLCBUXjNK81VL63px], [fItTCuQ5vZ8Tg4Kc7r1d5k], [GIs2ifwFM2ZDR0PPUlG5IS]; but "From one view to the other"), "Tasks without the chosen time or cost" ([GrHIrMtLE5R88i1HVa4Pji], [Myvii8y3xzMlJSBZd7hj8E], [vjxDeKTOs7TDlksX5mD1SX]), "Expanding the change's groups" ([OggSIEydSGiKv8VAfeqjG4], [H4xg7TrHBeOv07qL6uATeB], [1S2JH4KPYl9vVpTCjCf3vS], [vNWejLcBJOgCoXk5FVt3lv], [LJqM8rZa7LPEVWwkEya33H]), "Changes without artifacts" ([JCDRk0JSP5C510AKTDA4ub], [9ICMSCCTtQY4XL9usideTg]) and "Change page title row" ([FCHk4ZjR7WMlqEcgYRQVOU], [CX8Dgg5c8sqebmdaI2t9eD], [VttcxpKcLuk350mgHkt9lt], [ZNYFrTn3SaC3oxqJqyqCPc], [3BvX4xb0h161UUSRgziwvl]), and for "What a full bar stands for on a page" ("Over the groups" ([xZkOTmbdEkChjDCLXrkXwv])).
- [x] 3.2 End a group's row as a change's in a list, with its share of the largest group's, and have `changeDetails()` read `tasksAmount()`. Verify with a test for each scenario of change-page's "Groups with times or costs" ([CozwpY9kagwffeAbRE7JCL], [ffSzkXigTBFmLkXObkBRHs], [v0drFqy3E8uPJmVjK46qy5]) and of change-list's "Times at the end of rows" ([tpCv3vvcBovZWq84mPYziQ], [80xPTe7D6g5w4ScBA3wZmi], [E8PgMEVpxeGGs4J9mTpf7j], [cri9l7QriwGtbsNe5yrEAH]) and "Costs at the end of rows" ([pboB0KdPvPl9JM8aScz4H6]), and that the test that holds `groupNodes()` to what its row draws passes over each entry.
- [x] 3.3 Add scenarios to `src/panel.check.ts`: a page's Tasks view over busy times, over costs, and of a change without a log. Verify that `pnpm run check` draws them.

## 4. The Spent view

- [x] 4.1 Add `spentHeader()` with the phases button, its caption and its two entries, and pin it with its divider once the change's time is read. The strip then ends with no button on any view. Verify with a test for each scenario of change-page's "Header of the Spent view" ([Dmni1fPupP2kiPOtiSvKcR], [gE6ELI6uwW1adcEw8XhXV8], [4fU55JOZiyvj0Nl3vDEc7a], [ChzGFa0v1LBJ4T3dGMH0YN]), "Spent view's measure" ([GLj3vVg73GhroX01XLaAGB], [kIrwnnaIoSi9ahTFsFPnrY], [lU26fZHNHRhARnsd3SjasP], [u2FGVE1OvWm0Sl8WMisCDf]), "Phases button" ([dWOAQNqjnpYWpfhFRkKm0q], [1JKJMcveSQnqMZNKCgQbW9], [ztTM2gxoEYL9U9JTnLuOY0], [tHf1gHBgb9mKCjun0m5w5l]), "Artifact strip" ([qnQHlrHKtAEHHdi6uecQYb], [ZkrnHO3CnrzxnXHBkBWXod], [t2dC9PgduXSIWlbIKXITWy], [KTuuSV9YKuutKsKKCBgovJ], [D41S9H52GAX6nmXH98cMlw]) and "Spent view on a change's page" ([4Cgq1TRaSnKsFeTxgM9wOx], [mBG5v0QKYPVxwMKP6sK4sa], [djDnjJZbideSmrdZpdZXEp]), and for "From one view to the other" ([SpADztouYQF61g7rr73TWO]), "Phases without items" ([d1XGqpN82S8CxrnHMyI4um]) and the two scenarios of "What a full bar stands for on a page" ([hnBPYvoLSvSoRR1GNALcrv], [Qq0bftpaRbmwJLzib14Dkr]) about the Spent view.
- [x] 4.2 Remove the form with shares alone: `shareOnly`, `shareText()` and `useLabel()` (design: "The third form of the Spent view goes"). Verify with tests for change-page's "Spent amounts" ([dbn00ilGpAtxt7BaTIlYjy], [fxf05mCWkfmSC1SjfOhCL5], [8NSkcTXqVLQt4GSkeU8e14], [NE8CZVBXnHmpuQKcfcNJIK]), "Models by output tokens" ([KAZUtzt6AopDipBuviYemz]), "Models by cost" ([7zXeLDdeQqzOnhDYx09l6r]) and "Tokens in the Spent view" ([qjAhRosB8JcYpLFyyTptkW], [k8uKLTDpVWKzuYFFfKFJ1C]) while the list's rows show their tasks, and that `grep -rn "shareOnly\|useLabel\|shareText" src` finds nothing.
- [x] 4.3 Add scenarios to `src/panel.check.ts`: a page's Spent view over busy times and over costs. Verify that `pnpm run check` draws them.

## 5. The Spent cell

- [x] 5.1 Remove the button after "Spent" and what only it used: `step` of `spentCell()`, `spentInfo()`, `stepRowAmount()`, `nextRowAmount()`, and `CellInfo` in `src/shared/ui/dashboard.tsx` (design: "The Spent cell has no states"). Turn the tests that press `change-page-spent-info` to the headers' entries. Verify with tests for change-list's "Spent cell" ([LGJpR6QfJlCThnKLaRmx3m], [OxPdlgUXptzImQVz1mIbdB], [PVlpM9pLEt8BgEXwCHDYVH], [Q3KCRxsoimJT5Y34c0jPxd], [5gThLLp7QA7cRMAS2RLtkC], [SkPqUPUDruLQ5LCO2qVdJ2], [ZdjMbyyI9Wjrm6FJIOaGO7]) and "Long times in the Spent cell" ([T6TwC0fERw9X0rTdT2kfEo]), and that `grep -rn "spent-info\|stepRowAmount\|nextRowAmount\|CellInfo" src` finds nothing. Also covers [HdgZCWks3t85XnANVcnfU4], [5fGQ8eKRT0N9CcypvA5Hue].
- [x] 5.2 Verify the saved choice with tests for change-list's "Remembered times" ([dmb8EPaSp5TAKJTxgSIZhf], [2cCmhUBz0xyHIyEmR0nST3], [rtBqVkxDe9bd1MkRAYp0nn], [6DaAkqxj8AW74V3cly8q8d]) and "Current entry of a list header" ("After a choice on a change's page" ([MlqYjXzfq48N3yyS7uFHas])): with `remount()`, and starting on a `none`, a `time` and a `cost` that the version before saved.

## 6. Limits and documents

- [x] 6.1 Set `pageNodes` to what pages draw with the headers, and correct the comment of `mostNodes` (design: "What fits in a layout"). Verify with the test "draws no more than `pageNodes` around the rows of a page", with the Tasks header and its entries, the Spent header and the Artifacts row in it, and with the tests of lists too long to fit, over each entry.
- [x] 6.2 Update `CLAUDE.md`: the parts on `src/widgets/changes/`, `src/shared/`, Memory, "Orca limits" and "In the panel". Verify with `grep` that every function named there exists, and that nothing there still names the button after "Spent", a button at the strip's end or the form with shares alone.
- [x] 6.3 Update `README.md`, "A page per change" and "Time and cost": the headers in place of the (i) button after "Spent". Verify that it names the entries as the panel does.
- [x] 6.4 Add a changeset (`pnpm changeset`, minor) that says what the headers do, that the buttons that expand all moved to the left, and that the Spent view no longer shows which model each phase ran on. Verify that `pnpm run lint` passes.

## 7. Checks of the whole

- [x] 7.1 Take shots of a change's page at `--width 220`, `280` and `340`, in light and dark, on its Tasks, Spent, Events, Proposal and Design views, over each entry, from a copy of the plugin, with Orca's window hidden by the person. Verify by looking at them that:
  - each button that expands all stands right over the chevrons under it, and the headers' texts over the names;
  - the entries of the headers show whole at every width, and "Proposal", "Specs" and "Design" at 280 and 340;
  - the strip, the row "Spent", "Events" and the header read apart;
  - in a low panel, with a goal of three lines and the Sessions footer open, rows are left to scroll.
- [x] 7.2 Draw the change's pages in `images/panel.png` again, from shots of the sample changes, with their callouts and captions turned to the headers, and correct the picture's description in `README.md`. Verify by looking at it that each callout points at something that shows.
- [x] 7.3 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate add-change-page-headers --strict`. Verify that all pass.

## 8. Each view opens at its top

Found by a review once the rest was done: the rows that stay in place can be pressed in a scrolled view.

- [x] 8.1 Give the change layout's body a key for the change and what it shows (`bodyKey`, `changePageBodyKey()`), and have both change pages pass it. Verify with tests that each view, each artifact, each log view and each change has a key of its own, and that opening a group and a reload keep it. Covers [Oun3Otlz1t3kzMcVM11Pt8], [Q1PjcYA4TGWPkolSEAcInj], [QrD5T6Uq6dKTN7QZY3U3pA], [5Nq6iqOAnbQnhdlGtR6Qnk].
- [x] 8.2 Say so in `CLAUDE.md` and in the changeset. Verify that `pnpm run lint` passes.
- [x] 8.3 Run the checks of 7.3 again. Verify that all pass.
- [x] 8.4 In the live panel, with the person: scroll a long proposal to its end and press "Design", then scroll a Spent view and press "Events". Verify that each opens at its top, as no test and no shot shows how far a box is scrolled. Covers [Oun3Otlz1t3kzMcVM11Pt8], [Q1PjcYA4TGWPkolSEAcInj].

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
