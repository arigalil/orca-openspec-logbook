// The layouts the pages show in (src/app/layouts.tsx), in the mounted panel: the tabs under the header, and
// the header on a change's page.

import type { TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import { sampleArchivedChanges } from '../entities/change'
import type { Change } from '../shared/openspec'
import {
  archived,
  boxes,
  change,
  changeRequests,
  done,
  emptyState,
  goBack,
  group,
  listed,
  look,
  mountPanel,
  mountWith,
  nodes,
  openArchived,
  openGallery,
  openPage,
  pageTitle,
  pressEntry,
  reload,
  rootKeys,
  sampleActive,
  showTab,
  sixArchived,
  stripParts,
  tabs,
  tabsOn,
  task,
  text,
  worker,
} from '../testing'

/** The texts of the tabs' names, in order. */
const tabNames = (view: TestPanel) =>
  view.findAll({ type: 'Text' }).filter((item) => item.path.includes('/tabs/'))

test('[6rasmVGIzuzUwZ7ypPooK3] [l0eb92nKTIJP7fpOTbTjIO] [XSqhntwAc2dO9iGPoJUI7J] [tUwyvME30rQOeDf1tIHeJ1] shows the active changes, the archived ones or the specs, one at a time, from the tabs under the title', async () => {
  const readme = change('update-readme', [group('1. Docs', task('1.1', false))])
  const view = await mountWith([worker(), readme], sixArchived().slice(0, 2))
  const active = ['add-data-worker', 'update-readme']
  assert.deepEqual(
    [listed(view), tabs(view)],
    [active, tabsOn('active')],
    'the active ones until a press'
  )
  await showTab(view, 'archived')
  assert.deepEqual(
    [listed(view), tabs(view)],
    [['archive/2026-12-17-f', 'archive/2026-12-16-d'], tabsOn('archived')]
  )
  // Nothing reads the specs yet: a placeholder says so, without a button to another tab.
  await showTab(view, 'specs')
  assert.deepEqual([listed(view), tabs(view)], [[], tabsOn('specs')])
  // The name of the tab that shows is bold, and only the others' are muted.
  assert.deepEqual(
    tabNames(view).map((name) => [
      name.text,
      name.props.weight ?? 'regular',
      name.props.muted ?? false,
    ]),
    [
      ['Active', 'regular', true],
      ['Archived', 'regular', true],
      ['Specs', 'semibold', false],
    ]
  )
  assert.deepEqual(emptyState(view), [
    'file-text',
    'Nothing to show yet',
    'Specs will show up here.',
    undefined,
  ])
  await showTab(view, 'active')
  assert.deepEqual(
    [listed(view), emptyState(view), tabs(view)],
    [active, null, tabsOn('active')]
  )
  await done(view)
})

// "Press on the selected tab"
test('[spikcNwZhV4MOPSDMOjaE3] changes nothing on a press on the tab that shows', async () => {
  const tidyUp = change('tidy-up', [group('1. Work', task('1.1', true))])
  const view = await mountWith(
    [worker(), tidyUp, change('add-view-switcher')],
    sixArchived()
  )
  for (const tab of ['active', 'archived', 'specs'] as const) {
    await showTab(view, tab)
    // The same body, by its key, keeps how far it is scrolled.
    const shown = () => [tabs(view), rootKeys(view), listed(view)]
    const before = shown()
    assert.deepEqual(before[0], tabsOn(tab))
    const asked = changeRequests(view.host).length
    await showTab(view, tab)
    assert.deepEqual(shown(), before, tab)
    assert.equal(changeRequests(view.host).length, asked, 'nor reads anything')
  }
  await done(view)
})

test("[l0eb92nKTIJP7fpOTbTjIO] [tUwyvME30rQOeDf1tIHeJ1] [q3rdaTvn25d8KsOSWmxwFL] draws the tabs as it draws a change's artifacts, under the header, with as much room over them", async () => {
  // With a timing log, so the change's Spent is enabled, as the panel's own tabs are.
  const view = await mountWith([{ ...worker(), busyMs: 60_000 }])
  const node = (key: string) => nodes(view).find((item) => item.key === key)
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
  // The empty row has the rows' 8px on both sides: 16px, as a change's dashboard leaves over its artifacts with the 8px
  // it ends with.
  assert.deepEqual(
    [nodes(view)[0]?.props?.gap, node('tabs-space')?.props],
    ['sm', { height: 0, shrink: false }]
  )
  /**
   * A tab's look, but for its largest width, its share of the row, which depends on how many tabs there are,
   * and whether it shrinks, which depends on whether its name is the longest (see below).
   */
  const tabLook = (tab: TreeSnapshot) => {
    const { maxWidth, shrink, ...props } = tab.props ?? {}
    return look({ ...tab, props })
  }
  /**
   * A strip of tabs: its layout and that of its tabs' row, then the width of its buttons' box, then each tab's look.
   */
  const strip = (key: string) => {
    const [row, end] = boxes(node(key)?.children)
    return {
      layout: [node(key)?.props, row?.props],
      endWidth: end?.props?.width,
      tabs: boxes(row?.children).map(tabLook),
    }
  }
  const own = strip('tabs')
  // The longest name, Archived, is shortened first, until the others take more than a third of the row.
  assert.deepEqual(
    boxes(boxes(node('tabs')?.children)[0]?.children).map((tab) => [
      tab.props?.shrink,
      tab.props?.maxWidth,
    ]),
    [
      [false, '33%'],
      [undefined, undefined],
      [false, '33%'],
    ]
  )
  assert.deepEqual(
    tabNames(view).map((name) => [name.text, name.props.truncate]),
    [
      ['Active', true],
      ['Archived', true],
      ['Specs', true],
    ],
    'each on one line, which ends in an ellipsis where it is too narrow'
  )
  await openPage(view, 'add-data-worker')
  // Its strip: Tasks, the current one, as Active is the tab that shows, then Spent and Artifacts.
  const artifacts = strip('change-page-artifacts-add-data-worker')
  assert.deepEqual([own.tabs.length, artifacts.tabs.length], [3, 3])
  assert.deepEqual(
    own.layout,
    artifacts.layout,
    'in the same row, with the same gaps'
  )
  assert.deepEqual(
    [own.endWidth, artifacts.endWidth],
    [undefined, undefined],
    'both take the whole row, as the buttons that expand all are in the rows under the strip'
  )
  assert.deepEqual(
    own.tabs,
    artifacts.tabs,
    'the first filled, and the names of the others muted'
  )
  assert.notDeepEqual(own.tabs[0], own.tabs[1])
  // In a row with a button at its end, as the Artifacts row has, a vertical divider as tall as the tabs stands between
  // the last tab and the button, 4px from each. Orca's vertical Separator needs its row to have a height.
  await pressEntry(view, 'add-data-worker', 'artifacts')
  const { end } = stripParts(view, 'change-page-artifact-row-add-data-worker')
  assert.deepEqual(
    [
      end?.props?.direction,
      end?.props?.justify,
      end?.props?.gap,
      end?.props?.height,
    ],
    ['row', 'end', 'xs', 24]
  )
  assert.deepEqual(
    boxes(end?.children).map((child) => [child.type, child.props?.orientation]),
    [
      ['Separator', 'vertical'],
      ['IconButton', undefined],
    ]
  )
  await done(view)
})

test('[XSqhntwAc2dO9iGPoJUI7J] gives each tab a scrolling body of its own, so that a press opens another one at its top', async () => {
  const view = await mountWith([worker()], sixArchived())
  /**
   * What scrolls but the Sessions footer's rows, as [its key, whether it fills the height left]. Orca keeps a
   * box's scroll position by its key.
   */
  const scrolling = () =>
    nodes(view)
      .filter(
        (node) => node.props?.scroll === 'y' && node.key !== 'sessions-rows'
      )
      .map((node) => [node.key, node.props?.grow])
  // The Active tab shows first: a press on it would step it to its next state.
  assert.deepEqual(scrolling(), [['active-body', true]])
  for (const tab of ['archived', 'specs', 'active'] as const) {
    await showTab(view, tab)
    assert.deepEqual(scrolling(), [[`${tab}-body`, true]])
  }
  await done(view)
})

// Sidebar-panel's "Selected view marking": "Without the changes button", and change-list's "Changes button": "Only
// archived changes"
test("[hlPgZYWQxlFFnN7Cb8OJXO] [sNIWlXbs8P5ZhuUwfpEiFu] starts a list's header with the changes button while the tab lists changes, active or archived, and gives the tabs the whole row on each", async () => {
  const view = await mountWith([worker()], sixArchived())
  const node = (key: string) => nodes(view).find((item) => item.key === key)
  /** Whether the button shows, and what the tabs' row holds: the tabs alone, with nothing after them. */
  const drawn = () => [
    view.find({ testId: 'changes-toggle' })?.path.includes('/changes-header/')
      ?? false,
    boxes(node('tabs')?.children).map(({ props }) => props?.grow),
  ]
  for (const [tab, shown] of [
    ['archived', true],
    ['specs', false],
    ['active', true],
  ] as const) {
    await showTab(view, tab)
    assert.deepEqual(drawn(), [shown, [true]], tab)
  }
  // Each tab goes by its own list.
  await reload(view, [], sixArchived())
  assert.deepEqual([drawn(), listed(view)], [[false, [true]], []])
  await showTab(view, 'archived')
  assert.deepEqual(drawn(), [true, [true]])
  await reload(view, [worker()])
  assert.deepEqual([drawn(), listed(view)], [[false, [true]], []])
  await done(view)
})

test("[1mIvLQqnS9Mz40ytnFPGe3] [0ppXb5njQAZnKsjt22ID9Q] shows the tabs neither on a change's page nor under the component gallery", async () => {
  const view = await mountWith([worker()], sixArchived())
  await showTab(view, 'archived')
  await openPage(view, 'archive/2026-12-17-f')
  assert.deepEqual(tabs(view), [], "not on a change's page")
  await goBack(view)
  assert.deepEqual(tabs(view), tabsOn('archived'), 'and back as they were left')
  await openGallery(view)
  assert.deepEqual(tabs(view), [], 'nor under the component gallery')
  await done(view)
})

test('[qfzvuPM0lwZKDVHpvNEtRi] [l0eb92nKTIJP7fpOTbTjIO] [LkrgqOBbrJ73doEgqxAdL1] [V33iqRHjqOc1Em0kn4OhYE] opens on the tab the person left showing, and on the active changes until the first press', async () => {
  const view = await mountPanel()
  const samples = sampleActive
  const archivedSamples = sampleArchivedChanges.map(
    (item) => `archive/${item.name}`
  )
  assert.deepEqual(
    [listed(view), tabs(view)],
    [samples, tabsOn('active')],
    '"First show"'
  )
  await showTab(view, 'archived')
  // The archived sample changes alone, each by its name without its date, and nothing read for them.
  assert.deepEqual(
    [listed(view), changeRequests(view.host)],
    [archivedSamples, []]
  )
  assert.deepEqual(
    archivedSamples.map((key) => text(view, `changes-row-${key}`)),
    [
      'pin-header-and-scroll-body 5',
      'show-archive-dates 3',
      'try-html-panel 2/3',
      'note-panel-limits',
    ]
  )
  let kept = view.persisted.plugin
  assert.equal(kept.shownTab, 'archived', 'the choice is kept')
  await done(view)

  // "After a restart": the next run of the panel opens on it, until the person chooses another.
  const next = [
    ['specs', 'archived', archivedSamples],
    ['active', 'specs', []],
    ['archived', 'active', samples],
  ] as const
  for (const [tab, opensOn, changes] of next) {
    const again = await mountPanel({ persisted: { plugin: kept } })
    assert.deepEqual([tabs(again), listed(again)], [tabsOn(opensOn), changes])
    await showTab(again, tab)
    kept = again.persisted.plugin
    assert.equal(kept.shownTab, tab)
    await done(again)
  }
})

// The header on a change's page.

/** Mounts the panel on a worktree's changes, `changes` and `archive`, until the caller changes what those give. */
function mountOnWorktree(lists: { changes: Change[]; archive?: Change[] }) {
  const host = mockHost({
    requests: {
      'openspec.changes': () => ({ kind: 'changes', changes: lists.changes }),
      'openspec.archive': () => ({
        kind: 'changes',
        changes: lists.archive ?? [],
        older: 0,
      }),
    },
  })
  return mountPanel({
    host,
    persisted: { plugin: { dataSource: 'worktree' } },
  })
}

/** Focuses the workspace `name` in Orca, on the branch `branch`; '' for one without a name of its own. */
async function focus(view: TestPanel, name: string, branch = name) {
  const context = {
    workspaceId: `workspace-${branch}`,
    branch,
    displayName: name,
    terminals: [],
  }
  await view.emit('workspace.changed', { context })
  await view.settled()
}

const nodeOf = (view: TestPanel, key: string) =>
  nodes(view).find((node) => node.key === key)

/** The keys of the boxes in the one keyed `key`. */
const keysIn = (view: TestPanel, key: string) =>
  boxes(nodeOf(view, key)?.children).map((child) => child.key)

/** The workspace's name on the header's first line of a change's page, or undefined for none. */
const workspaceOnPage = (view: TestPanel) =>
  view
    .findAll({ type: 'Text' })
    .find((item) => item.path.includes('/change-page-workspace/'))

// Change-page's "Change page header": "Header on a change's page" and "Leaving the page"
test("[IU6lTTWtUvLjYSCg0hYcPb] [mCSANlmUgJEMOJXlHTuWZu] [7yfz4vyZjLo7smPLVNa0B9] [d1X7fhBuzAB7hSZq7vw72c] starts the header of a change's page with the worktree's name and the buttons as they were, with the change's title row under them, and shows the worktree's title again once it closes", async () => {
  const view = await mountOnWorktree({ changes: [worker()] })
  await focus(view, 'main')
  const inHeader = (type: 'Text' | 'Badge' | 'IconButton') =>
    view.findAll({ type }).filter((item) => item.path.includes('/header/'))
  /** The names in the header, in the title's 16px, and its badges. */
  const title = () => [
    inHeader('Text')
      .filter((item) => item.props.size === 'md')
      .map((item) => item.text),
    inHeader('Badge').map((item) => item.text),
  ]
  /** The header's own buttons, as drawn. */
  const buttons = () =>
    nodes(view).find((node) => node.key === 'header-buttons')
  const before = buttons()
  assert.deepEqual(title(), [['main'], ['Workspace']])

  await openPage(view, 'add-data-worker')
  assert.deepEqual(
    title(),
    [['add-data-worker'], []],
    "the change's title alone, without the worktree's badge or one of its own"
  )
  assert.deepEqual(buttons(), before)
  assert.equal(workspaceOnPage(view)?.text, 'main')
  assert.deepEqual(
    [
      keysIn(view, 'header-lines'),
      keysIn(view, 'header-line'),
      keysIn(view, 'header-title'),
    ],
    [
      ['header-line', 'change-page-title'],
      ['header-title', 'header-buttons'],
      ['change-page-workspace'],
    ],
    'the title row right under the first line, as wide as the panel'
  )
  assert.equal(nodeOf(view, 'header-lines')?.props?.gap, 'none')
  assert.deepEqual(
    inHeader('IconButton').map((button) => button.label),
    ['Refresh', 'About', 'Back to Changes'],
    'in the order they show'
  )

  await goBack(view)
  assert.deepEqual(
    [title(), buttons()],
    [[['main'], ['Workspace']], before],
    'the worktree again'
  )
  await done(view)
})

// change-page, "Change page title row": "A change without artifacts"
test('[FCHk4ZjR7WMlqEcgYRQVOU] [3BvX4xb0h161UUSRgziwvl] ends the title row of a change with its name, without artifacts too', async () => {
  const research = change('try-research', [
    group('Tasks', task('1', true), task('2', false)),
  ])
  const view = await mountWith([{ ...research, artifacts: [] }, worker()])
  /** The buttons in the header, in order: those with a key by it, and Refresh by its name. */
  const buttons = () =>
    view
      .findAll({ type: 'IconButton' })
      .filter((button) => button.path.includes('/header/'))
      .map((button) => button.key ?? button.label)
  await openPage(view, 'try-research')
  assert.deepEqual(buttons(), ['Refresh', 'about-button', 'change-page-back'])
  assert.equal(pageTitle(view), 'try-research')
  // One box fills the row: the back button, then the name alone.
  const [title, ...after] = boxes(nodeOf(view, 'change-page-title')?.children)
  assert.deepEqual([title?.props?.grow, after], [true, []])
  const [back, named, ...others] = boxes(title?.children)
  assert.deepEqual([back?.key, others], ['change-page-back', []])
  assert.equal(boxes(named?.children).length, 1)
  assert.equal(named?.children?.length, 1)
  // The groups button is in the header over the groups, with artifacts and without.
  const inGroupsHeader = (name: string) =>
    view
      .find({ testId: `change-page-groups-${name}` })
      ?.path.includes('/change-page-tasks-header/')
  assert.ok(inGroupsHeader('try-research'))
  await goBack(view)
  await openPage(view, 'add-data-worker')
  assert.deepEqual(buttons(), ['Refresh', 'about-button', 'change-page-back'])
  assert.ok(inGroupsHeader('add-data-worker'))
  await done(view)
})

// The workspace's name on a change's page: change-page's "Workspace's name on a change's page".

// "An active change", "An archived change" and "A workspace without a name of its own"
test("[IU6lTTWtUvLjYSCg0hYcPb] [O4mbVBt1tkXxu1FKLiC4mq] [lk0CJTPJcxDI8lkNAxdKYP] names the workspace over the change's name on its page, active or archived, muted and small, from the panel's left edge", async () => {
  const view = await mountOnWorktree({
    changes: [worker()],
    archive: sixArchived(),
  })
  await focus(view, 'OSLB-11', 'aleksei/OSLB-11')
  /** The name as drawn, its box, and what that holds: the text alone, so nothing comes before it. */
  const drawn = () => {
    const row = nodeOf(view, 'change-page-workspace')
    const { text: name, props } = workspaceOnPage(view) ?? {}
    return {
      name,
      look: [props?.size, props?.muted],
      box: row?.props,
      holds: boxes(row?.children).map((child) => child.type),
    }
  }
  // As tall as the buttons beside it.
  const expected = {
    name: 'OSLB-11',
    look: ['xs', true],
    box: { height: 24, justify: 'center' },
    holds: ['Text'],
  }
  const badges = () =>
    view
      .findAll({ type: 'Badge' })
      .filter((badge) => badge.path.includes('/header/'))
      .map((badge) => badge.text)
  await openPage(view, 'add-data-worker')
  assert.deepEqual([drawn(), badges()], [expected, []])
  await goBack(view)
  assert.equal(workspaceOnPage(view), undefined, 'on the page alone')

  await openArchived(view, '2026-12-17-f')
  assert.equal(pageTitle(view), 'f Archived')
  assert.deepEqual([drawn(), badges()], [expected, ['Archived']])

  // Its branch, for a worktree without a name of its own.
  await focus(view, '', 'main')
  await showTab(view, 'active')
  await openPage(view, 'add-data-worker')
  assert.deepEqual(drawn(), { ...expected, name: 'main' })
  await done(view)
})

// Change-page's "Badge of an archived change": "An active change", "An archived change" and "A long name"
test("[3lhsNGlg23ZMa4ff57KfsX] [1650GPQQVv6TIBm10nC8YD] [pGoSMAwo6P6sRLmec7uq6X] [CX8Dgg5c8sqebmdaI2t9eD] [q3VmuLRzo5SbJOpHieeYpe] shows an archived change's badge right after its name, whole beside a long name too, and an active change's page without one", async () => {
  const long = 'a-name-that-is-much-longer-than-the-room-that-a-panel-has'
  const view = await mountOnWorktree({
    changes: [worker()],
    archive: [archived(`2026-12-24-${long}`), ...sixArchived()],
  })
  await focus(view, 'main')
  /** The badges in the header: the text of each, and whether it is in the title row. */
  const badges = () =>
    view
      .findAll({ type: 'Badge' })
      .filter((badge) => badge.path.includes('/header/'))
      .map((badge) => [badge.text, badge.path.includes('/change-page-title/')])
  await openPage(view, 'add-data-worker')
  assert.deepEqual(badges(), [])
  assert.equal(nodeOf(view, 'change-page-badge'), undefined)
  assert.deepEqual(
    keysIn(view, 'header-line'),
    ['header-title', 'header-buttons'],
    "the workspace's name and the buttons alone"
  )
  await goBack(view)

  for (const [folder, name] of [
    ['2026-12-17-f', 'f'],
    [`2026-12-24-${long}`, long],
  ] as const) {
    await openArchived(view, folder)
    assert.deepEqual(badges(), [['Archived', true]], name)
    assert.deepEqual(
      keysIn(view, 'header-line'),
      ['header-title', 'header-buttons'],
      'none by the workspace'
    )
    // The back button, then one row: the name, in a box as wide as it, which gives way, and 8px on the badge, which doesn't.
    const [line] = boxes(nodeOf(view, 'change-page-title')?.children)
    const [, named, ...after] = boxes(line?.children)
    assert.deepEqual(after, [])
    assert.deepEqual(
      [named?.props?.direction, named?.props?.align, named?.props?.gap],
      ['row', 'center', 'sm']
    )
    const [nameBox, badgeBox, ...others] = boxes(named?.children)
    assert.deepEqual(others, [])
    assert.deepEqual(nameBox?.props, { minWidth: 0 })
    assert.deepEqual(
      [badgeBox?.key, badgeBox?.props],
      ['change-page-badge', { shrink: false }]
    )
    const text = boxes(nameBox?.children)[0]
    assert.deepEqual([text?.children, text?.props?.truncate], [[name], true])
    await goBack(view)
  }
  await done(view)
})

// "Another workspace focused"
test('[5jfXRaDrz0kC3YfJfEXAJk] names the workspace that Orca focuses over the page left open there', async () => {
  const view = await mountOnWorktree({
    changes: [worker(), change('add-scan')],
  })
  const shown = () => [workspaceOnPage(view)?.text, pageTitle(view)]
  await focus(view, 'OSLB-6')
  await openPage(view, 'add-scan')
  await focus(view, 'OSLB-11')
  await openPage(view, 'add-data-worker')
  assert.deepEqual(shown(), ['OSLB-11', 'add-data-worker'])
  await focus(view, 'OSLB-6')
  assert.deepEqual(shown(), ['OSLB-6', 'add-scan'])
  await done(view)
})

// "A sample change"
test("[CP4vJ3AMQAeUZUvaoPkJnw] names the sample project over a sample change's name, whatever workspace Orca focuses", async () => {
  const view = await mountPanel()
  await focus(view, 'OSLB-11')
  const [sample] = sampleActive
  assert.ok(sample)
  await openPage(view, sample)
  assert.equal(workspaceOnPage(view)?.text, 'OpenSpec Logbook')
  assert.ok(!JSON.stringify(view.tree()).includes('OSLB-11'))
  await done(view)
})

// "A long name", and that of "Change page title row"
test("[FitGu8DeOryrK96jLQlNpC] [ZNYFrTn3SaC3oxqJqyqCPc] shortens a long workspace's name before the header's buttons, and a long change's name at the panel's edge, each on one line", async () => {
  const long = 'a-name-that-is-much-longer-than-the-room-that-a-panel-has'
  const view = await mountOnWorktree({ changes: [change(long)] })
  await focus(view, long)
  await openPage(view, long)
  const workspace = workspaceOnPage(view)
  assert.deepEqual([workspace?.text, workspace?.props.truncate], [long, true])
  // Its box takes the room left, and the buttons keep their size.
  assert.deepEqual(
    boxes(nodeOf(view, 'header-line')?.children).map(({ key, props }) => [
      key,
      props?.grow,
      props?.width,
      props?.shrink,
    ]),
    [
      ['header-title', true, 0, undefined],
      ['header-buttons', undefined, undefined, false],
    ]
  )
  const name = view
    .findAll({ type: 'Text' })
    .find((item) => item.path.includes('/change-page-title/'))
  assert.deepEqual([name?.text, name?.props.truncate], [long, true])
  // Under the buttons, not beside them.
  assert.ok(!name?.path.includes('/header-line/'))
  await done(view)
})

// "A change no longer found", and "A change's badge once it isn't found"
test("[cZhBDAofcUHR4RVpSvOl7S] [DXnbVeOuh8x1KvM7oxop0x] keeps the workspace's name over the name of a change that is no longer found, and an archived change's badge after it", async () => {
  const lists = { changes: [worker()], archive: sixArchived() }
  const view = await mountOnWorktree(lists)
  await focus(view, 'OSLB-11')
  const shown = () => [
    view.find({ testId: 'change-page-dashboard' }) !== null,
    workspaceOnPage(view)?.text,
    pageTitle(view),
  ]
  await openPage(view, 'add-data-worker')
  assert.deepEqual(shown(), [true, 'OSLB-11', 'add-data-worker'])
  lists.changes = []
  await view.press({ label: 'Refresh' })
  await view.settled()
  assert.deepEqual(shown(), [false, 'OSLB-11', 'add-data-worker'], 'gone')
  await goBack(view)

  await openArchived(view, '2026-12-17-f')
  assert.deepEqual(shown(), [true, 'OSLB-11', 'f Archived'])
  lists.archive = []
  await view.press({ label: 'Refresh' })
  await view.settled()
  assert.deepEqual(shown(), [false, 'OSLB-11', 'f Archived'], 'gone')
  await done(view)
})

// "No workspace known yet"
test('[C3ypQ7pk6xZBmbaCnVcoZm] shows the buttons alone on the first line of a page opened before Orca names the workspace, and moves nothing when it does', async () => {
  const view = await mountOnWorktree({ changes: [worker()] })
  await openPage(view, 'add-data-worker')
  /** The header's rows, what is on the first one, and its buttons, whose 24px keep its height. */
  const rows = () => [
    keysIn(view, 'header'),
    keysIn(view, 'header-lines'),
    keysIn(view, 'header-line'),
    keysIn(view, 'header-buttons'),
  ]
  const before = rows()
  assert.deepEqual(
    [workspaceOnPage(view), keysIn(view, 'header-title')],
    [undefined, []]
  )
  assert.deepEqual(before[1], ['header-line', 'change-page-title'])
  assert.deepEqual(before[2], ['header-title', 'header-buttons'])
  assert.deepEqual(before[3], ['refresh-slot', 'about-slot'])
  await focus(view, 'OSLB-11')
  assert.equal(pageTitle(view), 'add-data-worker')
  assert.equal(workspaceOnPage(view)?.text, 'OSLB-11')
  assert.deepEqual(rows(), before)
  assert.equal(nodeOf(view, 'change-page-workspace')?.props?.height, 24)
  await done(view)
})
