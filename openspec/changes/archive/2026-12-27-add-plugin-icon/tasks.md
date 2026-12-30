# Tasks

## 1. The plugin's icon

- [x] 1.1 Add `images/icon.svg`: the drawing in the design's "A flat book in two greens", with a comment after its `<title>` that names it as the source of `icon.png` and holds Lucide's ISC license in full, taken from https://github.com/lucide-icons/lucide/blob/main/LICENSE (design: "The notice goes in the drawing"). Verify that `pnpm run lint` passes. Covers [NdVwVgnHxcMzYl0aYiyv27].
- [x] 1.2 Make `images/icon.png` from it with the command in the design's "A 512px PNG beside its SVG". Verify with `file` that it is a 512 x 512 RGBA PNG, that it is under 256 KB, and by looking at it that it is the light green book with the dark green tick, its corners transparent. Covers [6bBo96csKxlpBu7X2dvrla].
- [x] 1.3 Name it in `orca-plugin.json`, as `"icon": "images/icon.png"` after `description`, and in `parts` of `scripts/dev.mjs`, whose comments then say that the copy holds the icon too (design: "`parts` names the file, not the folder"). Verify that `pnpm run validate` passes, that `.orca/dev/images/` holds `icon.png` alone after `pnpm run dev` has started, and that `orca plugin validate .orca/dev` passes. Covers [Hg7VAnqAjk5mdqhFFt8ABw].
- [x] 1.4 Name Lucide and `images/icon.svg` in the README's "License" section. In `CLAUDE.md`, say under "Commands" that the copy `scripts/dev.mjs` loads holds the icon too, and that the icon's drawing is `images/icon.svg`, with where the command that makes the PNG is. In the Purpose of `openspec/specs/sidebar-panel/spec.md`, name the plugin's icon, as a delta can't. Verify that `openspec validate --specs --strict` passes, and that the README's link opens the file.

## 2. The icon of the panel's tab

- [x] 2.1 Set the panel's `icon` in `orca-plugin.json` to `book`, and say "(book)" for "(layers)" in the README's "Install" section. Verify that `pnpm run validate` passes with `engines.orca` still at `>=1.4.260`, and with `git grep -n layers` that nothing else names the old icon but the archive, the changelog, the sample changes and the gallery's list of icons. Covers [nF3IIy8x2heP8ED5S5ApLV], [A38HecxpcbgIYXMCrJQyoE].

## 3. The icon on the About page

- [x] 3.1 Draw the icon as the first row of `pluginPart()` in `src/pages/about/page.tsx`, and name its key in the page's comments (design: "On the About page, the icon stands above the name"). Verify with tests in `page.test.tsx`: the icon's box comes right before the row of the name, 48 by 48, and holds an `Image` of the file that `orca-plugin.json` names as `icon`, with an empty `alt`; it is there before the first answer on the versions, and with an update available. Verify too that the page's other tests pass unchanged, and that `pnpm run check` reports no error for its "about" scenarios. Covers [lo2cw486TdE9afydO7nfUi], [VyWjud8RwZ3OgbrJ2QjJMm], [VAy0IZWY0QBTgipppz5uUX].
- [x] 3.2 With `pnpm run dev` running, look at the About page in shots at `--width 220` and `320`, in light and dark. Verify that the name stays whole on one line under the icon, with its badge beside it at 320 and under it at 220, that the icon is sharp, and, as the page opens, that nothing under it moves. Covers [YyLf29TPS7hcYnJ5RV6hLo], [VyWjud8RwZ3OgbrJ2QjJMm].
- [x] 3.3 Say in `CLAUDE.md`, where it describes the About page, that it starts with the icon and why that stands above the name. Verify with `grep` that what it names exists.
- [x] 3.4 Add a changeset (`pnpm changeset`, minor) that says that the plugin has an icon, which its About page shows too, and that its tab in the sidebar shows a book where it showed layers. Verify that `pnpm run lint` passes.
- [x] 3.5 Have the version's badge move under the name where it doesn't fit beside it, in `partTitle()`, and correct its comment, that of the icon's row and `CLAUDE.md` on what fits at 220px (design: "The version goes under the name where it doesn't fit beside it"). Verify with a test in `page.test.tsx` that both parts' title rows wrap, which fails without the fix, and with every check of 4.2 again. Covers [YyLf29TPS7hcYnJ5RV6hLo].

## 4. Checks of the whole

- [x] 4.1 With `pnpm run dev` running, and with the person's help, as Orca's shots show the panel alone, look at both icons in Orca, in a dark and a light theme. Verify the scenarios of `sidebar-panel`: the green book with the tick beside the plugin's name in Settings → Plugins, with nothing around its corners; and the line-drawn book on the panel's tab, in the color of the other tabs' icons and unlike the tab of a plugin with the layers icon. Covers [nF3IIy8x2heP8ED5S5ApLV], [A38HecxpcbgIYXMCrJQyoE], [Hg7VAnqAjk5mdqhFFt8ABw], [6bBo96csKxlpBu7X2dvrla], [NdVwVgnHxcMzYl0aYiyv27].
- [x] 4.2 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate`, `pnpm run release:check` and `openspec validate add-plugin-icon --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
