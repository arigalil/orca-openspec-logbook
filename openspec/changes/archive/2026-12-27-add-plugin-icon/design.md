# Design

## Context

See proposal.md for the why, and the spec for what shows where. What shapes the approach:

- Orca has two places for an icon, with rules of their own (Orca's `docs/reference/plugin-manifest.md`):
  - The plugin's, `icon` at the top of `orca-plugin.json`: a square PNG or WebP, not animated, at least 128×128 and at most 256 KB, by its path from the plugin's folder. Orca has it since 1.4.160.
  - The panel's, `contributes.panels[0].icon`: the name of a built-in icon, of which `book` is one since 1.4.160, or, from 1.4.274 on, the path of a drawing in one color. Orca draws either in the theme's color.
- Orca refuses a plugin whose icon file is missing, and `scripts/dev.mjs` copies only what its `parts` name to `.orca/dev`.
- `images/` exists already and holds the README's picture, `panel.png`.
- A panel can draw a picture from the plugin's folder with Orca's `Image`, as this one does for its dots. While it loads, Orca draws a gray block in its place.
- On the About page, the plugin's name and its version's badge need all of the narrowest panel, 220px (`partTitle()` in `src/pages/about/page.tsx`): with "v0.16.0" they take 196.8px of the 196px there, measured in a shot of Orca, so the name breaks onto two lines. And nothing above the page's link may come and go, as Orca ignores a press on a link that moved in the last half second.
- `pnpm run lint` checks SVG files too, and refuses one without a `<title>`.

## Goals / Non-Goals

**Goals:**
- One drawing in the repo, from which the picture can be made again.
- `engines.orca` stays at `>=1.4.260`.

**Non-Goals:**
- A build step for the picture. It is made by hand when the drawing changes, which should be rare.

## Decisions

### A flat book in two greens

The drawing, whole but for the notice (see "The notice goes in the drawing"):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <title>OpenSpec Logbook</title>
  <rect width="512" height="512" rx="116" fill="#166534"/>
  <g transform="translate(40 40) scale(18)">
    <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H19A1 1 0 0 1 20 3V21A1 1 0 0 1 19 22H6.5A2.5 2.5 0 0 1 4 19.5Z" fill="#86efac"/>
    <path d="M7 17H20V20H7A1.5 1.5 0 0 1 7 17Z" fill="#166534"/>
    <path d="M8.4 9.8L11 12.4L15.8 6.8" fill="none" stroke="#166534" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
```

The person chose it among several rounds of drafts. `#86efac` is the green that Orca's dark themes use for success. `#166534` is one step darker than the one its light themes use, `#15803d`.

| Contrast | `#15803d` | `#166534` (chosen) | `#14532d` |
|---|---|---|---|
| Tick on the book, and book on the square | 3.6 | 5.1 | 6.5 |
| Square on Orca's dark background, `#0a0a0a` | 3.9 | 2.8 | 2.2 |
| Square on white | 5.0 | 7.1 | 9.1 |

Alternatives:
- `#15803d` for the square and the tick, Orca's exact green: the tick, the one thin shape, is only just over the 3 to 1 that icons need.
- `#15803d` for the square and a darker tick alone: the square stays clearer on dark themes, but takes a third color.
- A book drawn as a real one, with cloth, paper and a ribbon: richer, but about 186 KB, and its details go at small sizes.
- Marks without a book, such as a folded tick: they say less of a logbook, and Orca has no built-in icon like them for the sidebar.

### A 512px PNG beside its SVG

`images/icon.png` is what the manifest names, and `images/icon.svg` its source. 512px is four times Orca's minimum, sharp on any display, and 9 KB.

Chrome makes the picture, with the corners transparent, from the root of the repo:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$(mktemp -d)" --hide-scrollbars --force-device-scale-factor=1 --default-background-color=00000000 --window-size=512,512 --screenshot="$PWD/images/icon.png" "file://$PWD/images/icon.svg"
```

Tried with the drawing above: 8,775 bytes, which `orca plugin validate` of Orca 1.4.324 accepts in a copy of the plugin with `book` for its panel and `>=1.4.260`.

Alternatives:
- A script in `package.json`: it would need a renderer among the dev tools, for something done once.
- WebP: Orca takes it, but 9 KB leaves nothing to gain.

### The sidebar uses Orca's built-in book

`"icon": "book"` for the panel. It is the outline that the drawing follows, so the two are seen as one, and it works in every Orca version the plugin supports.

Alternative: a drawing of the plugin's own, with the tick. It needs `engines.orca` at 1.4.274, and everyone on an older version would get no more updates, for a detail of a few pixels.

### On the About page, the icon stands above the name

The first row of the plugin's part is an `Image` of `images/icon.png`, the file that the manifest names (`pluginIcon` in `src/entities/release/about.ts`, beside the plugin's name, which a test compares with the manifest), in a `Box` of 48 by 48 that doesn't shrink, keyed `about-plugin-icon`. The box keeps the picture's place while it loads, so the link under it never moves. Its `alt` is empty, as the name right under it says the same.

It takes 56px of height with the gap under it, on a page that is short.

Alternatives, drawn at 320 and 220px:
- 40px at the left of the name and the sentence: more compact, but it leaves the name and the badge 48px less, so they no longer fit on one line in a panel up to about 270px wide.
- 20px right before the name: it takes room from them too, and the icon is at its smallest.
- In the header, before "About": that line names the page, not the plugin.

### The version goes under the name where it doesn't fit beside it

The row of `partTitle()` gets `wrap`, which Orca's `Box` has in 1.4.260 too. Where the name and the badge don't fit on one line, the badge then moves under the name, 4px down, and the name stays whole. This broke before the icon came, once the version had two digits in the middle, and the icon's own row neither helps nor harms it.

Alternatives:
- No gap between the two: it fits today, but looks cramped, and the next longer version, such as "v0.16.10", breaks the name again.
- Leave it: the name breaks right under the new icon, where it shows most.

### `parts` names the file, not the folder

`scripts/dev.mjs` gets `images/icon.png` in `parts`, which takes a file as well as a folder. The whole of `images/` would copy the README's picture on each change too.

The script watches only `src/` and the manifest, so a new picture reaches the copy with the next save there, or the next `pnpm run dev`. That is enough for a file that rarely changes.

### The notice goes in the drawing

The book is redrawn from the outline of Lucide's `book`, whose ISC license asks for its notice in all copies. The full text goes into `images/icon.svg` as a comment, which changes nothing in the picture: an installed plugin holds the whole repo, so the notice comes with the PNG. The README's "License" section names Lucide and points to that file.

Alternative: a file of notices at the root. Worth it once there is a second one.

## Risks / Trade-offs

- [On dark themes the square has a contrast of 2.8 to 1, under the 3 to 1 that icons need] → The book carries the shape: it has about 14 to 1 against the same background. The person chose this over a brighter square.
- [People who know the tab by its old icon may look for it after the update] → The changeset, and so the release notes, names both icons. The tab's name and its place stay.
- [The gray block that Orca draws while a picture loads may flash as the About page opens] → It is 48px, once for each opening, and nothing moves. Task 3.2 looks at it in Orca.
- [Another plugin may use `book` too] → The tab's tooltip names the plugin, as today. None of the other OpenSpec plugins installed here uses it.
- [Orca 1.4.260 wasn't run here, only 1.4.324] → Orca's documentation gives both fields since 1.4.160.
