// A change's page (src/widgets/changes/page-parts.tsx), opened from the Changes view of the mounted panel.

import type { TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, test } from 'orca/testing'
import {
  around,
  boxes,
  change,
  changeRow,
  detailKeys,
  detailsShown,
  done,
  goBack,
  group,
  guide,
  guideKeys,
  headerEntries,
  mountWith,
  nodes,
  openArchived,
  openPage,
  pageRows,
  pageTitle,
  pressArtifact,
  pressEntry,
  pressLog,
  reload,
  rootKeys,
  startOf,
  stripEnd,
  task,
  text,
  worker,
} from '../../testing'

/** What the header over a page's groups starts with, by key: the groups button, then what a full bar stands for. */
const headerStart = (view: TestPanel) => {
  const header = nodes(view).find(
    ({ key }) => key === 'change-page-tasks-header'
  )
  return boxes(boxes(header?.children)[0]?.children).map(({ key }) => key)
}

// Opening a change's page, its title row and its content.

test("[0pTvxpkSpIhHYwEI82lZPP] [HuDblWQcRhlLC6sXsIZcke] [OOk6FxPoxQdXeg1WVB2sOg] [zbNypbZxJmhbhY3cKRTkCm] shows a change's dashboard, strip and task groups on its page, the progress line and the artifacts pinned, without a divider after them", async () => {
  const view = await mountWith([worker(3)])
  await openPage(view, 'add-data-worker')
  const page = detailKeys(view, 'change-page')
  // The progress line, which ends the dashboard, the strip, then the groups.
  assert.deepEqual(page.slice(0, 3), [
    'progress-add-data-worker',
    'artifacts-add-data-worker',
    'group-add-data-worker:1',
  ])
  assert.equal(
    text(view, 'change-page-artifacts-add-data-worker'),
    'Tasks Log Artifacts'
  )
  assert.equal(
    text(view, 'change-page-progress-add-data-worker'),
    // A sample session is on the sample change of that name.
    'Proposal Specs Design Tasks working 3/6 · 50%'
  )
  assert.ok(page.includes('task-add-data-worker:2:1'), 'the current group open')
  assert.ok(
    !page.some(
      (key) =>
        key.startsWith('task-add-data-worker:1:')
        || key.startsWith('task-add-data-worker:3:')
    ),
    'the others collapsed'
  )
  // The progress line and the artifacts stay under the title; the rest scrolls, from the first group on.
  const inBody = (key: string) =>
    view
      .find({ testId: `change-page-${key}` })
      ?.path.includes('/change-page-body-')
  assert.deepEqual(
    [
      inBody('progress-add-data-worker'),
      inBody('artifacts-add-data-worker'),
      inBody('group-add-data-worker:1'),
    ],
    [false, false, true]
  )
  // The list ends a change's details with a divider; the page doesn't. Its only lines are the guides
  // of its open groups and the dividers that end them.
  assert.deepEqual(
    view
      .findAll({ type: 'Separator' })
      .filter(
        (item) =>
          item.path.includes('/change-page-body-')
          && item.props.orientation !== 'vertical'
      )
      .map((item) => item.path.includes('/change-page-end-add-data-worker:2/')),
    [true],
    "the open group's divider alone"
  )
  assert.ok(
    !nodes(view).some((node) => node.key === 'change-page-end-add-data-worker')
  )
  await done(view)
})

