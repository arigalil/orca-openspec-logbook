// An active change's page (src/pages/active-change/page.tsx), opened from its row in the mounted panel:
// what it pins, its dashboard, and its warning once a reload no longer finds the change. What an archived
// change's page has alike is tested here for both.

import type { TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, test } from 'orca/testing'
import type {
  ArtifactStatus,
  Change,
  ChatStatus,
  ChatsAnswer,
} from '../../shared/openspec'
import {
  agentEvent,
  archived,
  artifacts,
  boxes,
  change,
  chatsAnswer,
  detailKeys,
  done,
  earlierChat,
  footerRows,
  group,
  localDaysAgo,
  markIn,
  mountChats,
  mountPage,
  mountPanel,
  mountWith,
  nodes,
  openArchived,
  openChat,
  openPage,
  pageTitle,
  planningLines,
  progress,
  progressFills,
  progressTitles,
  progressWidths,
  readDashboard,
  reload,
  remount,
  rootKeys,
  showTab,
  task,
  text,
  withHeartbeats,
  worker,
} from '../../testing'

test("[qnCseqInnOn9GFgurqBjxy] [HuDblWQcRhlLC6sXsIZcke] opens a change's page from its row, in place of the list", async () => {
  const view = await mountWith([worker(3), change('add-view-switcher')])
  // The header, with the sample changes' title row, the tabs and the dashboard, then the list.
  assert.deepEqual(rootKeys(view), [
    'header',
    'tabs-space',
    'tabs',
    'changes-dashboard',
    'changes-header-space',
    'changes-header',
    'changes-header-divider',
    'active-body',
  ])

  await openPage(view, 'add-data-worker')
  // The page in the place of the tabs and the list, in the main layout's order: the header, with the page's
  // title row in place of theirs, then the dashboard, the artifacts and the groups' header, pinned, then the body, 8px
  // apart.
  assert.deepEqual(rootKeys(view), [
    'header',
    'change-page-dashboard',
    'change-page-artifacts-add-data-worker',
    'change-page-tasks-header',
    'change-page-tasks-header-divider',
    'change-page-body-add-data-worker:tasks',
  ])
  assert.equal(nodes(view)[0]?.props?.gap, 'sm')
  const body = nodes(view).find(
    (node) => node.key === 'change-page-body-add-data-worker:tasks'
  )
  assert.deepEqual(
    [body?.props?.grow, body?.props?.scroll],
    [true, 'y'],
    'the body takes the rest of the height and scrolls'
  )
  assert.equal(
    view.find({ testId: 'worktree-title' }),
    null,
    "no worktree's title row"
  )
  assert.equal(view.find({ testId: 'tabs' }), null, 'no tabs')
  assert.equal(view.find({ testId: 'changes-list' }), null, 'no list')
  assert.ok(view.find({ testId: 'change-page-back' }), 'a back button')
  assert.equal(
    pageTitle(view),
    'add-data-worker',
    'the name alone, with no badge and no "2/11" count'
  )
  assert.equal(
    view.find({ testId: 'change-page-body-add-data-worker:tasks' })?.props
      .scroll,
    'y',
    'the content scrolls'
  )
  await done(view)
})

