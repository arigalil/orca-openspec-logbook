# Tasks

## 1. One place for a session's status

- [x] 1.1 Move `chatMark()` with its table and `chatStatusOf()` from `src/widgets/changes/list.tsx`, and `statusWords` from `src/app/sessions.tsx`, to a new `src/widgets/changes/chat-status.ts`, and export `chatMark()` and `statusWords` from the slice's `index.ts` for the footer (design: "A chat's status gets a file of its own"). Update what `CLAUDE.md` says of where the three are. Verify that `pnpm test` passes with no test changed, and `pnpm run lint` with its layer rules and import cycles.

## 2. The status on a change's page

- [x] 2.1 Let `progressRow()` in `src/shared/ui/progress.tsx` take a `mark` beside `start`, in a box that keeps its width, and hand it on in `dashboard()` (design: "The row's start can have a mark"). Verify with tests in `progress.test.tsx` for the mark's box, its place before the text with and without a `middle`, and that a row without a mark draws as before.
- [x] 2.2 Add `progressStart()` to `src/widgets/changes/details.tsx` and use it in `src/pages/active-change/page.tsx` (design: "`progressStart()` picks what the row starts with"). Verify with tests in `src/pages/active-change/page.test.tsx` for the scenarios of "Session's status in the progress row" ([OWTVtcv8Ryy7RcIMqbvLyt], [x5P2SD5fNBHgEC9iAUJZtl], [zR3SesnRSxeDnmFXuTjNPL], [tnu7cLG2ciR2xcWan0yVXq], [XU4uiSnHYCiBhCbGAVXsxL], [e7PomskCOYEcX5JyYJD8h8], [Uz1wXvSL0Y9l19ncut4uuc], [Q7U9yNoarxKPahN2IlnYUK]) and for "A session on the change" ([5fGQ8eKRT0N9CcypvA5Hue]) of "Change time", and with one in `src/pages/archived-change/page.test.tsx` that an archived change with an open session on it still starts with its time. Also covers [HdgZCWks3t85XnANVcnfU4], [fdVJbR2Vn7sjNEKVb0JM32], [iqFa1q8abqBROeI5uCwTlh].
- [x] 2.3 Cover "Following a session's status" ([Ob8CAlIxr5TgivAbsHCLA8], [VrBlLoNOPIjrQ0s5j9Jnrw], [5iVFR3g30MVrFEP1QgTaDn], [xFV1LyRRMITIQyabX4kouF], [Kbyju9m7XU6Y5NnZH4GHkP]) with tests that step the heartbeats on a change's page: the dot pulses in step with the footer's, a status event changes the row, a closed session and one that goes on to another change bring the time back, and a failed read leaves the status. Verify that they pass, and that a page without a session that needs the person isn't drawn by a beat.
- [x] 2.4 Give the test "draws no more than `pageNodes` around the rows of a page" a page with a session on it that needs the person, and raise `pageNodes` in `src/widgets/changes/room.ts` if it fails, with the numbers that `CLAUDE.md` gives under "Orca limits". Verify that `pnpm test` passes.
- [x] 2.5 Update `CLAUDE.md`: what the progress row of a change's page starts with, and that a change's time shows there only without a session on it. Verify that no sentence there still says that the row always starts with the time.

## 3. What people read

- [x] 3.1 Update `README.md`: the status under the progress line, in "A page per change", and that it comes from the timing hook's logs, as the circle in the list does. Verify that it says where the time is meanwhile.
- [x] 3.2 With the person's approval of the development copy, make `images/panel.png` again over the sample changes, in the form of the old one, with the page of `add-data-worker`, which has a working session, in the middle column, and check its description in `README.md`. Verify by looking at it that each callout points at something that shows, and that the row under that page's progress line starts with a yellow dot and "working".
- [x] 3.3 Add a changeset (`pnpm changeset`, minor) that says that a change's page now shows how the session on it is doing, in place of the time and cost under its progress line. Verify that `pnpm run lint` passes.

## 4. Checks of the whole

- [x] 4.1 Add scenarios to `src/panel.check.ts` for a change's page with a session on it, one for each status, and take shots of them at `--width 220`, `280` and `320`, in light and dark. A scenario's shot leaves images out, so look at the pulsing dot in the development copy. Verify "Room for a session's status" ([3U9yGYUqKgK3wS7DHyPHLp], [Xiu9tEileKAD7TpXlts3h8]):
  - the dot, the status and the count show whole at 220px, with a count of four digits, such as "12/48 · 25%";
  - the word starts at the same place for all three statuses, and the line, the count and what is under them are where they are without a session.
- [x] 4.2 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate` and `openspec validate show-session-status --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
