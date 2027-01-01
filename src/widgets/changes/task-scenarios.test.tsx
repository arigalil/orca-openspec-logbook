// The scenarios under a task (src/widgets/changes/task-scenarios.tsx), and the tasks' texts without their IDs, on a
// change's page in the mounted panel.

import type { MountOptions, TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import type {
  Change,
  EventsAnswer,
  ForWorkspace,
  ListInput,
  NamedScenario,
  ScenariosAnswer,
  TimingAnswer,
} from '../../shared/openspec'
import type { Beat } from '../../testing'
import {
  archived,
  boxes,
  change,
  changeRequests,
  deferred,
  drawn,
  focus,
  goBack,
  group,
  guide,
  isMuted,
  landed,
  mountCounting,
  mountPanel,
  nextRead,
  nodes,
  nodesIn,
  openPage,
  pageRows,
  pageTitle,
  pressChevron,
  pressDataSwitch,
  pressEntry,
  pressLog,
  remount,
  scenarioRequests,
  scopeMemory,
  startOf,
  task,
  withHeartbeats,
  words,
} from '../../testing'

const minute = 60_000

/** The panels `mountTasks` mounted: a test that fails before unmounting its own leaves it to `withTasks`. */
const mounted = new Set<TestPanel>()

/** Runs `use` between heartbeats (see `withHeartbeats`), then checks and unmounts the panels it mounted. */
function withTasks(use: (beat: Beat) => Promise<void>): Promise<void> {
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

const steps = `- **GIVEN** the changes cost up to $37
- **WHEN** the list shows costs
- **THEN** it starts with "Full: $37"`

/** A scenario as the worker gives it, in the spec of the lists and with `steps` unless `of` says otherwise. */
const scenario = (
  of: Pick<NamedScenario, 'id' | 'title' | 'requirement'> &
    Partial<NamedScenario>
): NamedScenario => ({ capability: 'change-list', text: steps, ...of })

const fullBar = 'What a full bar stands for'
const headerShows = 'When the list header shows'
/** Three scenarios of two requirements. */
const three = [
  scenario({ id: 'PAGE-1', title: 'Over costs', requirement: fullBar }),
  scenario({
    id: 'PAGE-2',
    title: 'Following the choice',
    requirement: fullBar,
  }),
  scenario({ id: 'PAGE-3', title: 'No list', requirement: headerShows }),
]

type Answer = ScenariosAnswer & ForWorkspace

/** The worker's answer with `scenarios`, for the workspace `workspaceId` where one is given. */
const answerOf = (
  scenarios: NamedScenario[],
  workspaceId?: string
): Answer => ({
  kind: 'scenarios',
  scenarios,
  ...(workspaceId === undefined ? {} : { workspaceId }),
})

/** What a test may change of the worktree while the panel shows it. */
type Worktree = {
  changes: Change[]
  archive?: Change[]
  /** What the worker finds of the scenarios of any change, or a function that gives or throws its answer. */
  scenarios: NamedScenario[] | (() => Answer | Promise<Answer>)
  timing?: TimingAnswer
  events?: EventsAnswer
}

/** Mounts the panel on the worktree "main", whose files are `worktree`. */
async function mountTasks(
  worktree: Worktree,
  persisted: MountOptions['persisted'] = { plugin: { dataSource: 'worktree' } }
) {
  const host = mockHost({
    requests: {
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
      'openspec.timing': worktree.timing ?? { kind: 'no-log' },
      'openspec.events': worktree.events ?? { kind: 'no-log' },
      'openspec.scenarios': () =>
        typeof worktree.scenarios === 'function'
          ? worktree.scenarios()
          : answerOf(worktree.scenarios),
    },
  })
  const { view, draws } = await mountCounting({ host, persisted })
  mounted.add(view)
  await view.emit('workspace.changed', focus('workspace-main'))
  await view.settled()
  return { view, host, draws }
}

/** The change "first", whose tasks 1.1 and so on, none of them done, have `texts`. */
const first = (...texts: string[]): Change =>
  change('first', [
    group('1. Work', ...texts.map((of, i) => task(`1.${i + 1}`, false, of))),
  ])

/** Mounts the panel on the page of the change "first" (see above), for whose tasks the worker finds `scenarios`. */
async function mountFirst(
  texts: string[],
  scenarios: Worktree['scenarios'] = three
) {
  const worktree: Worktree = { changes: [first(...texts)], scenarios }
  const panel = await mountTasks(worktree)
  await openPage(panel.view, 'first')
  return { ...panel, worktree }
}

/** The key of what `part` of the change "first" is, by its place: `<n>:<i>` for a task, and more for what is under it. */
const idOf = (part: string, at: string) => `change-page-${part}-first:${at}`

/** Shows the details of the task `at` of the change keyed `key`, or hides them. */
const pressTask = (view: TestPanel, at: string, key = 'first') =>
  view.press({ testId: `change-page-expander-${key}:${at}` })

/** Presses the button named `label`, such as "Expand Over costs". */
const press = (view: TestPanel, label: string) =>
  view.press({ type: 'IconButton', label })

/** The words of the row of the task `at`, with its whole text while its details show. */
const said = (view: TestPanel, at: string): string => {
  const row = nodes(view).find(({ key }) => key === idOf('task', at))
  return row ? words(row) : ''
}

/** The rows under the text of the task `at` of the change keyed `key`, those of its scenarios, in order. */
function rowsUnder(view: TestPanel, at: string, key = 'first'): TreeSnapshot[] {
  const rows = pageRows(view)
  const place = rows.findIndex(
    (row) => row.key === `change-page-task-${key}:${at}`
  )
  assert.notEqual(place, -1, `task ${at} shows`)
  const after = rows.slice(place + 1)
  const end = after.findIndex(
    (row) => !/^change-page-(requirement|scenarios?)-/.test(row.key ?? '')
  )
  return end === -1 ? after : after.slice(0, end)
}

/** The same rows in words, a scenario's after its chevron: "> Over costs" while it is collapsed, "v Over costs" open. */
const under = (view: TestPanel, at: string, key?: string): string[] =>
  rowsUnder(view, at, key).map((row) => {
    const chevron = nodesIn(row).find(({ type }) => type === 'IconButton')
    if (!chevron) return words(row)
    return `${chevron.props?.icon === 'expand' ? 'v' : '>'} ${words(row)}`
  })

// change-page, "Scenarios under a task"

test('[5nbgSIulU7rwYgcVyFWXUj] shows the scenarios that a task names under its text while its details show, under the titles of their requirements', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Start the header with the button ([PAGE-1], [PAGE-2], [PAGE-3]).',
      'Draw the rest.',
    ])
    assert.deepEqual(under(view, '1:1'), [])
    await pressTask(view, '1:1')
    assert.equal(said(view, '1:1'), '○ 1.1 Start the header with the button.')
    assert.deepEqual(under(view, '1:1'), [
      fullBar,
      '> Over costs',
      '> Following the choice',
      headerShows,
      '> No list',
    ])
    assert.deepEqual(
      [fullBar, headerShows, 'Over costs'].map((of) => isMuted(view, of)),
      [true, true, false]
    )
    // A requirement's title starts where the task's text does, and a scenario's chevron under its first letter.
    const inset = startOf(view, idOf('task-details', '1:1'))
    assert.equal(startOf(view, idOf('requirement', '1:1:1')), inset)
    assert.equal(
      startOf(view, idOf('scenario-chevron', '1:1:1')),
      inset - 10,
      'under the first letter, by eye'
    )
    await pressTask(view, '1:1')
    assert.deepEqual(under(view, '1:1'), [])
  })
})