test("[Ozoim2eELutHjRnexSJ1LY] [2XGJmGXuzJYGD9f6CAZmk7] [mRAbYFM9KLXhZZEwcfScWU] [aHQwOHOfOmoXwDQq4CjjIb] [tkqOrMFY5WG2wLjCg8BInu] [n79vWSXYEtMEg2xHtvSNgX] [RVsvI5Zf3lIgFLmzqDhkQ2] [ECR708QsChbXwALXQNu3Lh] [h6t5U8M2YyU0ySoK1kWGBc] shows a change's goal under its name with its facts after it, whole and as wide as the panel, in the header alone, active or archived", async () => {
  // "A goal longer than a line": 80 characters.
  const goal =
    'Read the changes of the focused worktree in the worker, and keep them up to date'
  const old = {
    ...archived('2026-12-17-tidy-up', [group('1. Work', task('1.1', true))]),
    goal: 'Tidy up',
  }
  const view = await mountWith(
    [{ ...worker(3), goal }, change('no-goal')],
    [old]
  )
  const node = (key: string) => nodes(view).find((item) => item.key === key)
  const look = (item: TreeSnapshot | undefined) => [
    item?.type,
    item?.props?.size,
    item?.props?.muted ?? false,
    item?.props?.truncate ?? false,
  ]
  /** What stands under the line with the name and the header's buttons: how far in, and its one paragraph. */
  const underName = () => {
    const [space, box, end, ...others] = boxes(
      node('change-page-under')?.children
    )
    assert.deepEqual(
      [others.length, box?.props?.grow, box?.props?.width],
      [0, true, 0],
      'one box, as wide as it can'
    )
    assert.deepEqual(
      [end?.props?.width, end?.props?.shrink],
      [12, false],
      "to the middle of the header's last button"
    )
    const paragraphs = boxes(box?.children)
    assert.equal(paragraphs.length, 1)
    return { inset: space?.props?.width, paragraph: paragraphs[0] }
  }
  /** The text of the facts after a goal, muted, inside the goal's. */
  const factsText = () => boxes(underName().paragraph?.children)[0]
  /** That paragraph's text as it is drawn: the harness's `text` makes its no-break spaces plain. */
  const words = () =>
    (underName().paragraph?.children ?? [])
      .flatMap((child) =>
        child !== null && typeof child === 'object'
          ? (child.children ?? [])
          : [child]
      )
      .join('')

  // "A change with a goal": it, in full color, then a dot and the facts, muted, in one text that isn't shortened.
  await openPage(view, 'add-data-worker')
  assert.equal(pageTitle(view), 'add-data-worker')
  assert.deepEqual(
    [underName().inset, look(underName().paragraph), look(factsText())],
    [24, ['Text', 'xs', false, false], ['Text', 'xs', true, false]]
  )
  assert.equal(words().slice(0, goal.length), goal)
  assert.match(
    words().slice(goal.length),
    /^\u00a0· (created \w+ \d+\u00a0· )?4\/4 artifacts\u00a0· loaded \d{2}:\d{2}$/
  )
  // Under the row with the name, which comes under the one with the workspace's name and the header's buttons.
  assert.deepEqual(
    ['header', 'header-lines'].map((key) =>
      boxes(node(key)?.children).map((item) => item.key)
    ),
    [
      ['header-lines', 'change-page-under'],
      ['header-line', 'change-page-title'],
    ]
  )
  // "Scrolling the page" and "Once on the page": in the header, which stays, and nowhere else.
  assert.equal(JSON.stringify(view.tree()).split(goal).length - 1, 1)
  await view.press({ testId: 'change-page-back' })

  // "A change without a goal": its facts alone, right under its name, and starting with a capital or a number.
  await openPage(view, 'no-goal')
  assert.deepEqual(
    [underName().inset, look(underName().paragraph)],
    [24, ['Text', 'xs', true, false]]
  )
  assert.match(text(view, 'change-page-description') ?? '', /^[A-Z\d]/)
  await view.press({ testId: 'change-page-back' })

  // "An archived change".
  await openArchived(view, old.name)
  assert.deepEqual(
    [underName().inset, look(underName().paragraph), look(factsText())],
    [24, ['Text', 'xs', false, false], ['Text', 'xs', true, false]]
  )
  assert.match(words(), /^Tidy up\u00a0· /)
  await view.press({ testId: 'change-page-back' })

  // "A change no longer found": the name stays alone.
  await showTab(view, 'active')
  await openPage(view, 'add-data-worker')
  await reload(view, [change('no-goal')])
  assert.deepEqual(
    [pageTitle(view), node('change-page-under')],
    ['add-data-worker', undefined]
  )
  await done(view)
})

// A change a reload no longer finds.

test('[W421q6HJS4DRdHRlIUMShR] [Jd0osOFEDQM8WFXCjLqFmx] [YQtcuSlP4N7DK7khY7uQie] keeps the page with a "No longer active" warning when a reload no longer finds the change', async () => {
  const other = change('update-readme', [group('1. Docs', task('1.1', false))])
  const view = await mountWith([worker(3), other])
  await openPage(view, 'add-data-worker')

  // Archived, say: the next reload doesn't list it.
  await reload(view, [other])
  assert.deepEqual(
    rootKeys(view),
    ['header', 'change-page-body'],
    'the page stays, without dashboard or artifacts'
  )
  assert.equal(
    pageTitle(view),
    'add-data-worker',
    'with its name in the title row'
  )
  assert.equal(
    view.find({ testId: 'change-page-groups-add-data-worker' }),
    null,
    'and no groups button, as it shows no groups'
  )
  const warning = view.find({ testId: 'change-page-gone' })
  assert.deepEqual(
    [
      warning?.type,
      warning?.props.tone,
      warning?.props.icon,
      warning?.props.title,
    ],
    ['Callout', 'warning', 'warning', 'No longer active']
  )
  assert.ok(warning?.path.includes('/change-page-body/'), "in the page's body")
  const message = view
    .findAll({ type: 'Text' })
    .find((item) => item.path.includes('/change-page-gone/'))
  assert.deepEqual(
    [message?.text, message?.props.size],
    [
      "This change wasn't found in the last reload. It may have been archived or removed.",
      'xs',
    ]
  )
  assert.deepEqual(
    detailKeys(view, 'change-page'),
    [],
    'in place of the details'
  )

  // Back again on a later reload: the details return and the warning goes.
  await reload(view, [worker(3), other])
  assert.equal(view.find({ testId: 'change-page-gone' }), null)
  assert.deepEqual(rootKeys(view), [
    'header',
    'change-page-dashboard',
    'change-page-artifacts-add-data-worker',
    'change-page-tasks-header',
    'change-page-tasks-header-divider',
    'change-page-body-add-data-worker:tasks',
  ])
  assert.deepEqual(detailKeys(view, 'change-page').slice(0, 2), [
    'progress-add-data-worker',
    'artifacts-add-data-worker',
  ])
  await done(view)
})

test('[nBYXUt799xCudGCLRanfWi] goes back from the warning to a list without the change', async () => {
  const other = change('update-readme', [group('1. Docs', task('1.1', false))])
  const view = await mountWith([worker(3), other])
  await openPage(view, 'add-data-worker')
  await reload(view, [other])
  await view.press({ testId: 'change-page-back' })
  assert.deepEqual(rootKeys(view), [
    'header',
    'tabs-space',
    'tabs',
    'changes-dashboard',
    'changes-header-space',
    'changes-header',
    'changes-header-divider',
    'active-body',
  ])
  assert.equal(
    view.find({ testId: 'changes-row-add-data-worker' }),
    null,
    'no row for it'
  )
  assert.ok(view.find({ testId: 'changes-row-update-readme' }))
  await done(view)
})

// The dashboard under the title row.

