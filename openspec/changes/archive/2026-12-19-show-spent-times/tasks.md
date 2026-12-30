# Tasks

The code for these tasks is already on the branch (uncommitted). Each task checks one part against the specs and ticks once its checks pass. A task that finds a gap fixes it first.

## 1. Per-task busy times in the worker

- [x] 1.1 Check that `taskTimes()` in `src/shared/openspec/timing.ts` splits busy time as the `panel-data` delta's "A task's busy time" ([R6mehy0dMi9YqL0mRp5O3Q], [BJxHzlAnchwhM3ijCp1ckk], [GobXGr47Z88OK27b0eIESf]) says: in turn, across turns, in the same edit, never ticked. Verify the `taskTimes` test in `src/shared/openspec/timing.test.ts` passes, and that `npm run timing -- show-full-task-text` gives the same per-task times.
- [x] 1.2 Check that `readChange` in `src/openspec-reader/scan.ts` sets `Task.busyMs` for ticked tasks and leaves it out without a log. Verify the "gives each task ticked…" test in `src/openspec-reader/scan.test.ts` passes, and that `orca plugin dev request . openspec.archive` returns per-task `busyMs` on Orca's runtime. Covers [zeg5iNL0TTRj9uqtTrnq7b].

## 2. Counts, progress row and archived rows

- [x] 2.1 Check the count colors in change and group rows, active and archived ("Count colors" ([oone2QQrJRHRjCcSVBepAo], [6crcvD5b5EZJWuEU7EcdK0], [ChppMPKYl17uMDhpsciEWC]), "Change rows" ([wcpYYp6pDRBJpG5dUVI0HG], [qQWyXcSbjNCCwZ4ctJozPI]), "Task groups" ([KpVWbPa0prVUNgmbLWXzrs])). Verify the orange-counts test in `src/widgets/changes/list.test.tsx` and the group-row tests in `details.test.tsx` pass. Also covers [VEmBzx2ZyWKPS3mxn8SrnC].
- [x] 2.2 Check the progress row: "Spent <time>", the archive date first for archived changes, the muted count, and the placeholder (i) named "Time details" that does nothing ("Change progress row" ([EcIXpuekuDCXBa3pzpFRIS]), "Change time" ([rjAjqF7nVhMYPsW8djZQbE], [IXF8xyR4tagk4uK6dJToWg], [WT6JMjZHT05e8n6KelxTSa], [aF7ddIL6H9YMYgCbhHJNyP], [t4r2fNc7zeHOTMvwCcWwtX], [ySluKuBK2p94cC32QNV1l7]), "Archive date in the progress row" ([azBFUmwtOtbMX1AXUwb0Te], [E4ZNrsHYA6wEsyCnvBhU49], [9lTXcczVuv87oBrt2C09sk]), "Time details button" ([Y1CtGAVPWuaaC6NRIQr8IV])). Verify the progress-row tests in `details.test.tsx` and the change pages' tests pass.
- [x] 2.3 Check that archived rows show the name without a date ("Archived change rows" ([vtQxGKDPxzBZOThSaHLOL5], [zPlka1Tthwxfr0vmbri0Vz], [WYzkGAKCOeHzw93UQI2wSg])), and the month dividers with their spent totals ("Archive months" ([2cc4hJpiTzpjIPmyaD8sXw], [ktFhJoFtolqCgQTZSRqBIp], [BymZH1SApA0bEHyoOr4dkg])). Verify the month-divider test in `list.test.tsx` passes, and check a live shot of the Archived tab at 280 and 360px.

## 3. Dashboards

