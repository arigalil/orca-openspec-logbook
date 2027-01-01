// The header over a list, which sets what its rows end with: change-list's requirements about it.

import type { TestPanel } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import type {
  Change,
  ChangesAnswer,
  ForProject,
  HookState,
  Logging,
} from '../../shared/openspec'
import {
  boxes,
  change,
  changeRow,
  deferred,
  done,
  drawn,
  focus,
  goBack,
  group,
  headerCaption,
  headerEntries,
  hookAt,
  landed,
  loggingRequests,
  mountPanel,
  mountWith,
  nodes,
  openPage,
  pressAbout,
  pressDataSwitch,
  pressHeader,
  reload,
  rootKeys,
  rowParts,
  showTab,
  task,
  text,
  versions,
  withHeartbeats,
} from '../../testing'

const work = [group('1. Work', task('1.1', true), task('1.2', false))]
/** A change named `name` with one of its two tasks checked, that took 3 minutes. */
const timed = (name: string): Change => ({
  ...change(name, work),
  busyMs: 185_000,
})
/** The same with a cost of $4.20. */
const paid = (name: string): Change => ({ ...timed(name), cost: 4.2 })
const inArchive = (item: Change): Change => ({ ...item, archived: true })

/** What a panel persists once the person had rows show `rowAmount`. */
const chosen = (rowAmount: 'time' | 'cost') => ({
  persisted: { plugin: { rowAmount } },
})

/** A header whose entries can all be pressed, `current` the current one. */
const entries = (current: 'Tasks' | 'Busy' | 'Cost') =>
  ['Tasks', 'Busy', 'Cost'].map((name) =>
    name === current ? [name, 'current'] : [name]
  )

// "List header": "Before any choice", and sidebar-panel's "Fixed views": "Scrolling a long view"
test('[Cc09kSybNWI411rn6o2Sgm] [qfpPLAEQGnrmGXEBGyJl4n] [2f68pYwc1b0WsEQm32kThd] stands over both lists, right under the dashboard and outside of the body that scrolls, on "Tasks" at first', async () => {
  const view = await mountWith(
    [paid('one')],
    [inArchive(paid('2026-12-17-two'))]
  )
  for (const tab of ['active', 'archived'] as const) {
    await showTab(view, tab)
    assert.deepEqual(
      [headerEntries(view), rootKeys(view)],
      [
        entries('Tasks'),
        [
          'header',
          'tabs-space',
          'tabs',
          'changes-dashboard',
          // 8px more than between the other rows.
          'changes-header-space',
          'changes-header',
          // The archive starts with a month's divider, so its header needs none of its own.
          ...(tab === 'active' ? ['changes-header-divider'] : []),
          `${tab}-body`,
        ],
      ],
      tab
    )
    const line = nodes(view).find(({ key }) => key === 'changes-header-divider')
    assert.equal(line?.type, tab === 'active' ? 'Separator' : undefined)
    const body = nodes(view).find(({ key }) => key === `${tab}-body`)
    assert.equal(body?.props?.scroll, 'y')
  }
  await done(view)
})

// "Current entry of a list header": "After a choice on a change's page"
test("[MlqYjXzfq48N3yyS7uFHas] names what the header on a change's page has rows show", async () => {
  // Its header has entries only for what a task has.
  const done11 = { ...task('1.1', true), busyMs: 185_000, cost: 4.2 }
  const view = await mountWith([
    { ...paid('one'), taskGroups: [group('1. Work', done11)] },
  ])
  const names = { cost: 'Cost', busy: 'Busy', tasks: 'Tasks' } as const
  for (const entry of ['cost', 'busy', 'tasks'] as const) {
    await openPage(view, 'one')
    assert.equal(headerEntries(view), null, "a page has no list's header")
    await pressHeader(view, entry, 'tasks')
    await goBack(view)
    assert.deepEqual(headerEntries(view), entries(names[entry]))
  }
  await done(view)
})

