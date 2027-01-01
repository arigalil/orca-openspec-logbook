import { assert, test } from 'orca/testing'
import {
  changeEvents,
  readTimingLog,
  timingBreakdown,
} from '../shared/openspec'
import {
  answer,
  answersItself,
  answerTokens,
  asks,
  bash,
  command,
  ends,
  handBack,
  inFolder,
  interrupted,
  launches,
  meta,
  minute,
  ranAsSubagent,
  runs,
  sent,
  taskEnds,
  taskNoted,
  taskPrompt,
  turnedDown,
  typed,
} from '../testing'
import {
  type Edit,
  type Entry,
  type Line,
  newSession,
  runningSince,
  type Session,
  sessionReader,
} from './session'

/** A worktree's changes, with when each was archived, and what was edited there. Times are in minutes. */
type Found = {
  changes?: Record<string, number | undefined>
  edits?: [at: number, change: string, what: Edit['what']][]
  /** From when on the session counts, and when its file was made. */
  since?: number
  madeAt?: number
}

const tick = (id: string): Edit['what'] => ({ e: 'task', id, done: true })
const created = (file: string): Edit['what'] => ({
  e: 'artifact',
  file,
  op: 'created',
})

/** Both of the changes that most tests have. */
const two = { 'add-notes': undefined, 'fix-footer': undefined }

/** A session's reader over a made-up worktree, with the lines that it wrote to each change's log. */
function readerOver({
  changes = two,
  edits = [],
  since = 0,
  madeAt = 0,
}: Found = {}): {
  logs: Record<string, Line[]>
  session: Session
  read: (entries: readonly Entry[]) => void
  /** Goes on with what the reader held, as it comes back from the storage. */
  restart: () => void
} {
  const logs: Record<string, Line[]> = {}
  const left = edits.map(([at, change, what]) => ({
    at: minute(at),
    change,
    what,
  }))
  const isThere = (name: string) => Object.hasOwn(changes, name)
  const isArchived = (name: string, at: number) =>
    minute(changes[name] ?? Number.POSITIVE_INFINITY) < at
  let session = newSession('5e551011-aaaa-bbbb', minute(since), minute(madeAt))
  const makeReader = () =>
    sessionReader(session, {
      hasChange: (name, at) => isThere(name) && !isArchived(name, at),
      isArchived,
      isCommand: (name) => name !== 'tmp',
      takeEdits: (change, until) => {
        const own = left.filter(
          (edit) =>
            edit.change === change
            && edit.at <= until
            && runningSince(session, edit.at) !== undefined
        )
        for (const edit of own) left.splice(left.indexOf(edit), 1)
        return own
      },
      roots: ['/w', 'C:\\w'],
      findEdits: (change, from, until) =>
        left.filter(
          (edit) =>
            edit.change === change && edit.at >= from && edit.at <= until
        ),
      log: (change, line) => {
        logs[change] = [...(logs[change] ?? []), line]
      },
    })
  let reader = makeReader()
  return {
    logs,
    get session() {
      return session
    },
    read: (entries) => {
      for (const entry of entries) reader.read(entry)
    },
    restart: () => {
      session = JSON.parse(JSON.stringify(session)) as Session
      reader = makeReader()
    },
  }
}

/** The logs that a session's entries make, their lines as in `brief()`. */
function logsOf(
  entries: readonly Entry[],
  found?: Found
): Record<string, string[]> {
  const { logs, read } = readerOver(found)
  read(entries)
  return Object.fromEntries(
    Object.entries(logs).map(([change, lines]) => [change, lines.map(brief)])
  )
}

/** A line as "12 task 1.1 +2": its minute, what happened, and the minutes of work that it counts, if any. */
function brief({ t, e, ms, ...line }: Line): string {
  const what = [line.phase, line.id, line.file, line.as, line.skill, line.by]
  const named = e === 'phase' ? [line.phase] : what
  return [
    String((Date.parse(t) - minute(0)) / 60_000),
    e,
    ...named.filter((name) => name !== undefined),
    ...(ms > 0 ? [`+${ms / 60_000}`] : []),
  ].join(' ')
}

const text = (lines: readonly Line[] = []): string =>
  lines.map((line) => JSON.stringify(line)).join('\n')

const applies = (at: number, change = 'add-notes') =>
  command(at, 'openspec-apply-change', change)

/** The lines that it makes in the first minute. */
const applied = ['0 prompt openspec-apply-change', '0 phase apply']

// The change that a session works on

test('[GxK3u7uygFrCuMgtIoPh6x] stays on its change while it looks at another', () => {
  const logs = logsOf([
    ...applies(0),
    ...runs(1, 2, {
      name: 'Read',
      input: { file_path: '/w/openspec/changes/fix-footer/tasks.md' },
    }),
    ...bash(3, 4, 'openspec status --change fix-footer --json'),
    ...ends(5),
  ])
  assert.deepEqual(logs, {
    'add-notes': [...applied, '5 stop +5'],
  })
})