test('[DkgXuQSzymdjhJs3Z7u6Zc] shows a requirement once, over all of its scenarios, where a task names those of two in turns', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Draw it ([PAGE-1]), its header ([PAGE-3]) and the rest ([PAGE-2]).',
    ])
    await pressTask(view, '1:1')
    assert.deepEqual(under(view, '1:1'), [
      fullBar,
      '> Over costs',
      '> Following the choice',
      headerShows,
      '> No list',
    ])
  })
})

test('keeps requirements of two specs apart that have one title, and leaves out a title that is empty', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(
      ['Draw it ([A-1], [B-1], [A-2], [C-1]).'],
      [
        scenario({ id: 'A-1', title: 'One', requirement: 'Rows' }),
        scenario({
          id: 'B-1',
          title: 'Two',
          requirement: 'Rows',
          capability: 'sessions',
        }),
        scenario({ id: 'A-2', title: 'Three', requirement: 'Rows' }),
        scenario({ id: 'C-1', title: 'Four', requirement: '' }),
      ]
    )
    await pressTask(view, '1:1')
    assert.deepEqual(under(view, '1:1'), [
      'Rows',
      '> One',
      '> Three',
      'Rows',
      '> Two',
      '> Four',
    ])
  })
})

test('[FD41EDQmStEX1ogBj6trxP] shows one row for a scenario that a task names twice', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Draw the bar ([PAGE-1]). Look at it in a shot. Covers `[PAGE-1]`.',
    ])
    await pressTask(view, '1:1')
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar. Look at it in a shot.')
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
  })
})

test('[mcqRIMSlgcsed3fXWdEbYA] shows the text of a task alone that names no scenario', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Draw the bar ([PAGE-1]).',
      'Look at it in a shot.',
    ])
    await pressTask(view, '1:2')
    assert.equal(said(view, '1:2'), '○ 1.2 Look at it in a shot.')
    assert.deepEqual(under(view, '1:2'), [])
  })
})

// panel-data, "Scenarios that a task names" and "Length and number of a change's scenarios"

test('[TP00IZ23VU5G17r8kt7dCy] [bt4G8EXv67i4OILfrb71dO] keeps an ID in the text whose scenario the worker gives none for, with no row for it', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(
      ['Draw the bar ([PAGE-1], [PAGE-999]).'],
      three.slice(0, 1)
    )
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar ([PAGE-999]).')
    await pressTask(view, '1:1')
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar ([PAGE-999]).')
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
  })
})

// change-page, "A scenario's row"

