// The headers over the views of a change's page: change-page's requirements about them.

import type { TestPanel } from 'orca/testing'
import { assert, test } from 'orca/testing'
import type { RowAmount } from '../../entities/change'
import type { Change, Task } from '../../shared/openspec'
import {
  boxes,
  change,
  done,
  goBack,
  group,
  headerCaption,
  headerEntries,
  mountWith,
  nodes,
  openArchived,
  openPage,
  pressEntry,
  pressHeader,
  reload,
  remount,
  rootKeys,
  rowParts,
  showTab,
  startOf,
  stripEnd,
  task,
  text,
} from '../../testing'

/** A checked task that took `seconds`, and cost `cost` dollars where it is given. */
const took = (id: string, seconds: number, cost?: number): Task => ({
  ...task(id, true),
  busyMs: seconds * 1000,
  ...(cost === undefined ? {} : { cost }),
})

/** The specs' change: "1. Setup" took 1 minute and $0.50, "2. Load" 5 minutes and $2, and "3. Order" isn't started. */
const setup = group('1. Setup', took('1.1', 20, 0.2), took('1.2', 40, 0.3))
const load = group(
  '2. Load',
  took('2.1', 200, 1.5),
  took('2.2', 100, 0.5),
  task('2.3', false),
  task('2.4', false)
)
const order = group(
  '3. Order',
  ...[1, 2, 3, 4, 5].map((n) => task(`3.${n}`, false))
)
const paid = (name: string): Change => ({
  ...change(name, [setup, load, order]),
  busyMs: 780_000,
  cost: 6.2,
})
/** The same without costs: none of its requests can be priced. */
const unpriced = (name: string): Change => {
  const { cost, ...rest } = paid(name)
  const taskGroups = rest.taskGroups.map(({ title, tasks }) => ({
    title,
    tasks: tasks.map(({ cost, ...item }) => item),
  }))
  return { ...rest, taskGroups }
}

/** What a panel persists once the person had rows show `rowAmount`. */
const chosen = (rowAmount: RowAmount) => ({
  persisted: { plugin: { rowAmount } },
})

/** The entries of the header over the groups while all can be pressed, `current` the current one. */
const entries = (current: 'Tasks' | 'Busy' | 'Cost') =>
  ['Tasks', 'Busy', 'Cost'].map((name) =>
    name === current ? [name, 'current'] : [name]
  )

/**
 * What the rows of the change's `groups`, by number, end with, after their titles: their texts and their lines (see
 * `rowParts`).
 */
const groupEnds = (view: TestPanel, key: string, groups = [1, 2, 3]) =>
  groups.map((n) => {
    const row = nodes(view).find(
      (node) => node.key === `change-page-group-${key}:${n}`
    )
    const parts = rowParts(row)
    const title = parts.findIndex(([words]) => /^[A-Z]/.test(String(words)))
    return parts.slice(title + 1)
  })

/**
 * The ends of the groups' rows of `paid` while rows show their tasks: their counts and progress lines, in their colors.
 * An empty line is a plain pill, which `rowParts` leaves out.
 */
const countsOnly = [
  [
    ['2', 'success'],
    ['2 of 2 tasks done', 100, 'accent'],
  ],
  [
    ['2/4', 'warning'],
    ['2 of 4 tasks done', 50, 'warning'],
  ],
  [['5', 'muted']],
]

// "Header of the Tasks view": "Over the groups"
test("[tHf1gHBgb9mKCjun0m5w5l] [O2VMhdRZerhdmta3PmvmeY] [auAteOTLmmGevCsFFeRK6o] stands over a page's groups, its button over their chevrons, its text over their titles and its entries at the right edge, with a line under it", async () => {
  const view = await mountWith([paid('add-data-worker')])
  await openPage(view, 'add-data-worker')
  assert.deepEqual(rootKeys(view).slice(-4), [
    'change-page-artifacts-add-data-worker',
    'change-page-tasks-header',
    'change-page-tasks-header-divider',
    'change-page-body-add-data-worker:tasks',
  ])
  const node = (key: string) => nodes(view).find((item) => item.key === key)
  assert.equal(node('change-page-tasks-header-divider')?.type, 'Separator')
  const [start, ...slots] = boxes(node('change-page-tasks-header')?.children)
  // The button, 24px wide as the chevrons are, and right after it the text, which takes the room that the entries leave.
  const [button, caption] = boxes(start?.children)
  assert.deepEqual(
    [button?.key, button?.props?.size, start?.props?.gap, caption?.key],
    [
      'change-page-groups-add-data-worker',
      'xs',
      'none',
      'change-page-tasks-header-caption',
    ]
  )
  assert.deepEqual(
    [
      startOf(view, 'change-page-groups-add-data-worker'),
      startOf(view, 'change-page-chevron-add-data-worker:1'),
    ],
    [0, 0]
  )
  // "A narrow panel": the text alone shortens, and the entries, the last things in the row, keep their width.
  const words = view
    .findAll({ type: 'Text' })
    .find(({ path }) => path.includes('/change-page-tasks-header-caption/'))
  assert.deepEqual(
    [words?.props.truncate, words?.props.muted, start?.props?.grow],
    [true, true, true]
  )
  assert.deepEqual(
    slots.map(({ key, props }) => [key, props?.shrink]),
    ['tasks', 'busy', 'cost'].map((entry) => [
      `change-page-tasks-header-slot-${entry}`,
      false,
    ])
  )
  assert.deepEqual(headerEntries(view, 'tasks'), entries('Tasks'))
  await done(view)
})