test("[4gjy0s8SvsuyP06pFk4FJN] [SjUrO5Uqn6TpQSEp5QOY88] [uwgoZ59uOdrxNrtd4A2xFv] [0wmjvIWawomR7dttxwDuHV] shows a change's time tree on its page under the Log row, in place of its groups, the dashboard as it was", async () => {
  // A sample change with a breakdown of its own (see `sampleTimings`), so nothing is read.
  const key = 'show-change-time'
  const view = await mountWith([
    {
      ...change(key, [group('1. Work', task('1.1', true), task('1.2', false))]),
      busyMs: 800_102,
    },
  ])
  await openPage(view, key)
  const progress = text(view, `change-page-progress-${key}`)
  const cells = 'Spent 13m Tasks 1/2 +1 Next 1.2'
  assert.equal(text(view, 'change-page-dashboard-cells'), cells)
  await pressEntry(view, key, 'log')
  const rows = nodes(view)
    .map((node) => node.key ?? '')
    .filter((nodeKey) =>
      new RegExp(
        `^change-page-(artifacts|log-row|progress|group|phase|wall)-${key}(:\\d|$)`
      ).test(nodeKey)
    )
  assert.deepEqual(rows, [
    `change-page-progress-${key}`,
    `change-page-artifacts-${key}`,
    `change-page-log-row-${key}`,
    ...[1, 2, 3, 4].map((n) => `change-page-phase-${key}:${n}`),
    `change-page-wall-${key}`,
  ])
  assert.equal(
    text(view, `change-page-progress-${key}`),
    progress,
    'the progress row as it was'
  )
  assert.equal(
    text(view, 'change-page-dashboard-cells'),
    cells,
    'and the cells over it'
  )
  // "Scrolling", in "Log row": the row stays in place under the strip, and the view under it moves.
  assert.deepEqual(
    ['artifacts', 'log-row', 'wall'].map((row) =>
      view
        .find({ testId: `change-page-${row}-${key}` })
        ?.path.includes('/change-page-body-')
    ),
    [false, false, true]
  )
  await done(view)
})

test("[E7nZ9COnb7ydcW2CgDc7bZ] [Tp8WLik5MC9bXwwXsr8P2o] [3wbdCzXtsmEl5LUDEDidl6] [8Mfd8o5GquAiMyE0rw0yqU] shows a change's Artifacts row on its page under the strip, from the left edge, in place over its view", async () => {
  // "Artifacts on the page", in change-page's "Change page content".
  const key = 'add-data-worker'
  const view = await mountWith([worker()])
  await openPage(view, key)
  await view.press({ testId: `change-page-artifact-${key}:artifacts` })
  // Its sample proposal, by section.
  const rows = nodes(view)
    .map((node) => node.key ?? '')
    .filter((nodeKey) =>
      new RegExp(
        `^change-page-(artifacts|artifact-row|section|group)-${key}(:\\d|$)`
      ).test(nodeKey)
    )
  assert.deepEqual(rows, [
    `change-page-artifacts-${key}`,
    `change-page-artifact-row-${key}`,
    ...[1, 2, 3, 4].map((n) => `change-page-section-${key}:${n}`),
  ])
  assert.equal(
    startOf(view, `change-page-artifact-row-${key}`),
    0,
    'from the left edge'
  )
  assert.equal(
    startOf(view, `change-page-section-chevron-${key}:1`),
    0,
    "as its proposal's sections"
  )
  const inBody = (testId: string) =>
    view.find({ testId })?.path.includes('/change-page-body-')
  assert.deepEqual(
    [
      inBody(`change-page-artifact-${key}:artifacts`),
      inBody(`change-page-artifact-choice-${key}:proposal`),
      inBody(`change-page-section-${key}:1`),
    ],
    [false, false, true],
    'the row stays in place under the strip, and the view under it scrolls'
  )
  await done(view)
})

test("[AmCpRGNC6f7L45htRo6vKh] [5NgpXXpoYnKjm4PN5oCkEi] starts a change's strip, progress line and groups at its page's left edge", async () => {
  const view = await mountWith([worker(3), change('add-view-switcher')])
  await openPage(view, 'add-data-worker')
  await view.press({ testId: 'change-page-expander-add-data-worker:2:1' })
  // Where each row starts (see `startOf`): the tasks under the group titles, which follow the chevrons.
  assert.deepEqual(
    ['artifacts', 'progress', 'group', 'task'].map((row) =>
      startOf(
        view,
        `change-page-${row}-add-data-worker${{ group: ':1', task: ':2:1' }[row] ?? ''}`
      )
    ),
    [0, 0, 0, 23]
  )
  // A task's full text sits in its row, after its mark.
  assert.ok(
    view
      .find({ testId: 'change-page-task-details-add-data-worker:2:1' })
      ?.path.includes('/change-page-task-add-data-worker:2:1/')
  )
  await goBack(view)
  await openPage(view, 'add-view-switcher')
  assert.equal(
    startOf(view, 'change-page-no-tasks-add-view-switcher'),
    24,
    '"No tasks yet." where a group title would start'
  )
  await done(view)
})