test('[ggOlx24UPBXoNIIO6EBtzH] opens and collapses one scenario from its chevron, which is named after it', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Draw the bar ([PAGE-1], [PAGE-2], [PAGE-3]).',
    ])
    await pressTask(view, '1:1')
    const collapsed = under(view, '1:1')
    await press(view, 'Expand Over costs')
    assert.deepEqual(under(view, '1:1'), [
      fullBar,
      'v Over costs',
      '• GIVEN the changes cost up to $37',
      '• WHEN the list shows costs',
      '• THEN it starts with "Full: $37"',
      '> Following the choice',
      headerShows,
      '> No list',
    ])
    await press(view, 'Collapse Over costs')
    assert.deepEqual(under(view, '1:1'), collapsed)
  })
})

test('[rSAtTSLu3IucjVlhrhnR0Y] shows all of a long title, on lines of its own, with the chevron level with the first', async () => {
  await withTasks(async () => {
    const title = 'The archive answered for the newly focused worktree'
    const { view } = await mountFirst(
      ['Draw the bar ([PAGE-1]).'],
      [
        scenario({
          id: 'PAGE-1',
          title,
          requirement: `${fullBar}, on every tab and every page`,
        }),
      ]
    )
    await pressTask(view, '1:1')
    const row = nodes(view).find(({ key }) => key === idOf('scenario', '1:1:1'))
    // Its parts stand at the top, so the chevron is level with the first line, and the title wraps in the room left.
    assert.equal(row?.props?.align, 'start')
    const [chevron, column] = boxes(row?.children).slice(-2)
    assert.equal(chevron?.key, idOf('scenario-chevron', '1:1:1'))
    assert.deepEqual(
      [column?.key, column?.props],
      [
        idOf('scenario-title', '1:1:1'),
        { grow: true, width: 0, gap: 'none', paddingY: 'xs' },
      ]
    )
    const shown = [title, `${fullBar}, on every tab and every page`].map((of) =>
      view.findAll({ type: 'Text' }).find((item) => item.text === of)
    )
    assert.deepEqual(
      shown.map((of) => [of?.props.truncate ?? false, of?.props.weight]),
      [
        [false, 'medium'],
        [false, undefined],
      ]
    )
  })
})

test('takes titles of any length, in a button that Orca takes', async () => {
  await withTasks(async () => {
    const long = 'word '.repeat(4000)
    const { view } = await mountFirst(
      ['Draw the bar ([PAGE-1]).'],
      [scenario({ id: 'PAGE-1', title: long, requirement: long })]
    )
    await pressTask(view, '1:1')
    assert.deepEqual(
      under(view, '1:1').map((of) => of.length),
      [1001, 2 + 1001]
    )
    const chevron = view.find({ testId: idOf('scenario-chevron', '1:1:1') })
    assert.ok((chevron?.label ?? '').length < 250)
  })
})

// change-page, "A scenario's steps"

test("[92EeSzQh247HxhaIp9pTij] shows an open scenario's steps as a proposal's items, beside a guide and with no divider after them", async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(
      ['Draw the strip ([PAGE-1], [PAGE-2]).'],
      [
        scenario({
          id: 'PAGE-1',
          title: 'No log',
          requirement: fullBar,
          text: "- **GIVEN** a change without a timing log\n- **WHEN** its page shows\n- **THEN** the strip's `Log` is disabled",
        }),
        three[1],
      ]
    )
    await pressTask(view, '1:1')
    await press(view, 'Expand No log')
    assert.deepEqual(under(view, '1:1'), [
      fullBar,
      'v No log',
      '• GIVEN a change without a timing log',
      '• WHEN its page shows',
      "• THEN the strip's Log is disabled",
      '> Following the choice',
    ])
    const rows = rowsUnder(view, '1:1').slice(2, 5)
    const parts = (type: string, has: (node: TreeSnapshot) => boolean) =>
      rows.flatMap((row) =>
        nodesIn(row).flatMap((node) =>
          node.type === type && has(node) ? [words(node)] : []
        )
      )
    assert.deepEqual(
      parts('Text', ({ props }) => props?.weight === 'semibold'),
      ['GIVEN', 'WHEN', 'THEN']
    )
    assert.deepEqual(
      parts('Code', () => true),
      ['Log']
    )
    // The guide is under the middle of the chevron, and the text starts where the title does, its bullets 1px before it.
    const [line, keys] = guide(view, 'change-page-scenario', 'first:1:1:1') ?? [
      0,
      [],
    ]
    const chevron = startOf(view, idOf('scenario-chevron', '1:1:1'))
    assert.equal(line, chevron + 12)
    assert.deepEqual(
      keys,
      [1, 2, 3].map((n) => idOf('scenario-steps', `1:1:1:1:${n}`))
    )
    assert.equal(
      startOf(view, idOf('scenario-steps', '1:1:1:1:1')),
      chevron + 24 - 1
    )
    assert.ok(
      !nodes(view).some(({ key }) => key?.includes('-scenario-end')),
      'no divider'
    )
  })
})

test('[06LqJ40StrmEYh8RcJwGMP] disables the chevron of a scenario with nothing under its title', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(
      ['Draw the bar ([PAGE-1], [PAGE-2]).'],
      [
        scenario({
          id: 'PAGE-1',
          title: 'Over costs',
          requirement: fullBar,
          text: '',
        }),
        three[1],
      ]
    )
    await pressTask(view, '1:1')
    assert.deepEqual(
      ['1:1:1', '1:1:2'].map((at) => {
        const chevron = view.find({ testId: idOf('scenario-chevron', at) })
        return [
          chevron?.label,
          chevron?.props.icon,
          chevron?.props.disabled ?? false,
        ]
      }),
      [
        ['Expand Over costs', 'next', true],
        ['Expand Following the choice', 'next', false],
      ]
    )
  })
})