test('[GxK3u7uygFrCuMgtIoPh6x] stays there while its commands copy from the other, or only name it in a text', () => {
  const file = 'openspec/changes/fix-footer/tasks.md'
  for (const command of [
    `cat ${file} > /tmp/tasks.md`,
    `cp ${file} /tmp/tasks.md`,
    `grep '1.1' ${file} | tee /tmp/found`,
    'grep -n "openspec archive fix-footer" README.md',
    "git commit -m 'Say how:\nopenspec archive fix-footer'",
    "cat > docs/archive.md <<'EOF'\nopenspec archive fix-footer\nEOF",
  ])
    assert.deepEqual(
      logsOf([...applies(0), ...bash(1, 2, command), ...ends(5)]),
      { 'add-notes': [...applied, '5 stop +5'] },
      command
    )
})

test('stays on its change when a call for another one was turned down or refused', () => {
  const input = {
    file_path: '/w/openspec/changes/fix-footer/tasks.md',
    command: 'openspec archive fix-footer --yes',
  }
  for (const name of ['Edit', 'Bash'])
    for (const reason of ['user-rejected', 'permission-rule', 'cancelled'])
      assert.deepEqual(
        logsOf([
          ...applies(0),
          ...turnedDown(1, 1, { name, input, reason }),
          ...ends(5),
        ]),
        { 'add-notes': [...applied, '5 stop +5'] },
        `${name}, ${reason}`
      )
})

test('goes to the change of a command that was stopped while it ran', () => {
  const command = 'openspec archive fix-footer --yes'
  for (const stop of [
    { reason: 'user-rejected', approved: 1 },
    // Whose start isn't always noted.
    { reason: 'interrupted' },
  ])
    assert.deepEqual(
      logsOf([
        ...applies(0),
        ...turnedDown(1, 3, { name: 'Bash', input: { command }, ...stop }),
        ...ends(5),
      ]),
      {
        'add-notes': [...applied, '3 stop +3'],
        'fix-footer': ['3 prompt openspec-apply-change', '5 stop +2'],
      },
      stop.reason
    )
})

test('stays on its change after an edit of the other one that failed, or was in another worktree', () => {
  const file = 'openspec/changes/fix-footer/tasks.md'
  const edit = (root: string) => ({
    name: 'Edit',
    input: { file_path: `${root}/${file}` },
  })
  const command = `sed -i '' 's/a/b/' ${file}`
  for (const call of [
    { ...edit('/w'), hasFailed: true },
    edit('/other'),
    { name: 'Bash', input: { command }, hasFailed: true },
  ])
    assert.deepEqual(
      logsOf([...applies(0), ...runs(1, 2, call), ...ends(5)], {
        // Somebody else's.
        edits: [[4, 'fix-footer', tick('1.1')]],
      }),
      { 'add-notes': [...applied, '5 stop +5'] },
      JSON.stringify(call)
    )
})

test("[l1tY4rjAOEXhtOzjKKKZJ3] doesn't log a session that /clear started and that works on no change", () => {
  const logs = logsOf([
    ...meta(0, '<local-command-caveat>No reply</local-command-caveat>'),
    { ...typed(0, '<command-name>/clear</command-name>')[0], origin: null },
    ...typed(1, 'Which fonts does this page use?'),
    ...bash(2, 3, 'grep -rn font src'),
    ...ends(4),
  ] as Entry[])
  assert.deepEqual(logs, {})
})

test('goes to the change whose file it writes, by a tool or by a command', () => {
  const folder = 'openspec/changes/fix-footer'
  const file = `${folder}/tasks.md`
  const command = (text: string) => bash(11, 12, text)
  const calls: Record<string, Entry[]> = {
    Edit: runs(11, 12, { name: 'Edit', input: { file_path: `/w/${file}` } }),
    'Write on Windows': runs(11, 12, {
      name: 'Write',
      input: { file_path: `C:\\w\\${file.replaceAll('/', '\\')}` },
    }),
    'a text of its own': command(`cat > ${file} <<'EOF'\n- [x] 1.1 Do\nEOF`),
    'its full path': command(`sed -i '' 's/a/b/' ${file}`),
    'a program of any name': command(`node tick.mjs ${file} 1.1`),
    'from its folder': command(`cd ${folder} && sed -i '' 's/a/b/' tasks.md`),
    'from the folder of all': command(
      "cd openspec/changes && sed -i '' 's/a/b/' fix-footer/tasks.md"
    ),
    "from the project's": command(
      "cd openspec && perl -pi -e 's/a/b/' changes/fix-footer/tasks.md"
    ),
    'in its folder since before': inFolder(
      `/w/${folder}`,
      command("sed -i '' 's/a/b/' tasks.md")
    ),
  }
  for (const [form, call] of Object.entries(calls))
    assert.deepEqual(
      logsOf(
        [
          ...applies(0),
          ...ends(5),
          ...typed(10, 'Tick it'),
          ...call,
          ...ends(15),
        ],
        { edits: [[11.5, 'fix-footer', tick('1.1')]] }
      )['fix-footer'],
      ['10 prompt', '12 task 1.1 +2', '15 stop +3'],
      form
    )
})