// change-page, "Fixed title row and artifacts", and "Scrolling" of its "Log row"
test('[tkqOrMFY5WG2wLjCg8BInu] [0pTvxpkSpIhHYwEI82lZPP] [L5Bx0NAhD5hpusWxY3edgk] [d7NuetcOGQucs7gPGuMVch] [0wmjvIWawomR7dttxwDuHV] keeps the rows over a view in place, 8px from each other and from the view, which scrolls alone', async () => {
  const name = 'add-data-worker'
  const logged = { ...worker(), busyMs: 60_000 }
  const view = await mountWith(
    [logged],
    [{ ...logged, name: `2026-12-17-${name}`, archived: true }]
  )
  for (const key of [name, `archive/2026-12-17-${name}`]) {
    if (key === name) await openPage(view, key)
    else await openArchived(view, `2026-12-17-${name}`)
    /** The panel's rows between the dashboard and the body, without the change's key: none of them is in the view. */
    const shown = () => {
      const [root] = nodes(view)
      assert.deepEqual([root?.type, root?.props?.gap], ['Box', 'sm'])
      const body = nodes(view).find(
        (node) => node.key === rootKeys(view).at(-1)
      )
      assert.equal(body?.props?.scroll, 'y')
      const rows = rootKeys(view)
      assert.deepEqual(rows.slice(0, 2), ['header', 'change-page-dashboard'])
      assert.ok(rows.at(-1)?.startsWith(`change-page-body-${key}:`))
      const [first] = pageRows(view)
      assert.ok(first?.key && !rows.includes(first.key), 'the view starts')
      return rows
        .slice(2, -1)
        .map((row) => row?.replace('change-page-', '').replace(`-${key}`, ''))
    }
    assert.deepEqual(shown(), [
      'artifacts',
      'tasks-header',
      'tasks-header-divider',
    ])
    await pressEntry(view, key, 'log')
    assert.deepEqual(shown(), ['artifacts', 'log-row'])
    await pressLog(view, key, 'events')
    assert.deepEqual(shown(), ['artifacts', 'log-row'])
    await pressEntry(view, key, 'artifacts')
    for (const artifact of ['proposal', 'specs', 'design']) {
      await pressArtifact(view, key, artifact)
      assert.deepEqual(shown(), ['artifacts', 'artifact-row'])
    }
    await goBack(view)
  }
  await done(view)
})

// change-page, "A view opens at its top". Orca keeps how far a box is scrolled by its key.
test("[Oun3Otlz1t3kzMcVM11Pt8] [Q1PjcYA4TGWPkolSEAcInj] [QrD5T6Uq6dKTN7QZY3U3pA] gives each view of a change's page a scrolling body of its own, which a press in it and a reload keep", async () => {
  const name = 'add-data-worker'
  const logged = { ...worker(3), busyMs: 60_000 }
  const view = await mountWith([logged])
  await openPage(view, name)
  /** The keys of what scrolls but the Sessions footer's rows. */
  const scrolling = () =>
    nodes(view)
      .filter(({ props }) => props?.scroll === 'y')
      .map(({ key }) => key)
      .filter((key) => key !== 'sessions-rows')
  const body = (shown: string) => [`change-page-body-${name}:${shown}`]
  assert.deepEqual(scrolling(), body('tasks'))
  await view.press({ testId: `change-page-chevron-${name}:1` })
  await reload(view, [{ ...worker(4), busyMs: 90_000 }])
  assert.deepEqual(scrolling(), body('tasks'), 'the same body')
  await pressEntry(view, name, 'log')
  assert.deepEqual(scrolling(), body('spent'))
  await pressLog(view, name, 'events')
  assert.deepEqual(scrolling(), body('events'))
  await pressEntry(view, name, 'artifacts')
  for (const artifact of ['proposal', 'specs', 'design']) {
    await pressArtifact(view, name, artifact)
    assert.deepEqual(scrolling(), body(artifact))
  }
  await pressEntry(view, name, 'tasks')
  assert.deepEqual(scrolling(), body('tasks'))
  await done(view)
})

