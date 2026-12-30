// What the lists' rows end with, and their dashboards, by what the person has rows show: change-list's requirements about
// it. Those about the header that sets it are in list-header.test.tsx.

import type { TestPanel } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import { sampleArchivedChanges, sampleChanges } from '../../entities/change'
import type { Change } from '../../shared/openspec'
import {
  archived,
  boxes,
  change,
  changeRequests,
  changeRow,
  done,
  focus,
  group,
  headerEntries,
  localDaysAgo,
  mountPanel,
  mountWith,
  nodes,
  pressHeader,
  reload,
  remount,
  rowParts,
  showTab,
  task,
  text,
  worker,
} from '../../testing'

const minute = 60_000

/** A group of `total` tasks, the first `checked` of them checked. */
const tasks = (checked: number, total: number) =>
  group(
    '1. Work',
    ...Array.from({ length: total }, (_, n) => task(`1.${n + 1}`, n < checked))
  )

type Amount = 'time' | 'cost'

/** What a panel persists once the person had rows show `rowAmount`. */
const chosen = (rowAmount: Amount) => ({ persisted: { plugin: { rowAmount } } })

/** Mounts `changes` on the Active tab, or on the Archived tab when they are archived, with rows set to show `rowAmount`. */
async function mountAmounts(
  changes: Change[],
  rowAmount: Amount
): Promise<TestPanel> {
  const inArchive = changes[0]?.archived === true
  const view = await mountWith(
    inArchive ? [] : changes,
    inArchive ? changes : [],
    chosen(rowAmount)
  )
  if (inArchive) await showTab(view, 'archived')
  return view
}

/** What the row of the change keyed `key` ends with, after its name and before its open button (see `rowParts`). */
function rowEndOf(view: TestPanel, key: string): unknown[][] {
  const parts = rowParts(changeRow(view, key))
  const name = key.replace(/^archive\/(\d{4}-\d\d-\d\d-)?/, '')
  return parts.slice(parts.findIndex(([words]) => words === name) + 1)
}

/** What comes last in the row of the change keyed `key`, after all that `rowEndOf` gives, by its key. */
const lastOf = (view: TestPanel, key: string) =>
  boxes(changeRow(view, key)?.children).at(-1)?.key

// "Rows with times or costs"

test('[2gZAqnWn3JxbAgwiCbODJu] ends a row with its muted count, a dot, its busy time and a bar, and no progress line of its tasks', async () => {
  const view = await mountAmounts(
    [{ ...change('write-notes', [tasks(2, 11)]), busyMs: 185_000 }],
    'time'
  )
  assert.equal(text(view, 'changes-row-write-notes'), 'write-notes 2/11 · 3m')
  assert.deepEqual(rowEndOf(view, 'write-notes'), [
    ['2/11 ·', 'muted'],
    ['3m', 'warning'],
    ['100% of the longest time', 100, 'warning'],
  ])
  assert.ok(
    view.find({ testId: 'changes-open-write-notes' }),
    'the open button stays'
  )
  await done(view)
})

test("[5vC4EVW0OFz6bjEp4N4gxl] [CAlbOem69KWi3V6C9j3837] ends an archived change's row the same way over costs", async () => {
  const name = '2026-12-17-show-costs'
  const view = await mountAmounts(
    [{ ...archived(name, [tasks(22, 22)]), busyMs: minute, cost: 12.35 }],
    'cost'
  )
  assert.equal(text(view, `changes-row-archive/${name}`), 'show-costs 22 · $12')
  assert.deepEqual(rowEndOf(view, `archive/${name}`), [
    ['22 ·', 'muted'],
    ['$12', 'success'],
    ['100% of the highest cost', 100, 'accent'],
  ])
  const openButton = `changes-open-archive/${name}`
  assert.equal(lastOf(view, `archive/${name}`), openButton)
  await done(view)
})