test('goes to a change that it archives by hand from the folder of all', () => {
  const as = '2026-12-14-fix-footer'
  const logs = logsOf(
    [
      ...applies(0),
      ...ends(5),
      ...typed(10, 'Put the other one away'),
      ...bash(11, 12, `cd openspec/changes && mv fix-footer archive/${as}`),
      ...ends(13),
    ],
    {
      changes: { 'add-notes': undefined, 'fix-footer': 11.5 },
      edits: [[11.5, 'fix-footer', { e: 'archived', as }]],
    }
  )
  assert.deepEqual(logs['fix-footer'], ['10 prompt', `12 archived ${as} +2`])
})

test('goes on with its own change after a command that also edits another one', () => {
  const other = 'openspec/changes/fix-footer/tasks.md'
  for (const command of [
    `node tick.mjs openspec/changes/add-notes/tasks.md ${other}`,
    `node tick.mjs --also ${other}`,
  ])
    assert.deepEqual(
      logsOf([...applies(0), ...bash(1, 3, command), ...ends(5)], {
        edits: [
          [2, 'add-notes', tick('1.1')],
          [2, 'fix-footer', tick('2.1')],
        ],
      }),
      {
        'add-notes': [
          ...applied,
          '3 task 1.1 +3',
          '3 stop',
          '3 prompt openspec-apply-change',
          '5 stop +2',
        ],
        'fix-footer': [
          '3 prompt openspec-apply-change',
          '3 task 2.1',
          '3 stop',
        ],
      },
      command
    )
})

test('logs each change that one command archived or edited', () => {
  const as = (change: string) => `2026-12-14-${change}`
  const archived = (
    at: number,
    change: string
  ): [number, string, Edit['what']] => [
    at,
    change,
    { e: 'archived', as: as(change) },
  ]
  const folder = 'openspec/changes'
  for (const archive of [
    'openspec archive add-notes --yes && openspec archive fix-footer --yes',
    'for c in add-notes fix-footer; do openspec archive "$c" --yes; done',
    `for c in add-notes fix-footer; do mv ${folder}/$c ${folder}/archive/2026-12-14-$c; done`,
  ])
    for (const before of [[], [...applies(0), ...ends(0)]]) {
      const logs = logsOf(
        [
          ...before,
          ...command(10, 'openspec-bulk-archive-change'),
          ...bash(11, 14, archive),
          ...ends(15),
        ],
        {
          changes: { 'add-notes': 12, 'fix-footer': 13 },
          edits: [archived(12, 'add-notes'), archived(13, 'fix-footer')],
        }
      )
      assert.deepEqual(
        [logs['add-notes']?.at(-1), logs['fix-footer']?.at(-1)].map((line) =>
          line?.replace(/ \+\d+$/, '')
        ),
        [`14 archived ${as('add-notes')}`, `14 archived ${as('fix-footer')}`],
        archive
      )
    }
  // Two others than its own.
  const logs = logsOf(
    [
      ...applies(0),
      ...bash(1, 3, `node tick.mjs ${folder}/fix-footer/ ${folder}/add-list/`),
      ...ends(5),
    ],
    {
      changes: { ...two, 'add-list': undefined },
      edits: [
        [2, 'fix-footer', tick('1.1')],
        [2, 'add-list', tick('2.1')],
      ],
    }
  )
  assert.deepEqual(logs, {
    'add-notes': [...applied, '3 stop +3'],
    'add-list': [
      '3 prompt openspec-apply-change',
      '3 task 2.1',
      '3 stop',
      '3 prompt openspec-apply-change',
      '5 stop +2',
    ],
    'fix-footer': ['3 prompt openspec-apply-change', '3 task 1.1', '3 stop'],
  })
  assert.deepEqual(
    logsOf(
      [
        ...command(0, 'openspec-apply-change'),
        ...bash(
          1,
          3,
          'openspec instructions apply --change fix-footer && openspec instructions apply --change add-list'
        ),
        ...ends(5),
      ],
      { changes: { ...two, 'add-list': undefined } }
    ),
    { 'add-list': [...applied, '5 stop +5'] },
    'it edits none of them, and goes to the last'
  )
})

test('takes a command that writes for an edit that a later one hides, as after a while without a look', () => {
  const logs = (command: string) =>
    logsOf(
      [
        ...applies(0),
        ...ends(5),
        ...typed(10, 'Write it down'),
        ...bash(11, 12, command),
        ...ends(15),
        ...typed(20, 'And this'),
        ...bash(21, 22, 'node tick.mjs openspec/changes/fix-footer/tasks.md'),
        ...ends(25),
      ],
      { edits: [[21.5, 'fix-footer', tick('1.1')]] }
    )['fix-footer']?.[0]
  const file = 'openspec/changes/fix-footer/tasks.md'
  assert.equal(logs(`sed -i '' 's/a/b/' ${file}`), '10 prompt')
  assert.equal(logs(`grep -c a ${file}`), '20 prompt', 'one that only reads')
})