// change-page, "A step's keyword"

/** The bold words in the rows under the text of the task `at`, each with its tone. */
const boldUnder = (view: TestPanel, at: string): unknown[][] =>
  rowsUnder(view, at)
    .flatMap((row) => nodesIn(row))
    .filter(({ props }) => props?.weight === 'semibold')
    .map((node) => [words(node), node.props?.tone])

test("[ret6o9ldwQOQht6Sh9Dx6u] shows each step's keyword in the warning tone, and other bold text in the color around it", async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(
      ['Draw the list ([PAGE-1]).'],
      [
        scenario({
          id: 'PAGE-1',
          title: 'Two rows',
          requirement: fullBar,
          text: '- **GIVEN** a list\n- **WHEN** it shows\n- **THEN** it has **both** rows\n  - **First** the new one',
        }),
      ]
    )
    await pressTask(view, '1:1')
    await press(view, 'Expand Two rows')
    assert.deepEqual(boldUnder(view, '1:1'), [
      ['GIVEN', 'warning'],
      ['WHEN', 'warning'],
      ['THEN', 'warning'],
      ['both', undefined],
      ['First', undefined],
    ])
  })
})

test('[2HYZLALo7U9N69iTCRj4JG] shows a bold BREAKING in a step in the danger tone, as in a proposal', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(
      ['Draw the list ([PAGE-1]).'],
      [
        scenario({
          id: 'PAGE-1',
          title: 'A change that breaks',
          requirement: fullBar,
          text: '- **THEN** the item says **BREAKING** first',
        }),
      ]
    )
    await pressTask(view, '1:1')
    await press(view, 'Expand A change that breaks')
    assert.deepEqual(boldUnder(view, '1:1'), [
      ['THEN', 'warning'],
      ['BREAKING', 'danger'],
    ])
  })
})

// change-page, "Scenario IDs in a task's text"

test('[dYyzMDcakdKJBxDavcq10U] shows a task without its IDs in the Spent and the Events view, as in the Tasks view', async () => {
  await withTasks(async (beat) => {
    const start = Date.parse('2026-12-28T09:00:00Z')
    const amounts = { ms: 5 * minute, use: [] }
    const text = 'Test "Log entry" ([PAGE-1]) with a log of one line'
    const item = {
      ...change('first', [
        group('1. Work', task('1.1', true, text), task('1.2', false)),
      ]),
      busyMs: 5 * minute,
    }
    const { view } = await mountTasks({
      changes: [item],
      scenarios: three,
      timing: {
        kind: 'timing',
        breakdown: {
          ...amounts,
          wallMs: 5 * minute,
          pricedCost: 0,
          anyPriced: false,
          current: 'apply',
          phases: [
            {
              phase: 'apply',
              ...amounts,
              wallMs: 5 * minute,
              items: [{ kind: 'task', id: '1.1', ...amounts }],
            },
          ],
        },
      },
      events: {
        kind: 'events',
        start,
        older: 0,
        events: [{ at: start, kind: 'task', id: '1.1', done: true }],
      },
    })
    await openPage(view, 'first')
    /** The rows that show the task's text. */
    const shown = () =>
      pageRows(view)
        .map(words)
        .filter((row) => row.includes('Log entry'))
    const without = '● 1.1 Test "Log entry" with a log of one line'
    assert.deepEqual(shown(), [without])
    await pressEntry(view, 'first', 'log')
    beat()
    await landed(view)
    assert.deepEqual(
      shown().map((row) => row.slice(0, without.length)),
      [without],
      'Spent'
    )
    await pressLog(view, 'first', 'events')
    beat()
    await landed(view)
    assert.deepEqual(shown(), [`${without} +0m`], 'Events')
  })
})

test("ends a task's whole text with its time, over its scenarios", async () => {
  await withTasks(async () => {
    const item = first('Draw the bar.\nCheck it ([PAGE-1]).')
    const [work] = item.taskGroups
    const timed = {
      ...item,
      busyMs: 3 * minute,
      taskGroups: [
        {
          ...work,
          tasks: work.tasks.map((of) => ({ ...of, busyMs: 2 * minute })),
        },
      ],
    }
    const { view } = await mountTasks(
      { changes: [timed], scenarios: three },
      { plugin: { dataSource: 'worktree', rowAmounts: { active: 'time' } } }
    )
    await openPage(view, 'first')
    await pressTask(view, '1:1')
    assert.equal(
      said(view, '1:1').replaceAll('\u00a0', ' '),
      '○ 1.1 Draw the bar. Check it. · 2m'
    )
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
  })
})

// change-page, "Names in an open task's text"

/** The words that stand out in the row of the task `at`, in a weight or a tone of their own, with both. */
const standingOut = (view: TestPanel, at: string): unknown[][] =>
  nodes(view)
    .filter(({ key }) => key === idOf('task', at))
    .flatMap(nodesIn)
    .filter(({ props }) => props?.weight ?? props?.tone)
    .map((node) => [words(node), node.props?.weight, node.props?.tone])