- [x] 3.1 Check the list dashboards' cells: "Spent" in place of "Updated" and "Last archived", no "Oldest" on Done, and orange "Tasks" while tasks are left ("List dashboard" ([jRtEe8D0mOMeDhnAo3c2hp], [2HAvbknd7IuVU62kg5WfYL], [PryNkJBYDEeojIq9rI5Uiw]), "List dashboard's values" ([GSAmDOpipxtgNDE4CwT3MH], [H2i6XckTluoat6REWeOTcT], [tFvPzCAQQvJcmg5IYA3AuY], [8YFLdatUzFppPT6xCtKw4f]), "List dashboard of each Active state" ([yQsxk1dI5if4aHyynM9yyH], [vodjGBEarJDfwuYx1MQGy2]), "Tasks left in a list dashboard" ([NOqjA1Z2725X4jzdANF8xn], [u8o5tkGIu34bpfKHpnGcAa])). Verify `src/pages/active/page.test.tsx` and the Archived tab's dashboard tests pass.
- [x] 3.2 Check the change pages' dashboards: active "Spent", "Tasks", "Next"; archived "Spent", "Archived", "Tasks"; the "Tasks" colors; the 8px space above the progress row ("Change dashboard" ([HdgZCWks3t85XnANVcnfU4], [l3CCSSKEwiOkA1hFixV6tf]), "Change dashboard's values" ([bLKnbmF0uYSMkxZxF69tRu], [GrrVOD0Wq6TYrn4HeYqsCC], [9d1A3IrNY7dNHrqtxrHeAw], [ltcCiGlc9DA2iKNB4bS01a]), "Tasks on a change's page" ([y4AyHrgSY2Uv6Pqm3emsNt], [JlkQg0ArIfBt5ApnyNNRsc], [EKJWme81kuU9Bmg1cTuVgR])). Verify `src/pages/active-change/page.test.tsx` and `src/pages/archived-change/page.test.tsx` pass.

## 4. Times at the end of rows

- [x] 4.1 Check the Spent cells' info buttons in every list and on both change pages: shown only with something to show, named "Show times" / "Hide times", outlined while on, one shared choice ("Times button in a list's Spent cell" ([FMNaOAEoQz1XXtQzyI1aqE], [CzsO2TN7BYXHrhNuc7ENIG], [wSfZQS6wXvElPSOwydF21Q]), "Times button in a change's Spent cell" ([GIs2ifwFM2ZDR0PPUlG5IS], [MNmZSQcgCT2D8EWJeyoXCF], [TEJxouMQ2lZuaIqmVsuCpc])). Verify the times test in `src/widgets/changes/details.test.tsx` passes.
- [x] 4.2 Check the times at the end of change, group and task rows, and at the end of an open task's full text with no-break spaces ("Times at the end of rows" ([tpCv3vvcBovZWq84mPYziQ], [80xPTe7D6g5w4ScBA3wZmi], [E8PgMEVpxeGGs4J9mTpf7j]), "An open task's time" ([XL7auyrNHgkJKtjzBTTEPJ], [wfGBkcpobKBviAJnuOo9mH])). Verify the same test's row and full-text assertions pass, and check a live shot with times on.
- [x] 4.3 Check that the choice is remembered per scope and across a remount ("Remembered times" ([dmb8EPaSp5TAKJTxgSIZhf], [2cCmhUBz0xyHIyEmR0nST3])). Add a test to `src/widgets/changes/details.test.tsx` that shows the times, calls `remount()`, and finds them still shown, and that a different scope starts with them hidden. Verify it passes.
- [x] 4.4 Check that "expand all" counts the time nodes. Verify the "counts the busy times of archived rows that show" test in `list.test.tsx` passes, with the drawn size between 3,500 and 4,500.

## 5. Docs and integration

- [x] 5.1 Update CLAUDE.md: add the times choice (`rowTimes`) to the person's choices under "Memory", and per-task `busyMs` to "Data" and "Timing". Verify that `npm run lint` passes and that CLAUDE.md names `rowTimes` and `taskTimes`.
- [x] 5.2 Run the full checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run check`, and `openspec validate show-spent-times --strict`. Verify that all pass.

## Workflow follow-up

- Rebuild this session's turns for the change from its transcript with `npm run timing:rebuild -- show-spent-times <session>` (dry run first), then `--write`.
- Archive with the `openspec-archive-change` skill once applied, so the deltas merge into `openspec/specs/`.
