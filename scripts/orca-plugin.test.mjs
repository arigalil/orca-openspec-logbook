// Tests for what Orca shows of the plugin around its panel: its tab, and its icon, images/icon.png, which is made by
// hand from its drawing, images/icon.svg; and todos for what only a person can check, in the panel too.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'

const icon = fileURLToPath(new URL('../images/icon.png', import.meta.url))

/** What each of PNG's row filters expects of a byte, from those before it, above it, and before the one above. */
const filters = [
  () => 0,
  (left) => left,
  (_, up) => up,
  (left, up) => (left + up) >> 1,
  (left, up, corner) => {
    const [a, b, c] = [left, up, corner].map((byte) =>
      Math.abs(left + up - corner - byte)
    )
    if (a <= b && a <= c) return left
    return b <= c ? up : corner
  },
]

/** The rows of a PNG of 8-bit RGBA pixels, not interlaced, as the icon is: four bytes for each pixel. */
function pixelRows(png) {
  const width = png.readUInt32BE(16)
  const parts = []
  for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at))
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT')
      parts.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)))
  const data = inflateSync(Buffer.concat(parts))
  const rows = []
  for (let at = 0; at < data.length; at += 1 + width * 4) {
    const row = data.subarray(at + 1, at + 1 + width * 4)
    const above = rows.at(-1) ?? new Uint8Array(row.length)
    const expected = filters[data[at]]
    for (const [i, byte] of row.entries())
      row[i] = byte + expected(row[i - 4] ?? 0, above[i], above[i - 4] ?? 0)
    rows.push(row)
  }
  return rows
}

test('[f6d7ZnqHIsZ5vCQ1n1BC6k] has as much space beside the book as above and below it', () => {
  const rows = pixelRows(readFileSync(icon))
  const columns = Array.from({ length: rows[0].length / 4 }, (_, x) => x)
  assert.deepEqual([columns.length, rows.length], [512, 512])
  // The book is light, from mint to pink, and the square behind it dark, which their green tells apart.
  const isBook = (x, y) => rows[y][x * 4 + 1] > 150
  const across = columns.filter((x) => rows.some((_, y) => isBook(x, y)))
  const down = columns.filter((y) => columns.some((x) => isBook(x, y)))
  const [left, top] = [across[0], down[0]]
  const [right, bottom] = [511 - across.at(-1), 511 - down.at(-1)]
  assert.ok(left > 0, 'the book ends before the edge')
  assert.deepEqual([right, top, bottom], [left, left, left])
})

// What Orca itself does, how the icon reads there, and whether a text fits in the panel, whose layout no test sees,
// take a person's eyes. The tests in TypeScript can't hold these: Orca's typings don't have `test.todo`.
test.todo(
  "[n79HMCBQTQLf7iCp4516Vg] shows the panel in the right sidebar once the plugin's tab is selected"
)
test.todo(
  '[Hg7VAnqAjk5mdqhFFt8ABw] shows the book beside the name in Settings → Plugins, mint to pink on dark blue and violet'
)
test.todo(
  '[6bBo96csKxlpBu7X2dvrla] keeps its colors in a light theme, with nothing around its corners but the background'
)
test.todo(
  '[NdVwVgnHxcMzYl0aYiyv27] tells the book, its tick and the gap of its pages apart at 24px'
)
test.todo(
  '[bDeJe6eyeTt9iS6bOpi1b2] shows "Tasks" whole over its part of the progress line in a 220px panel, with tasks under way'
)