test("[QIlsIY9sUU4xReOIHzccbx] shows a requirement's name in medium weight where an open task's text quotes it, and other quoted words as they are", async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Test "What a full bar stands for" ([PAGE-1]), as "Bars" in the design says.',
    ])
    await pressTask(view, '1:1')
    assert.equal(
      said(view, '1:1'),
      '○ 1.1 Test "What a full bar stands for", as "Bars" in the design says.'
    )
    assert.deepEqual(standingOut(view, '1:1'), [
      ['What a full bar stands for', 'medium', undefined],
    ])
  })
})

test("[mYqpFOYk9zQBnWVGFR0RZI] shows a scenario's title in the warning tone, with its quotes, in the place of its ID", async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(['Check [PAGE-1] in a shot.'])
    await pressTask(view, '1:1')
    assert.equal(said(view, '1:1'), '○ 1.1 Check "Over costs" in a shot.')
    assert.deepEqual(standingOut(view, '1:1'), [
      ['"Over costs"', 'medium', 'warning'],
    ])
  })
})

test("[SFQW1God5e3fIdLxGsrcH0] shows a scenario's title in the warning tone that an open task's text quotes itself, and its requirement's name beside it in the text's", async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Test "Over costs" of "What a full bar stands for" ([PAGE-1]).',
    ])
    await pressTask(view, '1:1')
    assert.equal(
      said(view, '1:1'),
      '○ 1.1 Test "Over costs" of "What a full bar stands for".'
    )
    assert.deepEqual(standingOut(view, '1:1'), [
      ['"Over costs"', 'medium', 'warning'],
      ['What a full bar stands for', 'medium', undefined],
    ])
  })
})

test("[xdvRkWL9sxysxdSePX9rrT] shows a name as a scenario's title that is its requirement's too", async () => {
  await withTasks(async () => {
    const both = 'Costs at the end of rows'
    const { view } = await mountFirst(
      [`Test "${both}" ([PAGE-1]).`],
      [scenario({ id: 'PAGE-1', title: both, requirement: both })]
    )
    await pressTask(view, '1:1')
    assert.deepEqual(standingOut(view, '1:1'), [
      [`"${both}"`, 'medium', 'warning'],
    ])
  })
})

test("[EqUneE6TRFofGzY1KNAsPj] shows a task's first line in one weight and one color while its details are hidden", async () => {
  await withTasks(async () => {
    const { view } = await mountFirst(['Check [PAGE-1] in a shot.'])
    const hidden = '○ 1.1 Check "Over costs" in a shot.'
    assert.equal(said(view, '1:1'), hidden)
    assert.deepEqual(standingOut(view, '1:1'), [])
    await pressTask(view, '1:1')
    await pressTask(view, '1:1')
    assert.equal(said(view, '1:1'), hidden)
    assert.deepEqual(standingOut(view, '1:1'), [])
  })
})

test("leaves a quoted name as it is that isn't one of what shows under the task", async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Test "What a full bar stands for" and "When the list header shows" ([PAGE-3]).',
    ])
    await pressTask(view, '1:1')
    assert.deepEqual(standingOut(view, '1:1'), [
      [headerShows, 'medium', undefined],
    ])
  })
})

// change-page, "Remembered scenario choices"

test("[0aOLEfj5fcmEdFZmO3UidU] keeps a scenario open while its task's details are hidden, and over a hidden panel and a restart", async () => {
  await withTasks(async () => {
    const { view, worktree } = await mountFirst([
      'Draw the bar ([PAGE-1], [PAGE-2]).',
    ])
    await pressTask(view, '1:1')
    await press(view, 'Expand Over costs')
    const opened = [
      fullBar,
      'v Over costs',
      '• GIVEN the changes cost up to $37',
      '• WHEN the list shows costs',
      '• THEN it starts with "Full: $37"',
      '> Following the choice',
    ]
    assert.deepEqual(under(view, '1:1'), opened)
    await pressTask(view, '1:1')
    await pressTask(view, '1:1')
    assert.deepEqual(under(view, '1:1'), opened)
    await pressTask(view, '1:1')

    // Orca unloads a hidden panel, and what it persisted is all that a restart leaves too.
    const { plugin, workspace } = view.persisted
    await view.unmount()
    mounted.delete(view)
    const { view: again } = await mountTasks(worktree, { plugin, workspace })
    assert.deepEqual(under(again, '1:1'), [])
    await pressTask(again, '1:1')
    assert.deepEqual(under(again, '1:1'), opened)
  })
})

test('[LA2MzrqyuROBXtnc7zy3e1] leaves a scenario collapsed under another task that names it', async () => {
  await withTasks(async () => {
    const { view } = await mountFirst([
      'Draw the bar ([PAGE-1]).',
      'Look at it ([PAGE-1]).',
    ])
    await pressTask(view, '1:1')
    await press(view, 'Expand Over costs')
    await pressTask(view, '1:2')
    assert.deepEqual(under(view, '1:2'), [fullBar, '> Over costs'])
    // And the other way round.
    await view.press({ testId: idOf('scenario-chevron', '1:1:1') })
    await view.press({ testId: idOf('scenario-chevron', '1:2:1') })
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
    assert.equal(under(view, '1:2')[1], 'v Over costs')
  })
})