// "Costs read with the changes": "Sample changes"
test('[SA2kUrhOAIPS8Xpka0x0xa] shows the costs of the sample changes with times, reading nothing from the worktree', async () => {
  const view = await mountPanel()
  await pressHeader(view, 'cost')
  assert.deepEqual(
    sampleChanges
      .filter(({ busyMs }) => busyMs !== undefined)
      .map(({ name }) => text(view, `changes-row-${name}`)),
    ['add-openspec-panel 16 · $37', 'show-change-time 7/11 · $6']
  )
  // Each archived one has a time, and one of them a request that the rates can't price: its row has its count alone.
  await showTab(view, 'archived')
  await pressHeader(view, 'cost')
  assert.deepEqual(
    sampleArchivedChanges.map(({ name, busyMs }) => [
      busyMs !== undefined,
      text(view, `changes-row-archive/${name}`),
    ]),
    [
      [true, 'pin-header-and-scroll-body 5 · $736'],
      [true, 'show-archive-dates 3 · $3'],
      [true, 'try-html-panel 2/3'],
      [true, 'note-panel-limits $1'],
    ]
  )
  assert.deepEqual(changeRequests(view.host), [])
  await done(view)
})

test('[80xPTe7D6g5w4ScBA3wZmi] [cri9l7QriwGtbsNe5yrEAH] [svNM7xODrAzCFpBcT8evDB] [l0ioOzcRQfpz7YGPxAqfDt] ends a row without the time or the cost with its muted count alone, and one without tasks with no count', async () => {
  const changes = [
    { ...change('logged', [tasks(1, 2)]), busyMs: 60 * minute },
    // Its rough span of days is no busy time.
    { ...change('no-log', [tasks(7, 7)]), created: localDaysAgo(3) },
    // Under half a minute reads "<1m", but no time at all as none.
    { ...change('no-time', [tasks(0, 4)]), busyMs: 0 },
    { ...change('no-tasks'), busyMs: 6 * minute },
    change('nothing'),
  ]
  const view = await mountAmounts(changes, 'time')
  assert.deepEqual(rowEndOf(view, 'no-log'), [['7', 'muted']])
  assert.deepEqual(rowEndOf(view, 'no-tasks'), [
    ['6m', 'warning'],
    ['10% of the longest time', 10, 'warning'],
  ])
  assert.deepEqual(rowEndOf(view, 'nothing'), [])
  assert.deepEqual(rowEndOf(view, 'no-time'), [['4', 'muted']])
  assert.deepEqual(
    ['no-log', 'no-tasks'].map((key) => lastOf(view, key)),
    ['changes-open-no-log', 'changes-open-no-tasks']
  )
  await done(view)
  // Over costs, a change with a time that can't be priced has none, next to one that has a cost.
  const costs = await mountAmounts(
    [...changes, { ...change('priced'), busyMs: minute, cost: 2 }],
    'cost'
  )
  assert.deepEqual(rowEndOf(costs, 'logged'), [['1/2', 'muted']])
  await done(costs)
})

test("[SPu2N25B3i2hhUNTgZrZR2] puts the bars in the progress lines' column, and ends every row's text before it, also without a bar", async () => {
  const changes = [
    { ...change('long', [tasks(3, 14)]), busyMs: 379 * minute },
    { ...change('short', [tasks(1, 1)]), busyMs: minute },
    change('no-log', [tasks(1, 9)]),
  ]
  /** The badge that ends the row of `name`: its gap, and the width of what comes after its text. */
  const badge = (view: TestPanel, name: string) => {
    const box = nodes(view).find(
      ({ key }) =>
        key === `changes-amount-${name}` || key === `changes-count-${name}`
    )
    const [words, line, ...rest] = boxes(box?.children)
    return [
      box?.props?.gap,
      box?.props?.shrink,
      words?.type,
      line?.props?.width,
      rest.length,
    ]
  }
  const view = await mountAmounts(changes, 'time')
  const shown = await mountWith(changes)
  for (const { name } of changes) {
    assert.deepEqual(badge(view, name), ['sm', false, 'Text', 24, 0], name)
    assert.deepEqual(
      badge(view, name),
      badge(shown, name),
      `${name}, as while rows show their tasks`
    )
  }
  await done(view)
  await done(shown)
})

// "Colors of a count": "Beside a time or a cost"
test('[sBbO2od9RsBvaJ7vX0cEyA] writes the counts beside times as it does those of tasks alone, but always muted', async () => {
  const changes = [
    change('under-way', [tasks(2, 11)]),
    change('not-started', [tasks(0, 4)]),
    change('done', [tasks(16, 16)]),
  ]
  const view = await mountAmounts(
    changes.map((item) => ({ ...item, busyMs: minute })),
    'time'
  )
  assert.deepEqual(
    changes.map(({ name }) => rowEndOf(view, name)[0]),
    [
      ['2/11 ·', 'muted'],
      ['4 ·', 'muted'],
      ['16 ·', 'muted'],
    ]
  )
  await done(view)
})

