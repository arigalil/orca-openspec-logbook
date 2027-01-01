// Tests for openspec-timing.mjs with --compare, which holds the plugin's own log of a turn against the timing hook's.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('openspec-timing.mjs', import.meta.url))
const minute = 60_000

/** A log's line, `at` minutes after a fixed hour, for `worked` minutes and an answer of `out` output tokens. `s` is its session. */
function line(at, { s = 'a1a1a1a1', worked = 0, out, ...event }) {
  return JSON.stringify({
    t: new Date(Date.UTC(2026, 11, 30, 12) + at * minute).toISOString(),
    s,
    ...event,
    ms: worked * minute,
    ...(out ? { use: [{ model: 'claude-opus-5-6', req: 1, out }] } : {}),
  })
}

/** Runs the script over `files`, by their paths in the `openspec` folder, and returns what it prints. */
function compare(files, ...args) {
  const root = mkdtempSync(join(tmpdir(), 'openspec-timing-'))
  try {
    for (const [path, lines] of Object.entries(files)) {
      const file = join(root, 'openspec', path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, lines.map((each) => `${each}\n`).join(''))
    }
    return execFileSync(
      process.execPath,
      [
        '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
        script,
        '--compare',
        ...args,
      ],
      { cwd: root, encoding: 'utf8' }
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

const log = 'changes/add-notes/timing.jsonl'
const its = '.local/timing/plugin/add-notes.jsonl'

test("compares the time, the cost and the ticks of both logs from the plugin's first line on", () => {
  const printed = compare({
    [log]: [
      // Before the plugin's first line.
      line(0, { e: 'prompt' }),
      line(9, { e: 'task', id: '1.1', done: true, worked: 9 }),
      line(20, { e: 'prompt' }),
      line(24, { e: 'task', id: '1.2', done: true, worked: 4, out: 50_000 }),
      line(26, { e: 'task', id: '1.3', done: true, worked: 2 }),
      line(30, { e: 'stop', worked: 4, out: 50_000 }),
    ],
    [its]: [
      line(20, { e: 'prompt' }),
      line(24, { e: 'task', id: '1.2', done: true, worked: 4 }),
      line(26, { e: 'task', id: '1.2', done: false, worked: 2 }),
      line(30, { e: 'stop', worked: 3, out: 90_000 }),
    ],
  })
  assert.deepEqual(printed.split('\n').slice(1), [
    '                                    timing.jsonl      plugin',
    '  busy                                       10m      9m 00s     -10%',
    '  cost                                    ~$2.00      ~$1.80     -10%',
    '  ticks                                        2           2',
    '  only in timing.jsonl: 1.3 ticked',
    "  only in the plugin's: 1.2 unticked",
    '',
  ])
  assert.match(printed, /^add-notes, from [\d-]+ [\d:]+ on: 1 turn in both\n/)
})

test('counts a turn that only one of the logs has, and leaves its time out', () => {
  const turn = (at, s, worked) => [
    line(at, { s, e: 'prompt' }),
    line(at + worked, { s, e: 'stop', worked }),
  ]
  const printed = compare({
    [log]: [
      ...turn(0, 'a1a1a1a1', 5),
      ...turn(10, 'a1a1a1a1', 7),
      // At the same time as the turn that both have.
      ...turn(1, 'b2b2b2b2', 3),
    ],
    [its]: [...turn(0, 'a1a1a1a1', 5), ...turn(20, 'a1a1a1a1', 2)],
  })
  assert.match(printed, /on: 1 turn in both\n/)
  assert.match(printed, /\n {2}busy +5m 00s +5m 00s +0%\n/)
  assert.match(printed, /\n {2}2 turns in timing\.jsonl alone\n/)
  assert.match(printed, /\n {2}1 turn in the plugin's alone\n/)
})

test('finds the log of a change that was archived since, and takes a part of its name', () => {
  const turn = [line(0, { e: 'prompt' }), line(5, { e: 'archived', worked: 5 })]
  const files = {
    'changes/archive/2026-12-30-add-notes/timing.jsonl': turn,
    [its]: turn,
    '.local/timing/plugin/fix-footer.jsonl': turn,
  }
  assert.match(compare(files, 'notes'), /^add-notes, .* 1 turn in both\n/)
  assert.equal(compare(files, 'notes').includes('fix-footer'), false)
  assert.match(compare(files, 'nowhere'), /^Nothing to compare for a change/)
})