test("[HdgZCWks3t85XnANVcnfU4] [bLKnbmF0uYSMkxZxF69tRu] [GrrVOD0Wq6TYrn4HeYqsCC] [ltcCiGlc9DA2iKNB4bS01a] [y4AyHrgSY2Uv6Pqm3emsNt] [JlkQg0ArIfBt5ApnyNNRsc] [iqFa1q8abqBROeI5uCwTlh] shows an active change's time spent, number of tasks, next task and progress in the dashboard under its title row", async () => {
  const daysAgo = (days: number) =>
    new Date(Date.now() - days * 24 * 60 * 60_000).toISOString()
  const groups = [
    group('1. Worker entry', task('1.1', true)),
    group(
      '2. Load changes',
      task('2.1', true),
      task('2.2', false),
      task('2.3', false)
    ),
    group('3. Wire Refresh', task('3.1', false)),
  ]
  const view = await mountWith([
    // "A change under way", with 1 hour 13 minutes of busy time and its cost, and no session on it.
    {
      ...change('load-changes', groups),
      lastModified: daysAgo(3),
      busyMs: 73 * 60_000,
      cost: 4.5,
    },
    // Without a log, a rough span in days from its creation.
    {
      ...change('tidy-up', [
        group('1. Work', task('1.1', true), task('1.2', true)),
      ]),
      lastModified: daysAgo(8),
      created: localDaysAgo(11),
    },
    // Without either, a dash.
    { ...change('just-created'), lastModified: daysAgo(11) },
    // Not started: no task checked yet.
    {
      ...change('not-started', [
        group('1. Work', task('1.1', false), task('1.2', false)),
      ]),
      lastModified: daysAgo(1),
    },
  ])
  // The busy time first. The next task is the first one left, in the order of the list. Under the cells,
  // the progress row starts with the busy time and the cost, a dot apart, as the change's row in the list does.
  assert.equal(
    await readDashboard(view, 'load-changes'),
    'Spent 1h 13m $5 Tasks 2/5 +3 Next 2.2 Proposal Specs Design Tasks 1h 13m · $5 2/5 · 40%'
  )
  // Its count in yellow, Orca's warning tone, while tasks are left, and then how many are, small and yellow
  // too, as in the lists' dashboards; its cost after its time, small and green.
  await openPage(view, 'load-changes')
  /** The texts of the dashboard's cell `cell` after its heading, as [their words, their tone, their size]. */
  const cellTexts = (cell: string) =>
    view
      .findAll({ type: 'Text' })
      .filter((item) => item.path.includes(`/change-page-dashboard-${cell}/`))
      .map((item) => [item.text, item.props.tone, item.props.size])
      .slice(1)
  const tasksTone = () => cellTexts('tasks').at(0)?.slice(0, 2)
  assert.deepEqual(cellTexts('tasks'), [
    ['2/5', 'warning', 'md'],
    ['+3', 'warning', 'xs'],
  ])
  assert.deepEqual(cellTexts('spent').at(-1), ['$5', 'success', 'xs'])
  // The time and cost at the left end of the row under the line, and the count at the right one.
  const progress = nodes(view).find(
    (node) => node.key === 'change-page-progress-load-changes'
  )
  const under = boxes(boxes(progress?.children).at(-1)?.children).at(-1)
  assert.deepEqual(
    [
      under?.props?.justify,
      view
        .findAll({ type: 'Text' })
        .filter((item) =>
          item.path.includes('/change-page-progress-load-changes/')
        )
        .slice(progressTitles(view, 'load-changes').length)
        .map((item) => item.text),
    ],
    ['between', ['1h 13m · $5', '2/5 · 40%']]
  )
  await view.press({ testId: 'change-page-back' })
  // With none left, or none at all, there is no next one, and the count isn't yellow.
  assert.equal(
    await readDashboard(view, 'tidy-up'),
    'Spent ~3d Tasks 2 Proposal Specs Design Tasks ~3d 2 · 100%'
  )
  await openPage(view, 'tidy-up')
  assert.deepEqual(tasksTone(), ['2', undefined])
  await view.press({ testId: 'change-page-back' })
  assert.equal(
    await readDashboard(view, 'just-created'),
    'Spent – Tasks 0 Proposal Specs Design Tasks'
  )
  // Before any task is checked, as the lists' dashboards count them: none of them, all left.
  assert.equal(
    await readDashboard(view, 'not-started'),
    'Spent – Tasks 0/2 +2 Next 1.1 Proposal Specs Design Tasks 0/2 · 0%'
  )
  await openPage(view, 'not-started')
  assert.deepEqual(tasksTone(), ['0/2', 'warning'])
  assert.deepEqual(cellTexts('tasks').at(1), ['+2', 'warning', 'xs'])
  await view.press({ testId: 'change-page-back' })
  await done(view)
})

test('lists no sessions between its cells and its progress line, while the footer lists the one that works on the change', async () => {
  const view = await mountPage({
    item: { ...worker(3), busyMs: 75 * 60_000, cost: 15.2 },
    chats: chatsAnswer([
      openChat('mine', { status: 'working', changes: ['add-data-worker'] }),
    ]),
  })
  const dashboard = nodes(view).find(
    ({ key }) => key === 'change-page-dashboard'
  )
  assert.deepEqual(
    boxes(dashboard?.children).map(({ key, props }) => key ?? props?.height),
    [
      'change-page-dashboard-cells',
      'change-page-dashboard-after-cells',
      'change-page-progress-add-data-worker',
      8,
    ]
  )
  assert.equal(footerRows(view)[0], 'Chat mine working')
  await done(view)
})

