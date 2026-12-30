# Tasks

The code below was written before this change, as direct UI tweaks; each task is checked as done, with the checks that cover it.

## 1. Costs in the data

- [x] 1.1 Add `logCost()` and `taskCosts()` to `src/shared/openspec/timing.ts`, `cost` to `Change` and `Task`, and set them in `src/openspec-reader/scan.ts`: `scan.test.ts` covers a change's and its tasks' costs, and `timing.test.ts` a request in fast mode; covers [mcDNAIrd4p93riy36XBTze], [Ae0k17g2MS3AFqii64k3x3], [z1Is4fvvZyE2mOE90aWWI4], [F4kKI2AbwUxhd7zjqjEcLo]
- [x] 1.2 Give the sample changes and their timings costs and `use` rows (`src/entities/change/samples.ts`): `samples.test.ts` passes; covers [SA2kUrhOAIPS8Xpka0x0xa]
- [x] 1.3 Write costs with `costText()`: whole dollars from $1 on, two decimals under, no "~": its unit test covers $0.994, $0.995, $1.49, $1.50 and $340.86; covers [8ugPAvmq3m159fpaS5PCMA], [RTziNFulsAGJ1PfeiyR1k5]

## 2. Dashboards

- [x] 2.1 Add cell additions (`cellAddition()`, `countCell()`) to `src/shared/ui/dashboard.tsx`, the value keeping its width and the addition truncating: the list and page tests assert the additions' text and tone; covers [NOqjA1Z2725X4jzdANF8xn], [ZdjMbyyI9Wjrm6FJIOaGO7], [QQiR0emfLRuBdlKWCRA7g8], [u8o5tkGIu34bpfKHpnGcAa], [9d1A3IrNY7dNHrqtxrHeAw], [y4AyHrgSY2Uv6Pqm3emsNt], [JlkQg0ArIfBt5ApnyNNRsc], [EKJWme81kuU9Bmg1cTuVgR]
- [x] 2.2 Drop "Done" and "Left" from the Active tab's dashboard; count "Changes" and "Tasks" with `countCell()` on the Active and Archived tabs, the Archived tab's "Changes" without the older changes: `src/pages/active/page.test.tsx` and the archived page's tests pass; covers [jRtEe8D0mOMeDhnAo3c2hp], [2HAvbknd7IuVU62kg5WfYL], [PryNkJBYDEeojIq9rI5Uiw], [GSAmDOpipxtgNDE4CwT3MH], [ddqnd27vwbaKL82IziIMML], [H2i6XckTluoat6REWeOTcT], [tFvPzCAQQvJcmg5IYA3AuY], [NOqjA1Z2725X4jzdANF8xn], [QQiR0emfLRuBdlKWCRA7g8], [7gb2c5p5bd6mwxveOPAlJX], [yQsxk1dI5if4aHyynM9yyH], [u8o5tkGIu34bpfKHpnGcAa]
- [x] 2.3 Add `spentCell()` and `costTotal()`: "Spent" with its green cost, "Busy" or "Cost" while rows show them, used by the four pages: `details.test.tsx` and the page tests pass; covers [jRtEe8D0mOMeDhnAo3c2hp], [LGJpR6QfJlCThnKLaRmx3m], [PVlpM9pLEt8BgEXwCHDYVH], [Q3KCRxsoimJT5Y34c0jPxd], [5gThLLp7QA7cRMAS2RLtkC], [GIs2ifwFM2ZDR0PPUlG5IS]
- [x] 2.4 Give the change pages' dashboards the same "Spent" and "Tasks" cells: `src/pages/active-change/page.test.tsx` and `src/pages/archived-change/page.test.tsx` pass; covers [HdgZCWks3t85XnANVcnfU4], [l3CCSSKEwiOkA1hFixV6tf], [9d1A3IrNY7dNHrqtxrHeAw], [y4AyHrgSY2Uv6Pqm3emsNt], [JlkQg0ArIfBt5ApnyNNRsc], [EKJWme81kuU9Bmg1cTuVgR]

## 3. Progress rows and dividers

- [x] 3.1 Add `middle` to `progressRow()`, and `timeAndCost()` and `archivedDayText()` in place of `progressStartText()`: progress rows show time · cost at the start and an archived change's days in the middle, in the lists and on the pages: `list.test.tsx`, `page-parts.test.tsx` and the page tests pass; covers [rjAjqF7nVhMYPsW8djZQbE], [IXF8xyR4tagk4uK6dJToWg], [WT6JMjZHT05e8n6KelxTSa], [aF7ddIL6H9YMYgCbhHJNyP], [t4r2fNc7zeHOTMvwCcWwtX], [ySluKuBK2p94cC32QNV1l7], [azBFUmwtOtbMX1AXUwb0Te], [E4ZNrsHYA6wEsyCnvBhU49], [9lTXcczVuv87oBrt2C09sk], [5UQ1Xs58KJgnM53Jw4bfmJ], [rdYD2j7UkkuTiKcmK0nFoS], [gIew7KuRt3KDnjQ2IH4uos], [HdgZCWks3t85XnANVcnfU4], [l3CCSSKEwiOkA1hFixV6tf], [eleiJR1Q85tJVk0h6EIUxQ], [moor4xE6Uy05rWiEt1KmrP], [V1iUPccrAqVzQm9jZIZIeL], [a5DNFBT3xOnxlnaFDuVn5B], [1JIY33ImKnMxGylxlroIzv]
- [x] 3.2 Add the month's costs to the archive's month dividers: `list.test.tsx` passes; covers [2cc4hJpiTzpjIPmyaD8sXw]

