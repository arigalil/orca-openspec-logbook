# Design

## Context

See proposal.md for the why, and the spec for how the icon looks. What shapes the approach:

- Orca takes a square, static PNG or WebP of at least 128×128 and at most 256 KB. Its community catalog encodes it again, at 256×256.
- `images/icon.svg` is the source of `images/icon.png`. The command that makes the one from the other is in the design of the change `add-plugin-icon`, under "A 512px PNG beside its SVG", and stays as it is.
- The working tree already holds a first step, not committed: the book is as wide as it is high, still in greens, with a changeset, `widen-the-icons-book.md`. This change takes its place.
- It also holds the pictures of the directory's page (`images/listing/`), not committed either. `canvases` in `scripts/pictures.mjs` has the colors around their panels, greens chosen for the old icon.
- `scripts/pictures.mjs` takes its shots only while Orca's window is hidden, so making the pictures again needs the person's help for a moment.

## Goals / Non-Goals

**Goals:**
- One drawing from which the picture can be made again, as before.
- A contrast that holds at every point of the gradients, not between two chosen colors alone.

**Non-Goals:**
- An animated icon, which Orca refuses.
- Another size or version of the icon for light themes: one has to do for both.

## Decisions

### A book cut out in gradients

The drawing, whole but for its comment with Lucide's license, which stays after the `<title>` and says that the book is wider than Lucide's:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <title>OpenSpec Logbook</title>
  <defs>
    <linearGradient id="square" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1026"/>
      <stop offset=".5" stop-color="#1e1b4b"/>
      <stop offset="1" stop-color="#3b1a6b"/>
    </linearGradient>
    <radialGradient id="violet" cx=".9" cy=".95" r=".7">
      <stop offset="0" stop-color="#7c3aed" stop-opacity=".45"/>
      <stop offset="1" stop-color="#7c3aed" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cyan" cx=".05" cy=".05" r=".6">
      <stop offset="0" stop-color="#0891b2" stop-opacity=".4"/>
      <stop offset="1" stop-color="#0891b2" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="book" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6ee7b7"/>
      <stop offset=".333" stop-color="#7dd3fc"/>
      <stop offset=".667" stop-color="#c4b5fd"/>
      <stop offset="1" stop-color="#f5b8f0"/>
    </linearGradient>
    <mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
      <rect width="24" height="24" fill="#fff"/>
      <path d="M5 17H23V20H5A1.5 1.5 0 0 1 5 17Z" fill="#000"/>
      <path d="M8.4 10.6L11 13.2L15.8 7.6" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </mask>
  </defs>
  <rect width="512" height="512" rx="116" fill="url(#square)"/>
  <rect width="512" height="512" rx="116" fill="url(#violet)"/>
  <rect width="512" height="512" rx="116" fill="url(#cyan)"/>
  <g transform="translate(64 64) scale(16)">
    <path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H21A1 1 0 0 1 22 3V21A1 1 0 0 1 21 22H4.5A2.5 2.5 0 0 1 2 19.5Z" fill="url(#book)" mask="url(#cut)"/>
  </g>
</svg>
```

A mask, not shapes in the square's color as before: a shape would need the square's gradient at its very place, and would show an edge where it runs out of the book.

The person chose these colors, "iris", among five drafts. The lowest contrast is that between the book and the square at the same point, measured at every fourth pixel of the book in the drawn picture, with the book 360px wide:

| Draft | Square | Book | Lowest contrast |
|---|---|---|---|
| iris (chosen) | midnight blue to violet | mint, sky blue, lilac, pink | 6.4 |
| nebula | indigo to magenta | white to soft pink | 5.7 |
| aurora | deep green to teal | lime, green, cyan | 5.0 |
| ocean | navy to teal | ice blue to mint | 4.9 |
| dusk | purple to burnt orange | cream, gold, peach | 4.7 |

### The book is 320px, with 96px around it

It was 288 by 360, with 112px beside it and 76px over and under it. Drawn at 24, 48 and 84px on dark and light, with iris:

| Book | Space around it | Lowest contrast | How it looks |
|---|---|---|---|
| 360px | 76px | 6.4 | fills the square, as the person found too large |
| 340px | 86px | 6.5 | hard to tell from 360 |
| 320px (chosen) | 96px | 6.7 | clearly smaller, and the tick still reads at 24px |

The tick keeps its share of the book, but stands 13px lower than first drawn, in the middle of the cover, as the person asked once they saw it: 70px under the book's top edge and 42px over the gap of its pages. Drawn 8 and 19px lower too: 8px hardly shows, and at 19px the tick crowds the gap.

### The directory's pictures take the icon's violet

In `canvases`, the green values go, and all others stay:

| | Dark | Light |
|---|---|---|
| `back` | `#0b0b16` | `#ecebf6` |
| `glow` | `#4c1d95` | `#d6ccfb` |
| `title` | stays | `#15122e` |
| `text` | `#adaec4` | `#514e6b` |
| `shadow` | stays | `#15122e30` |

Tried on the cover and on the light screenshot. A neutral gray would go with any icon, but leaves the cover without a color of its own.

### The pictures are made again by the command, not patched

`pnpm run pictures listing about` makes all eight at once: the directory's six and the two of the About page. Pasting the new icon into the old pictures would spare the person a moment with Orca hidden, but the command's `listing` part has run only with a stand-in for Orca's CLI so far, so this is its first real run.

## Risks / Trade-offs

- [The square is darker than the green one, about 1.2 to 1 against the background of Orca's dark themes, where that had 2.8, so its edge nearly goes there] → The book carries the icon's shape, at 6.7 to 1 or more. Its violet and blue corners still show at 48px.
- [Gradients weigh more: about 154 KB, where the flat icon had 9 KB] → It stays 100 KB under Orca's limit, and the About page keeps the icon's place while it loads.
- [People who know the green icon have to look for it once] → The book and the tick stay, and the changelog says so.