test('[OAAXT7TYmr67FBduyRTyqq] forgets the scenarios opened in a change that a read no longer finds', async () => {
  await withTasks(async (beat) => {
    const { view, worktree } = await mountFirst(['Draw the bar ([PAGE-1]).'])
    await pressTask(view, '1:1')
    await press(view, 'Expand Over costs')
    // An open page keeps its change's choices.
    await goBack(view)
    const { changes } = worktree
    worktree.changes = []
    await nextRead(view, beat)
    worktree.changes = changes
    await nextRead(view, beat)
    await openPage(view, 'first')
    assert.deepEqual(under(view, '1:1'), [])
    await pressTask(view, '1:1')
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
  })
})

test("keeps the scenarios opened in a sample change apart from those of a worktree's change of its name", async () => {
  await withTasks(async () => {
    const key = 'add-data-worker'
    const { view, host } = await mountTasks(
      {
        changes: [
          change(key, [
            group('1. Work', task('1.1', true)),
            group('2. More', task('2.1', false, 'Draw the bar ([READ-1]).')),
          ]),
        ],
        scenarios: [
          scenario({ id: 'READ-1', title: 'Over costs', requirement: fullBar }),
        ],
      },
      { plugin: { dataSource: 'sample' } }
    )
    await openPage(view, key)
    await pressTask(view, '2:1', key)
    await press(view, 'Expand Changes of the focused worktree')
    const again = await remount(view, { options: { host } })
    mounted.add(again)
    mounted.delete(view)
    assert.equal(
      under(again, '2:1', key)[1],
      'v Changes of the focused worktree'
    )
    await pressDataSwitch(again)
    await again.emit('workspace.changed', focus('workspace-main'))
    await openPage(again, key)
    await pressTask(again, '2:1', key)
    assert.deepEqual(under(again, '2:1', key), [fullBar, '> Over costs'])
  })
})

// change-page, "Reading a change's scenarios"

/** The change "first" (see `first`), modified at `modified`, in minutes, with one task, which has `text`. */
const modifiedAt = (
  modified: number,
  text = 'Draw the bar ([PAGE-1]).'
): Change => ({
  ...first(text),
  lastModified: new Date(modified * minute).toISOString(),
})

test('[1AAm9O4ACybMFKoBNtPKxM] reads the scenarios as the page opens, and shows that it does under a task whose details show', async () => {
  await withTasks(async () => {
    const worktree: Worktree = { changes: [modifiedAt(1)], scenarios: three }
    const { view, host } = await mountTasks(worktree, {
      plugin: {
        dataSource: 'worktree',
        ...scopeMemory(
          { changes: { first: { tasks: ['1:1'] } } },
          'worktree:workspace-main'
        ),
      },
    })
    assert.deepEqual(scenarioRequests(host), [], 'not for the list')
    const later = deferred<Answer>()
    worktree.scenarios = () => later.promise
    const opening = openPage(view, 'first')
    await drawn()
    // Without a heartbeat.
    assert.deepEqual(scenarioRequests(host), ['first'])
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar ([PAGE-1]).')
    assert.deepEqual(under(view, '1:1'), ['Reading the scenarios…'])
    assert.equal(isMuted(view, 'Reading the scenarios…'), true)
    later.resolve(answerOf(three))
    await opening
    await landed(view)
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar.')
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
  })
})

test('[T5rAWc7Fm3qrniYbm2GZe0] shows a step that was rewritten within a few seconds, in the scenario that is open', async () => {
  await withTasks(async (beat) => {
    const { view, host, worktree } = await mountFirst([
      'Draw the bar ([PAGE-1]).',
    ])
    await pressTask(view, '1:1')
    await press(view, 'Expand Over costs')
    worktree.changes = [modifiedAt(2)]
    worktree.scenarios = [
      scenario({
        id: 'PAGE-1',
        title: 'Over costs',
        requirement: fullBar,
        text: '- **THEN** it is full',
      }),
    ]
    // The change's own read included.
    for (let second = 0; second < 7; second++) {
      beat()
      await landed(view)
      const [title, row] = under(view, '1:1')
      assert.deepEqual([title, row], [fullBar, 'v Over costs'])
    }
    assert.deepEqual(under(view, '1:1'), [
      fullBar,
      'v Over costs',
      '• THEN it is full',
    ])
    assert.deepEqual(scenarioRequests(host), ['first', 'first'])
  })
})

test('[Hlf4g0coROppe2KO315zVX] shows a scenario as the main spec has it within a few seconds of the deletion of the one that the change had', async () => {
  await withTasks(async (beat) => {
    const has = (title: string) => [
      scenario({ id: 'PAGE-1', title, requirement: fullBar }),
    ]
    const before = { ...first('Draw the bar ([PAGE-1]).'), specFiles: 2 }
    const worktree: Worktree = {
      changes: [before],
      scenarios: has("The change's own"),
    }
    const { view, host } = await mountTasks(worktree)
    await openPage(view, 'first')
    await pressTask(view, '1:1')
    assert.deepEqual(under(view, '1:1'), [fullBar, "> The change's own"])
    // The newest file is another one, so the change's last-modified time stays.
    worktree.changes = [{ ...before, specFiles: 1 }]
    worktree.scenarios = has('The main one')
    for (let second = 0; second < 7; second++) {
      beat()
      await landed(view)
    }
    assert.deepEqual(under(view, '1:1'), [fullBar, '> The main one'])
    assert.deepEqual(scenarioRequests(host), ['first', 'first'])
  })
})

