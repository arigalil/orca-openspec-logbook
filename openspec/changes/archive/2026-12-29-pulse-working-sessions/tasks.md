# Tasks

## 1. The marks

- [x] 1.1 In `src/widgets/changes/chat-status.ts`, give `working` the two sizes of the pulse, and `needs-you` the yellow ● with a blank mark at the other step (see design.md's table), and bring its comments, that of `openStatus()` in `src/app/sessions.tsx` and those of `LeafMark` and `boxedMark()` in `src/shared/ui/tree.tsx` in line. Change what `src/app/sessions.test.tsx`, `src/widgets/changes/list.test.tsx` and `src/pages/active-change/page.test.tsx` expect of the marks, the theme's image among them. Verify that these three files and `src/shared/ui/tree.test.tsx` pass, each alone. Covers [pNBUQhBvaWkzOSGHctaAc2], [onZcWaVP0pLwU74iqqQu8E], [AZuBZDIUlKU4NcMYoiIijY], [jXailZTqV8PXbB6loEEkpj], [QJOqWG0MuFSk3r99IVQ9T2], [OWTVtcv8Ryy7RcIMqbvLyt], [zR3SesnRSxeDnmFXuTjNPL], [Ob8CAlIxr5TgivAbsHCLA8], [hXIRVJWKgUMi16cbYjtbrq], [F585hpKrzQg2IDRAPYJqh4], [GFkifRPv2g8qcovf7wzEYJ], [pX2GpBWlcn4dd6HyPU32Jj], [RwFcSLk44JQuXFS8FUV8dU], [t7wbZWGUN8HfWH5FiIC2Eq], [6TveKT3mU2XSlDasHrSPld], [pAkz9DEVZUJENTPimy3nYp], [oKargnyjkG9usCOdrRHGTE], [bgY3Bb3MDZDNL6JzAWTYLF].
- [x] 1.2 Give the fixtures that measure the largest layouts sessions that work, whose mark is now the largest: `mostChats()` in `src/testing/fixtures.ts` and the test in `src/widgets/changes/list.test.tsx` that counts the marks of the chats on changes. Verify that the latter still finds 5 nodes for a mark, and that the tests of the longest footer and the largest page pass.

## 2. The step

- [x] 2.1 In `src/entities/chat/data.ts`, have `pulse()` step while a listed open chat isn't idle, and bring its comments, those of `isMarkFull()` and `startChatReads()`, and that of `setup()` in `src/app/setup.ts` in line. In `src/app/setup.test.ts`, cover a chat that works (9px and 6px in turn, one draw a second, its box and its title in place), one that needs the person (the dot and nothing in turn, the same way), one of each on the same step, and idle ones alone (no draw), and in the two other test files the same marks on a change's row and page. Verify that these tests pass. Covers [pNBUQhBvaWkzOSGHctaAc2], [onZcWaVP0pLwU74iqqQu8E], [AZuBZDIUlKU4NcMYoiIijY], [QJOqWG0MuFSk3r99IVQ9T2], [Ob8CAlIxr5TgivAbsHCLA8], [RwFcSLk44JQuXFS8FUV8dU], [t7wbZWGUN8HfWH5FiIC2Eq], [6TveKT3mU2XSlDasHrSPld], [pAkz9DEVZUJENTPimy3nYp], [Inj7vzIEFMui6hmaDyPx1o], [oKargnyjkG9usCOdrRHGTE], [bgY3Bb3MDZDNL6JzAWTYLF].
- [x] 2.2 Remove `needYou` from `src/worker.ts`, `src/shared/openspec/protocol.ts`, `src/entities/chat/samples.ts`, `src/testing/fixtures.ts`, `src/panel.check.ts` and the tests. Verify that `grep -rn needYou src` finds nothing and that `pnpm run typecheck` and `src/worker.test.ts` pass.

## 3. The docs

- [x] 3.1 In `README.md`, say in the text on the Sessions footer that a circle pulses while the session works and blinks while it needs you, and in the picture's alternative text that a circle after a change's name blinks when the session needs you. Verify by reading that no other sentence there says how a circle moves.
- [x] 3.2 In `CLAUDE.md`, correct "Reading" (which marks the heartbeat steps, and that a chat that only works now has the panel drawn too) and "Orca limits" (the dot that pulses is that of a session that works). Verify that `grep -n "pulse" CLAUDE.md` shows nothing outdated.
- [x] 3.3 Add a `minor` changeset that says what a session's circle does now. Verify that `pnpm changeset status` lists it.

## 4. The whole

- [x] 4.1 Verify that `pnpm run types`, `typecheck`, `lint`, `test`, `check` and `validate` pass, and `openspec validate pulse-working-sessions --strict`.
- [x] 4.2 Load the plugin with `pnpm run dev`, once the person has agreed to what that grants, and verify with `orca plugin dev request local.openspec-logbook openspec.chats` that the answer has no `needYou`. On the live panel, in the dark theme and the light one, verify that a working session's circle pulses and that of one that needs the person blinks, in the footer, its collapsed heading, on a change's row and on its page, with nothing beside them moving and no gray block as a session goes from idle to working.
