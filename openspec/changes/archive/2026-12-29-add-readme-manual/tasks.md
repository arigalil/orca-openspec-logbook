# Tasks

## 1. Sharp shots

- [x] 1.1 With the person's help, as Orca's window has to be hidden (Cmd+H) and its zoom is theirs to change, take the scenario "tasks on a page, costs" with `orca plugin shot . --scenario` at `--width 350`, once at Orca's usual zoom and once zoomed in to about twice that (design: "Sharp shots, by Orca's zoom"). Verify by the `width` in the two answers and by looking at both pictures whether the zoomed one has more detail, and write the result, with the zoom to use, under that heading in `design.md`.
- [x] 1.2 In the same sitting, look at what the shots show in the place of images: a working session's dot, a proposal's bullets and the About page's icon, in light and dark. Verify by naming each placeholder's size and color in `design.md`, so that the script can cover it.

## 2. The command that makes the pictures

- [x] 2.1 Add the nine states of the design's "The nine pictures" to `src/panel.check.ts`, under names that start with "readme, ", reusing its helpers and the sample changes. Verify that `pnpm run check` draws each without an error, and that `pnpm run typecheck` and `pnpm run lint` pass.
- [x] 2.2 Add `scripts/pictures.mjs` with its command `pictures` in `package.json`, as in the design's "`pnpm run pictures` makes them", with the picture `active` alone in its list. Verify that `pnpm run pictures active` writes `images/manual/active-light.png` and `active-dark.png`, each at most 250 KB, with the numbers on what they name; that it asks to hide Orca's window while that shows; that an unknown name stops it with the list of names; and that `pnpm run lint` passes.
- [x] 2.3 Describe the command in `CLAUDE.md`: under "Commands" its line, and beside the paragraph on the plugin's icon how the pictures are made, that Orca's window has to be hidden, and that a change to the panel's look redoes the pictures that show it. Verify with `grep` that what it names exists.

## 3. The pictures

- [x] 3.1 Add the other eight pictures to the list, with their crops, numbers and images, and make them. Verify by looking at all 18 that each number sits on what the design's table names, that no placeholder shows, that light and dark show the same, that none has more than five numbers, and that each is at most 250 KB.

## 4. The texts

- [x] 4.1 Write `docs/manual.md`: the details of today's "Features" under the eight headings of the README's manual, then "How the panel behaves", with links to the other files by relative paths. Verify by going through "Features" sentence by sentence that each fact is there or in the README's new sections.
- [x] 4.2 Write `docs/timing-hook.md`, from "Time and cost" and "Goals", and `docs/permissions.md`, from "Permissions". Verify in the same way that no fact is lost, and that the goal rule's words are those of `GOAL` in `claude-plugin/hooks/openspec-timing.mjs`, as they are today.
- [x] 4.3 Rewrite `README.md`: the clean picture, the highlights with links, "Install", "Using the panel" with its eight sections in the design's pattern, and the short "Time and cost", "Goals" and "Permissions", with the two note boxes and the Specs tab in one line. Verify that it has at most 1,500 words, that each list has as many items as its picture has numbers, that each alt text has 40 to 150 characters, that the heading "Time and cost" is there, and that "Develop", "Release" and "License" are as they were.
- [x] 4.4 Name `docs/timing-hook.md` in the place of the README as the home of the goal rule, in `CLAUDE.md` and in the comment over `GOAL` in the hook. Verify with `git grep -n README -- CLAUDE.md claude-plugin` that no line still says that the README has the rule, and that `pnpm run test:hooks` passes.
- [x] 4.5 Delete `images/panel.png`. Verify with `git grep -n "panel.png"` that only the archive, the changelog, this change and the sample changes still name it.

## 5. Checks of the whole

- [x] 5.1 Once the person agrees to push the branch, look at the README and the three files in `docs/` on GitHub. Verify that every picture shows, in the version that fits the theme, in light and in dark; that at a phone's width the pictures and lists stay readable; that every link opens its file or heading; and that both note boxes are drawn as such.
- [x] 5.2 Run `pnpm run lint`, `pnpm run typecheck`, `pnpm test`, `pnpm run check`, `pnpm run validate`, `pnpm run release:check` and `openspec validate add-readme-manual --strict`, and `orca plugin inspect` on a copy of the repo's own files, as it refuses the links in `node_modules`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
