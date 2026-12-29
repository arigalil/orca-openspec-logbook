# Proposal

## Why

The plugin's icon is flat, in two greens, and its book is narrower than high, so the space beside it is wider than the space over and under it. The plugin's page in Orca's directory is about to show that icon large on a cover, where it looks plain and uneven.

## What Changes

- The icon gets gradients. The book runs from mint over sky blue and lilac to pink, on a square that runs from midnight blue to violet.
- The tick and the gap over the book's pages are cut out of the book, so the square's gradient shows through them.
- The book gets as wide as it is high and a little smaller, so the space around it is the same on all four sides.
- The cover and the screenshots of the directory's page get a backdrop in the icon's violet in place of green.
- The cover and the README's pictures of the About page show the new icon.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `sidebar-panel`: "The plugin's icon" names the new colors, what shows through the tick, and the even space around the book. The contrast it asks for stays.

## Impact

- `images/icon.svg` and `images/icon.png`, which Orca shows in its list of plugins, in its directory and on the panel's About page.
- `scripts/pictures.mjs`: the colors around the panels in the directory's pictures.
- `images/listing/` and `images/manual/about-*.png`, made again.
- `CLAUDE.md` and a changeset.
- No code of the panel or the worker changes, and there is no new dependency or capability to approve.
- **Not covered:**
  - The panel's tab in the sidebar, which keeps Orca's built-in book in the theme's own color.
  - The panel's colors: its progress lines stay green and yellow, as the theme gives them.