test('[MOm9q2eTbVvVOVgbAw0toW] [ZdjMbyyI9Wjrm6FJIOaGO7] [CjN9u5lLVhve57cM5F2Y7E] [AmCpRGNC6f7L45htRo6vKh] [HyGu70piZH4v1zN6qGUkHX] [fdVJbR2Vn7sjNEKVb0JM32] [p544dTXUvyQzLGz7wgxbBg] draws the dashboard 12px in, as a row of cells that each follow a line and show a small muted heading over a larger value, then the progress line', async () => {
  const name = '2026-12-17-show-actual-changes'
  const active = worker(3)
  const view = await mountWith(
    [active, change('no-tasks-yet'), change('other-schema', [], [])],
    [
      {
        ...archived(name, [group('1. Scan', task('1.1', true))]),
        artifacts: [],
      },
    ]
  )
  /** Checks the dashboard of the change keyed `key` on its page, and gives its cells' headings. */
  const checkDashboard = (key: string) => {
    const dashboard = nodes(view).find(
      (node) => node.key === 'change-page-dashboard'
    )
    const [cellsRow, ...below] = boxes(dashboard?.children)
    assert.deepEqual(
      below.pop()?.props,
      { height: 8, shrink: false },
      'it ends with space before the tabs, which a long page leaves alone'
    )
    // The cells and, 8px under them, the progress of a change with tasks or known artifacts, from the left edge.
    const none = key === 'other-schema'
    const [space, progress, ...rest] = none ? [] : below
    const progressKey = none ? undefined : `change-page-progress-${key}`
    assert.deepEqual(
      [dashboard?.props?.gap, progress?.key, rest],
      ['none', progressKey, []]
    )
    if (space) {
      assert.deepEqual(
        [space.key, space.props?.height, space.props?.shrink],
        ['change-page-dashboard-after-cells', 8, false]
      )
    } else assert.deepEqual(below, [], 'no space without a progress line')
    if (progress)
      assert.deepEqual(
        [boxes(progress.children).length, progress.props?.paddingY],
        [1, undefined]
      )
    // The row of cells starts 12px in, half the 24px buttons whose chevrons start the groups' rows: an
    // indent, then the cells and the lines before them, which fill the rest. 56px is the cells' two lines
    // of text, 40px, and their padding. Orca's vertical Separator needs its row to have a height.
    const [inset, row, ...more] = boxes(cellsRow?.children)
    assert.deepEqual(
      [
        cellsRow?.key,
        cellsRow?.props?.direction,
        inset?.props?.width,
        inset?.props?.shrink,
        more,
      ],
      ['change-page-dashboard-cells', 'row', 12, false, []]
    )
    assert.deepEqual(
      [
        row?.props?.direction,
        row?.props?.gap,
        row?.props?.height,
        row?.props?.grow,
        row?.props?.width,
      ],
      ['row', 'none', 56, true, 0]
    )
    // The cells, each after a vertical line, which comes 8px after the text of the cell before it, if
    // any, and 11px before the cell's own.
    const items = boxes(row?.children)
    const cells = items.filter((item) => boxes(item.children).length > 0)
    assert.deepEqual(
      items.map((item) =>
        item.type === 'Separator'
          ? ['|', item.props?.orientation]
          : cells.includes(item)
            ? 'cell'
            : [item.props?.width, item.props?.shrink]
      ),
      cells.flatMap((_, n) => [
        ...(n > 0 ? [[8, false]] : []),
        ['|', 'vertical'],
        [11, false],
        'cell',
      ])
    )
    for (const cell of cells) {
      // It starts from nothing and takes an equal share of the row, whatever its texts, which end in an
      // ellipsis once it is too narrow for them. They keep 8px from its top and bottom, as from the lines
      // beside it.
      assert.deepEqual(
        [
          cell.props?.grow,
          cell.props?.width,
          cell.props?.minWidth,
          cell.props?.shrink,
          cell.props?.paddingY,
          cell.props?.gap,
        ],
        [true, 0, 0, undefined, 'sm', 'none']
      )
      const [heading, value] = boxes(cell.children)
      const text = (line: TreeSnapshot | undefined) => [
        line?.type,
        line?.props?.size,
        line?.props?.muted ?? false,
        line?.props?.truncate,
      ]
      assert.deepEqual(text(heading), ['Text', 'xs', true, true])
      if (value?.type === 'Text') {
        assert.deepEqual(text(value), ['Text', 'md', false, true])
        continue
      }
      // With an addition, the value's line is a row: the value at its own width, which never shrinks,
      // then the addition at the right end, both on the line's bottom, the addition ending in an ellipsis
      // when the room left is too short. Its 12px text sits in a 16px line, as the value does, so the
      // bottoms that the row lines up put the two on one baseline.
      const [main, end] = boxes(value?.children)
      const line = boxes(end?.children)[0]
      assert.deepEqual(
        [
          [value?.props?.direction, value?.props?.align, value?.props?.gap],
          [main?.props?.shrink, main?.props?.grow],
          [
            end?.props?.grow,
            end?.props?.width,
            end?.props?.minWidth,
            end?.props?.justify,
          ],
          text(boxes(main?.children)[0]),
          text(line),
          text(boxes(line?.children)[0]),
        ],
        [
          ['row', 'end', 'xs'],
          [false, undefined],
          [true, 0, 0, 'end'],
          ['Text', 'md', false, true],
          ['Text', 'md', false, true],
          ['Text', 'xs', false, undefined],
        ]
      )
    }
    return cells.map((cell) => boxes(cell.children)[0]?.children?.[0])
  }
  await openPage(view, 'add-data-worker')
  assert.deepEqual(checkDashboard('add-data-worker'), [
    'Spent',
    'Tasks',
    'Next',
  ])
  await view.press({ testId: 'change-page-back' })
  await openPage(view, 'no-tasks-yet')
  assert.deepEqual(checkDashboard('no-tasks-yet'), ['Spent', 'Tasks'])
  await view.press({ testId: 'change-page-back' })
  await openPage(view, 'other-schema')
  assert.deepEqual(checkDashboard('other-schema'), ['Spent', 'Tasks'])
  await view.press({ testId: 'change-page-back' })
  await openArchived(view, name)
  assert.deepEqual(
    rootKeys(view),
    [
      'header',
      'change-page-dashboard',
      'change-page-tasks-header',
      'change-page-tasks-header-divider',
      `change-page-body-archive/${name}:tasks`,
    ],
    'with or without artifacts'
  )
  assert.deepEqual(checkDashboard(`archive/${name}`), [
    'Spent',
    'Archived',
    'Tasks',
  ])
  await done(view)
})