test("[TLOPbsaEUaLTkC11p4C2lz] reads a change's scenarios again only once it was modified, and draws nothing for the same ones", async () => {
  await withTasks(async (beat) => {
    const { view, host, draws, worktree } = await mountFirst([
      'Draw the bar ([PAGE-1]).',
    ])
    await pressTask(view, '1:1')
    beat(5)
    await landed(view)
    draws()
    const reads = changeRequests(host).length
    beat(12)
    await landed(view)
    assert.ok(changeRequests(host).length > reads, 'the changes are read')
    assert.deepEqual([scenarioRequests(host), draws()], [['first'], 0])

    // A file of the change saved, but none of its specs.
    worktree.changes = [modifiedAt(2)]
    beat(5)
    await landed(view)
    draws()
    beat()
    await landed(view)
    assert.deepEqual([scenarioRequests(host).length, draws()], [2, 0])

    // Refresh reads them again, whatever the change's time.
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.equal(scenarioRequests(host).length, 3)
  })
})

test('[JOTot8AOM7YrvD7llyh8Jv] reads the scenarios while a view with tasks shows alone, and none while the panel is hidden', async () => {
  await withTasks(async (beat) => {
    const { view, host, worktree } = await mountFirst([
      'Draw the bar ([PAGE-1]).',
    ])
    /** How many more times the scenarios were read once the change was modified. */
    let modified = 1
    const readsAfterEdit = async () => {
      const before = scenarioRequests(host).length
      modified += 1
      worktree.changes = [
        { ...modifiedAt(modified), busyMs: modified * minute },
      ]
      await nextRead(view, beat)
      return scenarioRequests(host).length - before
    }
    assert.equal(await readsAfterEdit(), 1, 'Tasks')
    await pressEntry(view, 'first', 'artifacts')
    assert.equal(await readsAfterEdit(), 0, 'Proposal')
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.equal(scenarioRequests(host).length, 2, 'Refresh over Proposal')
    await pressEntry(view, 'first', 'log')
    beat()
    await landed(view)
    assert.equal(await readsAfterEdit(), 1, 'Spent')
    await pressLog(view, 'first', 'events')
    assert.equal(await readsAfterEdit(), 1, 'Events')

    await pressEntry(view, 'first', 'tasks')
    beat()
    await landed(view)
    await view.setVisible(false)
    assert.equal(await readsAfterEdit(), 0, 'hidden')
    const hidden = scenarioRequests(host).length
    await view.setVisible(true)
    await nextRead(view, beat)
    assert.equal(scenarioRequests(host).length, hidden + 1, 'shown again')
    await goBack(view)
    assert.equal(await readsAfterEdit(), 0, 'the list')
  })
})

test('reads no scenarios for a page that opens on a document', async () => {
  await withTasks(async (beat) => {
    const { view, host } = await mountTasks(
      { changes: [modifiedAt(1)], scenarios: three },
      {
        plugin: {
          dataSource: 'worktree',
          ...scopeMemory(
            { changes: { first: { view: 'artifacts' } } },
            'worktree:workspace-main'
          ),
        },
      }
    )
    await openPage(view, 'first')
    beat(2)
    await landed(view)
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.deepEqual(scenarioRequests(host), [])
    // Its tasks are a press away: read by the next heartbeat.
    await pressEntry(view, 'first', 'tasks')
    beat()
    await landed(view)
    assert.deepEqual(scenarioRequests(host), ['first'])
  })
})

test('[NVmDcoKBwsUb7CjUiE1OEH] reads nothing for tasks without a word in brackets', async () => {
  await withTasks(async (beat) => {
    const text = 'Read [the guide](https://example.com), then [draw it].'
    const { view, host } = await mountFirst([text])
    await pressTask(view, '1:1')
    beat(12)
    await landed(view)
    assert.deepEqual(scenarioRequests(host), [])
    assert.equal(said(view, '1:1'), `○ 1.1 ${text}`)
    assert.deepEqual(under(view, '1:1'), [])
  })
})

// change-page, "Scenarios that can't be read"

/** A worker that may not read the specs. */
const refuse = (): never => {
  throw new Error('EACCES: permission denied')
}

/** Mounts the panel as `mountFirst` does, with the details of its one task shown, whose scenarios can't be read. */
async function mountRefused() {
  const panel = await mountFirst(['Draw the bar ([PAGE-1]).'], refuse)
  await pressTask(panel.view, '1:1')
  assert.match(
    under(panel.view, '1:1').join(),
    /^Couldn't read the scenarios: /
  )
  return panel
}

