# Proposal

## Why

The plugin has no icon of its own, so nothing sets it apart beside its name in Orca's list of plugins. In the right sidebar its tab has Orca's `layers` icon, which other OpenSpec plugins use too: with two of them installed, their tabs look the same.

## What Changes

- The plugin gets an icon: a light green book with a dark green tick on its cover, on a dark green square with rounded corners. It is flat, with two colors, so it stays clear at small sizes and on dark and light themes.
- The panel's tab in the right sidebar shows Orca's built-in `book` icon instead of `layers`, so the plugin is a book in both places. Orca draws that one in the theme's own color, as it does every tab's.
- The About page starts with the plugin's icon, above its name. In a narrow panel, the version moves under the name where it doesn't fit beside it, so the name no longer breaks onto two lines.
- The oldest Orca version the plugin supports stays 1.4.260.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `sidebar-panel`: two new requirements, for the plugin's icon and for the icon of the panel's tab. Its other requirements stay as they are.
- `about-page`: "The plugin on the About page" says that the page starts with the icon, then the name under it.

## Impact

- `images/icon.svg` and `images/icon.png`: the drawing and the picture made from it, which Orca shows.
- `orca-plugin.json`: the plugin's `icon`, and the panel's.
- `scripts/dev.mjs`: the copy that `pnpm run dev` loads needs the picture too, or Orca refuses it.
- `src/pages/about/page.tsx` and its tests: the icon above the name.
- `README.md`, `CLAUDE.md` and a changeset.
- The book follows the outline of an icon of Lucide's, under the ISC license, so its notice comes along.
- The worker doesn't change, and there is no new dependency or capability to approve.
- **Not covered:**
  - The plugin's own drawing in the sidebar. Orca takes one from 1.4.274 on, in one color, so it would drop older versions for one small detail, the tick.
  - An icon for the Claude Code plugin `openspec-timing`.
  - The icon elsewhere in the panel, such as in its header, or at the top of the README.
