import { assert, test } from 'orca/testing'
import { idsIn, withoutIds } from './scenario-ids'

/** The scenarios found, by ID; no spec has PAGE-9. */
const titles = new Map([
  ['PAGE-1', 'Over costs'],
  ['PAGE-2', 'Following the choice'],
  ['PAGE-3', 'No list'],
])

/** Asserts for each pair that the first text, a task's, reads as the second without its IDs. */
function reads(...pairs: [from: string, to: string][]) {
  for (const [from, to] of pairs) assert.equal(withoutIds(from, titles), to)
}

test('finds each word in brackets once, in order, but no text of a link', () => {
  assert.deepEqual(
    idsIn(
      'Test it ([PAGE-2], `[PAGE-1]`, [`PAGE-2`]), [the rows], [docs](a.md), `[x]`(b) and arr[0].'
    ),
    ['PAGE-2', 'PAGE-1', '0']
  )
})

// change-page, "Scenario IDs in a task's text"

test('[axMWCmH6LzAoo1VdXETj9T] takes the IDs in parentheses out with them', () => {
  reads(
    [
      'Test "Log entry" ([PAGE-1], [PAGE-2]), and that no request is sent.',
      'Test "Log entry", and that no request is sent.',
    ],
    // However they are listed, and wherever the parentheses stand.
    ['Test it ([PAGE-1] [PAGE-2]; [PAGE-3], and [PAGE-1]).', 'Test it.'],
    [
      'Test it\n([PAGE-1] and\n[PAGE-2])\nand draw it.',
      'Test it\nand draw it.',
    ],
    ['([PAGE-1]) Test it (now) ( [PAGE-2] )', 'Test it (now)'],
    ['测试它（[PAGE-1]、[PAGE-2]）。', '测试它。']
  )
})

test('[biMK84HRmGY1pNfVqJhtjG] takes out a sentence that only says "covers" or "also covers" of IDs', () => {
  reads(
    ['Draw the rows. Covers [PAGE-1] and [PAGE-2].', 'Draw the rows.'],
    [
      'Draw the rows. Also covers [PAGE-1]. Test them.',
      'Draw the rows. Test them.',
    ],
    // On a line of its own, with a colon, and without a word.
    [
      'Draw the rows\nCovers: [PAGE-1], [PAGE-2]\nTest them',
      'Draw the rows\nTest them',
    ],
    [
      'Draw the rows.\n\n[PAGE-1]\n\nTest them.',
      'Draw the rows.\n\nTest them.',
    ],
    ['Draw the rows! [PAGE-1], [PAGE-2] or [PAGE-3]!', 'Draw the rows!'],
    ['绘制所有的行。[PAGE-1]、[PAGE-2]。', '绘制所有的行。'],
    // After a command that ends in dots of its own, too.
    [
      'Verify with orca plugin test .. Covers [PAGE-1].',
      'Verify with orca plugin test ..',
    ],
    [
      'Verify with go test ./.... Covers [PAGE-1].',
      'Verify with go test ./....',
    ],
    // A part after a semicolon goes with it, and leaves the full stop.
    ['Draw the rows; covers [PAGE-1].', 'Draw the rows.'],
    ['Draw the rows; covers [PAGE-1]; test them', 'Draw the rows; test them'],
    // Where all parts of a sentence are such ones, it goes whole.
    [
      'Draw the rows. Covers [PAGE-1]; also covers [PAGE-2]. Test them.',
      'Draw the rows. Test them.',
    ]
  )
})

test('[4q16wWINSLqnm4NKBpH9uT] keeps every other word beside an ID, with the title of its scenario', () => {
  reads(
    [
      "Draw the rows. Don't test [PAGE-1].",
      'Draw the rows. Don\'t test "Over costs".',
    ],
    ['Draw the rows; not [PAGE-1].', 'Draw the rows; not "Over costs".'],
    // How a sentence starts stays with what comes after its semicolon.
    [
      'Draw the rows. Covers [PAGE-1]; then test them.',
      'Draw the rows. Covers "Over costs"; then test them.',
    ],
    [
      'Draw the rows. It covers [PAGE-1] too.',
      'Draw the rows. It covers "Over costs" too.',
    ],
    ['绘制所有的行。覆盖 [PAGE-1]。', '绘制所有的行。覆盖 "Over costs"。'],
    // Words between two IDs count too, also in parentheses.
    [
      'Draw the rows. Run [PAGE-1] before [PAGE-2], never [PAGE-3] today.',
      'Draw the rows. Run "Over costs" before "Following the choice", never "No list" today.',
    ],
    [
      'Draw the rows ([PAGE-1] replaces [PAGE-2]).',
      'Draw the rows ("Over costs" replaces "Following the choice").',
    ],
    // A range has more than the IDs that it names.
    [
      'Draw the rows ([PAGE-1] to [PAGE-3]).',
      'Draw the rows ("Over costs" to "No list").',
    ]
  )
})