test('[ZNYFrTn3SaC3oxqJqyqCPc] shortens a long name in the title row', async () => {
  const long =
    'add-a-change-whose-name-is-far-too-long-for-the-sidebar-to-show-in-full'
  const view = await mountWith([
    change(long, [group('1. Work', task('1.1', false))]),
  ])
  await openPage(view, long)
  // The name's box, after the back button in the box they share at the row's start.
  const row = nodes(view).find((node) => node.key === 'change-page-title')
  const nameBox = boxes(boxes(row?.children)[0]?.children)[1]
  assert.deepEqual(
    [nameBox?.type, nameBox?.props?.grow, nameBox?.props?.width],
    ['Box', true, 0],
    'it takes what room is left'
  )
  const name = boxes(boxes(nameBox?.children)[0]?.children)[0]
  assert.deepEqual(
    [name?.type, name?.props?.size, name?.props?.weight, name?.props?.truncate],
    ['Text', 'md', 'medium', true],
    'and ends in an ellipsis'
  )
  await done(view)
})

// Every change has a page, one without tasks too.

test('[li8cVLhkdtTYIkHX417FYZ] [4UMNnnfOOBDiSbhMU4BkBS] opens the page of a change without tasks, with its artifact strip and "No tasks yet."', async () => {
  const view = await mountWith([change('add-view-switcher')])
  await openPage(view, 'add-view-switcher')
  assert.equal(pageTitle(view), 'add-view-switcher')
  assert.deepEqual(detailKeys(view, 'change-page'), [
    'progress-add-view-switcher',
    'artifacts-add-view-switcher',
    'no-tasks-add-view-switcher',
  ])
  assert.equal(
    text(view, 'change-page-no-tasks-add-view-switcher'),
    'No tasks yet.'
  )
  await done(view)
})

test('[1S2JH4KPYl9vVpTCjCf3vS] [JCDRk0JSP5C510AKTDA4ub] [9ICMSCCTtQY4XL9usideTg] [iwIS3PAGn2Xu39KKIDBbyG] opens the page of a change without artifacts with no strip under the dashboard', async () => {
  const research = change('try-research', [
    group('Tasks', task('1', true), task('2', false), task('3', false)),
  ])
  const view = await mountWith([
    { ...research, artifacts: [] },
    { ...change('try-notes'), artifacts: [] },
  ])
  await openPage(view, 'try-research')
  assert.deepEqual(rootKeys(view), [
    'header',
    'change-page-dashboard',
    'change-page-tasks-header',
    'change-page-tasks-header-divider',
    'change-page-body-try-research:tasks',
  ])
  assert.deepEqual(detailKeys(view, 'change-page').slice(0, 2), [
    'progress-try-research',
    'group-try-research:1',
  ])
  assert.equal(text(view, 'change-page-progress-try-research'), '1/3 · 33%')
  // Its groups button starts the header under the dashboard, and the title row ends with the name.
  const titleRow = () =>
    boxes(
      nodes(view).find((node) => node.key === 'change-page-title')?.children
    ).map((child) => child.key ?? child.type)
  assert.deepEqual(titleRow(), ['Box'])
  assert.deepEqual(headerStart(view), [
    'change-page-groups-try-research',
    'change-page-tasks-header-caption',
  ])
  await view.press({ testId: 'change-page-back' })
  await openPage(view, 'try-notes')
  assert.deepEqual(rootKeys(view), [
    'header',
    'change-page-dashboard',
    'change-page-body-try-notes:tasks',
  ])
  assert.deepEqual(detailKeys(view, 'change-page'), ['no-tasks-try-notes'])
  assert.deepEqual(titleRow(), ['Box'], 'no groups, so no button')
  await done(view)
})

/** The ancestors of the node keyed `key`, from the root down, or [] if it isn't drawn. */
function ancestors(view: TestPanel, key: string): TreeSnapshot[] {
  const walk = (
    node: TreeSnapshot,
    above: TreeSnapshot[]
  ): TreeSnapshot[] | null => {
    if (node.key === key) return above
    for (const child of boxes(node.children)) {
      const found = walk(child, [...above, node])
      if (found) return found
    }
    return null
  }
  const root = nodes(view)[0]
  return (root && walk(root, [])) ?? []
}