// change-page, "Progress line in parts", "Headers of a progress line's parts", "Colors of a progress line's parts", "Names of a progress line's parts" and
// "Change progress row"
test("[fdVJbR2Vn7sjNEKVb0JM32] [RJRtzgQjcYTxDLqJJuZUzn] [p544dTXUvyQzLGz7wgxbBg] [jhHcPolTP1SDfQUnaezkJQ] [Kc8dxnEs5BgpDZfgipx5Fv] [Kpmb3Vx3rIJWdoFSOcCXeP] [J3FsMniXpn8feZtFq8jNKz] [mvBbVYL2d57roTdjTDoDPc] [EbMSlGG0cFpBbWpjydPZyV] [qahIHYvBsKYhTntCXC80gn] [Osfm6dYUoLMIfHwuLBgpdt] [GXo6GBROpTXwp4UUltKFaG] [mbJnlFVg6CtltGiOVIGFu7] draws a change's progress as its proposal, specs, design and tasks, with the tasks' count and percent alone", async () => {
  const tasks = (checked: number, total: number) => [
    group(
      '1. Work',
      ...Array.from({ length: total }, (_, n) =>
        task(`1.${n + 1}`, n < checked)
      )
    ),
  ]
  const states = (
    specs: ArtifactStatus,
    design: ArtifactStatus,
    after: ArtifactStatus = 'blocked'
  ) => artifacts({ proposal: 'done', specs, design, tasks: after })
  const view = await mountWith([
    change('under-way', tasks(2, 11), states('skipped', 'done', 'done')),
    // Planned without specs and design, with nothing checked yet.
    change('to-do', tasks(0, 4), states('skipped', 'ready', 'done')),
    change('all-done', tasks(4, 4)),
    {
      ...change('planning', [], states('ready', 'done')),
      created: localDaysAgo(0),
    },
    // Its artifacts aren't known.
    change('other-schema', tasks(1, 3), []),
    change('other-schema-empty', [], []),
  ])
  /** The page's progress row: the titles over its parts, the names of the planning ones, what fills each part, its tasks' line as [width, name, percent], and its text. */
  const shown = async (name: string) => {
    await openPage(view, name)
    const row = progress(view, name)
    const parts = planningLines(view, name)
    const fills = progressFills(view, name)
    const titles = progressTitles(view, name)
    await view.press({ testId: 'change-page-back' })
    if (!row) return null
    const [line, words] = row
    const [width, [kind, label, , value]] = line as [unknown, unknown[]]
    return {
      titles,
      parts,
      fills,
      tasks: [width, ...(kind === 'empty' ? ['empty'] : [label, value])],
      words,
    }
  }
  assert.deepEqual(await shown('under-way'), {
    titles: ['Proposal', 'Specs', 'Design', 'Tasks'],
    parts: ['Proposal done', 'Specs skipped', 'Design done'],
    fills: ['accent', 'accent', 'accent', 'warning'],
    tasks: ['100%', '2 of 11 tasks done', 18],
    words: '2/11 · 18%',
  })
  assert.deepEqual(await shown('to-do'), {
    titles: ['Proposal', 'Specs', 'Design', 'Tasks'],
    parts: ['Proposal done', 'Specs skipped', 'Design skipped'],
    fills: ['accent', 'accent', 'accent', 'empty'],
    tasks: ['100%', 'empty'],
    words: '0/4 · 0%',
  })
  assert.deepEqual(await shown('all-done'), {
    titles: ['Proposal', 'Specs', 'Design', 'Tasks'],
    parts: ['Proposal done', 'Specs done', 'Design done'],
    fills: ['accent', 'accent', 'accent', 'accent'],
    tasks: ['100%', '4 of 4 tasks done', 100],
    words: '4 · 100%',
  })
  assert.deepEqual(await shown('planning'), {
    titles: ['Proposal', 'Specs', 'Design', 'Tasks'],
    parts: ['Proposal done', 'empty', 'Design done'],
    fills: ['accent', 'empty', 'accent', 'empty'],
    tasks: ['100%', 'empty'],
    words: '<1d',
  })
  // Its time stands at the left end under the line, with nothing at the right one.
  await openPage(view, 'planning')
  const row = nodes(view).find(
    ({ key }) => key === 'change-page-progress-planning'
  )
  const under = boxes(boxes(row?.children)[0]?.children).at(-1)
  assert.deepEqual(
    [under?.props?.justify, boxes(under?.children).map((it) => it.children)],
    ['between', [['<1d']]]
  )
  await view.press({ testId: 'change-page-back' })
  assert.deepEqual(await shown('other-schema'), {
    titles: [],
    parts: [],
    fills: ['warning'],
    tasks: ['100%', '1 of 3 tasks done', 33],
    words: '1/3 · 33%',
  })
  assert.equal(await shown('other-schema-empty'), null)
  await done(view)
})