## 4. What rows show

- [x] 4.1 Add the panel-wide `rowAmountChoice`, read through `rowAmount()` with the old `rowTimes` as times, and `stepRowAmount()`, `nextRowAmount()` and `spentInfo()`'s three names: `details.test.tsx` covers the steps, the names, the old `rowTimes` and a restart with `remount()`; covers [dmb8EPaSp5TAKJTxgSIZhf], [2cCmhUBz0xyHIyEmR0nST3], [FMNaOAEoQz1XXtQzyI1aqE], [CzsO2TN7BYXHrhNuc7ENIG], [UGNi33WOiJXu25Fes17Tg4], [GIs2ifwFM2ZDR0PPUlG5IS], [MNmZSQcgCT2D8EWJeyoXCF]
- [x] 4.2 Show costs at the end of change, group and task rows while rows show costs (`rowAmountText()`): `list.test.tsx` and `details.test.tsx` pass; covers [pboB0KdPvPl9JM8aScz4H6]

## 5. Spent view

- [x] 5.1 Drop the Busy/Cost measure row, `measure` and `chooseMeasure()`; follow `rowAmount` through `shownMeasure()`; draw the wall time as the tree's last row: `spent-view.test.tsx` passes; covers [dfps5DW6DbLYsyftEOYLqZ], [ETQmNJwYzPjCUA94H9AGwb], [9jruXSIU5D8mJvBGk0Ra4z], [LcJ94TJGc8RkPbbUdDnXh4], [9xprSRfMjquDm1OP2lFHSn], [xqtP35EItrBTKFZegeOkDQ], [PIdLmcrYrJ0U8RMd6QrWHV], [RNASPzH9uOJMId4clhq9jH], [7Ljt8PNaQRojIIyBLFldqx], [mBG5v0QKYPVxwMKP6sK4sa]
- [x] 5.2 While rows show nothing, end each phase and item row with what its requests ran on and its share (`useLabel()`, `amountBadge({ shareOnly })`): `spent-view.test.tsx` covers the model labels and shares; covers [m7I9iSODU2nX4Zho8bxnc4], [CafytPEt2VmeLq7T8UAcvc], [w0lwC55IhSxMQvEfPdAjEd]
- [x] 5.3 Mark artifact items "+" created, "~" edited, "◇" otherwise, with their text kept: `spent-view.test.tsx` covers the marks; covers [wLip9KU2XXIIJXNqMHGgay], [X6eV4uyPCgDhoky4M05GVH]
- [x] 5.4 Add the phases button (`phasesToggle()`) to the strip while the Spent view shows, counting only phases with items: `spent-view.test.tsx` covers expanding, collapsing and an empty phase; covers [rtAb7DyOp96AactV6haLCE], [Xv3D5Tx0BFgP3wANzQhAXN], [NR4X5FekAxFbbRgMy1bRgX], [MLt0UGxiGxjo7zhzPSWHvL]

## 6. Trees and tabs

- [x] 6.1 End open groups and phases with a divider (`children.end` in `treeNode()`), the last group's giving way to the change's, and keep `openBranchNodes` and `countThatFit()` in step: `list.test.tsx` and `details.test.tsx` pass; covers [QaggD9mm9fZbEywrumnml6], [1fP0hU6tplOIEjUi2eq6Lm], [ryxYcHGNqTI2jKcsk9BEQq]
- [x] 6.2 Disable the chevron of a branch with nothing under it, pointing right, with no guide: `spent-view.test.tsx` covers "Before a phase"; covers [fjgtu8wski5S0tS7ME7ZcN], [WqxAKJvG3sfyu1fpoxp6Tj], [wfNCWPyTmX8G6vrBoaycPW]
- [x] 6.3 Make the selected entry of every tab strip bold (`tab-strip.tsx`): `layouts.test.tsx` passes; covers [EwQqEiv43pF9vwHdPPqbNG], [tUwyvME30rQOeDf1tIHeJ1]

## 7. Checks

- [x] 7.1 Update `CLAUDE.md` for costs, the panel-wide choice and the Spent view, then run `pnpm run typecheck`, `pnpm run lint`, `pnpm test` (354 pass) and `pnpm run check` (clean), and take 280px shots of the Archived tab and a Spent view