test("[s10c5JkgHzJdgzcuiygmlD] says why the scenarios couldn't be read, under a text that keeps its IDs", async () => {
  await withTasks(async () => {
    const { view } = await mountRefused()
    const [line, ...others] = under(view, '1:1')
    assert.match(line, /: .*EACCES: permission denied/)
    assert.deepEqual([others, isMuted(view, line)], [[], true])
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar ([PAGE-1]).')
  })
})

test('[6aYBmmMTWGJBWDntKns2uW] shows the scenarios within a few seconds once they can be read again', async () => {
  await withTasks(async (beat) => {
    const { view, worktree } = await mountRefused()
    // Nothing of the change says that the reason is gone.
    worktree.scenarios = three
    beat(5)
    await landed(view)
    beat(2)
    await landed(view)
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar.')
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
  })
})

test("asks for scenarios that can't be read once in each read of the changes", async () => {
  await withTasks(async (beat) => {
    const { view, host } = await mountRefused()
    const asked = scenarioRequests(host).length
    await nextRead(view, beat)
    assert.equal(scenarioRequests(host).length, asked + 1)
  })
})

test('keeps the scenarios of an earlier answer where a later read fails', async () => {
  await withTasks(async () => {
    const { view, worktree } = await mountFirst(['Draw the bar ([PAGE-1]).'])
    await pressTask(view, '1:1')
    worktree.scenarios = refuse
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar.')
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
  })
})

// panel-data, "Reading one change's scenarios"

test('[QQRRFNzT2oDILxQBokigkv] keeps the scenarios that show over an answer for another worktree, and none of one worktree in the next', async () => {
  await withTasks(async (beat) => {
    const { view, host, worktree } = await mountFirst([
      'Draw the bar ([PAGE-1]).',
    ])
    await pressTask(view, '1:1')
    const other = [
      scenario({
        id: 'PAGE-1',
        title: 'On another branch',
        requirement: fullBar,
      }),
    ]
    worktree.scenarios = () => answerOf(other, 'workspace-other')
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.deepEqual(under(view, '1:1'), [fullBar, '> Over costs'])
    // The focus never came: the next heartbeat asks again.
    const asked = scenarioRequests(host).length
    worktree.scenarios = () => answerOf(other, 'workspace-main')
    beat()
    await landed(view)
    assert.equal(scenarioRequests(host).length, asked + 1)
    assert.deepEqual(under(view, '1:1'), [fullBar, '> On another branch'])

    // Another worktree, whose change of that name was modified at the same time, and whose specs can't be read.
    worktree.scenarios = () => {
      throw new Error('EACCES')
    }
    await view.emit('workspace.changed', focus('workspace-other'))
    await view.settled()
    await openPage(view, 'first')
    await pressTask(view, '1:1')
    assert.equal(said(view, '1:1'), '○ 1.1 Draw the bar ([PAGE-1]).')
    assert.match(under(view, '1:1').join(), /^Couldn't read the scenarios: /)
  })
})

// change-page, "Choices that follow a change"

test('[efMXAVkK2v0AvKYXN4m4bS] follows its change to the archive with a scenario open, and with what was read of them', async () => {
  await withTasks(async (beat) => {
    const { view, host, worktree } = await mountFirst([
      'Draw the bar ([PAGE-1]).',
    ])
    // The group opened by hand, as an archived change's are collapsed.
    await pressChevron(view, 'first', 1)
    await pressChevron(view, 'first', 1)
    await pressTask(view, '1:1')
    await press(view, 'Expand Over costs')
    const opened = under(view, '1:1')
    assert.equal(opened[1], 'v Over costs')

    const folder = '2026-12-28-first'
    const key = `archive/${folder}`
    worktree.archive = [
      archived(folder, [
        group('1. Work', task('1.1', true, 'Draw the bar ([PAGE-1]).')),
      ]),
    ]
    worktree.changes = []
    worktree.scenarios = [
      scenario({ id: 'PAGE-1', title: 'Over all costs', requirement: fullBar }),
    ]
    beat(5)
    await landed(view)
    assert.equal(pageTitle(view), 'first Archived')
    assert.deepEqual(
      [scenarioRequests(host), under(view, '1:1', key)],
      [['first'], opened],
      'without another read'
    )
    // Its specs moved with it, so they are read again there.
    beat()
    await landed(view)
    assert.deepEqual(scenarioRequests(host), ['first', key])
    assert.equal(under(view, '1:1', key)[1], 'v Over all costs')
  })
})

// panel-data, "Sample changes' scenarios"

test("[KcEOUo77b5ESHtM6PQ80Bi] shows a sample task's scenarios at once, without a request", async () => {
  await withTasks(async (beat) => {
    const host = mockHost({ requests: { 'openspec.mode': { dev: true } } })
    const view = await mountPanel({ host })
    mounted.add(view)
    const key = 'add-data-worker'
    await openPage(view, key)
    await pressTask(view, '2:4', key)
    assert.deepEqual(under(view, '2:4', key), [
      "Changes that can't be read",
      '> No CLI on the path',
      '> The CLI ends with an error',
      'Refresh button',
      '> Pressed again once the CLI that was missing is installed',
    ])
    beat(12)
    await landed(view)
    await view.press({ label: 'Refresh' })
    await landed(view)
    assert.deepEqual(scenarioRequests(host), [])
  })
})