/**
 * The page that shows, but for its header and the Sessions footer, as it is drawn, with each element and property as
 * `reviver` gives it (see `JSON.parse`): while that stays the same, nothing on the page moves.
 */
const pageWith = (
  view: TestPanel,
  reviver: Parameters<typeof JSON.parse>[1]
): unknown =>
  JSON.parse(
    JSON.stringify(
      boxes(nodes(view)[0]?.children).filter(
        ({ key }) => key !== 'header' && key !== 'sessions'
      )
    ),
    reviver
  )

// change-page, "Widths of a progress line's parts"

/** The widths of a line's four parts: the tasks', the last, at half of it with `wideTasks`, else all the same. */
const widths = (wideTasks: boolean) => [
  'equal',
  'equal',
  'equal',
  wideTasks ? 'half' : 'equal',
]

/** The artifacts of a change without tasks, with a file for each of `written`, its specs `skipped` or not. */
const written = (files: readonly string[], skipped = false) => {
  const state = (id: string) => (files.includes(id) ? 'done' : 'ready')
  return artifacts({
    proposal: state('proposal'),
    specs: skipped ? 'skipped' : state('specs'),
    design: state('design'),
    tasks: 'blocked',
  })
}

/** One group of 11 tasks, `checked` of them checked. */
const eleven = (checked: number) => [
  group(
    '1. Work',
    ...Array.from({ length: 11 }, (_, n) => task(`1.${n + 1}`, n < checked))
  ),
]

test("[tzWtn1EoxLo2NVhfuHRRZk] [5gC5RcJmWpXRhhKc9QgUMM] [mvBbVYL2d57roTdjTDoDPc] [pWiU8kIy1CswzoBCfsycPZ] [5xbsN9o3PYciyO3hLKLR83] [bDeJe6eyeTt9iS6bOpi1b2] gives the tasks half of a page's progress line while the change is on them, and every part one width before and after", async () => {
  const planned = ['proposal', 'specs', 'design']
  const cases = [
    { item: change('created', [], written([])), wide: false },
    { item: change('proposed', [], written(['proposal'])), wide: false },
    {
      item: change('design-first', [], written(['proposal', 'design'])),
      wide: false,
    },
    {
      item: change('no-specs', [], written(['proposal', 'design'], true)),
      wide: true,
    },
    { item: change('planned', [], written(planned)), wide: true },
    { item: change('to-do', eleven(0)), wide: true },
    { item: change('under-way', eleven(2)), wide: true },
    { item: change('all-done', eleven(11)), wide: false },
  ] as const
  const view = await mountWith([
    ...cases.map(({ item }) => item),
    change('other-schema', eleven(2), []),
  ])
  for (const { item, wide } of cases) {
    await openPage(view, item.name)
    assert.deepEqual(progressWidths(view, item.name), widths(wide), item.name)
    await view.press({ testId: 'change-page-back' })
  }
  // One unbroken line has no part to widen.
  await openPage(view, 'other-schema')
  assert.deepEqual(progressWidths(view, 'other-schema'), [])
  await done(view)
})

test('[hE4RCX6wTyWiVFHgIgUM09] [FJkqHu4IOlaAT5y9vpqbF5] widens the tasks once a reload finds the last artifact before them written, until every task is checked', async () => {
  const name = 'add-scan'
  const steps = [
    { item: change(name, [], written(['proposal', 'specs'])), wide: false },
    {
      item: change(name, [], written(['proposal', 'specs', 'design'])),
      wide: true,
    },
    { item: change(name, eleven(10)), wide: true },
    { item: change(name, eleven(11)), wide: false },
    // Unticked again.
    { item: change(name, eleven(10)), wide: true },
  ] as const
  const view = await mountWith([steps[0].item])
  await openPage(view, name)
  /** The page, whatever the widths of its line's parts and what fills them: only how tall each one is counts. */
  const page = () =>
    pageWith(view, (_, value) => {
      if (value?.props?.radius === 'full') return value.props.height
      return value === '50%' ? 0 : value
    })
  const before = page()
  for (const { item, wide } of steps) {
    await reload(view, [item])
    assert.deepEqual(progressWidths(view, name), widths(wide))
    // "Going on to the tasks": what is under the line stays where it is.
    if (item === steps[1].item) assert.deepEqual(page(), before)
  }
  await done(view)
})

// How the open chat on the change is doing, at the start of its progress row (see `progressStart`): change-page,
// "Session's status in the progress row", "Following a session's status" and "Change time".

/** What the page of the change `name` has under its progress line: the chat's mark, as `markIn` has it, and its texts. */
const underLine = (view: TestPanel, name: string) => {
  const key = `change-page-progress-${name}`
  const texts = view
    .findAll({ type: 'Text' })
    .filter(({ path }) => path.includes(`/${key}/`))
    .slice(progressTitles(view, name).length)
    .filter((item) => item.text !== '●')
  assert.ok(
    texts.every(({ props }) => props.muted),
    'all muted'
  )
  return [markIn(view, `${key}-mark`), ...texts.map((item) => item.text)]
}