// "Colors of a row's time or cost"
test('[4onf6Z2CGlIcDCsAcZxdwH] [rhQwMz109y4vz2e2B6NDek] [sWO5bAAmynZIKSGN8PKMga] shows the amount and its bar green for a finished change, and yellow for any other', async () => {
  const changes = [
    change('finished', [tasks(22, 22)]),
    change('under-way', [tasks(2, 11)]),
    change('not-started', [tasks(0, 4)]),
    change('no-tasks'),
  ]
  const view = await mountAmounts(
    changes.map((item) => ({ ...item, busyMs: 58 * minute })),
    'time'
  )
  const colors = (name: string) =>
    rowEndOf(view, name)
      .slice(-2)
      .map((part) => part.at(-1))
  assert.deepEqual(colors('finished'), ['success', 'accent'])
  for (const name of ['under-way', 'not-started', 'no-tasks'])
    assert.deepEqual(colors(name), ['warning', 'warning'], name)
  await done(view)
})

// "Share shown by a row's bar"

const three = [
  { name: '2026-12-17-long', busyMs: 240 * minute, cost: 50 },
  { name: '2026-12-16-hour', busyMs: 60 * minute, cost: 40 },
  { name: '2026-12-15-quick', busyMs: 2 * minute, cost: 1 },
].map(({ name, ...amounts }) => ({
  ...archived(name, [tasks(1, 1)]),
  ...amounts,
}))

/** The bar of each of `changes`, as [its accessible name, its percentage]. */
const barsOf = (view: TestPanel, changes: readonly Change[]) =>
  changes.map((item) =>
    rowEndOf(view, `${item.archived ? 'archive/' : ''}${item.name}`)
      .at(-1)
      ?.slice(0, 2)
  )

test('[Q32wTJJL84hPjmwhGoQ4He] [TCZKqKJTlKx0Sx1uVHzTa5] fills each bar to its share of the longest time or the highest cost, and names it so', async () => {
  const times = await mountAmounts(three, 'time')
  assert.deepEqual(barsOf(times, three), [
    ['100% of the longest time', 100],
    ['25% of the longest time', 25],
    ['1% of the longest time', 1],
  ])
  await done(times)
  const costs = await mountAmounts(three, 'cost')
  assert.deepEqual(barsOf(costs, three), [
    ['100% of the highest cost', 100],
    ['80% of the highest cost', 80],
    ['2% of the highest cost', 2],
  ])
  await done(costs)
})

test("[YYarKmDnkTLumTeGVNoxcQ] measures an active change's bar by all the active ones, and never by the archive", async () => {
  const active = [
    { ...worker(6), name: 'finished', busyMs: 120 * minute },
    { ...worker(2), name: 'to-do', busyMs: 30 * minute },
  ]
  const view = await mountWith(active, three, chosen('time'))
  assert.deepEqual(barsOf(view, active), [
    ['100% of the longest time', 100],
    ['25% of the longest time', 25],
  ])
  await done(view)
})

test('[IUFRim4u4PNkjgW3NvWyKu] leaves a bar just under the largest not full', async () => {
  const two = [100, 99.9].map((cost, n) => ({ ...three[n], cost }) as Change)
  const view = await mountAmounts(two, 'cost')
  assert.deepEqual(
    barsOf(view, two).map((part) => part?.[1]),
    [100, 99]
  )
  await done(view)
})

/** A change named `name` that took 3 minutes and $4.20, with 2 of its 4 tasks checked. */
const paid = (name: string): Change => ({
  ...change(name, [tasks(2, 4)]),
  busyMs: 185_000,
  cost: 4.2,
})
const cellText = (view: TestPanel, cell: string) =>
  text(view, `changes-dashboard-${cell}`)

/** The end of a row over its tasks: 2 of 4 done, planned in full. */
const paidTasks = [
  ['2/4', 'warning'],
  ['2 of 4 tasks done', 73, 'warning'],
]