// "Header of the Tasks view": "No tasks yet", and "Changes without artifacts": "Without tasks either"
test('[9ICMSCCTtQY4XL9usideTg] [sx6nohC2GuvQIzzSDVkq4K] shows no header without task groups, with artifacts or without', async () => {
  const view = await mountWith([
    { ...change('planned'), busyMs: 780_000, cost: 6.2 },
    { ...change('try-notes'), artifacts: [] },
  ])
  await openPage(view, 'planned')
  assert.deepEqual(rootKeys(view), [
    'header',
    'change-page-dashboard',
    'change-page-artifacts-planned',
    'change-page-body-planned:tasks',
  ])
  assert.equal(text(view, 'change-page-content'), 'No tasks yet.')
  await goBack(view)
  await openPage(view, 'try-notes')
  assert.deepEqual(rootKeys(view), [
    'header',
    'change-page-dashboard',
    'change-page-body-try-notes:tasks',
  ])
  assert.equal(text(view, 'change-page-content'), 'No tasks yet.')
  await done(view)
})

// "Changes without artifacts": "A change on another schema", and "Expanding the change's groups": "No artifacts"
test('[1S2JH4KPYl9vVpTCjCf3vS] [JCDRk0JSP5C510AKTDA4ub] comes right under the dashboard of a change without artifacts, starting with the groups button', async () => {
  const research = change(
    'try-research',
    [group('Tasks', task('1', true), task('2', false), task('3', false))],
    []
  )
  const view = await mountWith([research])
  await openPage(view, 'try-research')
  assert.deepEqual(rootKeys(view), [
    'header',
    'change-page-dashboard',
    'change-page-tasks-header',
    'change-page-tasks-header-divider',
    'change-page-body-try-research:tasks',
  ])
  assert.equal(startOf(view, 'change-page-groups-try-research'), 0)
  const button = view.find({ testId: 'change-page-groups-try-research' })
  assert.ok(button?.path.includes('/change-page-tasks-header/'))
  await done(view)
})

// "Expanding the change's groups": "At the end of the artifacts"
test('[H4xg7TrHBeOv07qL6uATeB] takes the groups button from the end of the strip', async () => {
  const view = await mountWith([paid('one')])
  await openPage(view, 'one')
  assert.equal(text(view, 'change-page-artifacts-one'), 'Tasks Log Artifacts')
  assert.deepEqual(stripEnd(view, 'change-page-artifacts-one')[2], [])
  await done(view)
})

// "Choosing what a page's rows show": "Straight to the costs" and "Back to the tasks", and "What a full bar stands for
// on a page": "Over the groups"
test("[x4Tzmp9GBlWAFsszZz53F3] [q3manmLCBUXjNK81VL63px] [fItTCuQ5vZ8Tg4Kc7r1d5k] [xZkOTmbdEkChjDCLXrkXwv] has a page's groups and tasks show what the pressed entry names, and says what a full bar of the groups stands for", async () => {
  const view = await mountWith([paid('one')])
  await openPage(view, 'one')
  const shown = () => [
    headerEntries(view, 'tasks'),
    headerCaption(view, 'tasks'),
    text(view, 'change-page-task-time-one:2:1'),
  ]
  const plain = [entries('Tasks'), 'Full: all done', undefined]
  assert.deepEqual(shown(), plain)
  assert.deepEqual(groupEnds(view, 'one'), countsOnly)
  await pressHeader(view, 'cost', 'tasks')
  assert.deepEqual(shown(), [entries('Cost'), 'Full: $2', '$2'])
  await pressHeader(view, 'busy', 'tasks')
  assert.deepEqual(shown(), [entries('Busy'), 'Full: 5m', '3m'])
  // A press on the current one changes nothing.
  await pressHeader(view, 'busy', 'tasks')
  assert.deepEqual(shown(), [entries('Busy'), 'Full: 5m', '3m'])
  await pressHeader(view, 'tasks', 'tasks')
  assert.deepEqual(shown(), plain)
  assert.deepEqual(groupEnds(view, 'one'), countsOnly)
  await done(view)
})