test("keeps the text's first sentence, the task's name, with titles for its IDs", () => {
  reads(
    [
      'Covers [PAGE-1]. Then test them.',
      'Covers "Over costs". Then test them.',
    ],
    ['[PAGE-1]; [PAGE-2]. Test them.', '"Over costs". Test them.']
  )
})

test('takes no line break, shortened word or comma by an ID for the end of a sentence', () => {
  reads(
    // A text wrapped at some width.
    [
      'Draw the rows and verify them with\n[PAGE-1].',
      'Draw the rows and verify them with\n"Over costs".',
    ],
    ['Verify that\n[PAGE-1] passes.', 'Verify that\n"Over costs" passes.'],
    ['Test that it\nshows [PAGE-1].', 'Test that it\nshows "Over costs".'],
    [
      "Draw the rows. Covers [PAGE-1],\nGitHub's look and dark themes.",
      'Draw the rows. Covers "Over costs",\nGitHub\'s look and dark themes.',
    ],
    [
      'Draw the rows. Covers [PAGE-1]\n(see the design).',
      'Draw the rows. Covers "Over costs"\n(see the design).',
    ],
    // Wrapped inside a list of IDs, it is one sentence all the same.
    ['Draw the rows. Also covers\n[PAGE-1] and\n[PAGE-2].', 'Draw the rows.'],
    ...['e.g.', 'i.e.', '(z. B.', 'cf.', 'Refs.', 'then...'].map(
      (word): [string, string] => [
        `Test the rows, ${word} [PAGE-1]`,
        `Test the rows, ${word} "Over costs"`,
      ]
    ),
    // Such letters may also end another word, or be all of one.
    ['Find it with a regex. [PAGE-1]', 'Find it with a regex.'],
    ['Draw it in main.c. [PAGE-1]', 'Draw it in main.c.'],
    ['Draw it as in plan B. [PAGE-1]', 'Draw it as in plan B.']
  )
})

test('[kZtvWyqkzOJAZcIK3o4Ok2] gives an ID inside a sentence the title of its scenario, in quotes', () => {
  reads(
    ['Check [PAGE-1] in a shot.', 'Check "Over costs" in a shot.'],
    ['Test "Rows" ([PAGE-1]; page).', 'Test "Rows" ("Over costs"; page).']
  )
})

test('[oqlxINJiEK3480PBO1W84H] keeps an ID that no scenario has', () => {
  reads(
    ['Test "Log entry" ([PAGE-1], [PAGE-9]).', 'Test "Log entry" ([PAGE-9]).'],
    [
      'Draw the rows. Covers [PAGE-1] and [PAGE-9].',
      'Draw the rows. Covers "Over costs" and [PAGE-9].',
    ]
  )
  // A text without one of the scenarios' IDs is as it was, its spaces too.
  for (const text of [
    'Test it  ([PAGE-9], [PAGE-8]).\n\nCovers [PAGE-9]. ',
    'See [PAGE-1](page.md) and [the rows].',
    '',
  ])
    assert.equal(withoutIds(text, titles), text)
})

test('[a462o2xiYqdxBKUVeIiv93] gives the IDs of a text of IDs alone their titles', () => {
  reads(
    ['Covers [PAGE-1].', 'Covers "Over costs".'],
    ['[PAGE-1], [PAGE-2]', '"Over costs", "Following the choice"'],
    ['([PAGE-1])', '("Over costs")'],
    ['[PAGE-1]. [PAGE-2].', '"Over costs". "Following the choice".']
  )
})

test('leaves the rest of a text as it is, its blank lines too', () => {
  reads([
    'Draw  the rows ([PAGE-1]):\n\n  one,  two\n\nThen [docs](a.md) [x] ([PAGE-2]).',
    'Draw  the rows:\n\n  one,  two\n\nThen [docs](a.md) [x].',
  ])
})

test('takes no longer for long lists of IDs or signs than for other texts', () => {
  const many = (sign: string, count = 20_000) => sign.repeat(count)
  const started = performance.now()
  for (const text of [
    `Test ([PAGE-1]${many(', [PAGE-2]')} and`,
    `Test. Covers ${many('[PAGE-1], ')} and more words to end it.`,
    `[PAGE-1]${many(' ')}x`,
    `[PAGE-1]${many(',')}[x`,
    `[PAGE-1]${many('. ')}`,
    `${many('[')}[PAGE-1]${many(')')}`,
    `${many('and ')}[PAGE-1]${many(' and')}`,
    `Test. ${many('also covers ')}[PAGE-1]`,
    `Test. Covers${many(' ')}[PAGE-1]${many(' ')}x`,
    `${many('e.g. [PAGE-1] ')}`,
    `${many('Covers [PAGE-1]\n')}x`,
  ])
    withoutIds(text, titles)
  // Each takes a few milliseconds, and one that tried every way to read such a list would never end.
  const took = performance.now() - started
  assert.ok(took < 2000, `${Math.round(took)} ms`)
})