// "Choosing what rows show": "Straight to the costs", "Back to the tasks" and "Each tab its own"; "Times at the end of
// rows": "Active changes"
test("[qfpPLAEQGnrmGXEBGyJl4n] [5vC4EVW0OFz6bjEp4N4gxl] [Pr7j8Y93Z7EaRSVowebXt8] [PT13iDUc2xxLdAbS3KTec6] [5L4TJ3jG9oJOf2XObdQPb9] [tpCv3vvcBovZWq84mPYziQ] [E8PgMEVpxeGGs4J9mTpf7j] [pboB0KdPvPl9JM8aScz4H6] ends the rows of each tab with what its own header's entry names, and with their tasks again after Tasks", async () => {
  const name = '2026-12-17-paid'
  const view = await mountWith(
    [paid('active-paid')],
    [{ ...paid(name), archived: true }]
  )
  await showTab(view, 'archived')
  const row = () => rowEndOf(view, `archive/${name}`)
  assert.deepEqual(row(), paidTasks)
  await pressHeader(view, 'cost')
  assert.deepEqual(row(), [
    ['2/4 ·', 'muted'],
    ['$4', 'warning'],
    ['100% of the highest cost', 100, 'warning'],
  ])
  await pressHeader(view, 'tasks')
  assert.deepEqual(row(), paidTasks)
  // A second press on the current entry leaves the times where they are.
  for (const press of ['first', 'second']) {
    await pressHeader(view, 'busy')
    assert.equal(
      text(view, `changes-row-archive/${name}`),
      'paid 2/4 · 3m',
      press
    )
  }
  // The active changes' rows go by their own header.
  await showTab(view, 'active')
  assert.deepEqual(rowEndOf(view, 'active-paid'), paidTasks)
  await pressHeader(view, 'busy')
  assert.deepEqual(rowEndOf(view, 'active-paid'), [
    ['2/4 ·', 'muted'],
    ['3m', 'warning'],
    ['100% of the longest time', 100, 'warning'],
  ])
  await pressHeader(view, 'tasks')
  await showTab(view, 'archived')
  assert.equal(text(view, `changes-row-archive/${name}`), 'paid 2/4 · 3m')
  assert.deepEqual(view.errors, [])
  await done(view)
})

// "List dashboard": "Whatever the rows show"; "Spent cell by what rows show": "Over a list that shows costs"
test('[qCF6vTyF5kH2iyg4dlQ94U] [OxPdlgUXptzImQVz1mIbdB] keeps the cells of both dashboards as they are, with no button, whatever the rows show', async () => {
  const view = await mountWith(
    [paid('active-paid')],
    [{ ...paid('2026-12-17-paid'), archived: true }]
  )
  const cells = ['Spent 3m $4', 'Changes 0/1 +1', 'Tasks 2/4 +2']
  for (const tab of ['active', 'archived'] as const) {
    await showTab(view, tab)
    for (const entry of ['tasks', 'busy', 'cost'] as const) {
      await pressHeader(view, entry)
      assert.deepEqual(
        ['spent', 'changes', 'tasks'].map((cell) => cellText(view, cell)),
        cells,
        `${tab}, ${entry}`
      )
      assert.deepEqual(
        view
          .findAll({ type: 'IconButton' })
          .filter(({ path }) => path.includes('/changes-dashboard/')),
        []
      )
    }
  }
  await done(view)
})

// "When the list header shows": "No log in a list" and "A log without time yet"
test('[XHOZU4yJSIBlOGo4eGMEbr] [Wb3xcBFKwQYFQwyZXjy5vh] shows the tasks of a list without a time, whatever was chosen, and its times once it has one', async () => {
  const started = (busyMs?: number): Change => ({
    ...change('started', [tasks(1, 2)]),
    ...(busyMs === undefined ? {} : { busyMs }),
  })
  const view = await mountWith([started()], [], chosen('time'))
  const kept = [
    ['1/2', 'warning'],
    ['1 of 2 tasks done', 73, 'warning'],
  ]
  assert.deepEqual(
    [cellText(view, 'spent'), rowEndOf(view, 'started')],
    ['Spent –', kept]
  )
  await reload(view, [started(0)])
  assert.deepEqual(
    [cellText(view, 'spent'), rowEndOf(view, 'started')],
    ['Spent 0m', kept]
  )
  await reload(view, [started(40_000)])
  assert.deepEqual(rowEndOf(view, 'started'), [
    ['1/2 ·', 'muted'],
    ['1m', 'warning'],
    ['100% of the longest time', 100, 'warning'],
  ])
  await done(view)
})

