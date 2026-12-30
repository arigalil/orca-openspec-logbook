// The Active tab's page (src/pages/active/page.tsx), mounted in the panel: its dashboard and its empty state.
// What the Archived page has alike is tested here for both.

import type { TreeSnapshot } from 'orca/testing'
import { assert, test } from 'orca/testing'
import {
  archived,
  boxes,
  change,
  changeRow,
  detailsShown,
  done,
  emptyState,
  group,
  listed,
  localDaysAgo,
  look,
  mountWith,
  noActive,
  noArchived,
  nodes,
  openPage,
  pressEmptySwitch,
  reload,
  rootKeys,
  showTab,
  sixArchived,
  tabs,
  tabsOn,
  task,
  text,
  worker,
} from '../../testing'

test('shows the empty state in place of the list without changes', async () => {
  const view = await mountWith([])
  assert.equal(
    view.find({ testId: 'changes-empty' })?.props.description,
    'New changes will show up here.'
  )
  assert.equal(
    view.find({ testId: 'changes-list' }),
    null,
    'in place of the list'
  )
  await done(view)
})

test('[jRtEe8D0mOMeDhnAo3c2hp] [2HAvbknd7IuVU62kg5WfYL] [GSAmDOpipxtgNDE4CwT3MH] [ddqnd27vwbaKL82IziIMML] [tFvPzCAQQvJcmg5IYA3AuY] [8YFLdatUzFppPT6xCtKw4f] [NOqjA1Z2725X4jzdANF8xn] [YQLyFaAfNWePEgzWeGhTHL] [QQiR0emfLRuBdlKWCRA7g8] [7gb2c5p5bd6mwxveOPAlJX] sums up the listed changes under the tabs, active or archived, without a progress line', async () => {
  const daysAgo = (days: number) =>
    new Date(Date.now() - days * 24 * 60 * 60_000).toISOString()
  const work = (done: number, left: number) =>
    group(
      '1. Work',
      ...Array.from({ length: done + left }, (_, n) =>
        task(`1.${n + 1}`, n < done)
      )
    )
  const active = [
    {
      ...change('add-data-worker', [work(2, 4)]),
      lastModified: daysAgo(6),
      busyMs: 13 * 60_000,
    },
    {
      ...change('update-readme', [work(3, 0)]),
      lastModified: daysAgo(2),
      busyMs: 73 * 60_000,
    },
    // Without a log, not counted in the time spent.
    {
      ...change('add-view-switcher'),
      lastModified: daysAgo(9),
      created: localDaysAgo(9),
    },
    {
      ...change('tidy-up', [work(1, 0)]),
      lastModified: daysAgo(4),
      busyMs: 37_000,
    },
  ]
  const undated = archived('old-experiment', [work(0, 1)])
  const day = (monthAndDay: string, name: string) =>
    `${new Date().getFullYear()}-${monthAndDay}-${name}`
  const finished = {
    ...archived(day('12-16', 'tidy-up'), [work(2, 0)]),
    busyMs: 125_000,
  }
  const archive = [
    undated,
    finished,
    {
      ...archived(day('12-17', 'add-notes'), [work(4, 1)]),
      busyMs: 60 * 60_000,
    },
    // A rough span in days, without a log, can't be added to the others.
    {
      ...archived(day('12-08', 'note-panel-limits')),
      created: `${new Date().getFullYear()}-12-01`,
    },
  ]
  const view = await mountWith(active, archive)
  const dashboard = () => text(view, 'changes-dashboard')
  // All the active changes, done or not: the busy times of those with a log added up, and of the changes and
  // tasks those done, then how many are left. A change without tasks isn't done.
  assert.equal(dashboard(), 'Spent 1h 26m Changes 2/4 +2 Tasks 6/10 +4')
  /** A cell's texts after its heading, as [its words, its tone, its size]. */
  const counts = (cell: string) =>
    view
      .findAll({ type: 'Text' })
      .filter((item) => item.path.includes(`/changes-dashboard-${cell}/`))
      .map((item) => [item.text, item.props.tone, item.props.size])
      .slice(-2)
  // Yellow, Orca's warning tone, while changes or tasks are left, and then how many are, small, in the same yellow.
  assert.deepEqual(counts('changes'), [
    ['2/4', 'warning', 'md'],
    ['+2', 'warning', 'xs'],
  ])
  assert.deepEqual(counts('tasks'), [
    ['6/10', 'warning', 'md'],
    ['+4', 'warning', 'xs'],
  ])
  // The archive's time spent: the logged busy times added up, the others left out. Its changes and tasks
  // count as the active ones do: one of the four has every task checked.
  await showTab(view, 'archived')
  assert.equal(dashboard(), 'Spent 1h 02m Changes 1/4 +3 Tasks 6/8 +2')
  /** The tones of the texts in the Tasks cell of the dashboard. */
  const tasksTones = () =>
    view
      .findAll({ type: 'Text' })
      .filter((item) => item.path.includes('/changes-dashboard-tasks/'))
      .map((item) => [item.text, item.props.tone])
  // With tasks left, their count is yellow, Orca's warning tone: the work stopped part way.
  assert.deepEqual(tasksTones().slice(-2), [
    ['6/8', 'warning'],
    ['+2', 'warning'],
  ])
  // With every task done, their number alone, as in a change's row.
  await reload(view, active.slice(1), [finished])
  assert.equal(dashboard(), 'Spent 2m Changes 1 Tasks 2')
  assert.ok(
    !tasksTones().some(([, tone]) => tone === 'warning'),
    'not once every task is done'
  )
  await showTab(view, 'active')
  assert.equal(dashboard(), 'Spent 1h 13m Changes 2/3 +1 Tasks 4')
  // "All done": both numbers alone, in the default color.
  await reload(view, [active[1], active[3]], [finished])
  assert.equal(dashboard(), 'Spent 1h 13m Changes 2 Tasks 4')
  assert.deepEqual(
    [...counts('changes'), ...counts('tasks')].map(([, tone]) => tone),
    [undefined, undefined, undefined, undefined],
    'not with every change and task done'
  )
  // Without a logged change, a dash.
  await reload(view, active, [undated])
  await showTab(view, 'archived')
  assert.equal(dashboard(), 'Spent – Changes 0/1 +1 Tasks 0/1 +1')
  // Without a date in its folder's name, a change counts as done all the same.
  await reload(view, active, [archived('old-experiment', [work(1, 0)])])
  assert.equal(dashboard(), 'Spent – Changes 1 Tasks 1')
  await done(view)
})