// "Choosing what a page's rows show": "The same choice as the list's"
test("[GIs2ifwFM2ZDR0PPUlG5IS] makes the choice of the change's own list, and leaves the other list's", async () => {
  const old = '2026-12-17-two'
  const view = await mountWith(
    [paid('one')],
    [{ ...paid(old), archived: true }]
  )
  await openArchived(view, old)
  await pressHeader(view, 'busy', 'tasks')
  await goBack(view)
  assert.deepEqual(headerEntries(view), entries('Busy'))
  assert.match(text(view, `changes-row-archive/${old}`) ?? '', /13m/)
  await showTab(view, 'active')
  assert.deepEqual(headerEntries(view), entries('Tasks'))
  await openPage(view, 'one')
  assert.deepEqual(headerEntries(view, 'tasks'), entries('Tasks'))
  assert.deepEqual(view.persisted.plugin?.rowAmounts, { archive: 'time' })
  await done(view)
})

// "Choosing what a page's rows show": "From one view to the other"
test('[SpADztouYQF61g7rr73TWO] [hnBPYvoLSvSoRR1GNALcrv] has the Spent view show what was chosen over the groups, and the groups what was chosen there', async () => {
  // A sample change, whose breakdown the panel holds (see `sampleTimings`).
  const key = 'show-change-time'
  const view = await mountWith([paid(key)])
  await openPage(view, key)
  await pressHeader(view, 'cost', 'tasks')
  await pressEntry(view, key, 'log')
  assert.deepEqual(headerEntries(view, 'spent'), [
    ['Busy'],
    ['Cost', 'current'],
  ])
  // "What a full bar stands for on a page": "Over the phases"
  assert.equal(headerCaption(view, 'spent'), 'Full: $6')
  assert.match(text(view, `change-page-phase-amount-${key}:4`) ?? '', /^\$\d/)
  await pressHeader(view, 'busy', 'spent')
  assert.equal(headerCaption(view, 'spent'), 'Full: 13m')
  await pressEntry(view, key, 'tasks')
  assert.deepEqual(headerEntries(view, 'tasks'), entries('Busy'))
  await done(view)
})

// change-list, "Remembered times", and "Current entry of a list header": "After a choice on a change's page"
test('[MlqYjXzfq48N3yyS7uFHas] starts on what an earlier version saved, and keeps what a page has rows show after the panel was hidden', async () => {
  const key = 'show-change-time'
  /** The current entry of the list's header, of the Tasks view's and of the Spent view's, in turn. */
  const current = async (view: TestPanel) => {
    const of = (over?: 'tasks' | 'spent') =>
      headerEntries(view, over)?.find(([, state]) => state === 'current')?.[0]
    const list = of()
    await openPage(view, key)
    const tasks = of('tasks')
    await pressEntry(view, key, 'log')
    const spent = of('spent')
    await pressEntry(view, key, 'tasks')
    return [list, tasks, spent]
  }
  for (const [saved, names] of [
    ['none', ['Tasks', 'Tasks', 'Busy']],
    ['time', ['Busy', 'Busy', 'Busy']],
    ['cost', ['Cost', 'Cost', 'Cost']],
  ] as const) {
    // What the version before saved, whose choices were the button's after "Spent" and the list's header's.
    const view = await mountWith([paid(key)], [], {
      persisted: { plugin: { rowAmounts: { active: saved } } },
    })
    assert.deepEqual(await current(view), names, saved)
    // "Hidden and shown again", after a press on the page: the other of "Busy" and "Cost".
    const [entry, name] =
      saved === 'cost'
        ? (['busy', 'Busy'] as const)
        : (['cost', 'Cost'] as const)
    await pressHeader(view, entry, 'tasks')
    await goBack(view)
    const again = await remount(view)
    assert.deepEqual(await current(again), [name, name, name], saved)
    await done(again)
  }
})

// "Tasks without the chosen time or cost": "No log"
test("[GrHIrMtLE5R88i1HVa4Pji] has no entries over the groups of a change without a log, whose rows show their counts, whatever was chosen for the change's list", async () => {
  const view = await mountWith(
    [
      change(
        'no-log',
        [setup, load].map(({ title, tasks }) =>
          group(
            title,
            ...tasks.map(({ id, done: checked }) => task(id, checked))
          )
        )
      ),
      paid('one'),
    ],
    [],
    chosen('time')
  )
  await openPage(view, 'no-log')
  assert.deepEqual(
    [headerEntries(view, 'tasks'), headerCaption(view, 'tasks')],
    [[], 'Full: all done']
  )
  assert.ok(view.find({ testId: 'change-page-groups-no-log' }))
  assert.deepEqual(groupEnds(view, 'no-log', [1, 2]), countsOnly.slice(0, 2))
  // The choice stays, for the list and the pages of its other changes.
  await goBack(view)
  assert.deepEqual(headerEntries(view), entries('Busy'))
  await openPage(view, 'one')
  assert.deepEqual(headerEntries(view, 'tasks'), entries('Busy'))
  await done(view)
})