// "Choosing what rows show": "Straight to the costs", "Back to the tasks", "The current entry" and "Each tab its own"
test('[5vC4EVW0OFz6bjEp4N4gxl] [Pr7j8Y93Z7EaRSVowebXt8] [PT13iDUc2xxLdAbS3KTec6] [5L4TJ3jG9oJOf2XObdQPb9] makes the pressed entry the current one, on its own tab alone, and changes nothing on a press on the current one', async () => {
  const view = await mountWith(
    [paid('one')],
    [inArchive(paid('2026-12-17-two'))]
  )
  await showTab(view, 'archived')
  await pressHeader(view, 'cost')
  assert.deepEqual(headerEntries(view), entries('Cost'))
  await pressHeader(view, 'tasks')
  assert.deepEqual(headerEntries(view), entries('Tasks'))
  await pressHeader(view, 'busy')
  await pressHeader(view, 'busy')
  assert.deepEqual(headerEntries(view), entries('Busy'))
  // "Each tab its own": the active changes' rows, and their header, stay on what was chosen there: nothing yet.
  await showTab(view, 'active')
  assert.deepEqual(headerEntries(view), entries('Tasks'))
  await pressHeader(view, 'cost')
  await showTab(view, 'archived')
  assert.deepEqual(headerEntries(view), entries('Busy'))
  await showTab(view, 'active')
  assert.deepEqual(headerEntries(view), entries('Cost'))
  assert.deepEqual(view.persisted.plugin?.rowAmounts, {
    active: 'cost',
    archive: 'time',
  })
  await done(view)
})

// "When the list header shows": "No log in a list" and "A log without time yet"
test('[XHOZU4yJSIBlOGo4eGMEbr] [Wb3xcBFKwQYFQwyZXjy5vh] has entries only over a list with a time or a cost, whatever the person chose', async () => {
  const started = (busyMs: number): Change => ({
    ...change('started', work),
    busyMs,
  })
  const view = await mountWith(
    [change('no-log', work)],
    [inArchive(paid('2026-12-17-two'))],
    chosen('time')
  )
  /** The header without its entries: its button, and what a full bar of the tasks stands for. */
  const bare = () => [
    headerEntries(view),
    headerCaption(view),
    view.find({ testId: 'changes-toggle' })?.type,
  ]
  const withoutEntries = [[], 'Full: all done', 'IconButton']
  assert.deepEqual(bare(), withoutEntries)
  await showTab(view, 'archived')
  assert.deepEqual(headerEntries(view), entries('Busy'))
  await showTab(view, 'active')
  await reload(view, [started(0)])
  assert.deepEqual(bare(), withoutEntries, 'no time yet')
  await reload(view, [started(40_000)])
  assert.deepEqual(headerEntries(view), [
    ['Tasks'],
    ['Busy', 'current'],
    ['Cost', 'disabled'],
  ])
  await done(view)
})

// "When the list header shows": "No list"
test('[hlPgZYWQxlFFnN7Cb8OJXO] [E3XpDd6KXyrPY69svFhanV] shows neither over an empty list, nor before a first read, nor on Specs', async () => {
  const empty = await mountWith([], [inArchive(paid('2026-12-17-two'))])
  assert.equal(headerEntries(empty), null)
  await showTab(empty, 'archived')
  assert.deepEqual(headerEntries(empty), entries('Tasks'))
  await showTab(empty, 'specs')
  assert.equal(headerEntries(empty), null)
  await done(empty)

  const answer = deferred<ChangesAnswer>()
  const host = mockHost({
    requests: {
      'openspec.mode': { dev: true },
      'openspec.changes': () => answer.promise,
    },
  })
  const view = await mountPanel({ host })
  const first = pressDataSwitch(view)
  await drawn()
  assert.ok(view.find({ type: 'Spinner' }), 'the first read runs')
  assert.equal(headerEntries(view), null)
  answer.resolve({ kind: 'changes', changes: [paid('one')] })
  await first
  assert.deepEqual(headerEntries(view), entries('Tasks'))
  await done(view)
})

// "What a full bar stands for"
test('[rJ6GE8lYlQCQwCpLzH92bN] [lXd6dSTpWSujr4PsFC38xs] [BhNImEWlWMXmYykWhWqdTu] says what a full bar stands for: the largest time or cost of its own list, as a row writes it, or every task done', async () => {
  const took = (name: string, minutes: number, cost: number): Change => ({
    ...change(name, work),
    busyMs: minutes * 60_000,
    cost,
  })
  const view = await mountWith(
    [took('one', 31, 9.6), took('two', 12, 10.2)],
    [
      inArchive(took('2026-12-19-three', 266, 12.35)),
      inArchive(took('2026-12-18-four', 90, 4.2)),
      inArchive(took('2026-12-17-five', 45, 37.1)),
    ]
  )
  /** What the header says on the Active tab, and then on the Archived one, once `entry` is pressed on each. */
  const captions = async (entry: 'tasks' | 'busy' | 'cost') => {
    const said: (string | null | undefined)[] = []
    for (const tab of ['active', 'archived'] as const) {
      await showTab(view, tab)
      await pressHeader(view, entry)
      said.push(headerCaption(view))
    }
    return said
  }
  const allDone = ['Full: all done', 'Full: all done']
  assert.deepEqual(await captions('tasks'), allDone)
  assert.deepEqual(await captions('busy'), ['Full: 31m', 'Full: 4h 26m'])
  // The longest and the most expensive can be two changes.
  assert.deepEqual(await captions('cost'), ['Full: $10', 'Full: $37'])
  assert.deepEqual(await captions('tasks'), allDone)
  await done(view)
})