// The back button, and going back to the Changes view.

test('[FCHk4ZjR7WMlqEcgYRQVOU] [VttcxpKcLuk350mgHkt9lt] [Lt6iItdB7jrUEPqVdFw97N] starts the title row with a 24px "×" back button, the name right after it in 16px text, lined up with the list\'s', async () => {
  const view = await mountWith([worker(3)])
  /** A row's start as [its gap, its first two children's types, the first one's size]. */
  const start = (row: TreeSnapshot | undefined) => {
    const children = boxes(row?.children).slice(0, 2)
    return [
      row?.props?.gap,
      children.map((child) => child.type),
      children[0]?.props?.size,
    ]
  }
  /** The padding on the way down to the node keyed `key`, leaving out boxes without any. */
  const padding = (key: string) => {
    const above = ancestors(view, key)
    assert.ok(above.length > 0, `${key} is drawn`)
    return above.flatMap((node) =>
      [node.props?.padding, node.props?.paddingX].filter(
        (value) => value !== undefined && value !== 'none'
      )
    )
  }
  const listRow = start(changeRow(view, 'add-data-worker'))
  const listPadding = padding('changes-row-add-data-worker')
  await openPage(view, 'add-data-worker')
  const title = nodes(view).find((node) => node.key === 'change-page-title')
  const titleRow = boxes(title?.children)

  const back = view.find({ testId: 'change-page-back' })
  assert.deepEqual(
    [
      back?.type,
      back?.props.icon,
      back?.label,
      back?.props.tooltip,
      back?.props.size,
      back?.props.variant,
    ],
    ['IconButton', 'close', 'Back to Changes', 'Back', 'xs', 'ghost']
  )
  // At the left edge, a box that grows from zero width, holding the back button, an `xs` icon button,
  // 24px and ghost, as the header's are, and right after it, with no gap, the name in `md` text,
  // 16px, in a box that grows from zero width too, on one line: the name shortened in a box that
  // may shrink to nothing. Nothing follows: an active change has no badge, and the
  // groups button starts the header over the groups. Under that row, a muted 12px line of facts
  // about the change, which starts as far in as the name.
  assert.deepEqual(
    titleRow.map((child) => child.type),
    ['Box']
  )
  const [backAndName] = titleRow
  assert.deepEqual(
    [
      title?.props?.align,
      backAndName?.props?.grow,
      backAndName?.props?.width,
      backAndName?.props?.align,
    ],
    ['start', true, 0, 'start']
  )
  const [backButton, nameBox] = boxes(backAndName?.children)
  assert.deepEqual(
    [backAndName?.props?.gap, backButton?.key],
    ['none', 'change-page-back'],
    'the name right after the back button'
  )
  assert.deepEqual([nameBox?.props?.grow, nameBox?.props?.width], [true, 0])
  assert.deepEqual(
    [nameBox?.props?.direction, nameBox?.props?.align, nameBox?.props?.gap],
    ['row', 'center', 'sm']
  )
  const [space, descriptionBox, end] = boxes(
    nodes(view).find((node) => node.key === 'change-page-under')?.children
  )
  assert.deepEqual([space?.props?.width, space?.props?.shrink], [24, false])
  assert.deepEqual(
    [end?.props?.width, end?.props?.shrink],
    [12, false],
    'half a button before the right edge'
  )
  const description = boxes(descriptionBox?.children)[0]
  assert.deepEqual(
    [
      descriptionBox?.key,
      description?.type,
      description?.props?.size,
      description?.props?.muted,
    ],
    ['change-page-description', 'Text', 'xs', true]
  )
  assert.match(
    text(view, 'change-page-description') ?? '',
    /^4\/4 artifacts · loaded \d{2}:\d{2}$/
  )
  const [nameText, ...afterName] = boxes(nameBox?.children)
  assert.deepEqual(afterName, [])
  const name = boxes(nameText?.children)[0]
  assert.deepEqual(
    [
      nameText?.props?.grow,
      nameText?.props?.minWidth,
      name?.type,
      name?.props?.size,
      name?.props?.truncate,
    ],
    [undefined, 0, 'Text', 'md', true]
  )
  assert.equal(view.find({ testId: 'change-page-badge' }), null)
  // So the name starts 24px in, as the list's names do: in both rows an `xs` icon button comes
  // first, with no gap before the name's box, and no box on the way down pads them from the left edge.
  assert.deepEqual(start(backAndName), ['none', ['IconButton', 'Box'], 'xs'])
  assert.deepEqual(
    start(backAndName),
    listRow,
    "as in the change's row in the list"
  )
  assert.deepEqual([padding('change-page-title'), listPadding], [[], []])
  assert.equal(
    view
      .findAll({ type: 'Separator' })
      .filter((item) => item.path.includes('/change-page-title/')).length,
    0,
    'no divider'
  )
  const about = view.find({ testId: 'about-button' })
  assert.deepEqual(
    [back?.props.size, back?.props.variant],
    [about?.props.size, about?.props.variant],
    "as the header's buttons"
  )
  // The title row is no part of what scrolls: it stays put above the page's body.
  assert.deepEqual(
    ancestors(view, 'change-page-title').filter(
      (node) => node.props?.scroll !== undefined
    ),
    []
  )
  assert.ok(
    view.find({ testId: 'change-page-title' })
      && !view
        .find({ testId: 'change-page-title' })
        ?.path.includes('/change-page-body-')
  )
  await done(view)
})