/** A change named `name` with 2 of its 11 tasks done, and 1h 13m of busy time that cost $12.35. */
const underWay = (name: string): Change => ({
  ...change(name, [
    group(
      '1. Work',
      ...Array.from({ length: 11 }, (_, n) => task(`1.${n + 1}`, n < 2))
    ),
  ]),
  busyMs: 73 * 60_000,
  cost: 12.35,
})

test("[HdgZCWks3t85XnANVcnfU4] [5fGQ8eKRT0N9CcypvA5Hue] [OWTVtcv8Ryy7RcIMqbvLyt] [x5P2SD5fNBHgEC9iAUJZtl] [zR3SesnRSxeDnmFXuTjNPL] [tnu7cLG2ciR2xcWan0yVXq] [XU4uiSnHYCiBhCbGAVXsxL] starts a change's progress row with the status of the open chat on it, in place of its time and cost", async () => {
  const on = (id: string, status: ChatStatus) =>
    openChat(id, { status, changes: ['add-scan'] })
  for (const [chats, start] of [
    [[on('a', 'working')], ['pulse 9', 'working']],
    [[on('a', 'needs-you')], ['yellow', 'needs you']],
    [[on('a', 'idle')], ['gray', 'idle']],
    // The worker lists the most urgent first.
    [
      [on('b', 'needs-you'), on('a', 'working')],
      ['yellow', 'needs you'],
    ],
    // It worked on this one, and went on to another.
    [
      [openChat('a', { status: 'working', changes: ['second', 'add-scan'] })],
      [null, '1h 13m · $12'],
    ],
    // On no change: it explores, or no log names it.
    [[openChat('a', { status: 'working' })], [null, '1h 13m · $12']],
    [[], [null, '1h 13m · $12']],
  ] as const) {
    const view = await mountPage({
      item: underWay('add-scan'),
      chats: chatsAnswer([...chats]),
    })
    assert.deepEqual(underLine(view, 'add-scan'), [...start, '2/11 · 18%'])
    // The time and the cost are in the first cell, whatever starts the row.
    assert.match(
      text(view, 'change-page-dashboard') ?? '',
      /^Spent 1h 13m \$12 /
    )
    // The footer's own mark and words.
    const [first] = chats
    if (first?.changes[0] === 'add-scan') {
      assert.equal(start[0], markIn(view, `sessions-mark-${first.id}`))
      assert.ok(footerRows(view)[0]?.endsWith(start[1]), start[1])
      await view.press({ testId: 'sessions-toggle' })
      assert.deepEqual(
        underLine(view, 'add-scan'),
        [...start, '2/11 · 18%'],
        'with the footer collapsed too'
      )
    }
    // "A session on another change": the footer lists this one all the same, under the session.
    if (first?.changes[1] === 'add-scan')
      assert.deepEqual(footerRows(view), [
        'Chat a working',
        '• second 1/2',
        '• add-scan 2/11',
      ])
    await done(view)
  }
})

test("[e7PomskCOYEcX5JyYJD8h8] shows a chat's status under the line of a change without tasks, with nothing at the end, and none where there is no line", async () => {
  const chats = chatsAnswer([
    openChat('a', { status: 'working', changes: ['planning'] }),
  ])
  const planning = await mountPage({
    item: change(
      'planning',
      [],
      artifacts({
        proposal: 'done',
        specs: 'ready',
        design: 'ready',
        tasks: 'blocked',
      })
    ),
    chats,
  })
  assert.deepEqual(underLine(planning, 'planning'), ['pulse 9', 'working'])
  await done(planning)
  const unknown = await mountPage({ item: change('planning', [], []), chats })
  assert.equal(progress(unknown, 'planning'), null)
  assert.equal(markIn(unknown, 'change-page-progress-planning-mark'), null)
  await done(unknown)
})

test('[Q7U9yNoarxKPahN2IlnYUK] shows the status of the sample chats on the pages of the sample changes they are on', async () => {
  const view = await mountPanel()
  for (const [name, start] of [
    ['add-view-switcher', ['yellow', 'needs you']],
    ['add-data-worker', ['pulse 9', 'working']],
    ['show-change-time', [null, '13m · $6']],
  ] as const) {
    await openPage(view, name)
    assert.deepEqual(underLine(view, name).slice(0, 2), start)
    await view.press({ testId: 'change-page-back' })
  }
  await done(view)
})