test('finds the change of a phase that names none, and shows the phase there at once', () => {
  const { logs, read } = readerOver()
  read([
    ...command(0, 'openspec-apply-change'),
    ...bash(1, 2, 'openspec status --change fix-footer --json'),
  ])
  assert.deepEqual(logs, {}, 'it may look at more than one')
  read(bash(3, 4, 'openspec instructions apply --change add-notes --json'))
  assert.deepEqual(logs['add-notes']?.map(brief), applied)
  read(ends(6))
  assert.deepEqual(logs, { 'add-notes': logs['add-notes'] })
})

test('takes a change that it only looks at for that of a phase that names none', () => {
  const logs = logsOf([
    ...applies(0),
    ...ends(5),
    ...command(10, 'openspec-verify-change'),
    ...bash(11, 12, 'openspec status --change fix-footer --json'),
    ...bash(13, 14, 'openspec status --change add-notes --json'),
    ...ends(15),
  ])
  assert.deepEqual(logs['fix-footer'], [
    '10 prompt openspec-verify-change',
    '10 phase verify',
    '15 stop +5',
  ])
})

test('takes such a phase along to its change from the middle of a turn, with what was done since', () => {
  const verifies = runs(5, 6, {
    name: 'Skill',
    input: { skill: 'openspec-verify-change' },
  })
  const logs = (...rest: Entry[][]) =>
    logsOf([...applies(0), ...bash(1, 4, 'ls'), ...verifies, ...rest.flat()], {
      edits: [[9, 'fix-footer', tick('2.1')]],
    })
  const there = [
    '5 prompt openspec-apply-change',
    '5 phase verify',
    '10 task 2.1 +5',
    '12 stop +2',
  ]
  for (const names of [
    'openspec status --change fix-footer --json',
    'openspec instructions apply --change fix-footer --json',
  ])
    assert.deepEqual(
      logs(bash(7, 8, names), bash(8, 10, 'node tick.mjs'), ends(12)),
      { 'add-notes': [...applied, '5 stop +5'], 'fix-footer': there },
      names
    )
  assert.deepEqual(
    logs(ends(12)),
    { 'add-notes': [...applied, '5 phase verify +5', '12 stop +7'] },
    'it never names one'
  )
})

test('starts a phase where the agent itself uses the skill', () => {
  const logs = logsOf([
    ...applies(0),
    ...runs(2, 3, {
      name: 'Skill',
      input: { skill: 'openspec-verify-change', args: 'add-notes' },
    }),
    ...ends(5),
  ])
  assert.deepEqual(logs['add-notes'], [
    ...applied,
    '2 phase verify +2',
    '5 stop +3',
  ])
})

test('ends a log with the archive, and counts the rest of the turn on the next change', () => {
  const archive = { e: 'archived', as: '2026-12-14-add-notes' } as const
  const found: Found = {
    changes: { ...two, 'add-notes': 3 },
    edits: [[3, 'add-notes', archive]],
  }
  const archived = [
    ...command(0, 'openspec-archive-change', 'add-notes'),
    ...bash(1, 4, 'openspec archive add-notes --yes'),
  ]
  const log = [
    '0 prompt openspec-archive-change',
    '0 phase archive',
    '4 archived 2026-12-14-add-notes +4',
  ]
  assert.deepEqual(
    logsOf([...archived, ...bash(5, 6, 'git commit -am x'), ...ends(7)], found),
    { 'add-notes': log }
  )
  assert.deepEqual(
    logsOf(
      [
        ...archived,
        ...bash(5, 6, 'openspec instructions apply --change fix-footer'),
        ...ends(7),
      ],
      found
    ),
    {
      'add-notes': log,
      'fix-footer': ['4 prompt openspec-archive-change', '7 stop +3'],
    }
  )
})

test('leaves a change that something else archived without a line', () => {
  const logs = logsOf(
    [
      ...applies(0),
      ...bash(1, 2, 'ls'),
      ...ends(5),
      ...typed(10, 'What now?'),
      ...ends(12),
    ],
    { changes: { 'add-notes': 8 } }
  )
  assert.deepEqual(logs, {
    'add-notes': [...applied, '5 stop +5'],
  })
})

// A turn on two changes

test('[L4HfrsZZLGITPyNKlYg9Ah] splits a turn where the session goes on to a new change', () => {
  const logs = logsOf(
    [
      ...applies(0),
      ...bash(1, 4, 'node tick.mjs'),
      ...bash(5, 6, 'openspec new change fix-footer'),
      ...runs(7, 8, {
        name: 'Write',
        input: { file_path: '/w/openspec/changes/fix-footer/proposal.md' },
      }),
      ...ends(10),
    ],
    {
      edits: [
        [3, 'add-notes', tick('1.1')],
        [8, 'fix-footer', created('proposal.md')],
      ],
    }
  )
  assert.deepEqual(logs, {
    'add-notes': [...applied, '4 task 1.1 +4', '6 stop +2'],
    'fix-footer': [
      '6 prompt openspec-apply-change',
      '8 artifact proposal.md +2',
      '10 stop +2',
    ],
  })
})