// change-page, "Expanding the change's groups"
test('[OggSIEydSGiKv8VAfeqjG4] [H4xg7TrHBeOv07qL6uATeB] [vNWejLcBJOgCoXk5FVt3lv] [av8RBYN7fbwXUqQHXl3cIg] [X5e5tUgXFNV2kIzH5GZaM1] [iX96bPMvQEnc7eAMGboMNv] steps the groups from the header over them: collapsed, then the first incomplete one open, then all open, then collapsed', async () => {
  const view = await mountWith([
    worker(3),
    change('add-view-switcher'),
    change('all-done', [
      group('1. One', task('1.1', true)),
      group('2. Two', task('2.1', true)),
    ]),
    change('one-group', [group('1. One', task('1.1', false))]),
  ])
  const toggle = (name: string) =>
    view.find({ testId: `change-page-groups-${name}` })
  /** The button as [its icon, its name, its tooltip]. */
  const describe = (name = 'add-data-worker') => [
    toggle(name)?.props.icon,
    toggle(name)?.label,
    toggle(name)?.props.tooltip,
  ]
  const press = (name = 'add-data-worker') =>
    view.press({ testId: `change-page-groups-${name}` })
  /** The groups of `name` showing their tasks, by number. */
  const open = (name = 'add-data-worker') => [
    ...new Set(
      detailKeys(view, 'change-page')
        .filter((key) => key.startsWith(`task-${name}:`))
        .map((key) => key.split(':')[1])
    ),
  ]
  const expandFirst = [
    'expand',
    'Expand the first incomplete group',
    'Expand first incomplete',
  ]
  const expandAll = ['expand', 'Expand all groups', 'Expand all']
  const collapseAll = ['collapse', 'Collapse all groups', 'Collapse all']

  // Group 1 is finished, 2 is the first incomplete one, and 3 is still to do too. The page opens
  // with only group 2 open: the middle mode.
  await openPage(view, 'add-data-worker')
  assert.deepEqual([open(), describe()], [['2'], expandAll])
  // "At the end of the artifacts": nothing comes after "Artifacts" in the strip, and the groups button comes first in
  // the header under it: an `xs` ghost icon button, 24px.
  const strip = 'change-page-artifacts-add-data-worker'
  assert.deepEqual(stripEnd(view, strip)[2], [])
  assert.equal(headerStart(view)[0], 'change-page-groups-add-data-worker')
  assert.deepEqual(
    [
      toggle('add-data-worker')?.props.size,
      toggle('add-data-worker')?.props.variant,
    ],
    ['xs', 'ghost']
  )
  await press()
  assert.deepEqual(
    [open(), describe()],
    [['1', '2', '3'], collapseAll],
    'every group open'
  )
  await press()
  assert.deepEqual(
    [open(), describe()],
    [[], expandFirst],
    'every group collapsed'
  )
  await press()
  assert.deepEqual(
    [open(), describe()],
    [['2'], expandAll],
    'only the first incomplete group open'
  )

  // The mode follows the chevrons: with the first incomplete group collapsed, the button opens it
  // and collapses the rest; with it open, it opens them all.
  await press()
  await press()
  await view.press({ testId: 'change-page-chevron-add-data-worker:1' })
  await view.press({ testId: 'change-page-chevron-add-data-worker:3' })
  assert.deepEqual(
    describe(),
    expandFirst,
    'the first incomplete group is still collapsed'
  )
  await press()
  assert.deepEqual(open(), ['2'], 'the others close')
  await view.press({ testId: 'change-page-chevron-add-data-worker:3' })
  assert.deepEqual(describe(), expandAll)
  await view.press({ testId: 'change-page-chevron-add-data-worker:1' })
  assert.deepEqual(describe(), collapseAll, 'every group open by hand')

  // The page shows the groups as the button left them when it opens again.
  await press()
  await view.press({ testId: 'change-page-back' })
  await openPage(view, 'add-data-worker')
  assert.deepEqual(open(), [])
  await view.press({ testId: 'change-page-back' })

  // With every task checked, no group is incomplete: from collapsed, all open, then collapsed.
  await openPage(view, 'all-done')
  assert.deepEqual(
    [open('all-done'), describe('all-done')],
    [[], expandAll],
    'none starts open'
  )
  await press('all-done')
  assert.deepEqual(
    [open('all-done'), describe('all-done')],
    [['1', '2'], collapseAll]
  )
  await press('all-done')
  assert.deepEqual(open('all-done'), [])
  await view.press({ testId: 'change-page-back' })

  // With one group, opening the first incomplete one opens them all.
  await openPage(view, 'one-group')
  assert.deepEqual(
    [open('one-group'), describe('one-group')],
    [['1'], collapseAll]
  )
  await press('one-group')
  assert.deepEqual([open('one-group'), describe('one-group')], [[], expandAll])
  await press('one-group')
  assert.deepEqual(open('one-group'), ['1'])
  await view.press({ testId: 'change-page-back' })

  // "No groups": a change without groups has no groups button, and no header to hold one. The title row holds only the
  // back button and the name.
  await openPage(view, 'add-view-switcher')
  assert.equal(toggle('add-view-switcher'), null)
  assert.equal(headerEntries(view, 'tasks'), null)
  const row = boxes(
    nodes(view).find((node) => node.key === 'change-page-title')?.children
  )
  assert.deepEqual(
    row.map((child) => child.type),
    ['Box']
  )
  assert.deepEqual(
    boxes(row[0]?.children).map((child) => child.key ?? child.type),
    ['change-page-back', 'Box']
  )
  await done(view)
})

