// A change's Events view (src/widgets/changes/events-view.tsx), on its page in the mounted panel.

import type { MountOptions, TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import type {
  Change,
  ChangeEvent,
  ChatsAnswer,
  EventsAnswer,
  ForWorkspace,
  ListInput,
} from '../../shared/openspec'
import type { Beat } from '../../testing'
import {
  archived,
  boxes,
  change,
  changeRequests,
  deferred,
  doneMark,
  drawn,
  eventRequests,
  focus,
  footerRows,
  goBack,
  group,
  isMuted,
  landed,
  layoutSize,
  layoutWeight,
  mostChats,
  mountCounting,
  nodes,
  openPage,
  pageRows,
  pageTitle,
  pressEntry,
  pressLog,
  remount,
  rootKeys,
  sizeOf,
  startOf,
  task,
  text,
  weightOf,
  withHeartbeats,
} from '../../testing'
import { taskLine } from './details'
import { eventNodes, sinceStart, wordsOf } from './events-view'
import { mostInLayout } from './room'

const minute = 60_000

/** The panels `mountEvents` mounted: a test that fails before unmounting its own leaves it to `withEvents`. */
const mounted = new Set<TestPanel>()

/** Runs `use` between heartbeats (see `withHeartbeats`), then checks and unmounts the panels it mounted. */
function withEvents(use: (beat: Beat) => Promise<void>): Promise<void> {
  return withHeartbeats(async (beat) => {
    try {
      await use(beat)
      for (const view of mounted)
        assert.deepEqual([view.errors, view.warnings], [[], []])
    } finally {
      for (const view of mounted) await view.unmount()
      mounted.clear()
    }
  })
}

/** The events of a log, given oldest first, each with the minutes since its first line, as the worker answers them. */
function answerOf(
  lines: readonly (readonly [
    minutes: number,
    event: ChangeEvent extends infer Event
      ? Event extends ChangeEvent
        ? Omit<Event, 'at'>
        : never
      : never,
  ])[],
  older = 0
): EventsAnswer {
  const start = Date.parse('2026-12-28T09:00:00Z')
  const events = lines.map(
    ([minutes, event]) => ({ at: start + minutes * minute, ...event }) as const
  )
  return { kind: 'events', start, events: events.reverse(), older }
}

const prompt = { kind: 'prompt' } as const
const typed = (command: string) => ({ kind: 'prompt', command }) as const
const jobEnded = { kind: 'prompt', by: 'job' } as const
const stop = { kind: 'stop' } as const
const phase = (name: string) => ({ kind: 'phase', phase: name }) as const
const wrote = (file: string, op: 'created' | 'edited' = 'created') =>
  ({ kind: 'document', file, op }) as const
const ticked = (id: string, isDone = true) =>
  ({ kind: 'task', id, done: isDone }) as const

/** What a test may change of the worktree while the panel shows it. */
type Worktree = {
  changes: Change[]
  archive?: Change[]
  /** By the change's key: what the worker finds, or a function that gives or throws it. None: a change without a log. */
  events: Record<
    string,
    EventsAnswer | (() => EventsAnswer | Promise<EventsAnswer>)
  >
  chats?: ChatsAnswer
  /** The workspace that the answers about events name (see `ForWorkspace`). */
  readFor?: string
}

/** Mounts the panel on the worktree "main", whose files are `worktree`. */
async function mountEvents(
  worktree: Worktree,
  persisted: MountOptions['persisted'] = { plugin: { dataSource: 'worktree' } }
) {
  const host = mockHost({
    requests: {
      ...(worktree.chats ? { 'openspec.chats': worktree.chats } : {}),
      // As the worker, it answers `unchanged` for the list that the panel holds.
      'openspec.changes': (input: unknown) => {
        const version = JSON.stringify(worktree.changes)
        return (input as ListInput | undefined)?.have === version
          ? { kind: 'unchanged' as const }
          : { kind: 'changes' as const, changes: worktree.changes, version }
      },
      'openspec.archive': () => ({
        kind: 'changes',
        changes: worktree.archive ?? [],
        older: 0,
      }),
      'openspec.timing': { kind: 'no-log' },
      'openspec.events': async ({
        key,
      }: {
        key: string
      }): Promise<EventsAnswer & ForWorkspace> => {
        const found = worktree.events[key] ?? { kind: 'no-log' as const }
        const answer = typeof found === 'function' ? await found() : found
        return worktree.readFor === undefined
          ? answer
          : { ...answer, workspaceId: worktree.readFor }
      },
    },
  })
  const { view, draws } = await mountCounting({ host, persisted })
  mounted.add(view)
  await view.emit('workspace.changed', focus('workspace-main'))
  await view.settled()
  return { view, host, draws }
}

/** Shows the Events view of the change keyed `key` on its page, opened first, and lets its events land. */
async function showEvents(view: TestPanel, key: string, beat: Beat) {
  if (!view.find({ testId: `change-page-artifacts-${key}` })) {
    if (view.find({ testId: 'change-page-back' })) await goBack(view)
    await openPage(view, key)
  }
  await pressEntry(view, key, 'log')
  await pressLog(view, key, 'events')
  beat()
  await landed(
    view,
    () => !view.find({ testId: `change-page-events-reading-${key}` })
  )
}

/** A change with a log, its tasks 1.1 "Read the folders" and 1.2 "Read the events", modified at `modified`. */
const logged = (name = 'logged', modified = 1): Change => ({
  ...change(name, [
    group(
      '1. Work',
      task('1.1', true, 'Read the folders\nwith their files'),
      task('1.2', false, 'Read the events')
    ),
  ]),
  busyMs: 32 * minute,
  lastModified: new Date(modified * minute).toISOString(),
})

/** The rows of the events of the change keyed `key`, from the top. */
const eventRows = (view: TestPanel, key: string): TreeSnapshot[] =>
  nodes(view).filter((node) =>
    node.key?.startsWith(`change-page-event-${key}:`)
  )

/** The words of `node`, with those of the texts in it, spaces that don't break as plain ones. */
const wordsIn = (node: TreeSnapshot): string =>
  (node.children ?? [])
    .map((child) => (typeof child === 'string' ? child : wordsIn(child)))
    .join('')
    .replaceAll('\u00a0', ' ')

/** How each text of `node` looks, one in another after it: [its words, muted, its weight, shortened to fit]. */
const looksIn = (node: TreeSnapshot): unknown[][] => [
  ...(node.type === 'Text'
    ? [
        [
          wordsIn(node),
          node.props?.muted ?? false,
          node.props?.weight,
          node.props?.truncate ?? false,
        ],
      ]
    : []),
  ...boxes(node.children).flatMap(looksIn),
]

/** Each of those rows as its words, spaces that don't break as plain ones. */
const said = (view: TestPanel, key: string) =>
  eventRows(view, key).map((row) =>
    text(view, row.key ?? '')?.replaceAll('\u00a0', ' ')
  )

// change-page, "Time of an event"
test("[NEJAaQt0nhpGZiOcf05612] [BOO7QmP3cQ1dX5obHtPBtv] counts whole minutes since the log's first line, and days from the first one on", () => {
  const spaced = (ms: number) => sinceStart(ms).replaceAll('\u00a0', ' ')
  assert.deepEqual(
    [0, 40_000, 57 * minute, 65 * minute, 607 * minute].map(spaced),
    ['+0m', '+0m', '+57m', '+1h 05m', '+10h 07m']
  )
  assert.equal(spaced(24 * 60 * minute - 1), '+23h 59m')
  // "The next day"
  assert.equal(spaced((26 * 60 + 10) * minute + 50_000), '+1d 02h 10m')
  assert.ok(!sinceStart(30 * 60 * minute).includes(' '), 'on one line')
})

// change-page, "Events view", "What an event's row says" and "Prompts and ends of turns"
test("[YGcZIglkdalBtLwTfSxYsS] [liyYZdF8K214tVqWma4zCx] [HgOwYxAJhMQlwOjOjoBsoU] [zQPqAWIN6YTo5l0dDc9esx] [ie8WgWdloLwFgTXIKb2jKH] [v0ZtG17smC7wq9aRH6WUzn] [ZhRwnCiywMH5BxIAEwcL2W] [yCfLVIgKEyivQ7cEPiKLlt] [ChzGFa0v1LBJ4T3dGMH0YN] [Q1PjcYA4TGWPkolSEAcInj] shows each line of a change's log as a row, the latest first, with its time, its mark and what happened", async () => {
  await withEvents(async (beat) => {
    const { view } = await mountEvents({
      changes: [logged()],
      events: {
        logged: answerOf([
          [0, prompt],
          [0, phase('explore')],
          [26, wrote('proposal.md')],
          [27, stop],
          [30, prompt],
          [33, phase('apply')],
          [125, ticked('1.1')],
        ]),
      },
    })
    await showEvents(view, 'logged', beat)
    // "From an idea to its first task", "A phase", "A document", "A ticked task" and "A log from before"
    assert.deepEqual(said(view, 'logged'), [
      '● 1.1 Read the folders +2h 05m',
      'Apply +33m',
      'Prompt +30m',
      'Turn ended +27m',
      '• proposal.md · created +26m',
      'Explore +0m',
      'Prompt +0m',
    ])
    // Under the Log row, whose Events is current.
    assert.equal(
      nodes(view).find(({ key }) => key === 'change-page-log-row-logged')
        ?.children?.length,
      1
    )
    assert.equal(
      view.find({ testId: 'change-page-log-choice-logged:events' })?.props
        .current,
      true
    )
    // "Events": they come right under the Log row, with no header between them.
    assert.deepEqual(rootKeys(view).slice(-3), [
      'change-page-artifacts-logged',
      'change-page-log-row-logged',
      'change-page-body-logged:events',
    ])
    assert.deepEqual(
      view
        .findAll({ type: 'IconButton' })
        .filter(({ path }) => path.includes('/change-page-event-')),
      [],
      'nothing to open or press'
    )
    /** How the texts of the nth row from the top look, before its time (see `looksIn`). */
    const looks = (index: number) => {
      const all = looksIn(eventRows(view, 'logged')[index])
      const time = all.at(-1)
      assert.deepEqual(time?.slice(1), [true, undefined, false], 'muted, whole')
      return all.slice(0, -1)
    }
    // A task: its text in full color, its number muted, after the green dot.
    assert.deepEqual(looks(0), [
      ['●', false, undefined, false],
      ['1.1 Read the folders', false, undefined, true],
      ['1.1', true, undefined, false],
    ])
    assert.deepEqual(
      view
        .findAll({ type: 'Text' })
        .flatMap(({ path, props, text }) =>
          text === '●' && path.includes('/change-page-event-') ? [props] : []
        ),
      [doneMark]
    )
    // A phase: a little bolder, with no mark.
    assert.deepEqual(looks(1), [['Apply', false, 'medium', true]])
    // A prompt and the end of a turn: muted, with the ellipsis of one that is cut, and with no mark.
    for (const [index, words] of [
      [2, 'Prompt'],
      [3, 'Turn ended'],
    ] as const)
      assert.deepEqual(looks(index), [
        [words, true, undefined, true],
        [words, true, undefined, false],
      ])
    // A document: a muted bullet, and how it was written muted.
    assert.deepEqual(looks(4), [
      ['•', true, 'semibold', false],
      ['proposal.md · created', false, undefined, true],
      [' · created', true, undefined, false],
    ])
  })
})

// change-page, "Prompts and ends of turns"
test('[L5FqppRNSTtKSlmIcyagAl] [ZhRwnCiywMH5BxIAEwcL2W] [84nU073i4ZYn035I1aCVKb] [V9iDtw6fJPQozQYrAlcLnC] names the command or the background job that started a turn, as muted as a plain prompt and the end of a turn', async () => {
  await withEvents(async (beat) => {
    const { view } = await mountEvents({
      changes: [logged()],
      events: {
        logged: answerOf([
          // "An OpenSpec command"
          [0, typed('openspec-apply-change')],
          [0, phase('apply')],
          [10, stop],
          // "Work between them"
          [20, prompt],
          [25, ticked('1.1')],
          [30, stop],
          // "A question"
          [40, prompt],
          [41, stop],
          // "A code review"
          [50, typed('code-review')],
          [55, jobEnded],
          [58, stop],
        ]),
      },
    })
    await showEvents(view, 'logged', beat)
    assert.deepEqual(said(view, 'logged'), [
      'Turn ended +58m',
      'Background job ended +55m',
      '/code-review +50m',
      'Turn ended +41m',
      'Prompt +40m',
      'Turn ended +30m',
      '● 1.1 Read the folders +25m',
      'Prompt +20m',
      'Turn ended +10m',
      'Apply +0m',
      '/openspec-apply-change +0m',
    ])
    const looks = eventRows(view, 'logged').map((row) =>
      looksIn(row).slice(0, -1)
    )
    // Muted, on one line that is shortened to fit, its ellipsis muted too, and with no mark before it.
    for (const [index, words] of [
      [0, 'Turn ended'],
      [1, 'Background job ended'],
      [2, '/code-review'],
      [4, 'Prompt'],
      [10, '/openspec-apply-change'],
    ] as const)
      assert.deepEqual(looks[index], [
        [words, true, undefined, true],
        [words, true, undefined, false],
      ])
    assert.deepEqual(looks[9], [['Apply', false, 'medium', true]])
  })
})

test('[H9y6ssCKSRStJAHM21QCJQ] keeps the longest command that the worker sends on one line, shortened to fit before its time', async () => {
  await withEvents(async (beat) => {
    const { view } = await mountEvents({
      changes: [logged()],
      events: { logged: answerOf([[0, typed('任'.repeat(300))]]) },
    })
    await showEvents(view, 'logged', beat)
    const words = `/${'任'.repeat(200)}…`
    assert.deepEqual(eventRows(view, 'logged').map(looksIn), [
      [
        [words, true, undefined, true],
        [words, true, undefined, false],
        ['+0m', true, undefined, false],
      ],
    ])
  })
})

test('[AAXcZx1fX2sxXFAmS537YT] [1GVIEo9wJszPjQX1KGcrlf] [mEZTOUzyTM4zQyPkB7do6i] shows a task unticked with its hollow circle, one gone from the list by its number, every repeat, and the archive', async () => {
  await withEvents(async (beat) => {
    const { view } = await mountEvents({
      changes: [logged()],
      events: {
        logged: answerOf([
          [1, wrote('design.md', 'edited')],
          [2, wrote('design.md', 'edited')],
          [3, wrote('design.md', 'edited')],
          [4, ticked('1.2')],
          [5, ticked('1.2', false)],
          [6, ticked('3.4')],
          [7, ticked('3.4', false)],
          [8, { kind: 'archived' }],
        ]),
      },
    })
    await showEvents(view, 'logged', beat)
    assert.deepEqual(said(view, 'logged'), [
      'Archived +8m',
      '○ 3.4 · unticked +7m',
      // "A task gone from the list"
      '● 3.4 +6m',
      // "A task unticked"
      '○ 1.2 Read the events · unticked +5m',
      '● 1.2 Read the events +4m',
      // "The same document again and again"
      '• design.md · edited +3m',
      '• design.md · edited +2m',
      '• design.md · edited +1m',
    ])
    const archive = view
      .findAll({ type: 'Text' })
      .find((item) => item.text === 'Archived')
    assert.equal(archive?.props.weight, 'medium')
  })
})

// change-page, "An event's row"
test('[NZwpCSvjeq0DnfgB3Dqsbu] [H9y6ssCKSRStJAHM21QCJQ] starts the marks where a group starts its title, and ends each row with its time, whole at the right edge', async () => {
  await withEvents(async (beat) => {
    // "Short and long times"
    const { view } = await mountEvents({
      changes: [logged()],
      events: {
        logged: answerOf([
          [0, prompt],
          [57, wrote('proposal.md')],
          [607, ticked('1.1')],
        ]),
      },
    })
    await showEvents(view, 'logged', beat)
    const rows = eventRows(view, 'logged').map((row) => {
      const [indent, mark, rest, ...more] = boxes(row.children)
      const [line] = boxes(rest?.children)
      const [words, time] = boxes(line?.children)
      return {
        widths: [indent?.props?.width, mark?.props?.width],
        // The words take the room that the time leaves.
        rest: [rest?.props, line?.props],
        words: words?.props,
        time: [time && wordsIn(time), time?.props],
        more,
      }
    })
    assert.equal(rows.length, 3)
    assert.deepEqual(
      rows.map(({ time }) => time),
      ['+10h 07m', '+57m', '+0m'].map((time) => [time, { shrink: false }])
    )
    for (const row of rows) {
      // A group's title starts after its chevron's 24px.
      assert.deepEqual(row.widths, [24, 16])
      assert.deepEqual(row.rest, [
        { grow: true, width: 0 },
        { justify: 'between', gap: 'sm' },
      ])
      assert.deepEqual(row.words, rows[0].words)
      assert.deepEqual(row.more, [], 'nothing after the time')
    }
    // "A long text": one line, which ends in an ellipsis, after the task's mark.
    assert.deepEqual(looksIn(eventRows(view, 'logged')[0])[1], [
      '1.1 Read the folders',
      false,
      undefined,
      true,
    ])
  })
})

test('[kguvtoQKKbtsPSewhVBJSG] shows no amount at the end of an event, whatever rows show elsewhere', async () => {
  await withEvents(async (beat) => {
    // "Rows that show costs"
    const events = {
      logged: answerOf([
        [0, prompt],
        [5, ticked('1.1')],
      ]),
    }
    const shown: unknown[] = []
    for (const rowAmount of ['none', 'time', 'cost']) {
      const { view } = await mountEvents(
        { changes: [{ ...logged(), cost: 12 }], events },
        { plugin: { dataSource: 'worktree', rowAmount } }
      )
      await showEvents(view, 'logged', beat)
      shown.push(said(view, 'logged'))
    }
    const rows = ['● 1.1 Read the folders +5m', 'Prompt +0m']
    assert.deepEqual(shown, [rows, rows, rows])
  })
})

// change-page, "Log row" and "Remembered view"
test('[P2dezW33l1qS91YvYPfkPp] [8f6EqpMdtbpngP4OzeFBZc] [Zp8lWnRTozQJaaHU3RZQmQ] keeps the view chosen in the Log row for its change alone, through Tasks and a restart', async () => {
  await withEvents(async (beat) => {
    const worktree = {
      changes: [logged('first'), logged('second')],
      events: { first: answerOf([[0, prompt]]) },
    }
    const { view } = await mountEvents(worktree)
    await showEvents(view, 'first', beat)
    // "The last choice comes back"
    await pressEntry(view, 'first', 'tasks')
    assert.deepEqual(eventRows(view, 'first'), [])
    await pressEntry(view, 'first', 'log')
    assert.deepEqual(said(view, 'first'), ['Prompt +0m'])
    // "Another change"
    await goBack(view)
    await openPage(view, 'second')
    await pressEntry(view, 'second', 'log')
    const current = (from: TestPanel, key: string) =>
      from
        .findAll({ type: 'ListItem' })
        .filter(
          (item) =>
            item.path.includes(`/change-page-log-row-${key}/`)
            && item.props.current
        )
        .map((item) => item.text)
    assert.deepEqual(current(view, 'second'), ['Spent'])
    assert.ok(view.find({ testId: 'change-page-time-reading-second' }))
    await goBack(view)
    await openPage(view, 'first')
    // "Events after a restart"
    const { plugin, workspace } = view.persisted
    const { view: again } = await mountEvents(worktree, { plugin, workspace })
    assert.deepEqual(current(again, 'first'), ['Events'])
    beat()
    await landed(again)
    assert.deepEqual(said(again, 'first'), ['Prompt +0m'])
  })
})

// change-page, "Reading a change's events"
test('[QJdgDREijRB7JcEFXbEQE3] [R72xd2HGN3aDBxZJsxFS2D] [uBpSRRl1sdfZHve3VFwLkt] [o0pj6oZ2z7Qv8OS2MqIbxq] reads the events only while their view shows, and again once the change was modified', async () => {
  await withEvents(async (beat) => {
    const later = deferred<EventsAnswer>()
    const worktree: Worktree = {
      changes: [logged()],
      events: { logged: () => later.promise },
    }
    const { view, host, draws } = await mountEvents(worktree)
    await openPage(view, 'logged')
    await pressEntry(view, 'logged', 'log')
    beat(2)
    await landed(view)
    assert.deepEqual(eventRequests(host), [], 'not for its Spent view')
    // "Showing the view"
    await pressLog(view, 'logged', 'events')
    beat()
    await drawn()
    const reading = view.find({ testId: 'change-page-events-reading-logged' })
    assert.equal(reading?.text, 'Reading the events…')
    later.resolve(answerOf([[0, prompt]]))
    await landed(view)
    assert.deepEqual(said(view, 'logged'), ['Prompt +0m'])
    assert.deepEqual(eventRequests(host), ['logged'])

    // "Nothing new"
    beat(5)
    await landed(view)
    draws()
    const reads = changeRequests(host).length
    beat(10)
    await landed(view)
    assert.ok(changeRequests(host).length > reads, 'the changes are read')
    assert.deepEqual(eventRequests(host), ['logged'])
    assert.equal(draws(), 0)

    // "Work goes on": within 7 seconds, the change's own read included.
    worktree.changes = [logged('logged', 2)]
    worktree.events.logged = answerOf([
      [0, prompt],
      [5, ticked('1.1')],
    ])
    for (let second = 0; second < 7; second++) {
      beat()
      await landed(view)
    }
    assert.deepEqual(said(view, 'logged'), [
      '● 1.1 Read the folders +5m',
      'Prompt +0m',
    ])
    assert.deepEqual(eventRequests(host), ['logged', 'logged'])

    // A file of the change saved, but not its log: read again, and nothing drawn for the answer.
    worktree.changes = [logged('logged', 3)]
    beat(5)
    await landed(view)
    draws()
    beat()
    await landed(view)
    assert.equal(eventRequests(host).length, 3)
    assert.equal(draws(), 0)

    // "A hidden view"
    await pressLog(view, 'logged', 'spent')
    worktree.changes = [logged('logged', 4)]
    beat(12)
    await landed(view)
    assert.equal(eventRequests(host).length, 3)
    // Back on it, what is known shows until it is read again.
    await pressLog(view, 'logged', 'events')
    assert.equal(said(view, 'logged').length, 2)
    beat()
    await landed(view)
    assert.equal(eventRequests(host).length, 4)
    // Refresh reads it again too.
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.equal(eventRequests(host).length, 5)
  })
})

test("[R72xd2HGN3aDBxZJsxFS2D] follows a log that grows under a file of the change dated ahead of the clock, which keeps the change's last-modified time", async () => {
  await withEvents(async (beat) => {
    /** The change after its log's last line, `minutes` in. */
    const grown = (minutes: number): Change => ({
      ...logged(),
      loggedAt: new Date(minutes * minute).toISOString(),
    })
    const worktree: Worktree = {
      changes: [grown(0)],
      events: { logged: answerOf([[0, prompt]]) },
    }
    const { view, host } = await mountEvents(worktree)
    await showEvents(view, 'logged', beat)
    // A prompt's line moves neither the busy time nor, here, the last-modified time.
    worktree.changes = [grown(5)]
    worktree.events.logged = answerOf([
      [0, prompt],
      [5, prompt],
    ])
    for (let second = 0; second < 7; second++) {
      beat()
      await landed(view)
    }
    assert.deepEqual(said(view, 'logged'), ['Prompt +5m', 'Prompt +0m'])
    assert.deepEqual(eventRequests(host), ['logged', 'logged'])
  })
})

test("[XCsMbX8l92bk4zGGDA7htj] says why the events couldn't be read, keeps those of an earlier answer, and reads them again", async () => {
  await withEvents(async (beat) => {
    const refuse = () => {
      throw new Error('EACCES: permission denied')
    }
    const worktree: Worktree = {
      changes: [logged()],
      events: { logged: refuse },
    }
    const { view } = await mountEvents(worktree)
    await showEvents(view, 'logged', beat)
    // "A failed read"
    const error = view
      .findAll({ type: 'Text' })
      .find(({ path }) => path.includes('/change-page-events-error-logged/'))
    assert.match(
      error?.text ?? '',
      /^Couldn't read the events: .*EACCES: permission denied/
    )
    assert.equal(error?.props.muted, true)
    // Nothing of the change says that the reason is gone: the next reload has it read again.
    worktree.events.logged = answerOf([[0, prompt]])
    beat(5)
    await landed(view)
    beat(2)
    await landed(view)
    assert.deepEqual(said(view, 'logged'), ['Prompt +0m'])
    worktree.events.logged = refuse
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.deepEqual(said(view, 'logged'), ['Prompt +0m'], 'kept')
    // panel-data, "Reading one change's events": a change without a log, such as one whose log just went.
    worktree.events = {}
    await view.press({ label: 'Refresh' })
    await landed(view)
    const none = view
      .findAll({ type: 'Text' })
      .find(({ path }) => path.includes('/change-page-events-none-logged/'))
    assert.deepEqual([none?.text, none?.props.muted], ['No timing log.', true])
  })
})

test('[TGK278biWUl2qzMuOdSdab] keeps the events that show over an answer for another worktree, and none of one worktree in the next', async () => {
  await withEvents(async (beat) => {
    // panel-data, "Another worktree's answer"
    const worktree: Worktree = {
      changes: [logged()],
      events: { logged: answerOf([[0, prompt]]) },
      readFor: 'workspace-main',
    }
    const { view, host } = await mountEvents(worktree)
    await showEvents(view, 'logged', beat)
    worktree.readFor = 'workspace-other'
    worktree.events.logged = answerOf([[0, phase('verify')]])
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.deepEqual(said(view, 'logged'), ['Prompt +0m'])
    // The focus never came: the next heartbeat asks again.
    const asked = eventRequests(host).length
    worktree.readFor = 'workspace-main'
    beat()
    await landed(view)
    assert.equal(eventRequests(host).length, asked + 1)
    assert.deepEqual(said(view, 'logged'), ['Verify +0m'])
    // Another worktree, whose change of the same name, modified at the same time, has a log of its own.
    worktree.readFor = 'workspace-other'
    worktree.events.logged = answerOf([[0, phase('archive')]])
    await view.emit('workspace.changed', focus('workspace-other'))
    await view.settled()
    await openPage(view, 'logged')
    await pressEntry(view, 'logged', 'log')
    await pressLog(view, 'logged', 'events')
    beat()
    await landed(view)
    assert.deepEqual(said(view, 'logged'), ['Archive +0m'])
    // One whose log can't be read shows that, and no event of the last one.
    worktree.readFor = 'workspace-third'
    worktree.events.logged = () => {
      throw new Error('EACCES')
    }
    await view.emit('workspace.changed', focus('workspace-third'))
    await view.settled()
    await openPage(view, 'logged')
    await pressEntry(view, 'logged', 'log')
    await pressLog(view, 'logged', 'events')
    beat()
    await landed(view)
    assert.deepEqual(said(view, 'logged'), [])
    assert.ok(view.find({ testId: 'change-page-events-error-logged' }))
  })
})

// change-page, "Choices that follow a change": "The Events view"
test('[kAnfyncgLh6YGUL46D4QCB] follows its change to the archive with its Events view and what was read of it', async () => {
  await withEvents(async (beat) => {
    const worktree: Worktree = {
      changes: [logged('add-scan'), logged('other')],
      archive: [],
      events: { 'add-scan': answerOf([[0, prompt]]) },
    }
    const { view, host } = await mountEvents(worktree)
    await showEvents(view, 'add-scan', beat)
    const folder = '2026-12-28-add-scan'
    const key = `archive/${folder}`
    worktree.changes = [logged('other')]
    worktree.archive = [
      {
        ...archived(folder, [...logged().taskGroups]),
        busyMs: 32 * minute,
        lastModified: logged().lastModified,
      },
    ]
    worktree.events = {
      [key]: answerOf([
        [0, prompt],
        [9, { kind: 'archived' }],
      ]),
    }
    beat(5)
    await landed(view)
    assert.equal(pageTitle(view), 'add-scan Archived')
    assert.deepEqual(said(view, key), ['Prompt +0m'], 'still in sight')
    beat()
    await landed(view)
    assert.deepEqual(eventRequests(host), ['add-scan', key])
    assert.deepEqual(said(view, key), ['Archived +9m', 'Prompt +0m'])
  })
})

// panel-data, "Sample changes' events": "A sample change's events"
test("[mfpk4X3z4HscvBnSeFMhgp] shows a sample change's events at once, and asks the worker for none", async () => {
  await withEvents(async (beat) => {
    const { view, host } = await mountEvents(
      { changes: [], events: {} },
      { plugin: { dataSource: 'sample' } }
    )
    await openPage(view, 'show-change-time')
    await pressEntry(view, 'show-change-time', 'log')
    await pressLog(view, 'show-change-time', 'events')
    assert.ok(eventRows(view, 'show-change-time').length > 10)
    beat(12)
    await landed(view)
    assert.deepEqual(eventRequests(host), [])
    const again = await remount(view)
    assert.ok(eventRows(again, 'show-change-time').length > 10)
    mounted.add(again)
    mounted.delete(view)
  })
})

// change-page, "Events that don't fit"

/** What the line under the events says of those that don't show, as a number: 0 without one. */
const leftOutOf = (view: TestPanel) => {
  const line = text(view, 'change-page-events-left-long')
  if (line === undefined) return 0
  const [, count] = /^(\d+) earlier events aren't shown\.$/.exec(line) ?? []
  return Number(count)
}

test('[D2TXTgr1UvHDpnC2AyF2WM] [76JyfC8ynYBnpUpon2QiKf] [mctgCFUAcruRE8QEb7RYGr] shows the latest events that fit, a line that counts the others, and makes room for the Sessions footer', async () => {
  await withEvents(async (beat) => {
    // "A very long log": the worker sends the 500 latest.
    const lines = Array.from(
      { length: 500 },
      (_, index) => [index, ticked(`1.${index + 501}`)] as const
    )
    const worktree: Worktree = {
      changes: [
        {
          ...change('long', [group('1. Work', task('1.1', false))]),
          busyMs: minute,
        },
      ],
      events: { long: answerOf(lines, 500) },
      chats: mostChats(['long', 'other']),
    }
    const { view } = await mountEvents(worktree, {
      plugin: {
        dataSource: 'worktree',
        sessions: { open: false, earlier: false },
      },
    })
    await showEvents(view, 'long', beat)
    const collapsed = said(view, 'long')
    assert.equal(collapsed[0], '● 1.1000 +8h 19m')
    assert.ok(
      collapsed.length > 250 && collapsed.length < 294,
      `${collapsed.length} shown`
    )
    assert.equal(leftOutOf(view), 1000 - collapsed.length)
    assert.equal(startOf(view, 'change-page-events-left-long'), 24)
    assert.deepEqual(
      pageRows(view).map(({ key }) => key),
      [
        ...eventRows(view, 'long').map(({ key }) => key),
        'change-page-events-left-long',
      ],
      'right under the events'
    )
    const line = text(view, 'change-page-events-left-long')
    assert.ok(isMuted(view, line ?? ''))
    assert.ok(layoutSize(view) <= mostInLayout)
    // "The Sessions footer opened"
    assert.deepEqual(footerRows(view), [])
    await view.press({ testId: 'sessions-toggle' })
    assert.deepEqual(
      footerRows(view).filter((row) => /^(Chat|Earlier) /.test(row ?? '')),
      [
        ...Array.from({ length: 10 }, (_, n) => `Chat open-${n} working`),
        'Earlier 11',
      ]
    )
    const open = said(view, 'long')
    assert.ok(open.length < collapsed.length, `${open.length} shown`)
    assert.deepEqual(open, collapsed.slice(0, open.length), 'the latest')
    assert.equal(leftOutOf(view), 1000 - open.length)
    // "and the panel goes on updating"
    worktree.events.long = answerOf([[0, prompt]])
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.deepEqual(said(view, 'long'), ['Prompt +0m'])
    assert.equal(leftOutOf(view), 0)
  })
})

/** A task's number as long as the worker lets one be, which the change's tasks hold. */
const longNumber = `1${'.1'.repeat(149)}`

/** Every kind of event, with a name or a task's text of `letters`, as the worker cuts them. */
const everyKind = (letters: string) => [
  prompt,
  typed(letters),
  jobEnded,
  stop,
  phase(letters),
  { kind: 'archived' } as const,
  wrote(letters),
  wrote(letters, 'edited'),
  ticked('1.1'),
  ticked('1.1', false),
  ticked(letters),
  ticked(letters, false),
  ticked(longNumber),
  ticked(longNumber, false),
]

/** The change `name` with a log, and two tasks that say `letters`, one with the longest number. */
const wordy = (name: string, letters: string): Change => ({
  ...change(name, [
    group(
      '1. Work',
      task('1.1', true, letters),
      task(longNumber, true, letters)
    ),
  ]),
  busyMs: minute,
})

test("takes no more than Orca's three limits, whatever the log says, over no sessions and the most there can be", async () => {
  await withEvents(async (beat) => {
    for (const letter of ['x', '任', '😀']) {
      const name = letter === '任' ? '长'.repeat(80) : 'long'
      const long = letter.repeat(300 / letter.length)
      // Each kind in turn, or the longest rows alone.
      for (const kinds of [everyKind(long), [ticked(longNumber, false)]])
        for (const footer of ['none', 'collapsed', 'open']) {
          const lines = Array.from(
            { length: 500 },
            (_, index) => [index, kinds[index % kinds.length]] as const
          )
          const open = footer === 'open'
          const { view } = await mountEvents(
            {
              changes: [wordy(name, long)],
              events: { [name]: answerOf(lines, 500) },
              ...(footer === 'none'
                ? {}
                : {
                    chats: mostChats([name, 'other'], letter.repeat(512)),
                  }),
            },
            {
              plugin: {
                dataSource: 'worktree',
                sessions: { open, earlier: open },
              },
            }
          )
          await showEvents(view, name, beat)
          const shown = eventRows(view, name).length
          const of = `${letter}, ${kinds.length} kinds, the footer ${footer}`
          assert.ok(shown > 10, `${of}: ${shown} shown`)
          assert.ok(
            layoutWeight(view) <= mostInLayout,
            `${of}: ${shown} of ${layoutSize(view)} that use ${layoutWeight(view)}`
          )
        }
    }
  })
})

test('counts for each kind of row what it uses up of a layout, whatever its words and the name of the change', async () => {
  await withEvents(async (beat) => {
    for (const name of ['long', 'n'.repeat(255), '长'.repeat(85)])
      for (const letters of ['', 'x', 'x'.repeat(300), '任'.repeat(300)]) {
        const kinds = everyKind(letters)
        const item = wordy(name, letters)
        const answer = answerOf(kinds.map((event) => [3000, event] as const))
        const { view } = await mountEvents({
          changes: [item],
          events: { [name]: answer },
        })
        await showEvents(view, name, beat)
        const rows = eventRows(view, name)
        const events = answer.kind === 'events' ? answer.events : []
        assert.equal(rows.length, events.length)
        const titles = new Map(
          item.taskGroups.flatMap(({ tasks }) =>
            tasks.map((it) => [it.id, taskLine(it)] as const)
          )
        )
        for (const [index, row] of rows.entries()) {
          const words = wordsOf(events[index], (id) => titles.get(id) ?? '')
          const time = sinceStart(3000 * minute)
          const count = eventNodes({ time, ...words }, name)
          const [size, uses] = [sizeOf(row), weightOf(row)]
          assert.ok(
            count >= uses,
            `${wordsIn(row).slice(0, 40)}: ${count} for ${size} that use ${uses}`
          )
        }
        if (name === 'long' && letters === 'x')
          assert.equal(Math.max(...rows.map(sizeOf)), 17, 'no more than needed')
      }
  })
})