// "Lists without the chosen time or cost"
test('[n30gq0M1MEVcJ9rX20WN4T] [8udYCzMNVZtM2QHqkv6Dip] [PYHyTFSpiuXnFsnKRxYL5R] shows the tasks of a list without a cost while the person chose costs, its times on a press, and the costs of the next list', async () => {
  const unpriced = { ...change('unpriced', [tasks(1, 2)]), busyMs: 185_000 }
  const finished = { ...change('finished', [tasks(3, 3)]), busyMs: minute }
  const name = '2026-12-17-paid'
  const view = await mountWith(
    [unpriced, finished],
    [{ ...paid(name), archived: true }],
    chosen('cost')
  )
  assert.deepEqual(rowEndOf(view, 'unpriced'), [
    ['1/2', 'warning'],
    ['1 of 2 tasks done', 73, 'warning'],
  ])
  assert.deepEqual(rowEndOf(view, 'finished')[0], ['3', 'success'])
  // "Back on a list with costs"
  await showTab(view, 'archived')
  assert.equal(text(view, `changes-row-archive/${name}`), 'paid 2/4 · $4')
  // "Choosing what the list has"
  await showTab(view, 'active')
  await pressHeader(view, 'busy')
  assert.deepEqual(
    ['unpriced', 'finished'].map((key) => text(view, `changes-row-${key}`)),
    ['unpriced 1/2 · 3m', 'finished 3 · 1m']
  )
  await done(view)
})

// "Remembered times"

/** What rows show over a list whose one change is `paid('one')`, as [the header's current entry, the row's text]. */
const shownIn = (view: TestPanel) => [
  headerEntries(view)?.find(([, state]) => state === 'current')?.[0],
  text(view, 'changes-row-one'),
]

// "Hidden and shown again" and "Two worktrees"
test('[dmb8EPaSp5TAKJTxgSIZhf] [2cCmhUBz0xyHIyEmR0nST3] remembers what rows show, whatever set of changes shows', async () => {
  let view = await mountWith([paid('one')])
  assert.deepEqual(shownIn(view), ['Tasks', 'one 2/4'])
  await pressHeader(view, 'cost')
  view = await remount(view)
  assert.deepEqual(shownIn(view), ['Cost', 'one 2/4 · $4'])
  await done(view)
  // Chosen in one worktree, and then in another that nobody pressed anything in.
  const host = mockHost({
    requests: {
      'openspec.mode': { dev: true },
      'openspec.changes': { kind: 'changes', changes: [paid('one')] },
    },
  })
  const worktree = await mountPanel({
    host,
    persisted: { plugin: { dataSource: 'worktree' } },
  })
  await worktree.emit('workspace.changed', focus('main'))
  await worktree.settled()
  assert.deepEqual(shownIn(worktree), ['Tasks', 'one 2/4'])
  await pressHeader(worktree, 'busy')
  await worktree.emit('workspace.changed', focus('show-actual-changes'))
  await worktree.settled()
  assert.deepEqual(shownIn(worktree), ['Busy', 'one 2/4 · 3m'])
  await done(worktree)
})

// "Costs beside the tasks in an earlier version" and "Tasks hidden in an earlier version"
test('[rtBqVkxDe9bd1MkRAYp0nn] [6DaAkqxj8AW74V3cly8q8d] shows what an earlier version was left with: its times or costs, and the tasks where it hid them alone', async () => {
  for (const [plugin, shown] of [
    [{ rowAmount: 'cost', rowTasks: true }, ['Cost', 'one 2/4 · $4']],
    [{ rowAmount: 'time', rowTasks: false }, ['Busy', 'one 2/4 · 3m']],
    [{ rowTasks: false }, ['Tasks', 'one 2/4']],
  ] as const) {
    const view = await mountWith(
      [paid('one')],
      [{ ...paid('2026-12-17-one'), archived: true }],
      { persisted: { plugin } }
    )
    assert.deepEqual(shownIn(view), shown, JSON.stringify(plugin))
    // The tasks come back with their progress line.
    if (shown[0] === 'Tasks') assert.deepEqual(rowEndOf(view, 'one'), paidTasks)
    // Both lists start from it.
    await showTab(view, 'archived')
    assert.deepEqual(
      [shownIn(view)[0], text(view, 'changes-row-archive/2026-12-17-one')],
      shown,
      JSON.stringify(plugin)
    )
    await done(view)
  }
})