test("[jRtEe8D0mOMeDhnAo3c2hp] [LGJpR6QfJlCThnKLaRmx3m] [QQiR0emfLRuBdlKWCRA7g8] adds the listed changes' costs after their time spent, small and green, active or archived", async () => {
  const work = (done: number, left: number) =>
    group(
      '1. Work',
      ...Array.from({ length: done + left }, (_, n) =>
        task(`1.${n + 1}`, n < done)
      )
    )
  const view = await mountWith(
    [
      {
        ...change('add-data-worker', [work(2, 4)]),
        busyMs: 13 * 60_000,
        cost: 1.5,
      },
      {
        ...change('update-readme', [work(3, 0)]),
        busyMs: 73 * 60_000,
        cost: 10.25,
      },
      // Without a cost, as when the rates can't price a request: left out of the sum.
      { ...change('add-notes'), busyMs: 60_000 },
    ],
    [
      {
        ...archived('2026-12-16-tidy-up', [work(2, 0)]),
        busyMs: 125_000,
        cost: 0.4,
      },
    ]
  )
  const dashboard = () => text(view, 'changes-dashboard')
  /** The Spent cell's last text, as [its words, its tone, its size]. */
  const costText = () =>
    view
      .findAll({ type: 'Text' })
      .filter((item) => item.path.includes('/changes-dashboard-spent/'))
      .map((item) => [item.text, item.props.tone, item.props.size])
      .at(-1)
  assert.equal(dashboard(), 'Spent 1h 27m $12 Changes 1/3 +2 Tasks 5/9 +4')
  assert.deepEqual(costText(), ['$12', 'success', 'xs'])
  // And on the Archived tab.
  await showTab(view, 'archived')
  assert.equal(dashboard(), 'Spent 2m $0.40 Changes 1 Tasks 2')
  assert.deepEqual(costText(), ['$0.40', 'success', 'xs'])
  await done(view)
})

test('[PryNkJBYDEeojIq9rI5Uiw] [zpNNJ577OHJmC6STlERYwW] [T1NUMlFv5KkmLz4r0TjeMP] shows zeros under the tabs for an empty list, and no dashboard on Specs', async () => {
  const view = await mountWith([])
  const rows = () => rootKeys(view)
  for (const [tab, shown] of [
    ['archived', 'Spent – Changes 0 Tasks 0'],
    ['active', 'Spent – Changes 0 Tasks 0'],
  ] as const) {
    await showTab(view, tab)
    assert.deepEqual(
      [text(view, 'changes-dashboard'), rows()],
      [
        shown,
        ['header', 'tabs-space', 'tabs', 'changes-dashboard', `${tab}-body`],
      ]
    )
  }
  await showTab(view, 'specs')
  assert.deepEqual(
    rows(),
    ['header', 'tabs-space', 'tabs', 'specs-body'],
    'the tabs stay where they are'
  )
  await done(view)
})