// "Lists without the chosen time or cost": "Tasks chosen in place of costs"
test('[rX45cilsBcbX0IHPHhhYYB] [PYHyTFSpiuXnFsnKRxYL5R] takes a press on "Tasks" that stands in for a missing cost as a choice, so costs stay away once there are some', async () => {
  const view = await mountWith([timed('one')], [], chosen('cost'))
  assert.deepEqual(headerEntries(view), [
    ['Tasks', 'current'],
    ['Busy'],
    ['Cost', 'disabled'],
  ])
  await pressHeader(view, 'tasks')
  assert.deepEqual(view.persisted.plugin?.rowAmounts, { active: 'none' })
  await reload(view, [paid('one')])
  assert.deepEqual(headerEntries(view), entries('Tasks'))
  assert.deepEqual(rowParts(changeRow(view, 'one')), [
    ['one', 'plain'],
    ['1/2', 'warning'],
    ['1 of 2 tasks done', 73, 'warning'],
  ])
  await done(view)
  // Without that press, the cost chosen before shows again.
  const untouched = await mountWith([timed('one')], [], chosen('cost'))
  await reload(untouched, [paid('one')])
  assert.deepEqual(headerEntries(untouched), entries('Cost'))
  await done(untouched)
})

// "Lists without the chosen time or cost"
test('[n30gq0M1MEVcJ9rX20WN4T] [8udYCzMNVZtM2QHqkv6Dip] disables what no change of a list has, shows the tasks in its place, and keeps the choice for the next list', async () => {
  const view = await mountWith(
    [timed('one')],
    [inArchive(paid('2026-12-17-two'))],
    chosen('cost')
  )
  assert.deepEqual(headerEntries(view), [
    ['Tasks', 'current'],
    ['Busy'],
    ['Cost', 'disabled'],
  ])
  await showTab(view, 'archived')
  assert.deepEqual(headerEntries(view), entries('Cost'))
  await showTab(view, 'active')
  await pressHeader(view, 'busy')
  assert.deepEqual(headerEntries(view), [
    ['Tasks'],
    ['Busy', 'current'],
    ['Cost', 'disabled'],
  ])
  await done(view)
  // A cost without a time, as of requests in turns too short to round to a second.
  const costs = await mountWith([
    { ...change('priced', work), busyMs: 0, cost: 0.02 },
  ])
  assert.deepEqual(headerEntries(costs), [
    ['Tasks', 'current'],
    ['Busy', 'disabled'],
    ['Cost'],
  ])
  await done(costs)
})

// "Way to the times while nothing logs them"

/** What the last check of the versions found where the hook is in the state `hook`, or, for null, before any check. */
const checked = (hook: HookState | null) => ({
  askedAt: Date.now(),
  latest: hook ? '0.5.0' : '',
  failed: false,
  installed: hook ? versions('0.5.0', { hook }) : null,
})

/**
 * The panel over the worktree "workspace-main", whose changes are what `found` holds as it is read, in whose project the
 * plugin itself logs as `found.logging` says, which a press changes, and where the hook isn't installed unless `hook`
 * says otherwise (see `checked`).
 */
async function mountProject({
  changes,
  archive = [],
  logging = 'off',
  hook = { kind: 'missing' },
}: {
  changes: Change[]
  archive?: Change[]
  logging?: Logging
  hook?: HookState | null
}) {
  const found = { changes, logging }
  const host = mockHost({
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0', hook ? { hook } : {}),
      'openspec.changes': (): ChangesAnswer & ForProject => ({
        kind: 'changes',
        ...found,
      }),
      'openspec.archive': { kind: 'changes', changes: archive, older: 0 },
      'openspec.setLogging': (input) => {
        found.logging = input.logging
        return input
      },
    },
  })
  const plugin = { dataSource: 'worktree', versions: checked(hook) }
  const view = await mountPanel({ host, persisted: { plugin } })
  await view.emit('workspace.changed', focus('workspace-main'))
  return { view, found }
}