test("[OWTVtcv8Ryy7RcIMqbvLyt] [zR3SesnRSxeDnmFXuTjNPL] [Ob8CAlIxr5TgivAbsHCLA8] [VrBlLoNOPIjrQ0s5j9Jnrw] [5iVFR3g30MVrFEP1QgTaDn] [xFV1LyRRMITIQyabX4kouF] [Kbyju9m7XU6Y5NnZH4GHkP] follows the chat on the change whose page shows, in step with the footer's mark, and gives the time back once none is on it", async () => {
  const count = '2/11 · 18%'
  const on = (status: ChatStatus) => [
    openChat('a', { status, changes: ['add-scan', 'tidy-up'] }),
  ]
  await withHeartbeats(async (step) => {
    let answer: () => ChatsAnswer = () => chatsAnswer(on('working'))
    const { view, draws } = await mountChats(() => answer(), {
      changes: [underWay('add-scan'), underWay('tidy-up')],
    })
    await openPage(view, 'add-scan')
    // One at a time, so a read that a beat starts lands before the next.
    const beat = async (seconds = 1) => {
      for (let i = 0; i < seconds; i++) {
        step()
        await view.settled()
      }
    }
    /** What is under the line, and how often the panel was drawn since. The mark is always the footer's own. */
    const now = () => {
      const [mark, ...words] = underLine(view, 'add-scan')
      if (mark !== null)
        assert.equal(mark, markIn(view, 'sessions-mark-a'), "the footer's")
      return [mark, ...words, draws()]
    }
    const become = async (
      status: ChatStatus,
      state: 'working' | 'waiting' | 'done'
    ) => {
      answer = () => chatsAnswer(on(status))
      await view.emit('agent.status.changed', agentEvent('a', state))
      draws()
    }
    // The first read of a minute sets "synced", which draws once.
    await beat(5)
    now()
    for (const look of ['pulse 9', 'pulse 6', 'pulse 9', 'pulse 6']) {
      await beat()
      assert.deepEqual(
        now(),
        [look, 'working', count, 1],
        'one draw a second, as for the footer alone'
      )
    }
    await become('needs-you', 'waiting')
    // It asked as its dot was small, so the next beat has the full one.
    for (const look of ['yellow', 'none', 'yellow']) {
      await beat()
      assert.deepEqual(
        now(),
        [look, 'needs you', count, 1],
        'one draw a second, as for the footer alone'
      )
    }
    await become('idle', 'done')
    assert.deepEqual(now(), ['gray', 'idle', count, 0])
    await beat(3)
    assert.deepEqual(now(), ['gray', 'idle', count, 0])

    // A read that fails leaves what the last one found.
    await become('working', 'working')
    answer = () => {
      throw new Error('no answer')
    }
    await beat(5)
    assert.match(text(view, 'sessions-failed') ?? '', /no answer/)
    assert.deepEqual(now().slice(0, 3), ['pulse 6', 'working', count])

    // It goes on to the other change, and comes back.
    answer = () =>
      chatsAnswer([
        openChat('a', { status: 'working', changes: ['tidy-up', 'add-scan'] }),
      ])
    await beat(5)
    assert.deepEqual(now().slice(0, 3), [null, '1h 13m · $12', count])
    answer = () => chatsAnswer(on('working'))
    await beat(5)
    assert.deepEqual(now().slice(0, 3), ['pulse 6', 'working', count])
    // Its terminal is closed.
    answer = () => chatsAnswer([], [earlierChat('a', 0, 'add-scan')])
    await beat(5)
    assert.deepEqual(now().slice(0, 3), [null, '1h 13m · $12', count])
    await done(view)
  })
})

// change-page, "Room for a session's status": "The status changes"
test("[Xiu9tEileKAD7TpXlts3h8] moves nothing on a change's page as the status under its progress line changes", async () => {
  await withHeartbeats(async () => {
    let status: ChatStatus = 'idle'
    const { view } = await mountChats(
      () => chatsAnswer([openChat('a', { status, changes: ['add-scan'] })]),
      { changes: [underWay('add-scan')] }
    )
    await openPage(view, 'add-scan')
    /** The page, whatever is in the mark's box and in the text after it, `word`: only how both are laid out counts. */
    const page = (word: string) =>
      pageWith(view, (_, value) =>
        value?.key === 'change-page-progress-add-scan-mark'
        || value?.children?.[0] === word
          ? value.props
          : value
      )
    const count = '2/11 · 18%'
    assert.deepEqual(underLine(view, 'add-scan'), ['gray', 'idle', count])
    const before = page('idle')
    for (const [next, state, mark, word] of [
      ['working', 'working', 'pulse 9', 'working'],
      ['needs-you', 'waiting', 'yellow', 'needs you'],
    ] as const) {
      status = next
      await view.emit('agent.status.changed', agentEvent('a', state))
      assert.deepEqual(underLine(view, 'add-scan'), [mark, word, count])
      assert.deepEqual(page(word), before)
    }
    await done(view)
  })
})

// The remembered page: a second mount with what the first persisted stands for the panel shown again
// after being hidden, which Orca unloads, and for Orca restarted (see `remount`).

test('[FTIbXeIOnpjunevqyFd4z7] shows the page again when the panel shows again, and goes back to the tab it was opened from', async () => {
  let view = await mountWith([worker(3), change('add-view-switcher')])
  await openPage(view, 'add-view-switcher')
  view = await remount(view)
  assert.equal(pageTitle(view), 'add-view-switcher')
  await view.press({ testId: 'change-page-back' })
  assert.deepEqual(rootKeys(view), [
    'header',
    'tabs-space',
    'tabs',
    'changes-dashboard',
    'changes-header-space',
    'changes-header',
    'changes-header-divider',
    'active-body',
  ])
  assert.deepEqual(
    [
      view.find({ testId: 'tab-active' })?.props.current,
      text(view, 'tab-active'),
    ],
    [true, 'Active']
  )
  await done(view)
})

test('[5c04palaj7z1t9MyR22f1w] shows the list when the panel shows again after the person went back from the page', async () => {
  let view = await mountWith([worker(3)])
  await openPage(view, 'add-data-worker')
  await view.press({ testId: 'change-page-back' })
  view = await remount(view)
  assert.equal(view.find({ testId: 'change-page-title' }), null)
  assert.ok(view.find({ testId: 'changes-row-add-data-worker' }))
  await done(view)
})
