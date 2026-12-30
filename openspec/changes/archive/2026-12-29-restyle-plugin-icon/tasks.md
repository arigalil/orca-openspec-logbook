# Tasks

## 1. The icon

- [x] 1.1 Draw `images/icon.svg` as in the design's "A book cut out in gradients", with the comment that holds Lucide's license after its `<title>`. Verify that `pnpm run lint` passes. Covers [Hg7VAnqAjk5mdqhFFt8ABw].
- [x] 1.2 Make `images/icon.png` from it with the command in the design of `add-plugin-icon`, under "A 512px PNG beside its SVG". Verify that it is a 512 x 512 RGBA PNG under 256 KB with transparent corners, that the book is 96px from all four edges, that the lowest contrast between book and square at one point is at least 4.5 to 1, that the book, the tick and the gap can be told apart at 24px on a dark and a light background, and that `pnpm run validate` passes. Covers [f6d7ZnqHIsZ5vCQ1n1BC6k].
- [x] 1.3 Replace the changeset `widen-the-icons-book.md` by one for this change (minor) that says how the icon looks now. Verify that `pnpm run lint` passes and that no other changeset names the icon.

## 2. The pictures

- [x] 2.1 Set the colors of the design's "The directory's pictures take the icon's violet" in `canvases` of `scripts/pictures.mjs`, and say in `CLAUDE.md`, where it describes these pictures, that their backdrop follows the icon's colors, and that a new icon needs the cover and the About pictures made again. Verify that `pnpm run lint` passes and that no green value is left in `canvases`.
- [x] 2.2 With Orca's UI zoom at about 158% and its window hidden by the person, run `pnpm run pictures listing about`. Verify by looking at all eight that the dots, bullets and icon stand in their places, that no text is cut in half and nothing of Orca's window shows, that the command calls none too soft or too heavy, and that the About pictures differ from the committed ones in the icon alone.

## 3. Checks of the whole

- [x] 3.1 Run `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run check`, `pnpm run validate`, `pnpm run release:check` and `openspec validate restyle-plugin-icon --strict`. Verify that all pass.

## Workflow follow-up

- Archive the change with the `openspec-archive-change` skill once it's verified.