test('counts a whole turn on the change that it goes on to, if it did nothing for the one before', () => {
  const logs = logsOf([
    ...applies(0),
    ...ends(5),
    ...typed(10, 'Now for the footer'),
    ...bash(11, 12, 'ls'),
    ...bash(13, 14, 'openspec instructions apply --change fix-footer'),
    ...ends(16),
  ])
  assert.deepEqual(logs, {
    'add-notes': [...applied, '5 stop +5'],
    'fix-footer': ['10 prompt', '16 stop +6'],
  })
})

// Exploring before there is a change

test('[tKeyfqGshbPFINwr5XgoZP] puts what was explored first into the log of the change that came of it', () => {
  const { logs, read } = readerOver({ changes: { 'add-notes': undefined } })
  read([
    ...command(0, 'openspec-explore', 'How could notes work?'),
    ...bash(1, 8, 'grep -rn note src'),
    ...ends(12),
  ])
  assert.deepEqual(logs, {}, 'there is no change yet')
  read([
    ...command(60, 'openspec-propose', 'Notes in the footer'),
    ...bash(61, 62, 'openspec new change add-notes'),
    ...ends(65),
  ])
  assert.deepEqual(logs['add-notes']?.map(brief), [
    '0 prompt openspec-explore',
    '0 phase explore',
    '12 stop +12',
    '60 prompt openspec-propose',
    '60 phase propose',
    '65 stop +5',
  ])
  const events = readTimingLog(text(logs['add-notes']))
  assert.deepEqual(
    timingBreakdown(events, () => 0)?.phases.map(({ phase, ms }) => [
      phase,
      ms,
    ]),
    [
      ['explore', 12 * 60_000],
      ['propose', 5 * 60_000],
    ]
  )
})

// Working time

test('[5HlBjWvQX6ABCyP1a3JHmF] leaves out the wait for an approval', () => {
  const logs = logsOf(
    [
      ...applies(0),
      ...runs(0, 11, {
        name: 'Bash',
        input: { command: 'node tick.mjs' },
        approved: 10,
      }),
    ],
    { edits: [[11, 'add-notes', tick('1.1')]] }
  )
  assert.deepEqual(logs['add-notes'], [...applied, '11 task 1.1 +1'])
})

test('[dvjSUZB9xzd6vIOxOW5iQQ] leaves out the wait for the answer to a question', () => {
  const logs = logsOf([...applies(0), ...asks(0, 5), ...ends(7)])
  assert.deepEqual(logs['add-notes'], [...applied, '7 stop +2'])
})

test('[5QvC32gqbEmlA51pPfdpjy] leaves out the time in which only a subagent goes on', () => {
  const { 'add-notes': lines } = logsOf([
    ...applies(0),
    ...runs(1, 2, {
      name: 'Agent',
      input: { prompt: 'Look for notes' },
      result: { status: 'async_launched', agentId: 'a1' },
    }),
    ...ends(3),
    ...handBack(13, 'a1'),
    ...ends(14),
  ])
  assert.deepEqual(lines?.slice(2), [
    '3 stop +3',
    '13 prompt job',
    '14 stop +1',
  ])
})

test('leaves out the wait for a call that the person turned down', () => {
  const logs = logsOf([
    ...applies(0),
    ...turnedDown(1, 9, { name: 'Bash', input: { command: 'rm notes.md' } }),
    ...interrupted(9),
  ])
  assert.deepEqual(logs['add-notes'], [...applied, '9 stop +1'])
})

test('counts the wait for one approval once while two calls ask for it at a time', () => {
  // Both were asked for at 1; one was approved at 5 and ran to 6, the other at 9 and ran to 10.
  const input = { command: 'ls' }
  const both = [
    runs(1, 6, { name: 'Bash', input, approved: 5 }),
    runs(1, 10, { name: 'Bash', input, approved: 9 }),
  ].flat()
  const inOrder = [...both].sort((a, b) =>
    String(a.timestamp) < String(b.timestamp) ? -1 : 1
  )
  const logs = logsOf([...applies(0), ...inOrder, ...ends(11)])
  assert.equal(logs['add-notes']?.at(-1), '11 stop +4')
})

test('ends a turn that nothing else ended where its last entry was', () => {
  const log = (cut: Entry[]) =>
    logsOf([
      ...applies(0),
      ...bash(1, 2, 'ls'),
      ...cut,
      ...typed(30, 'Go on'),
      ...ends(31),
    ])['add-notes']
  const next = ['30 prompt', '31 stop +1']
  assert.deepEqual(log([]), [...applied, '2 stop +2', ...next], 'cut off')
  assert.deepEqual(log(interrupted(4)), [...applied, '4 stop +4', ...next])
  const error = answer(20, [{ type: 'text', text: 'API Error' }], {
    model: '<synthetic>',
    stop_reason: 'stop_sequence',
  })
  assert.deepEqual(log(error), [...applied, '2 stop +2', ...next], 'an error')
})