test("[jRtEe8D0mOMeDhnAo3c2hp] [2HAvbknd7IuVU62kg5WfYL] [MOm9q2eTbVvVOVgbAw0toW] [Ixkam5UnI40WQEVL2rAt59] [AmCpRGNC6f7L45htRo6vKh] draws the list's dashboard as a change's page draws the change's", async () => {
  // One change, so that both give the same time, tasks and progress.
  const view = await mountWith([worker()], sixArchived())
  const node = (key: string) =>
    nodes(view).find((item) => item.key === key) as TreeSnapshot
  /**
   * The rows of the dashboard `id` in order, each as its height or, for the cells and the progress, as
   * its key. A change's page has its progress under the cells, 8px down, and the list has none. The same space sets each dashboard apart from the tabs: above the list's, and
   * below the change's.
   */
  const rows = (id: string) => {
    const { props, children } = node(`${id}-dashboard`)
    return [
      props?.gap,
      ...boxes(children).map((item) => item.key ?? item.props?.height),
    ]
  }
  /**
   * The looks of what both dashboards have: the line before the tasks' cell, and that cell with its
   * heading, but not its value, which the list colours yellow while tasks are left.
   */
  const shared = (id: string) => {
    const [type, props, children] = look(node(`${id}-dashboard-tasks`)) as [
      unknown,
      unknown,
      unknown[],
    ]
    return [
      look(node(`${id}-dashboard-line-tasks`)),
      [type, props, children[0]],
    ]
  }
  /**
   * The row of cells of the dashboard `id`: the width of its indent, if it has one, then its cells, the
   * lines before them and the spaces around those, each cell as [its heading, whether it grows, the
   * width it starts from], each line as "|" and each space as its width.
   */
  const cells = (id: string) => {
    const parts = boxes(node(`${id}-dashboard-cells`).children)
    return [
      ...parts.slice(0, -1).map((indent) => indent.props?.width),
      ...boxes(parts.at(-1)?.children).map((item) => {
        if (item.type === 'Separator') return '|'
        const texts = boxes(item.children)
        return texts.length === 0
          ? item.props?.width
          : [texts[0]?.children?.[0], item.props?.grow, item.props?.width]
      }),
    ]
  }
  /**
   * The cells `headings`, each after a line: 8px after the text of the cell before it, if any, the 1px
   * line, then 11px to its own text. Every cell starts from nothing and grows as much as the others, so
   * all are equally wide.
   */
  const lined = (headings: string[]) =>
    headings.flatMap((heading, index) => [
      ...(index > 0 ? [8] : []),
      '|',
      11,
      [heading, true, 0],
    ])
  /**
   * How the row `row` starts: the width of the indent before its first button, that button's type and
   * size, and the row's gap, so that what follows the button starts right after it.
   */
  const start = (row: TreeSnapshot | undefined) => {
    const [first, second] = boxes(row?.children)
    const [width, button] =
      first?.type === 'IconButton' ? [0, first] : [first?.props?.width, second]
    return [width, button?.type, button?.props?.size, row?.props?.gap]
  }
  /** A row that starts with a 24px button at the left edge, and its name right after it. */
  const atEdge = [0, 'IconButton', 'xs', 'none']
  const listRows = ['none', 8, 'changes-dashboard-cells']
  assert.deepEqual(rows('changes'), listRows)
  const own = shared('changes')
  // The list's starts 12px in, with a line before its first cell too, over the middle of the buttons
  // whose chevrons start the rows under it. Its first cell's text then starts 24px in, 12px, the 1px
  // line and 11px, where the rows' names start, right after those buttons.
  assert.deepEqual(start(changeRow(view, 'add-data-worker')), atEdge)
  // Three cells, as on the Archived tab.
  assert.deepEqual(cells('changes'), [
    12,
    ...lined(['Spent', 'Changes', 'Tasks']),
  ])
  await showTab(view, 'archived')
  assert.deepEqual(cells('changes'), [
    12,
    ...lined(['Spent', 'Changes', 'Tasks']),
  ])
  assert.deepEqual(rows('changes'), listRows)
  await showTab(view, 'active')
  // "A narrow panel": no cell takes more than its share. A heading, and a value alone, end in an ellipsis. A value with a
  // small text beside it keeps its width, and that text, which starts from nothing, ends in one.
  assert.deepEqual(
    ['spent', 'changes', 'tasks'].map((cell) => {
      const { props, children } = node(`changes-dashboard-${cell}`)
      const [heading, value] = boxes(children)
      const [kept, beside] =
        value?.type === 'Text' ? [value] : boxes(value?.children)
      return {
        least: props?.minWidth,
        heading: heading?.props?.truncate,
        value: [kept?.props?.shrink, kept?.props?.truncate],
        ...(beside
          ? {
              beside: [
                beside.props?.minWidth,
                boxes(beside.children)[0]?.props?.truncate,
              ],
            }
          : {}),
      }
    }),
    [
      { least: 0, heading: true, value: [undefined, true] },
      { least: 0, heading: true, value: [false, undefined], beside: [0, true] },
      { least: 0, heading: true, value: [false, undefined], beside: [0, true] },
    ]
  )
  await openPage(view, 'add-data-worker')
  assert.deepEqual(rows('change-page'), [
    'none',
    'change-page-dashboard-cells',
    'change-page-dashboard-after-cells',
    'change-page-progress-add-data-worker',
    8,
  ])
  // A change's starts as far in, with the same line before its first cell, under the middle of the
  // title row's back button and over the middle of the chevrons that start the groups' rows. Its first
  // cell's text is then under the change's name and over the groups' names.
  assert.deepEqual(start(boxes(node('change-page-title').children)[0]), atEdge)
  assert.deepEqual(start(node('change-page-group-add-data-worker:1')), atEdge)
  assert.deepEqual(cells('change-page'), [
    12,
    ...lined(['Spent', 'Tasks', 'Next']),
  ])
  assert.deepEqual(shared('change-page'), own)
  await done(view)
})