test('[m5Stkm78F6BkdVeNLLTzMc] goes back to the Changes view with its details as they were', async () => {
  const view = await mountWith([
    worker(3),
    change('update-readme', [group('1. Docs', task('1.1', false))]),
  ])
  // The first incomplete change's details show from the start: the person hides them, shows the
  // other change's and opens it.
  await view.press({ testId: 'changes-details-add-data-worker' })
  await view.press({ testId: 'changes-details-update-readme' })
  await view.press({ testId: 'changes-open-update-readme' })

  await view.press({ testId: 'change-page-back' })
  assert.deepEqual(
    rootKeys(view),
    [
      'header',
      'tabs-space',
      'tabs',
      'changes-dashboard',
      'changes-header-space',
      'changes-header',
      'changes-header-divider',
      'active-body',
    ],
    "the header, the tabs, the dashboard, the list's header and the list are back"
  )
  assert.ok(
    detailsShown(view, 'update-readme'),
    'the opened change still shows its details'
  )
  assert.ok(
    !detailsShown(view, 'add-data-worker'),
    'and the change whose details the person hid still hides them'
  )
  await done(view)
})

// The guides on a change's page (see `treeNode`), one test for each scenario of the change-page spec's
// "Guides on a change's page".

test("[dL8997avfFc94p7JpB1LK6] [pQDTUXzUDM2dChkh0AmWSk] [OOk6FxPoxQdXeg1WVB2sOg] guides on a change's page, an open group: a line under its chevron, in the dashboard's first line's column", async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  // Group 2 holds the first unchecked task, so it is open. The groups' chevrons start at the left
  // edge, so its line is 12px in, under the middle of its chevron, as the dashboard's first line is.
  assert.deepEqual(guide(view, 'change-page', 'add-data-worker:2'), [
    12,
    [
      'change-page-task-add-data-worker:2:1',
      'change-page-task-add-data-worker:2:2',
      'change-page-end-add-data-worker:2',
    ],
  ])
  assert.deepEqual(around(view, 'change-page-children-add-data-worker:2'), [
    'change-page-group-add-data-worker:2',
    'change-page-end-space-add-data-worker:2',
  ])
  const first =
    nodes(view).find((node) =>
      node.key?.startsWith('change-page-dashboard-line-')
    )?.key ?? ''
  assert.equal(startOf(view, first), 12, "the dashboard's first line")
  // Its tasks' marks start right of the line, their boxes 1px before the group's title, after its
  // 24px chevron, so each circle's left edge lines up with the title's first letter.
  const title = startOf(view, 'change-page-chevron-add-data-worker:2') + 24
  assert.deepEqual(
    ['2:1', '2:2'].map((at) =>
      startOf(view, `change-page-task-add-data-worker:${at}`)
    ),
    [title - 1, title - 1]
  )
  assert.ok(title - 1 >= 12 + 1, 'right of the line')
  await done(view)
})