test('starts the turn of a prompt that waited for it where the last one ended', () => {
  const logs = logsOf([
    ...applies(0),
    ...bash(1, 4, 'ls'),
    ...ends(5),
    ...typed(2, 'And the tests'),
    ...ends(7),
  ])
  assert.deepEqual(logs['add-notes'], [
    ...applied,
    '5 stop +5',
    '5 prompt',
    '7 stop +2',
  ])
})

test('starts a turn for an answer to anything but a prompt', () => {
  const log = (told: Entry[]) =>
    logsOf([...applies(0), ...ends(5), ...told, ...ends(12)])[
      'add-notes'
    ]?.slice(3)
  assert.deepEqual(log(meta(10, 'Go on')), ['10 prompt', '12 stop +2'])
  const peer = { origin: { kind: 'peer' }, turnOrigin: 'peer' }
  assert.deepEqual(log(meta(10, 'Go on', peer)), ['10 prompt', '12 stop +2'])
  const caveat = '<local-command-caveat>No reply</local-command-caveat>'
  assert.deepEqual(log(meta(10, caveat)), ['12 prompt', '12 stop'])
})

test('ends the turn of a command that goes on as a subagent in the background', () => {
  const { 'add-notes': lines } = logsOf([
    ...applies(0),
    ...ends(5),
    ...launches(10, 'code-review', 'a9'),
  ])
  assert.deepEqual(lines?.slice(3), ['10 prompt code-review', '10 stop'])
})

test('goes on with the turn when another session writes into it', () => {
  const peer = { origin: { kind: 'peer' }, turnOrigin: 'peer' }
  const logs = logsOf([
    ...applies(0),
    ...bash(1, 2, 'ls'),
    ...meta(3, 'I am done with the tests', peer),
    ...ends(5),
  ])
  assert.deepEqual(logs['add-notes'], [...applied, '5 stop +5'])
})

// Tokens

/** The tokens of so many made-up answers, as a line has them. */
const tokensOf = (requests: number, more: Record<string, unknown> = {}) => ({
  model: 'claude-opus-5-6',
  effort: 'high',
  req: requests,
  in: requests * answerTokens.in,
  out: requests * answerTokens.out,
  think: requests * answerTokens.think,
  read: requests * answerTokens.read,
  w1h: requests * answerTokens.w1h,
  ...more,
})

test("[StZZD1FV5kw7BVnykKrcJ4] counts a subagent's time and not its tokens", () => {
  const { logs, read } = readerOver()
  read([
    ...applies(0),
    ...runs(1, 9, {
      name: 'Agent',
      input: { prompt: 'Look for notes' },
      result: {
        status: 'completed',
        agentId: 'a1',
        totalTokens: 90_000,
        usage: { input_tokens: 80_000, output_tokens: 10_000 },
      },
    }),
    ...ends(10),
  ])
  assert.deepEqual(logs['add-notes']?.map(brief), [...applied, '10 stop +10'])
  assert.deepEqual(logs['add-notes']?.at(-1)?.use, [tokensOf(2)])
})

test('[StZZD1FV5kw7BVnykKrcJ4] counts the time of a command that ran as a subagent in a chat', () => {
  const { 'add-notes': lines } = logsOf([
    ...applies(0),
    ...ends(5),
    ...ranAsSubagent(10, 18, '/code-review high'),
  ])
  assert.deepEqual(lines?.slice(3), ['10 prompt code-review', '18 stop +8'])
})

test('makes no line for a command that Claude Code answers itself', () => {
  const { 'add-notes': lines } = logsOf([
    ...applies(0),
    ...ends(5),
    ...answersItself(10, 'context'),
    ...sent(30, 'Go on'),
    // Also not for one in the middle of a turn, which goes on.
    ...answersItself(31, 'context'),
    ...ends(32),
  ])
  assert.deepEqual(lines?.slice(3), ['30 prompt', '32 stop +2'])
})

test('counts a request once, and those of each model, effort and speed on their own', () => {
  const { logs, read } = readerOver()
  const say = [
    { type: 'thinking', thinking: 'Hm.' },
    { type: 'text', text: 'One' },
    { type: 'text', text: 'Two' },
  ]
  read([
    ...applies(0),
    ...answer(1, say),
    ...answer(2, say, { effort: 'max' }),
    ...answer(3, say, { model: 'claude-haiku-5-5' }),
    ...answer(4, say),
    ...ends(5),
  ])
  assert.deepEqual(logs['add-notes']?.at(-1)?.use, [
    tokensOf(3),
    tokensOf(1, { effort: 'max' }),
    tokensOf(1, { model: 'claude-haiku-5-5' }),
  ])
})

// Copied sessions