/** What the header ends with in place of its entries, or null for nothing. */
const headerEnd = (view: TestPanel) => {
  const header = nodes(view).find(({ key }) => key === 'changes-header')
  const last = boxes(header?.children).at(-1)
  return last?.key === 'changes-header-end'
    ? text(view, 'changes-header-end')
    : null
}

const noLog = change('no-log', work)

test('[WzYqCSQUp6ooL2xuLihHyb] leads from a list without times to the page where they can be turned on, while nothing logs them, and turns nothing on', async () => {
  const { view } = await mountProject({ changes: [noLog] })
  assert.deepEqual(
    [headerEntries(view), headerEnd(view)],
    [[], 'Turn on times']
  )
  await view.press({ testId: 'changes-turn-on' })
  assert.deepEqual(
    [rootKeys(view), text(view, 'about-times-button')],
    [['header', 'about-body'], 'Turn on']
  )
  assert.deepEqual(loggingRequests(view.host), [], 'logging is still off')
  await done(view)
})

test('[rJ4NIMjR3O0h1PFC5vIoTy] ends without that button once the plugin logs, and gets its entries with the first time', () =>
  withHeartbeats(async (beat) => {
    const { view, found } = await mountProject({ changes: [noLog] })
    await view.press({ testId: 'changes-turn-on' })
    await view.press({ testId: 'about-times-button' })
    await pressAbout(view)
    assert.deepEqual([headerEntries(view), headerEnd(view)], [[], null])
    found.changes = [timed('no-log')]
    beat(5)
    await landed(view)
    assert.deepEqual(headerEntries(view), [
      ['Tasks', 'current'],
      ['Busy'],
      ['Cost', 'disabled'],
    ])
    await done(view)
  }))

test('[gNiYAxpsg7Uxliqa0paIhJ] has its entries and no such button over logs that are there already, as a coworker may have committed', async () => {
  const { view } = await mountProject({ changes: [noLog, paid('theirs')] })
  assert.deepEqual(
    [headerEntries(view), headerEnd(view)],
    [entries('Tasks'), null]
  )
  await done(view)
})

test('[abGkl4MpxkgpyDPN4LNbbv] has no such button where the timing hook logs, before its first log too', async () => {
  const { view } = await mountProject({
    changes: [noLog],
    hook: hookAt('0.5.0'),
  })
  assert.deepEqual([headerEntries(view), headerEnd(view)], [[], null])
  await done(view)
})

test("has no such button while the panel can't tell whether the hook logs: before a check, and after one that couldn't", async () => {
  for (const hook of [null, { kind: 'unknown', message: 'No' }] as const) {
    const { view } = await mountProject({ changes: [noLog], hook })
    assert.deepEqual(
      [headerEntries(view), headerEnd(view)],
      [[], null],
      hook?.kind ?? 'before a check'
    )
    await done(view)
  }
})

test('has that button where the hook is turned off, or Claude Code not found', async () => {
  const states: HookState[] = [
    { kind: 'off', version: '0.5.0' },
    { kind: 'no-claude' },
  ]
  for (const hook of states) {
    const { view } = await mountProject({ changes: [noLog], hook })
    assert.equal(headerEnd(view), 'Turn on times', hook.kind)
    await done(view)
  }
})

test('goes by the list of each tab: an archive without times has that button over active changes with some', async () => {
  const { view } = await mountProject({
    changes: [timed('with-a-log')],
    archive: [inArchive(change('2026-12-17-without', work))],
  })
  assert.equal(headerEnd(view), null)
  await showTab(view, 'archived')
  await landed(view)
  assert.deepEqual(
    [headerEntries(view), headerEnd(view)],
    [[], 'Turn on times']
  )
  await done(view)
})

test('has no such button over the sample changes, which nothing logs', async () => {
  const view = await mountWith([noLog], [], {
    persisted: { plugin: { versions: checked({ kind: 'missing' }) } },
  })
  assert.deepEqual([headerEntries(view), headerEnd(view)], [[], null])
  await done(view)
})