test("[rqSZBs6deNPiWfjuce0sqL] [zbNypbZxJmhbhY3cKRTkCm] guides on a change's page, beside the groups: no line beside the groups' rows, only along the open one's tasks", async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  // Three groups, only the second open: its guide is the only one, beside its tasks alone, and no
  // group's row is beside a guide.
  assert.deepEqual(guideKeys(view), ['change-page-guide-add-data-worker:2'])
  assert.deepEqual(guide(view, 'change-page', 'add-data-worker:2')?.[1], [
    'change-page-task-add-data-worker:2:1',
    'change-page-task-add-data-worker:2:2',
    'change-page-end-add-data-worker:2',
  ])
  assert.deepEqual(
    [1, 2, 3].map((n) =>
      view
        .find({ testId: `change-page-group-add-data-worker:${n}` })
        ?.path.includes('-children-')
    ),
    [false, false, false]
  )
  // The page draws no divider after the groups, so the last one, open, ends with its own.
  await view.press({ testId: 'change-page-chevron-add-data-worker:3' })
  assert.deepEqual(
    guide(view, 'change-page', 'add-data-worker:3')?.[1].at(-1),
    'change-page-end-add-data-worker:3'
  )
  await done(view)
})

test("[5huhHxDYTZzmnwOiHlciC1] guides on a change's page, every group collapsed: no line under any group's chevron", async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  await view.press({ testId: 'change-page-chevron-add-data-worker:2' })
  assert.deepEqual(guideKeys(view), [])
  assert.equal(
    view
      .findAll({ type: 'Separator' })
      .filter((item) => item.path.includes('/change-page-body-')).length,
    0,
    'no line in the body'
  )
  await done(view)
})

test("[sFETWNXmbOxt7EWPRIRoqc] guides on a change's page, a task's details: the group's line runs past them, and none runs under the task's expander", async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  await view.press({ testId: 'change-page-expander-add-data-worker:2:1' })
  assert.deepEqual(guide(view, 'change-page', 'add-data-worker:2')?.[1], [
    'change-page-task-add-data-worker:2:1',
    'change-page-task-add-data-worker:2:2',
    'change-page-end-add-data-worker:2',
  ])
  assert.ok(
    view
      .find({ testId: 'change-page-task-details-add-data-worker:2:1' })
      ?.path.includes('/change-page-children-add-data-worker:2/'),
    "the first task's full text is in its row, beside the group's line"
  )
  assert.deepEqual(
    guideKeys(view),
    ['change-page-guide-add-data-worker:2'],
    "the group's alone"
  )
  await done(view)
})