test('[P6ZEM4T3mYjW9VCJfWdM7w] counts only what a copied session did itself', () => {
  const { logs, read } = readerOver({ madeAt: 30 })
  read([
    // Copied: its times are older than the copy.
    ...applies(0),
    ...bash(1, 19, 'node tick.mjs'),
    ...ends(20),
    ...typed(31, 'Another way'),
    ...ends(34),
  ])
  assert.deepEqual(logs['add-notes']?.map(brief), ['31 prompt', '34 stop +3'])
  assert.deepEqual(logs['add-notes']?.at(-1)?.use, [tokensOf(1)])
})

test("counts a prompt that came ahead of the session's file, if what follows it is newer, as it isn't in a copy", () => {
  const logs = (...entries: Entry[][]) => logsOf(entries.flat(), { madeAt: 30 })
  const own = [
    '25 prompt openspec-apply-change',
    '25 phase apply',
    '34 stop +9',
  ]
  assert.deepEqual(logs(applies(25), ends(34)), { 'add-notes': own })
  assert.deepEqual(
    logs(applies(0), ends(20), applies(25), ends(34)),
    { 'add-notes': own },
    'a copy with a prompt of its own'
  )
  assert.deepEqual(
    logs(applies(0), bash(1, 4, 'ls'), interrupted(31)),
    {},
    'a copied turn that is cut off in the copy'
  )
  assert.deepEqual(
    logs(
      applies(0),
      ends(20),
      command(25, 'openspec-verify-change'),
      bash(31, 32, 'openspec status --change fix-footer --json'),
      ends(34)
    ),
    {
      'fix-footer': [
        '25 prompt openspec-verify-change',
        '25 phase verify',
        '34 stop +9',
      ],
    },
    'a phase that has yet to name its change'
  )
  assert.deepEqual(
    logsOf([...applies(25), ...ends(34)], { since: 28, madeAt: 30 }),
    {},
    'a turn from before the press'
  )
})

// What began a turn

test('[jVLAVfYpIwWpFnWrSuwjP5] names the command that started a turn', () => {
  for (const prompt of [
    typed(10, '/code-review high'),
    command(10, 'code-review', 'high'),
    sent(10, '/code-review high'),
  ]) {
    const { logs, read } = readerOver()
    read([...applies(0), ...ends(5), ...prompt, ...ends(12)])
    const events = changeEvents(readTimingLog(text(logs['add-notes'])))
    assert.deepEqual(
      events.find(({ at }) => at === minute(10)),
      { at: minute(10), kind: 'prompt', command: 'code-review' }
    )
  }
})

test('[NzGDrCLTNhOnw3nyX25Ql8] says that a background job started a turn', () => {
  const { logs, read } = readerOver()
  read([
    ...applies(0),
    ...ends(5),
    ...taskEnds(10, 'b1'),
    ...taskPrompt(10, 'b1'),
    ...ends(12),
  ])
  const events = changeEvents(readTimingLog(text(logs['add-notes'])))
  assert.deepEqual(
    events.find(({ at }) => at === minute(10)),
    { at: minute(10), kind: 'prompt', by: 'job' }
  )
})

test('[NzGDrCLTNhOnw3nyX25Ql8] says so for the report of a subagent in the background', () => {
  const { logs, read } = readerOver()
  read([...applies(0), ...ends(5), ...handBack(10, 'a9'), ...ends(12)])
  const events = changeEvents(readTimingLog(text(logs['add-notes'])))
  assert.deepEqual(
    events.find(({ at }) => at === minute(10)),
    { at: minute(10), kind: 'prompt', by: 'job' }
  )
})

test('makes no line for a notice that Claude Code only notes in the file', () => {
  const { 'add-notes': lines } = logsOf([
    ...applies(0),
    ...ends(5),
    ...taskNoted(10, 'b1'),
    ...sent(30, 'Go on'),
    ...ends(31),
  ])
  assert.deepEqual(lines?.slice(3), ['30 prompt', '31 stop +1'])
})

test('says nothing of any other prompt', () => {
  for (const words of ['/tmp is full', 'See /code-review', '/usr/bin/env']) {
    const { logs, read } = readerOver()
    read([...applies(0), ...ends(5), ...typed(10, words), ...ends(12)])
    assert.deepEqual(Object.keys(logs['add-notes']?.[3] ?? {}), [
      't',
      's',
      'e',
      'ms',
    ])
  }
})

// What is kept of a session

test('[OHMYjZn6W79KPXiRFywySR] keeps no word of an idea after a command', () => {
  const idea = 'zebras could pin a quokka-shelf to "every walrus"'
  const words = /zebra|quokka|shelf|walrus/
  const seen = readerOver({ changes: { 'add-notes': undefined } })
  for (const entry of [
    ...command(0, 'openspec-explore', idea),
    ...bash(1, 2, `grep -rn "${idea}" src && openspec list --json`),
    ...ends(3, `You said: ${idea}`),
    ...typed(4, `/openspec-propose ${idea}`),
    ...bash(5, 6, `openspec new change add-notes --goal '${idea}'`),
    ...runs(7, 8, {
      name: 'Write',
      input: {
        file_path: '/w/openspec/changes/add-notes/proposal.md',
        content: idea,
      },
    }),
    ...ends(9, idea),
  ]) {
    seen.read([entry])
    assert.equal(words.test(JSON.stringify(seen.session)), false)
  }
  assert.equal(seen.logs['add-notes']?.length, 6)
  assert.equal(words.test(text(seen.logs['add-notes'])), false)
})