test('[VxPRldFESvJO5Iszpd9mgH] shows an empty state without active changes, whose button puts the archived ones in its place', async () => {
  const view = await mountWith([], sixArchived())
  assert.deepEqual([emptyState(view), tabs(view)], [noActive, tabsOn('active')])
  const button = view.find({ testId: 'changes-empty-switch' })
  assert.deepEqual(
    [button?.type, button?.props.size, button?.props.variant],
    ['Button', 'xs', 'outline']
  )
  await pressEmptySwitch(view)
  assert.deepEqual(
    [listed(view), emptyState(view), tabs(view)],
    [
      sixArchived().map((item) => `archive/${item.name}`),
      null,
      tabsOn('archived'),
    ],
    'as the Archived tab does'
  )
  await done(view)
})

test('[6rasmVGIzuzUwZ7ypPooK3] shows one empty state at a time without any change, each tab its own', async () => {
  const view = await mountWith([], [])
  for (const [shown, tab] of [
    [noActive, 'active'],
    [noArchived, 'archived'],
    [noActive, 'active'],
  ] as const) {
    assert.deepEqual([emptyState(view), tabs(view)], [shown, tabsOn(tab)])
    assert.equal(view.findAll({ type: 'EmptyState' }).length, 1)
    assert.equal(
      view.find({ testId: 'changes-list' }),
      null,
      'in place of the list'
    )
    await pressEmptySwitch(view)
  }
  await done(view)
})

test('[i6AGcecAdfO8UVtRmkWezu] [PuitGPqbk3TaqvXtrSMhay] lists every active change, done, under way or without tasks, also once a reload finds the last task checked', async () => {
  const tidyUp = change('tidy-up', [
    group('1. Work', task('1.1', true), task('1.2', true)),
  ])
  const notes = change('add-view-switcher')
  const all = ['add-data-worker', 'tidy-up', 'add-view-switcher']
  const view = await mountWith([worker(), tidyUp, notes])
  assert.deepEqual(
    [tabs(view), listed(view), emptyState(view)],
    [tabsOn('active'), all, null]
  )
  await reload(view, [worker(6), tidyUp, notes])
  assert.deepEqual(
    [tabs(view), listed(view), emptyState(view)],
    [tabsOn('active'), all, null]
  )
  // The button at the end of the tabs acts on them all.
  await view.press({ testId: 'changes-toggle' })
  assert.deepEqual(
    all.map((name) => detailsShown(view, name)),
    [true, true, true]
  )
  await done(view)
})