// "Tasks without the chosen time or cost": "No task ticked in the log"
test('[Myvii8y3xzMlJSBZd7hj8E] gets its entries once a task with a time is ticked, whatever the change itself took', async () => {
  const started = (busyMs?: number): Change => ({
    ...change('started', [
      group(
        '1. Work',
        {
          ...task('1.1', busyMs !== undefined),
          ...(busyMs === undefined ? {} : { busyMs }),
        },
        task('1.2', false)
      ),
    ]),
    busyMs: 360_000,
  })
  const view = await mountWith([started()])
  await openPage(view, 'started')
  assert.deepEqual(headerEntries(view, 'tasks'), [])
  await reload(view, [started(40_000)])
  assert.deepEqual(headerEntries(view, 'tasks'), [
    ['Tasks', 'current'],
    ['Busy'],
    ['Cost', 'disabled'],
  ])
  await done(view)
})

// "Tasks without the chosen time or cost": "No cost"
test('[vjxDeKTOs7TDlksX5mD1SX] shows the tasks of a change without costs in place of the costs chosen, which its list keeps until "Tasks" is pressed', async () => {
  const view = await mountWith(
    [unpriced('no-cost'), paid('one')],
    [],
    chosen('cost')
  )
  const withoutCost = [['Tasks', 'current'], ['Busy'], ['Cost', 'disabled']]
  await openPage(view, 'no-cost')
  assert.deepEqual(headerEntries(view, 'tasks'), withoutCost)
  assert.deepEqual(groupEnds(view, 'no-cost'), countsOnly)
  await goBack(view)
  assert.deepEqual(headerEntries(view), entries('Cost'))
  assert.match(text(view, 'changes-row-one') ?? '', /\$6/)
  // "Tasks", which only stood in for the costs, becomes the choice once pressed.
  await openPage(view, 'no-cost')
  await pressHeader(view, 'tasks', 'tasks')
  assert.deepEqual(view.persisted.plugin?.rowAmounts, { active: 'none' })
  await goBack(view)
  assert.deepEqual(headerEntries(view), entries('Tasks'))
  await done(view)
})

// "Expanding the change's groups": "Another view"
test('[LJqM8rZa7LPEVWwkEya33H] gives way with the Tasks view', async () => {
  const view = await mountWith([paid('one')])
  await openPage(view, 'one')
  await pressEntry(view, 'one', 'artifacts')
  assert.equal(headerEntries(view, 'tasks'), null)
  assert.equal(view.find({ testId: 'change-page-groups-one' }), null)
  await done(view)
})

// "Groups with times or costs"
test("[tpCv3vvcBovZWq84mPYziQ] [pboB0KdPvPl9JM8aScz4H6] [q3manmLCBUXjNK81VL63px] [CozwpY9kagwffeAbRE7JCL] [ffSzkXigTBFmLkXObkBRHs] [v0drFqy3E8uPJmVjK46qy5] ends a page's groups with their muted counts, their times or costs in a count's colors, and bars filled to their shares of the largest", async () => {
  const view = await mountWith([paid('one')], [], chosen('time'))
  await openPage(view, 'one')
  // "A group not started": its count alone, muted, whose place for a bar stays empty, so it ends where the others do.
  const notStarted = [['5', 'muted']]
  assert.deepEqual(groupEnds(view, 'one'), [
    [
      ['2 ·', 'muted'],
      ['1m', 'success'],
      ['20% of the longest time', 20, 'accent'],
    ],
    [
      ['2/4 ·', 'muted'],
      ['5m', 'warning'],
      ['100% of the longest time', 100, 'warning'],
    ],
    notStarted,
  ])
  const ends = ['amount-one:1', 'amount-one:2', 'count-one:3'].map((key) => {
    const end = nodes(view).find((node) => node.key === `change-page-${key}`)
    const [, line, ...more] = boxes(end?.children)
    const bar = boxes(line?.children).length > 0
    return [end?.props?.gap, line?.props?.width, bar, more.length]
  })
  assert.deepEqual(ends, [
    ['sm', 24, true, 0],
    ['sm', 24, true, 0],
    ['sm', 24, false, 0],
  ])
  await pressHeader(view, 'cost', 'tasks')
  assert.deepEqual(groupEnds(view, 'one'), [
    [
      ['2 ·', 'muted'],
      ['$0.50', 'success'],
      ['25% of the highest cost', 25, 'accent'],
    ],
    [
      ['2/4 ·', 'muted'],
      ['$2', 'warning'],
      ['100% of the highest cost', 100, 'warning'],
    ],
    notStarted,
  ])
  await done(view)
})