// Session files that can't be read

test("[D6th7wXbtdIYLodco9sXZY] passes over entries that it doesn't know", () => {
  const found: Found = { edits: [[2, 'add-notes', tick('1.1')]] }
  const entries = [...applies(0), ...bash(1, 3, 'node tick.mjs')]
  const strange: Entry[] = [
    {},
    { type: 'weather', timestamp: 'soon' },
    { type: 'weather', timestamp: '2026-12-14T09:02:30.000Z' },
    { type: 'user', timestamp: '2026-12-14T09:00:30.000Z' },
    { type: 'user', message: { content: 7 } },
    { type: 'assistant' },
    { type: 'assistant', timestamp: '2026-12-14T09:00:00.000Z' },
  ]
  const mixed = entries.flatMap((entry) => [entry, ...strange])
  assert.deepEqual(logsOf(entries, found)['add-notes']?.at(-1), '3 task 1.1 +3')
  const { logs, read } = readerOver(found)
  read(mixed)
  assert.equal(brief(logs['add-notes']?.at(-1) as Line), '3 task 1.1 +3')
  assert.deepEqual(logs['add-notes']?.at(-1)?.use, [tokensOf(1)])
})

// The reader can stop at any entry

test('makes the same lines wherever it stops and goes on with what it held', () => {
  const found: Found = {
    changes: { 'add-notes': 45, 'fix-footer': undefined },
    since: 1,
    edits: [
      [23, 'add-notes', created('proposal.md')],
      [32, 'add-notes', tick('1.1')],
      [36, 'add-notes', tick('1.2')],
      [45, 'add-notes', { e: 'archived', as: '2026-12-14-add-notes' }],
      [52, 'fix-footer', tick('2.1')],
    ],
  }
  const entries = [
    // Began before the session counts.
    ...typed(0, 'Hello'),
    ...ends(2),
    ...command(3, 'openspec-explore', 'How could notes work?'),
    ...asks(4, 9),
    ...ends(10),
    ...typed(20, '/openspec-propose Notes in the footer'),
    ...bash(21, 22, 'openspec new change add-notes'),
    ...runs(22, 24, {
      name: 'Write',
      input: { file_path: '/w/openspec/changes/add-notes/proposal.md' },
    }),
    ...ends(25),
    ...command(30, 'openspec-apply-change'),
    ...bash(30, 31, 'openspec instructions apply --change add-notes --json'),
    ...runs(31, 33, {
      name: 'Bash',
      input: { command: 'node tick.mjs' },
      approved: 32,
    }),
    ...runs(33, 34, {
      name: 'Agent',
      input: { prompt: 'Tick 1.2' },
      result: { status: 'async_launched', agentId: 'a1' },
    }),
    ...ends(35),
    ...taskEnds(37, 'a1'),
    ...taskPrompt(37, 'a1'),
    ...bash(38, 39, 'ls'),
    ...interrupted(40),
    ...sent(41, '/openspec-archive-change add-notes'),
    ...bash(42, 46, 'openspec archive add-notes --yes'),
    ...bash(47, 48, 'openspec instructions apply --change fix-footer'),
    ...bash(51, 53, 'node tick.mjs'),
    ...ends(54),
    ...meta(60, 'Go on'),
    ...ends(61),
  ]
  const whole = readerOver(found)
  whole.read(entries)
  assert.deepEqual(whole.logs['add-notes']?.map(brief), [
    '3 prompt openspec-explore',
    '3 phase explore',
    '10 stop +2',
    '20 prompt openspec-propose',
    '20 phase propose',
    '24 artifact proposal.md +4',
    '25 stop +1',
    '30 prompt openspec-apply-change',
    '30 phase apply',
    '33 task 1.1 +2',
    '35 stop +2',
    '36 task 1.2',
    '37 prompt job',
    '40 stop +3',
    '41 prompt openspec-archive-change',
    '41 phase archive',
    '46 archived 2026-12-14-add-notes +5',
  ])
  assert.deepEqual(whole.logs['fix-footer']?.map(brief), [
    '46 prompt openspec-archive-change',
    '53 task 2.1 +7',
    '54 stop +1',
    '60 prompt',
    '61 stop +1',
  ])
  for (const stop of entries.keys()) {
    const parts = readerOver(found)
    parts.read(entries.slice(0, stop))
    parts.restart()
    parts.read(entries.slice(stop))
    assert.deepEqual(parts.logs, whole.logs, `stopped before entry ${stop}`)
  }
})
