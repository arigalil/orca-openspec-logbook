// A change's details (src/widgets/changes/details.tsx): its strip, task groups and tasks on its page, and the progress
// row and the amounts that its row in the list shows too, in the mounted panel.

import type { TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, test } from 'orca/testing'
import type { ChangeMemory } from '../../entities/change'
import { sampleTimings } from '../../entities/change'
import type { Change, TaskGroup } from '../../shared/openspec'
import {
  archived,
  artifacts,
  bar,
  boxes,
  change,
  count,
  countLine,
  detailKeys,
  done,
  doneMark,
  goBack,
  group,
  headerEntries,
  landed,
  layoutSize,
  layoutWeight,
  localDaysAgo,
  mostChats,
  mountPage,
  mountPanel,
  mountWith,
  nodes,
  onPages,
  openArchived,
  openGroups,
  openPage,
  pageRows,
  pinTimeZone,
  planningLines,
  pressArtifact,
  pressChevron,
  pressDetails,
  pressEntry,
  pressHeader,
  progress,
  progressTitles,
  reload,
  remount,
  showTab,
  sizeOf,
  startOf,
  stripEnd,
  stripParts,
  stripStart,
  task,
  text,
  treeRows,
  weightOf,
  withHeartbeats,
  worker,
} from '../../testing'
import {
  artifactName,
  groupNodes,
  splitGroupTitle,
  taskLine,
  taskNodes,
  taskText,
} from './details'
import { mostInLayout, pageNodes } from './room'

// Archive times are read in a known zone (see `pinTimeZone`).
pinTimeZone()

/** Each entry of a change's strip, as its list row: [name, current, disabled]. */
function strip(view: TestPanel, name: string) {
  return view
    .findAll({ type: 'ListItem' })
    .filter((item) => item.path.includes(`/change-page-artifacts-${name}/`))
    .map((item) => [
      item.text,
      item.props.current,
      item.props.disabled ?? false,
    ])
}

/** Each entry of a change's Artifacts row, as its list row: [name, current, disabled]. */
function artifactRow(view: TestPanel, name: string) {
  return view
    .findAll({ type: 'ListItem' })
    .filter((item) => item.path.includes(`/change-page-artifact-row-${name}/`))
    .map((item) => [
      item.text,
      item.props.current,
      item.props.disabled ?? false,
    ])
}

/** Each entry of a change's Log row, as its list row: [name, current, disabled]. */
function logRow(view: TestPanel, name: string) {
  return view
    .findAll({ type: 'ListItem' })
    .filter((item) => item.path.includes(`/change-page-log-row-${name}/`))
    .map((item) => [
      item.text,
      item.props.current,
      item.props.disabled ?? false,
    ])
}

/** The names of the current entries of a change's strip and of the row under it, the strip's first. */
function currentEntries(view: TestPanel, name: string) {
  const current = (entries: unknown[][]) =>
    entries.flatMap(([entry, isCurrent]) => (isCurrent ? [entry] : []))
  return [
    ...current(strip(view, name)),
    ...current(artifactRow(view, name)),
    ...current(logRow(view, name)),
  ]
}

/** The entries of a change's strip whose names are muted, as all but the current one's are. */
const mutedEntries = (view: TestPanel, name: string) =>
  view
    .findAll({ type: 'Text' })
    .filter(
      ({ path, props }) =>
        path.includes(`/change-page-artifacts-${name}/`) && props.muted
    )
    .map((item) => item.text)

/** How the boxes around a strip's entries size them: [grow, width, minWidth, shrink, maxWidth]. */
function entryWidths(view: TestPanel, key: string) {
  return boxes(stripParts(view, key).entries?.children).map(({ props }) => [
    props?.grow,
    props?.width,
    props?.minWidth,
    props?.shrink,
    props?.maxWidth,
  ])
}

/** An entry that keeps its width, in a strip of `count`, and one that is shortened first (see `tabStrip`). */
const keepsWidth = (count: number) => [
  true,
  undefined,
  0,
  false,
  `${Math.floor(100 / count)}%`,
]
const shortens = [true, undefined, 0, undefined, undefined]

/**
 * The one line of text in the row keyed `key`, its prefix drawn inside it (see `inlineLine` in
 * src/shared/ui/tree.tsx), as [prefix, prefix muted, the rest, size, shortened, the rest muted]. The
 * harness's `findAll` leaves out a Text that holds another, so this reads the row's snapshot.
 */
function line(view: TestPanel, key: string) {
  const inside = (node: TreeSnapshot): TreeSnapshot[] =>
    (node.children ?? []).flatMap((child) =>
      typeof child === 'object' && child ? [child, ...inside(child)] : []
    )
  const row = nodes(view).find((node) => node.key === key)
  const isText = (child: unknown): child is TreeSnapshot =>
    typeof child === 'object'
    && child !== null
    && (child as TreeSnapshot).type === 'Text'
  const outer = (row ? inside(row) : []).find(
    (node) => node.type === 'Text' && (node.children ?? []).some(isText)
  )
  const [prefix, rest] = (outer?.children ?? []) as [
    TreeSnapshot | undefined,
    string | undefined,
  ]
  return [
    prefix?.children?.join(''),
    prefix?.props?.muted ?? false,
    rest,
    outer?.props?.size,
    outer?.props?.truncate ?? false,
    outer?.props?.muted ?? false,
  ]
}

// The artifact strip: change-page's "Artifact strip".

test('[qnQHlrHKtAEHHdi6uecQYb] [t2dC9PgduXSIWlbIKXITWy] shows Tasks, Log and Artifacts under the dashboard, as list rows on one row, with no button after them', async () => {
  // "Artifacts in progress".
  const states = artifacts({
    proposal: 'done',
    specs: 'done',
    design: 'done',
    tasks: 'ready',
  })
  // With a timing log, so Log is enabled too.
  const view = await mountWith([
    {
      ...change(
        'add-data-worker',
        [group('1. Work', task('1.1', false))],
        states
      ),
      busyMs: 60_000,
    },
  ])
  await openPage(view, 'add-data-worker')
  assert.deepEqual(
    detailKeys(view, 'change-page').slice(0, 3),
    [
      'progress-add-data-worker',
      'artifacts-add-data-worker',
      'group-add-data-worker:1',
    ],
    'the progress line, then the strip, then the groups'
  )
  assert.deepEqual(
    strip(view, 'add-data-worker'),
    [
      ['Tasks', true, false],
      ['Log', false, false],
      ['Artifacts', false, false],
    ],
    'Tasks comes first and is the current entry, as nobody chose a view'
  )
  assert.equal(
    text(view, 'change-page-artifacts-add-data-worker'),
    'Tasks Log Artifacts'
  )
  // Nothing comes after them, and there is no zap button any more.
  assert.deepEqual(
    stripEnd(view, 'change-page-artifacts-add-data-worker')[2],
    []
  )
  assert.equal(
    view
      .findAll({ type: 'IconButton' })
      .some((button) => button.props.icon === 'zap'),
    false,
    'no zap button'
  )
  // Each row's list is named as its row reads, while keys keep the entry's id.
  assert.deepEqual(
    nodes(view)
      .filter((node) =>
        node.key?.startsWith('change-page-artifact-slot-add-data-worker:')
      )
      .map((slot) => [
        slot.key,
        (slot.children?.[0] as TreeSnapshot | undefined)?.props?.label,
      ]),
    [
      ['change-page-artifact-slot-add-data-worker:tasks', 'Tasks'],
      ['change-page-artifact-slot-add-data-worker:log', 'Log'],
      ['change-page-artifact-slot-add-data-worker:artifacts', 'Artifacts'],
    ]
  )

  // All on one row: each is as wide as its name needs plus an equal share of the room left. The strip
  // starts at the page's left edge.
  const row = nodes(view).find(
    (node) => node.key === 'change-page-artifacts-add-data-worker'
  )
  assert.equal(
    startOf(view, 'change-page-artifacts-add-data-worker'),
    0,
    'at the left edge'
  )
  const entries = row?.children?.[0] as TreeSnapshot | undefined
  assert.equal(entries?.props?.wrap, undefined, 'no wrapping')
  // "A narrow panel": once the names don't fit, the longest, Artifacts, is shortened first: the others
  // keep their width, until that is more than a third of the row.
  assert.deepEqual(entryWidths(view, 'change-page-artifacts-add-data-worker'), [
    keepsWidth(3),
    keepsWidth(3),
    shortens,
  ])
  const names = view
    .findAll({ type: 'Text' })
    .filter((item) => item.path.includes('/change-page-artifacts-'))
  assert.deepEqual(
    names.map((item) => [
      item.text,
      item.props.size,
      item.props.truncate,
      item.props.muted,
      item.props.weight,
    ]),
    [
      ['Tasks', 'xs', true, false, 'semibold'],
      ['Log', 'xs', true, true, undefined],
      ['Artifacts', 'xs', true, true, undefined],
    ],
    "muted, except the current entry's, which is semibold"
  )
  // 24px tall, as other rows: 12px of content between the list row's 6px paddings. The name keeps
  // its 16px line in a box that can't shrink, centred in its row and no wider than it.
  const content = nodes(view)
    .filter(
      (node) =>
        node.type === 'ListItem'
        && node.key?.startsWith('change-page-artifact-')
    )
    .map((node) => node.children?.[0] as TreeSnapshot | undefined)
  assert.deepEqual(
    content.map((box) => {
      const inner = box?.children?.[0] as TreeSnapshot | undefined
      return [
        box?.props?.height,
        box?.props?.minWidth,
        box?.props?.align,
        inner?.props?.height,
        inner?.props?.shrink,
        inner?.props?.maxWidth,
      ]
    }),
    Array(3).fill([12, 0, 'center', 16, false, '100%'])
  )
  await done(view)
})

test('[ZkrnHO3CnrzxnXHBkBWXod] [KTuuSV9YKuutKsKKCBgovJ] [D41S9H52GAX6nmXH98cMlw] [w7EQeZ1aYkgX1YWXb8HRh1] disables Tasks while its artifact is blocked or skipped, and Artifacts while all of its own are', async () => {
  const view = await mountWith([
    // "Blocked and skipped artifacts".
    change(
      'update-readme',
      [],
      artifacts({
        proposal: 'done',
        specs: 'skipped',
        design: 'ready',
        tasks: 'blocked',
      })
    ),
    // "Every planning artifact blocked", on another schema.
    change(
      'all-blocked',
      [],
      [
        { id: 'tasks', status: 'ready' },
        { id: 'brief', status: 'blocked' },
        { id: 'plan', status: 'skipped' },
      ]
    ),
    // "Tasks as the only artifact".
    {
      ...change('only-tasks', [], [{ id: 'tasks', status: 'ready' }]),
      busyMs: 60_000,
    },
  ])
  const strips: Record<string, unknown> = {}
  await onPages(
    view,
    ['update-readme', 'all-blocked', 'only-tasks'],
    (name) => {
      strips[name] = strip(view, name)
    }
  )
  assert.deepEqual(strips['update-readme'], [
    ['Tasks', true, true],
    ['Log', false, true],
    ['Artifacts', false, false],
  ])
  assert.deepEqual(strips['all-blocked'], [
    ['Tasks', true, false],
    ['Log', false, true],
    ['Artifacts', false, true],
  ])
  assert.deepEqual(strips['only-tasks'], [
    ['Tasks', true, false],
    ['Log', false, false],
  ])
  await done(view)
})

// change-page's "Log entry".

test('[turmf34BVUF6SbnE5fkuQp] [U9gxvmZ8ARJjHV2vfYOga1] [T7m9HWmNuQhDtIjHMHgIFF] enables Log only for a change with a timing log', async () => {
  // "A change with a timing log", "A rough span only" and "No time at all".
  const work = [group('1. Work', task('1.1', false))]
  const view = await mountWith([
    { ...change('logged', work), busyMs: 13 * 60_000 },
    { ...change('span-only', work), created: '2026-12-17' },
    change('no-time', work),
  ])
  const log: unknown[] = []
  await onPages(view, ['logged', 'span-only', 'no-time'], (name) =>
    log.push(strip(view, name)[1])
  )
  assert.deepEqual(log, [
    ['Log', false, false],
    ['Log', false, true],
    ['Log', false, true],
  ])
  await done(view)
})

test('[S4fXMMzoAkLrsDDkOB3A5G] keeps the task groups and Tasks current when a disabled entry is pressed', async () => {
  // "A disabled entry", in "Change views".
  const work = [
    group('1. Plan', task('1.1', true)),
    group('2. Build', task('2.1', false)),
  ]
  const view = await mountWith([change('no-log', work)])
  await openPage(view, 'no-log')
  const shown = () => [
    currentEntries(view, 'no-log'),
    detailKeys(view, 'change-page').filter((key) =>
      /^(group|task|view)-no-log/.test(key)
    ),
  ]
  const before = shown()
  assert.deepEqual(before, [
    ['Tasks'],
    ['group-no-log:1', 'group-no-log:2', 'task-no-log:2:1'],
  ])
  await assert.rejects(pressEntry(view, 'no-log', 'log'), /disabled/)
  assert.deepEqual(shown(), before)
  await done(view)
})

test('[tYAbcK6TpbsE6sBaUHnMMS] [SjUrO5Uqn6TpQSEp5QOY88] [aRfN132O7Pm8SjyY6Gsb7T] marks the chosen entry, keeps it on a second press, and shows Tasks while the chosen one is disabled', async () => {
  // "Showing the time" and "Back to Tasks from the time", and "An entry disabled since" in "Remembered view".
  const work = [group('1. Work', task('1.1', false))]
  const logged = { ...change('logged', work), busyMs: 13 * 60_000 }
  const view = await mountWith([logged])
  await openPage(view, 'logged')
  assert.deepEqual(currentEntries(view, 'logged'), ['Tasks'])
  await pressEntry(view, 'logged', 'log')
  assert.deepEqual(currentEntries(view, 'logged'), ['Log', 'Spent'])
  assert.deepEqual(mutedEntries(view, 'logged'), ['Tasks', 'Artifacts'])
  // Its Spent view: no sample breakdown is kept for this change (see `sampleTimings`).
  assert.equal(text(view, 'change-page-time-none-logged'), 'No timing log.')
  // A second press changes nothing, as for any tab.
  await pressEntry(view, 'logged', 'log')
  assert.deepEqual(currentEntries(view, 'logged'), ['Log', 'Spent'])
  assert.equal(text(view, 'change-page-time-none-logged'), 'No timing log.')
  // Its timing log goes: Log is disabled, so Tasks shows; once the log is back, Log shows again.
  await reload(view, [{ ...logged, busyMs: undefined }])
  assert.deepEqual(currentEntries(view, 'logged'), ['Tasks'])
  await reload(view, [logged])
  assert.deepEqual(currentEntries(view, 'logged'), ['Log', 'Spent'])
  // Tasks goes back to the groups.
  await pressEntry(view, 'logged', 'tasks')
  assert.deepEqual(currentEntries(view, 'logged'), ['Tasks'])
  assert.deepEqual(openGroups(view, 'logged'), [1], 'the groups again')
  await done(view)
})

// change-page's "Log row".

test("[4gjy0s8SvsuyP06pFk4FJN] [SjUrO5Uqn6TpQSEp5QOY88] [uwgoZ59uOdrxNrtd4A2xFv] shows the Log row under the strip, from the left edge to the right, with the change's time tree under it", async () => {
  // "The row for the first time": the sample change has a breakdown (see `sampleTimings`), so nothing is read.
  const key = 'show-change-time'
  const view = await mountWith([
    { ...change(key, [group('1. Work', task('1.1', false))]), busyMs: 800_102 },
  ])
  await openPage(view, key)
  assert.deepEqual(logRow(view, key), [], 'not over the tasks')
  await pressEntry(view, key, 'log')
  assert.deepEqual(logRow(view, key), [
    ['Spent', true, false],
    ['Events', false, false],
  ])
  assert.deepEqual(currentEntries(view, key), ['Log', 'Spent'])
  assert.ok(view.find({ testId: `change-page-phase-chevron-${key}:1` }))
  // Neither it nor the strip keeps room at its end, as they have no buttons: the one for the phases is in their header.
  const row = `change-page-log-row-${key}`
  assert.equal(startOf(view, row), 0)
  assert.equal(
    boxes(nodes(view).find((node) => node.key === row)?.children).length,
    1
  )
  assert.equal(stripParts(view, `change-page-artifacts-${key}`).end, undefined)
  await done(view)
})

// change-page's "Change views" and "Artifacts row".

test("[O04oVkUttEe2mk2UvDbAda] [Tp8WLik5MC9bXwwXsr8P2o] [0dwPJQ1OvolBLxsSjQGauf] [la6qVjnpPaExlKTZcgNwK9] [3wbdCzXtsmEl5LUDEDidl6] [JNWPVSrnnNpODCRtGXarog] [X2t63Y3imC6eoZmCWDnrAK] [zirGMIhzBbYFZLK50qzvic] [FLTNjqkVSrxNCUwmk9f1G4] shows the view of the entry pressed in a change's strip, and of the artifact pressed in its row, for that change alone", async () => {
  const work = () => [
    group('1. Plan', task('1.1', true)),
    group('2. Build', task('2.1', false)),
  ]
  const view = await mountWith([
    change('first', work()),
    change('second', work()),
    change('empty', []),
  ])
  /** The keys of the rows under the strip of the change whose page shows: its view's. */
  const under = () =>
    detailKeys(view, 'change-page').filter(
      (key) => !/^(progress|artifacts)-/.test(key)
    )
  await openPage(view, 'first')
  assert.deepEqual(under(), [
    'group-first:1',
    'group-first:2',
    'task-first:2:1',
  ])
  await pressChevron(view, 'first', 1)

  // "Choosing Proposal": Artifacts shows its row, then the proposal, here none, in place of the groups (what a
  // proposal shows is in proposal-view.test.tsx).
  await pressEntry(view, 'first', 'artifacts')
  assert.deepEqual(under(), ['artifact-row-first', 'view-first'])
  assert.deepEqual(artifactRow(view, 'first'), [
    ['Proposal', true, false],
    ['Specs', false, false],
    ['Design', false, false],
  ])
  assert.equal(text(view, 'change-page-view-first'), 'No proposal yet.')
  // The row spans the page's width, as the strip does, keeping only the places of its buttons, here empty: at its
  // start the one that expands all, 24px and 4px before the entries, and at its end the one that opens a file.
  assert.equal(startOf(view, 'change-page-artifact-row-first'), 28)
  assert.deepEqual(stripStart(view, 'change-page-artifact-row-first'), [
    28,
    false,
    [],
  ])
  assert.deepEqual(stripEnd(view, 'change-page-artifact-row-first'), [
    33,
    false,
    [],
  ])
  // "A narrow row": Proposal, the longest name, is shortened first.
  assert.deepEqual(entryWidths(view, 'change-page-artifact-row-first'), [
    shortens,
    keepsWidth(3),
    keepsWidth(3),
  ])
  // All three stay on one row, and each name ends in an ellipsis where it doesn't fit.
  const { entries } = stripParts(view, 'change-page-artifact-row-first')
  assert.deepEqual(
    [entries?.props?.direction, entries?.props?.wrap],
    ['row', undefined]
  )
  assert.deepEqual(
    view
      .findAll({ type: 'Text' })
      .filter(({ path }) => path.includes('/change-page-artifact-row-first/'))
      .map((item) => [item.text, item.props.truncate]),
    [
      ['Proposal', true],
      ['Specs', true],
      ['Design', true],
    ]
  )

  // "Choosing Design": its view (see design-view.test.tsx), and Design current in the row while Artifacts is in the strip.
  await pressArtifact(view, 'first', 'design')
  assert.equal(text(view, 'change-page-view-first'), 'No design yet.')
  assert.deepEqual(currentEntries(view, 'first'), ['Artifacts', 'Design'])
  assert.deepEqual(mutedEntries(view, 'first'), ['Tasks', 'Log'])

  // Specs: its muted line.
  await pressArtifact(view, 'first', 'specs')
  const placeholder = view
    .findAll({ type: 'Text' })
    .find((item) => item.path.includes('/change-page-view-first/'))
  assert.deepEqual(
    [placeholder?.text, placeholder?.props.size, placeholder?.props.muted],
    ['Specs will show here.', 'xs', true]
  )
  const placeholderStart = startOf(view, 'change-page-view-first')

  // "One change's view": the other change still shows its groups, and no row.
  await goBack(view)
  await onPages(view, ['second', 'empty'], (name) => {
    if (name === 'second')
      assert.deepEqual(under(), [
        'group-second:1',
        'group-second:2',
        'task-second:2:1',
      ])
    else
      assert.equal(
        placeholderStart,
        startOf(view, 'change-page-no-tasks-empty'),
        'where "No tasks yet." starts'
      )
  })

  // "Back to Tasks": the groups as the person left them, the first open too, and no row.
  await openPage(view, 'first')
  await pressEntry(view, 'first', 'tasks')
  assert.deepEqual(openGroups(view, 'first'), [1, 2])
  assert.equal(view.find({ testId: 'change-page-artifact-row-first' }), null)
  // "The last choice comes back": Artifacts shows Specs again.
  await pressEntry(view, 'first', 'artifacts')
  assert.deepEqual(currentEntries(view, 'first'), ['Artifacts', 'Specs'])
  await done(view)
})

test('[r1jFiXzVdaF9d62evDaDoE] [UgPYdraS1dT02zmon4xr8r] [w7EQeZ1aYkgX1YWXb8HRh1] [5KlTvFmyrHXDILSVAp8jjb] disables blocked and skipped artifacts in the row, and shows the first enabled one once the chosen one is', async () => {
  // "Blocked and skipped artifacts in the row" and "A choice disabled since".
  const work = [group('1. Work', task('1.1', false))]
  const view = await mountWith([
    change(
      'blocked',
      work,
      artifacts({
        proposal: 'done',
        specs: 'skipped',
        design: 'blocked',
        tasks: 'ready',
      })
    ),
    change('later', work),
    change(
      'to-write',
      [],
      artifacts({
        proposal: 'done',
        specs: 'ready',
        design: 'done',
        tasks: 'blocked',
      })
    ),
  ])
  await openPage(view, 'blocked')
  await pressEntry(view, 'blocked', 'artifacts')
  assert.deepEqual(artifactRow(view, 'blocked'), [
    ['Proposal', true, false],
    ['Specs', false, true],
    ['Design', false, true],
  ])
  await assert.rejects(pressArtifact(view, 'blocked', 'specs'), /disabled/)
  await assert.rejects(pressArtifact(view, 'blocked', 'design'), /disabled/)
  assert.equal(text(view, 'change-page-view-blocked'), 'No proposal yet.')
  await goBack(view)

  // "Artifacts still to write": the specs are ready, so they can be chosen, and the tasks blocked.
  await openPage(view, 'to-write')
  await pressEntry(view, 'to-write', 'artifacts')
  assert.deepEqual(artifactRow(view, 'to-write'), [
    ['Proposal', true, false],
    ['Specs', false, false],
    ['Design', false, false],
  ])
  assert.deepEqual(strip(view, 'to-write')[0], ['Tasks', false, true])
  await goBack(view)

  await openPage(view, 'later')
  await pressEntry(view, 'later', 'artifacts')
  await pressArtifact(view, 'later', 'specs')
  const skipsSpecs = artifacts({
    proposal: 'done',
    specs: 'skipped',
    design: 'done',
    tasks: 'ready',
  })
  await reload(view, [
    change('blocked', work),
    change('later', work, skipsSpecs),
  ])
  assert.deepEqual(currentEntries(view, 'later'), ['Artifacts', 'Proposal'])
  assert.equal(text(view, 'change-page-view-later'), 'No proposal yet.')
  // Once Specs is back, the remembered choice shows again.
  await reload(view, [change('blocked', work), change('later', work)])
  assert.deepEqual(currentEntries(view, 'later'), ['Artifacts', 'Specs'])
  await done(view)
})

test("keeps the dashboard's progress row over each view of a change's page", async () => {
  const work = [
    group('1. Plan', task('1.1', true)),
    group('2. Build', task('2.1', false)),
  ]
  const view = await mountWith([
    { ...change('logged', work), busyMs: 13 * 60_000 },
  ])
  await openPage(view, 'logged')
  await pressEntry(view, 'logged', 'artifacts')
  await pressArtifact(view, 'logged', 'specs')
  assert.equal(text(view, 'change-page-view-logged'), 'Specs will show here.')
  assert.equal(
    view.find({ testId: 'change-page-group-logged:1' }),
    null,
    'in place of the groups'
  )
  assert.ok(
    view.find({ testId: 'change-page-progress-logged' }),
    'the dashboard keeps its progress row'
  )
  await pressEntry(view, 'logged', 'log')
  assert.equal(
    text(view, 'change-page-time-none-logged'),
    'No timing log.',
    'its Spent view'
  )
  assert.ok(view.find({ testId: 'change-page-progress-logged' }))
  assert.deepEqual(currentEntries(view, 'logged'), ['Log', 'Spent'])
  await done(view)
})

// change-page's "Expanding the change's groups": "Another view"
test('[LJqM8rZa7LPEVWwkEya33H] shows the groups button only with the Tasks view, keeping the tabs in place', async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  const strip = 'change-page-artifacts-add-data-worker'
  const button = () =>
    view.find({ testId: 'change-page-groups-add-data-worker' })
  const before = [stripParts(view, strip).start, entryWidths(view, strip)]
  assert.ok(button())
  await pressEntry(view, 'add-data-worker', 'artifacts')
  assert.equal(button(), null)
  assert.deepEqual(
    [stripParts(view, strip).start, entryWidths(view, strip)],
    before,
    'the tabs keep their places'
  )
  await pressEntry(view, 'add-data-worker', 'tasks')
  assert.ok(button())
  await done(view)
})

// change-page's "Place of the buttons that expand all": "Over the sections" and "From Proposal to Specs"

test('[d7NuetcOGQucs7gPGuMVch] [ZLk5vbsq7TLk7RDH8OAYpo] [HISh58NXaU3r25FJTX22S5] [5FqlkzcQkV5YtDChI1pZxF] [xhWIeRDOIzpNS2D3OzGalr] [dqQwwQLQgRA42oUKYAybjD] starts the Artifacts row with the button that expands all, over the chevrons, and keeps its place empty on Specs', async () => {
  const key = 'add-data-worker'
  const row = `change-page-artifact-row-${key}`
  const view = await mountWith([worker()])
  await openPage(view, key)
  await pressEntry(view, key, 'artifacts')
  // Its sample proposal: "Collapse all sections", the entries, then the button that opens the file.
  const button = `change-page-sections-${key}`
  assert.deepEqual(stripStart(view, row), [28, false, [button]])
  assert.equal(view.find({ testId: button })?.label, 'Collapse all sections')
  assert.equal(
    startOf(view, button),
    startOf(view, `change-page-section-chevron-${key}:1`)
  )
  assert.deepEqual(
    artifactRow(view, key).map(([name]) => name),
    ['Proposal', 'Specs', 'Design']
  )
  const end = [33, false, ['Separator', `change-page-open-proposal-${key}`]]
  assert.deepEqual(stripEnd(view, row), end)
  /** The rows of the entries, by what gives them their places: the room before them, theirs, and that after them. */
  const places = () => [
    stripStart(view, row).slice(0, 2),
    entryWidths(view, row),
    stripEnd(view, row).slice(0, 2),
  ]
  const before = places()
  await pressArtifact(view, key, 'specs')
  assert.deepEqual(stripStart(view, row), [28, false, []])
  // "Another artifact": there is no file to open, so that button goes too, with its divider.
  assert.deepEqual(stripEnd(view, row), [33, false, []])
  assert.deepEqual(places(), before)
  // The design has a button of its own there.
  await pressArtifact(view, key, 'design')
  const design = `change-page-design-rows-${key}`
  assert.deepEqual(stripStart(view, row), [28, false, [design]])
  assert.equal(
    startOf(view, design),
    startOf(view, `change-page-design-section-chevron-${key}:1`)
  )
  assert.deepEqual(places(), before)
  // The strip over the row has no button any more.
  assert.deepEqual(stripEnd(view, `change-page-artifacts-${key}`)[2], [])
  await done(view)
})

// change-page's "Remembered view".

test("[AzCViMAcvMflKoup8VyYu1] [xOo75DtIyHajpJaUAc8xeA] [P2dezW33l1qS91YvYPfkPp] [JNWPVSrnnNpODCRtGXarog] shows a change's chosen view again when its page opens again and when the panel shows again", async () => {
  // "Page closed and opened" and "Hidden and shown again": the panel opens on the page left open.
  let view = await mountWith([{ ...worker(), busyMs: 60_000 }])
  await openPage(view, 'add-data-worker')
  await pressEntry(view, 'add-data-worker', 'artifacts')
  await pressArtifact(view, 'add-data-worker', 'specs')
  await goBack(view)
  await openPage(view, 'add-data-worker')
  assert.equal(
    text(view, 'change-page-view-add-data-worker'),
    'Specs will show here.'
  )
  await pressArtifact(view, 'add-data-worker', 'design')
  view = await remount(view)
  assert.deepEqual(currentEntries(view, 'add-data-worker'), [
    'Artifacts',
    'Design',
  ])
  assert.equal(
    view.find({
      testId: 'change-page-design-section-chevron-add-data-worker:1',
    })?.label,
    'Collapse Context'
  )
  // So does the Log view.
  await pressEntry(view, 'add-data-worker', 'log')
  view = await remount(view)
  assert.deepEqual(currentEntries(view, 'add-data-worker'), ['Log', 'Spent'])
  // The artifact stays through the other views and another panel run.
  await pressEntry(view, 'add-data-worker', 'tasks')
  view = await remount(view)
  await pressEntry(view, 'add-data-worker', 'artifacts')
  assert.deepEqual(currentEntries(view, 'add-data-worker'), [
    'Artifacts',
    'Design',
  ])
  // "The last choice comes back": with its view under the row.
  assert.equal(
    view.find({
      testId: 'change-page-design-section-chevron-add-data-worker:1',
    })?.label,
    'Collapse Context'
  )
  await done(view)
})

test('[BBvBuVUf44yDBgUJN2M6tL] [lHbQBLhqw5EciFyh635nVH] shows a view saved before the Artifacts and Log entries as the entry that holds it now, with that view chosen', async () => {
  // "A view saved before the Artifacts entry", and "A Spent view saved before the Log entry".
  const memory = {
    'add-data-worker': { view: 'design' },
    'left-on-spent': { view: 'spent' },
    'left-on-time': { view: 'time' },
  }
  const logged = (name: string) => ({
    ...change(name, [group('1. Work', task('1.1', false))]),
    busyMs: 60_000,
  })
  const view = await mountWith(
    [worker(), logged('left-on-spent'), logged('left-on-time')],
    [],
    {
      persisted: {
        plugin: {
          memory: {
            scopes: { sample: { changes: memory } },
            recent: ['sample'],
          },
        },
      },
    }
  )
  await openPage(view, 'add-data-worker')
  assert.deepEqual(currentEntries(view, 'add-data-worker'), [
    'Artifacts',
    'Design',
  ])
  assert.equal(
    view.find({
      testId: 'change-page-design-section-chevron-add-data-worker:1',
    })?.label,
    'Collapse Context'
  )
  await goBack(view)
  await onPages(view, ['left-on-spent', 'left-on-time'], (name) => {
    assert.deepEqual(currentEntries(view, name), ['Log', 'Spent'])
    assert.equal(
      text(view, `change-page-time-none-${name}`),
      'No timing log.',
      'its Spent view under the row'
    )
  })
  await done(view)
})

test('keeps the given order of artifacts other than tasks in the row, and a strip without Tasks for a change without it', async () => {
  const view = await mountWith([
    change(
      'with-tasks',
      [],
      [
        { id: 'design', status: 'done' },
        { id: 'tasks', status: 'ready' },
        { id: 'proposal', status: 'done' },
      ]
    ),
    change(
      'without-tasks',
      [],
      [
        { id: 'specs', status: 'done' },
        { id: 'proposal', status: 'done' },
      ]
    ),
  ])
  await openPage(view, 'with-tasks')
  assert.deepEqual(strip(view, 'with-tasks'), [
    ['Tasks', true, false],
    ['Log', false, true],
    ['Artifacts', false, false],
  ])
  await pressEntry(view, 'with-tasks', 'artifacts')
  assert.deepEqual(artifactRow(view, 'with-tasks'), [
    ['Design', true, false],
    ['Proposal', false, false],
  ])
  await goBack(view)
  await openPage(view, 'without-tasks')
  assert.deepEqual(strip(view, 'without-tasks'), [
    ['Log', false, true],
    ['Artifacts', false, false],
  ])
  await pressEntry(view, 'without-tasks', 'artifacts')
  assert.deepEqual(artifactRow(view, 'without-tasks'), [
    ['Specs', true, false],
    ['Proposal', false, false],
  ])
  await done(view)
})

test("writes an artifact's name as its id with a capital first letter", () => {
  assert.deepEqual(
    ['tasks', 'proposal', 'specs', 'design', ''].map(artifactName),
    ['Tasks', 'Proposal', 'Specs', 'Design', '']
  )
})

/** Before any task is checked: a plain 6px pill of muted background, with no border and no fill. */
const empty = ['empty', 6, 'full', 'muted', undefined, 0]

/** The tone that fills the progress line in the row keyed `key`, the tasks' of one in parts, or null for an empty line. */
function fillOf(view: TestPanel, key: string): unknown {
  const all = (node: TreeSnapshot): TreeSnapshot[] => [
    node,
    ...boxes(node.children).flatMap(all),
  ]
  const row = nodes(view).find((node) => node.key === key)
  const line =
    row
    && all(row)
      .filter((node) => boxes(node.children)[0]?.type === 'Progress')
      .at(-1)
  return boxes(line?.children)[1]?.props?.border ?? null
}

test('[RdbQibHBmJ38wp1xjgkgyK] [pNQHIobSYAPLLjtPQS0g8p] [Osfm6dYUoLMIfHwuLBgpdt] [GXo6GBROpTXwp4UUltKFaG] fills the lines of changes and groups in yellow while tasks are left, and in the accent once all are checked', async () => {
  const [ticked, left] = [task('1.1', true), task('1.2', false)]
  const groups = [
    group('1. All', ticked, ticked),
    group('2. Some', ticked, left),
    group('3. None', left),
  ]
  const view = await mountWith(
    [
      change('active-part', groups),
      change('active-done', [group('1. All', ticked)]),
    ],
    [archived('part', groups), archived('done', [group('1. All', ticked)])]
  )
  /** The fills of a change's lines: in the list its row's, on its page its progress row's and its groups'. */
  const fills = async (key: string, count: number) => {
    const inList = fillOf(view, `changes-count-${key}`)
    await openPage(view, key)
    const onPage = [
      fillOf(view, `change-page-progress-${key}`),
      ...Array.from({ length: count }, (_, n) =>
        fillOf(view, `change-page-count-${key}:${n + 1}`)
      ),
    ]
    await goBack(view)
    return [inList, onPage]
  }
  const partly = ['warning', ['warning', 'accent', 'warning', null]]
  const whole = ['accent', ['accent', 'accent']]
  assert.deepEqual(
    [await fills('active-part', 3), await fills('active-done', 1)],
    [partly, whole]
  )
  await showTab(view, 'archived')
  assert.deepEqual(
    [await fills('archive/part', 3), await fills('archive/done', 1)],
    [partly, whole]
  )
  await done(view)
})

test("[HyGu70piZH4v1zN6qGUkHX] [pWiU8kIy1CswzoBCfsycPZ] shows the share of checked tasks as a line in the dashboard on a change's page", async () => {
  const view = await mountWith(
    [worker(), worker(4), change('add-view-switcher')].map((item, i) => ({
      ...item,
      name: ['under-way', 'further-along', 'no-tasks'][i],
    }))
  )
  /** The progress row keyed `key` as [where it starts, its padding above and below, its height, its alignment]. */
  const placement = (key: string) => {
    const row = nodes(view).find((node) => node.key === key)
    return [
      startOf(view, key),
      row?.props?.paddingY,
      row?.props?.height,
      row?.props?.align,
    ]
  }

  // In the dashboard, and so above the artifacts, pinned as they are above the page's
  // body, which the groups open.
  await openPage(view, 'under-way')
  const keys = nodes(view)
    .map((node) => node.key ?? '')
    .filter((key) => /^change-page-(artifacts|progress|group)-/.test(key))
  assert.deepEqual(keys.slice(0, 3), [
    'change-page-progress-under-way',
    'change-page-artifacts-under-way',
    'change-page-group-under-way:1',
  ])
  const path = (key: string) => view.find({ testId: key })?.path ?? ''
  assert.ok(
    path('change-page-progress-under-way').includes('/change-page-dashboard/')
  )
  assert.ok(
    path('change-page-group-under-way:1').includes('/change-page-body-')
  )
  // Orca's Progress, filled to the checked share rounded to a whole percent, and that percentage.
  assert.deepEqual(progress(view, 'under-way'), [
    ['100%', bar(33, 2, 6)],
    '2/6 · 33%',
  ])
  // From the page's left edge, as the artifact strip, and taking the whole row: the line's parts
  // across it, 4px apart, and 4px under it the tasks and the percentage, muted 12px text, at the right edge.
  const row = nodes(view).find(
    (node) => node.key === 'change-page-progress-under-way'
  )
  const [whole, ...others] = boxes(row?.children)
  const [line, under] = boxes(whole?.children)
  assert.deepEqual(others, [], 'no button in the row')
  // No padding of its own.
  assert.deepEqual(placement('change-page-progress-under-way'), [
    0,
    undefined,
    undefined,
    'center',
  ])
  assert.deepEqual(
    [
      whole?.props?.grow,
      whole?.props?.width,
      whole?.props?.direction,
      whole?.props?.gap,
      line?.props?.direction,
      line?.props?.gap,
      under?.props?.direction,
      under?.props?.justify,
    ],
    [true, 0, undefined, 'xs', 'row', 'xs', 'row', 'end']
  )
  const label = view
    .findAll({ type: 'Text' })
    .find((item) => item.path.includes('/change-page-progress-under-way/'))
  assert.deepEqual([label?.props.size, label?.props.muted], ['xs', true])
  await goBack(view)
  await openPage(view, 'further-along')
  assert.deepEqual(progress(view, 'further-along'), [
    ['100%', bar(67, 4, 6)],
    '4/6 · 67%',
  ])
  await goBack(view)
  await openPage(view, 'no-tasks')
  assert.deepEqual(
    [progress(view, 'no-tasks'), planningLines(view, 'no-tasks')],
    [
      [['100%', empty], ''],
      ['Proposal done', 'Specs done', 'Design done'],
    ],
    'its planning alone for a change without tasks, with no count'
  )
  await done(view)
})

test("[OggSIEydSGiKv8VAfeqjG4] steps a change's task groups from the header over them, and no other change's, an archived one's too", async () => {
  const readme = change('update-readme', [
    group('1. Docs', task('1.1', false)),
    group('2. Links', task('2.1', false)),
  ])
  const tidied = archived('2026-12-17-tidy-up', [
    group('1. One', task('1.1', true)),
    group('2. Two', task('2.1', true)),
  ])
  const view = await mountWith([worker(), readme], [tidied])
  /** The button's tooltip on the page that shows, then the open groups of its change. */
  const shown = (key: string) => [
    view.find({ testId: `change-page-groups-${key}` })?.props.tooltip,
    openGroups(view, key),
  ]
  const press = (key: string) =>
    view.press({ testId: `change-page-groups-${key}` })
  // Each change opens with its first incomplete group open.
  await openPage(view, 'add-data-worker')
  assert.deepEqual(shown('add-data-worker'), ['Expand all', [2]])
  await press('add-data-worker')
  assert.deepEqual(shown('add-data-worker'), ['Collapse all', [1, 2, 3]])
  await goBack(view)
  await onPages(view, ['update-readme'], (key) =>
    assert.deepEqual(shown(key), ['Expand all', [1]])
  )
  await openPage(view, 'add-data-worker')
  await press('add-data-worker')
  assert.deepEqual(shown('add-data-worker'), ['Expand first incomplete', []])
  await press('add-data-worker')
  assert.deepEqual(shown('add-data-worker'), ['Expand all', [2]])
  await goBack(view)

  // An archived change's too.
  const key = 'archive/2026-12-17-tidy-up'
  await openArchived(view, '2026-12-17-tidy-up')
  assert.deepEqual(openGroups(view, key), [])
  await press(key)
  assert.deepEqual(openGroups(view, key), [1, 2])
  await done(view)
})

test('[sykOtj9Aj4iFSEu4pS5Q55] [UVwd2DAqMzmEiYhyL6XwaO] [UvhrBUeVlD3nWTm1s04Nn1] gives every chevron and expander the same tooltip, Expand or Collapse, and keeps their names', async () => {
  const view = await mountWith([worker()])
  // Each of them in drawing order as [what it is, its accessible name, its tooltip]: "Expand" on each
  // closed one and "Collapse" on each open one. The buttons that open the page and step all the groups are neither.
  const buttons = (within: string) =>
    view
      .findAll({ type: 'IconButton' })
      .filter(
        (button) =>
          button.path.includes(`/${within}/`)
          && !/-(open|groups)-/.test(button.key ?? '')
      )
      .map((button) => [
        button.key?.replace(/-add-data-worker.*$/, ''),
        button.label,
        button.props.tooltip,
      ])
  assert.deepEqual(buttons('changes-row-add-data-worker'), [
    ['changes-details', 'Hide details for add-data-worker', 'Collapse'],
  ])
  await pressDetails(view, 'add-data-worker')
  assert.deepEqual(buttons('changes-row-add-data-worker'), [
    ['changes-details', 'Show details for add-data-worker', 'Expand'],
  ])
  await openPage(view, 'add-data-worker')
  assert.deepEqual(buttons('change-page-body-add-data-worker:tasks'), [
    ['change-page-chevron', 'Expand 1. Worker entry', 'Expand'],
    ['change-page-chevron', 'Collapse 2. Load changes', 'Collapse'],
    ['change-page-expander', 'Show details for task 2.1', 'Expand'],
    ['change-page-expander', 'Show details for task 2.2', 'Expand'],
    ['change-page-chevron', 'Expand 3. Wire Refresh', 'Expand'],
  ])
  // A press flips the tooltip with the state.
  await view.press({ testId: 'change-page-expander-add-data-worker:2:1' })
  assert.deepEqual(buttons('change-page-body-add-data-worker:tasks')[2], [
    'change-page-expander',
    'Hide details for task 2.1',
    'Collapse',
  ])
  await done(view)
})

test('[OXt1lqO1rU2tOmp13LRMe8] [RJRtzgQjcYTxDLqJJuZUzn] draws a full line as a full Progress with a muted 100%, and an empty one as a plain muted pill with a muted 0%', async () => {
  const view = await mountWith([
    change('all-done', [
      group('1. Done', task('1.1', true), task('1.2', true)),
    ]),
    change('not-started', [
      group('1. To do', task('1.1', false), task('1.2', false)),
    ]),
  ])
  /** The texts under the line of a page's progress row, each as [its words, its size, its tone], with 'muted' for a muted one. */
  const texts = (name: string) =>
    view
      .findAll({ type: 'Text' })
      .filter((item) => item.path.includes(`/change-page-progress-${name}/`))
      .slice(progressTitles(view, name).length)
      .map((item) => [
        item.text,
        item.props.size,
        item.props.tone ?? (item.props.muted ? 'muted' : 'full'),
      ])
  await openPage(view, 'all-done')
  assert.deepEqual(
    progress(view, 'all-done'),
    [['100%', bar(100, 2, 2)], '2 · 100%'],
    'a full Progress'
  )
  assert.deepEqual(
    texts('all-done'),
    [['2 · 100%', 'xs', 'muted']],
    'the percentage alone, muted even once every task is checked, unlike a count'
  )
  await goBack(view)
  await openPage(view, 'not-started')
  assert.deepEqual(
    progress(view, 'not-started'),
    [['100%', empty], '0/2 · 0%'],
    'no Progress, whose empty track shows a white hairline'
  )
  assert.deepEqual(texts('not-started'), [['0/2 · 0%', 'xs', 'muted']])
  await done(view)
})

/** The local date `days` before today, as `YYYY-MM-DD`, as the CLI writes `created:`. */
function daysAgo(days: number): string {
  const day = new Date()
  day.setDate(day.getDate() - days)
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
}

/** The texts under the progress line on a change's page, each as [its words, its tone], 'muted' for a muted one. */
async function underLine(
  view: TestPanel,
  key: string
): Promise<[string | undefined, string][]> {
  await openPage(view, key)
  const texts = view
    .findAll({ type: 'Text' })
    .filter((item) => item.path.includes(`/change-page-progress-${key}/`))
    // After those over the line.
    .slice(progressTitles(view, key).length)
    .map((item): [string | undefined, string] => [
      item.text,
      String(item.props.tone ?? (item.props.muted ? 'muted' : 'full')),
    ])
  await goBack(view)
  return texts
}

test("[HyGu70piZH4v1zN6qGUkHX] [OXt1lqO1rU2tOmp13LRMe8] [iqFa1q8abqBROeI5uCwTlh] [dA4lqZmqdZJDJ0WYsN1739] [F6n4LiGj15IvBsAAWerrla] [hD3SHLv1i4FG29LhCfKqUJ] [Z7087zxFcTtZlaRhuO1HL4] starts a change's progress row with its busy time, all muted, and the count and percentage at the end", async () => {
  const minutes = (count: number) => count * 60_000
  const eleven = [
    group(
      '1. Work',
      ...Array.from({ length: 11 }, (_, i) => task(`1.${i + 1}`, i < 2))
    ),
  ]
  const sixteen = [
    group(
      '1. Work',
      ...Array.from({ length: 16 }, (_, i) => task(`1.${i + 1}`, true))
    ),
  ]
  const view = await mountWith([
    // "Logged work".
    { ...change('logged', eleven), busyMs: minutes(73), created: daysAgo(10) },
    // "Short spans of work".
    { ...change('seconds', eleven), busyMs: 37_000 },
    { ...change('minutes-and-seconds', eleven), busyMs: 125_000 },
    { ...change('minutes', eleven), busyMs: minutes(13) },
    // "No log".
    { ...change('no-log', eleven), created: daysAgo(3) },
    // "Every task checked".
    { ...change('all-done', sixteen), busyMs: 125_000 },
    // "No time at all".
    change('no-time', eleven),
  ])
  assert.deepEqual(await underLine(view, 'logged'), [
    ['1h 13m', 'muted'],
    ['2/11 · 18%', 'muted'],
  ])
  const starts: (string | undefined)[] = []
  for (const key of ['seconds', 'minutes-and-seconds', 'minutes', 'no-log']) {
    starts.push((await underLine(view, key))[0]?.[0])
  }
  assert.deepEqual(starts, ['1m', '2m', '13m', '~3d'])
  assert.deepEqual(await underLine(view, 'all-done'), [
    ['2m', 'muted'],
    ['16 · 100%', 'muted'],
  ])
  assert.deepEqual(
    await underLine(view, 'no-time'),
    [['2/11 · 18%', 'muted']],
    'the count alone'
  )
  // The time at the left end and the count at the right one, 8px apart at the least; the count alone
  // at the right end.
  const under: (string | undefined)[][] = []
  await onPages(view, ['logged', 'no-time'], (key) => {
    const row = nodes(view).find(
      (node) => node.key === `change-page-progress-${key}`
    )
    const props = boxes(boxes(row?.children).at(-1)?.children).at(-1)?.props
    under.push([props?.justify, props?.gap].map(String))
  })
  assert.deepEqual(under, [
    ['between', 'sm'],
    ['end', 'sm'],
  ])
  await done(view)
})

// change-list, "Times at the end of rows" and "Costs at the end of rows"; change-page, "Times button in a change's Spent cell"
// change-list, "Times at the end of rows" and "Costs at the end of rows"
test("[tpCv3vvcBovZWq84mPYziQ] [pboB0KdPvPl9JM8aScz4H6] [UEaLFfbQ1v9LNvyVuNeKfv] [YeoKiuIUy3w9ZKmXDl9x3A] [fItTCuQ5vZ8Tg4Kc7r1d5k] [GIs2ifwFM2ZDR0PPUlG5IS] [2zQHSL6lSxGxrF8Jr44qxY] shows the changes', groups' and tasks' busy times, then their costs, as the list's header or the page's has them", async () => {
  const timed = () => [
    group(
      '1. Work',
      { ...task('1.1', true), busyMs: 60_000, cost: 0.5 },
      { ...task('1.2', true), busyMs: 125_000, cost: 1.25 },
      task('1.3', false)
    ),
    group('2. Later', task('2.1', false)),
  ]
  const name = '2026-12-17-logged'
  const key = `archive/${name}`
  const view = await mountWith(
    [{ ...change('active-logged', timed()), busyMs: 185_000, cost: 1.75 }],
    [
      { ...archived(name, timed()), busyMs: 185_000, cost: 1.75 },
      archived('2026-12-16-no-log', [
        group('1. Work', task('1.1', true), task('1.2', false)),
      ]),
    ]
  )
  const times = () =>
    nodes(view)
      .filter((node) => /-task-time-|-amount-/.test(node.key ?? ''))
      .map((node) => node.key)
  await showTab(view, 'archived')
  assert.deepEqual(times(), [], 'no times until they are chosen')

  // A change's time comes after its count and a dot; a row without one shows its count alone.
  await pressHeader(view, 'busy')
  assert.deepEqual([times(), view.errors], [[`changes-amount-${key}`], []])
  assert.equal(text(view, `changes-row-${key}`), 'logged 2/4 · 3m')
  assert.equal(
    text(view, 'changes-row-archive/2026-12-16-no-log'),
    'no-log 1/2',
    'none without a log'
  )
  // On its page, the group's, its tasks' added up, comes after its count and a dot as the change's does, and each ticked
  // task's time, muted, at the end of its row, before its expander.
  await openPage(view, key)
  assert.deepEqual(times(), [
    `change-page-amount-${key}:1`,
    `change-page-task-time-${key}:1:1`,
    `change-page-task-time-${key}:1:2`,
  ])
  assert.equal(text(view, `change-page-group-${key}:1`), '1. Work 2/3 · 3m')
  assert.deepEqual(
    ['1:1', '1:2', '1:3'].map((n) =>
      text(view, `change-page-task-${key}:${n}`)
    ),
    ['● 1.1 Task 1.1 1m', '● 1.2 Task 1.2 2m', '○ 1.3 Task 1.3']
  )
  const words = (item: string) =>
    view
      .findAll({ type: 'Text' })
      .filter((text) => text.path.includes(`/${item}/`))
      .map((text) => [text.text, text.props.size, text.props.muted])
  assert.deepEqual(words(`change-page-task-time-${key}:1:1`), [
    ['1m', 'xs', true],
  ])
  // With a task's details open, its time ends its full text instead, muted, after a dot.
  await view.press({ testId: `change-page-expander-${key}:1:1` })
  assert.ok(
    !times().includes(`change-page-task-time-${key}:1:1`),
    'not at the end of the row too'
  )
  assert.equal(text(view, `change-page-task-${key}:1:1`), '● 1.1 Task 1.1 · 1m')
  assert.deepEqual(words(`change-page-task-details-${key}:1:1`).at(-1), [
    '· 1m',
    'xs',
    true,
  ])
  // No-break spaces keep the dot and the time with the text's last word when it wraps.
  const details = nodes(view).find(
    (node) => node.key === `change-page-task-details-${key}:1:1`
  )
  const raw = (node: TreeSnapshot | undefined): string[] =>
    (node?.children ?? []).flatMap((child) =>
      typeof child === 'string' ? [child] : raw(child)
    )
  assert.equal(raw(details).at(-1), '\u00a0·\u00a01m')
  await view.press({ testId: `change-page-expander-${key}:1:1` })
  await goBack(view)
  // The active list shows its own once they are chosen there.
  await showTab(view, 'active')
  assert.equal(text(view, 'changes-row-active-logged'), 'active-logged 2/4')
  await pressHeader(view, 'busy')
  assert.equal(
    text(view, 'changes-row-active-logged'),
    'active-logged 2/4 · 3m'
  )
  // The costs show in the same places, as the Spent views write them; a row without one shows none.
  await pressHeader(view, 'cost')
  assert.equal(
    text(view, 'changes-row-active-logged'),
    'active-logged 2/4 · $2'
  )
  await openPage(view, 'active-logged')
  assert.equal(
    text(view, 'change-page-group-active-logged:1'),
    '1. Work 2/3 · $2'
  )
  assert.deepEqual(
    ['1:1', '1:2', '1:3'].map((n) =>
      text(view, `change-page-task-active-logged:${n}`)
    ),
    ['● 1.1 Task 1.1 $0.50', '● 1.2 Task 1.2 $1', '○ 1.3 Task 1.3']
  )
  // "Tasks" in the page's header hides them all, in the list too.
  await pressHeader(view, 'tasks', 'tasks')
  assert.deepEqual(times(), [])
  assert.equal(text(view, 'change-page-group-active-logged:1'), '1. Work 2/3')
  await goBack(view)
  assert.deepEqual(
    [headerEntries(view)?.[0], times()],
    [['Tasks', 'current'], []]
  )
  await openPage(view, 'active-logged')
  await pressHeader(view, 'busy', 'tasks')
  assert.equal(
    text(view, 'change-page-group-active-logged:1'),
    '1. Work 2/3 · 3m'
  )
  // "The same choice as the list's": the archived changes' list still shows its times, whatever was pressed here, and
  // follows the header on one of its own changes' pages.
  await pressHeader(view, 'tasks', 'tasks')
  await goBack(view)
  await showTab(view, 'archived')
  assert.deepEqual(headerEntries(view)?.[1], ['Busy', 'current'])
  await openPage(view, key)
  await pressHeader(view, 'cost', 'tasks')
  await goBack(view)
  assert.deepEqual(headerEntries(view)?.[2], ['Cost', 'current'])
  await done(view)
})

// change-list, "Spent cell"
test("[LGJpR6QfJlCThnKLaRmx3m] [OxPdlgUXptzImQVz1mIbdB] [PVlpM9pLEt8BgEXwCHDYVH] [Q3KCRxsoimJT5Y34c0jPxd] [5gThLLp7QA7cRMAS2RLtkC] [SkPqUPUDruLQ5LCO2qVdJ2] [ZdjMbyyI9Wjrm6FJIOaGO7] keeps a page's Spent cell as a list's is, the time with the cost and no button, whatever rows show", async () => {
  const work = () => [
    group(
      '1. Work',
      { ...task('1.1', true), busyMs: 60_000, cost: 0.5 },
      task('1.2', false)
    ),
  ]
  const logged = { busyMs: 266 * 60_000, cost: 12.35 }
  const name = '2026-12-17-logged'
  const view = await mountWith(
    [{ ...change('active-logged', work()), ...logged }],
    [{ ...archived(name, work()), ...logged }]
  )
  /** The cell of the page that shows: its words, its buttons, and the tone of the cost at its end. */
  const cell = () => {
    const inCell = (item: { path: string }) =>
      item.path.includes('/change-page-dashboard-spent/')
    return [
      text(view, 'change-page-dashboard-spent'),
      view.findAll({ type: 'IconButton' }).filter(inCell).length,
      view.findAll({ type: 'Text' }).filter(inCell).at(-1)?.props.tone,
    ]
  }
  const spent = ['Spent 4h 26m $12', 0, 'success']
  const check = async () => {
    for (const entry of ['tasks', 'busy', 'cost'] as const) {
      await pressHeader(view, entry, 'tasks')
      assert.deepEqual(cell(), spent, entry)
    }
    await goBack(view)
    assert.equal(text(view, 'changes-dashboard-spent'), 'Spent 4h 26m $12')
  }
  await openPage(view, 'active-logged')
  assert.deepEqual(cell(), spent)
  await check()
  await openArchived(view, name)
  await check()
  // "A narrow cell", on the Archived tab, which shows now: the time keeps its width, and the cost ends in an ellipsis.
  const spentCell = nodes(view).find(
    ({ key }) => key === 'changes-dashboard-spent'
  )
  const [time, cost] = boxes(boxes(spentCell?.children).at(-1)?.children)
  assert.deepEqual(
    [
      [time?.props?.shrink, cost?.props?.minWidth],
      boxes(cost?.children).map(({ props }) => props?.truncate),
    ],
    [[false, 0], [true]]
  )
  await done(view)
  // "Neither": "Spent" and a dash, whatever rows show.
  const noLog = await mountWith(
    [change('no-log', [group('1. Work', task('1.1', true))])],
    [],
    {
      persisted: { plugin: { rowAmount: 'cost' } },
    }
  )
  assert.equal(text(noLog, 'changes-dashboard-spent'), 'Spent –')
  await done(noLog)
  // "A rough span": "Spent" over the span, which is no busy time.
  for (const rowAmount of ['time', 'cost']) {
    const spanOnly = await mountWith(
      [{ ...change('span-only', work()), created: localDaysAgo(3) }],
      [],
      {
        persisted: { plugin: { rowAmount } },
      }
    )
    await openPage(spanOnly, 'span-only')
    assert.equal(text(spanOnly, 'change-page-dashboard-spent'), 'Spent ~3d')
    await done(spanOnly)
  }
})

// change-list, "Long times in the Spent cell"
test('[MIO6OxvP5SDiYpqVr4Sb3I] [T6TwC0fERw9X0rTdT2kfEo] [cSVGL9MfwumXVp0g2QCt0k] rounds a busy time of 10h or more to whole hours under "Spent", after a small muted "≈", whatever rows show', async () => {
  const work = () => [group('1. Work', task('1.1', true))]
  const hours = (h: number, m: number) => (h * 60 + m) * 60_000
  const view = await mountWith(
    [
      { ...change('long-one', work()), busyMs: hours(10, 40), cost: 300 },
      { ...change('short-one', work()), busyMs: hours(3, 15), cost: 74 },
    ],
    [
      {
        ...archived('2026-12-17-under-ten', work()),
        busyMs: hours(9, 59),
        cost: 5,
      },
    ]
  )
  const cell = (id: string) => text(view, `${id}-dashboard-spent`)
  /** The Spent cell's "≈", as [its words, its size, whether muted], or undefined without one. */
  const mark = (id: string) =>
    view
      .findAll({ type: 'Text' })
      .filter(
        (item) =>
          item.path.includes(`/${id}-dashboard-spent/`) && item.text === '≈'
      )
      .map((item) => [item.text, item.props.size, item.props.muted])
      .at(0)
  /** The least share of its row the Spent cell takes: a wide one's a third (see `DashboardCell.wide`). */
  const share = (id: string) =>
    view.find({ testId: `${id}-dashboard-spent` })?.props.minWidth
  // 13h 55m in all: "≈14h", the cost still beside it (the test's text puts a space between the two Texts),
  // in a wide cell.
  assert.equal(cell('changes'), 'Spent ≈ 14h $374')
  assert.deepEqual(mark('changes'), ['≈', 'xs', true])
  assert.equal(share('changes'), '33%')
  // A change's page rounds its own time; a change under 10h keeps its minutes.
  await openPage(view, 'long-one')
  assert.equal(cell('change-page'), 'Spent ≈ 11h $300')
  await goBack(view)
  await openPage(view, 'short-one')
  assert.equal(cell('change-page'), 'Spent 3h 15m $74')
  await goBack(view)
  await showTab(view, 'archived')
  assert.equal(cell('changes'), 'Spent 9h 59m $5')
  assert.equal(mark('changes'), undefined)
  // While rows show busy times too, in a cell at least a third of its row wide.
  await showTab(view, 'active')
  await pressHeader(view, 'busy')
  await openPage(view, 'long-one')
  assert.equal(cell('change-page'), 'Spent ≈ 11h $300')
  assert.deepEqual(mark('change-page'), ['≈', 'xs', true])
  assert.equal(share('change-page'), '33%')
  await goBack(view)
  assert.equal(cell('changes'), 'Spent ≈ 14h $374')
  await done(view)
  // Under an hour, a time and a cost fit an equal share, and without a cost the time alone does.
  const short = await mountWith([
    { ...change('quick-one', work()), busyMs: 13 * 60_000, cost: 6 },
    { ...change('long-unpriced', work()), busyMs: hours(2, 0) },
  ])
  await openPage(short, 'quick-one')
  assert.deepEqual(
    [
      text(short, 'change-page-dashboard-spent'),
      short.find({ testId: 'change-page-dashboard-spent' })?.props.minWidth,
    ],
    ['Spent 13m $6', 0]
  )
  await goBack(short)
  await openPage(short, 'long-unpriced')
  assert.deepEqual(
    [
      text(short, 'change-page-dashboard-spent'),
      short.find({ testId: 'change-page-dashboard-spent' })?.props.minWidth,
    ],
    ['Spent 2h 00m', 0]
  )
  await done(short)
})

// change-list, "Remembered times": the exception for changes that an earlier version was left showing the times for
test('reads the old choice of a scope until the person first makes the one for its list', async () => {
  const timed = [
    group(
      '1. Work',
      { ...task('1.1', true), busyMs: 60_000 },
      task('1.2', false)
    ),
  ]
  const logged = { ...archived('2026-12-17-logged', timed), busyMs: 60_000 }
  const shownTimes = (view: TestPanel) =>
    nodes(view).some(
      (node) => node.key === 'changes-amount-archive/2026-12-17-logged'
    )
  // Times shown among the sample changes before it was one choice: shown still.
  let view = await mountWith([], [logged], {
    persisted: {
      plugin: {
        memory: {
          scopes: { sample: { changes: {}, rowTimes: true } },
          recent: ['sample'],
        },
      },
    },
  })
  await showTab(view, 'archived')
  assert.deepEqual(
    [shownTimes(view), headerEntries(view)?.[1]],
    [true, ['Busy', 'current']]
  )
  await done(view)
  // Among another scope's changes only: hidden among the sample changes.
  view = await mountWith([], [logged], {
    persisted: {
      plugin: {
        memory: {
          scopes: { 'worktree:workspace-1': { changes: {}, rowTimes: true } },
          recent: ['worktree:workspace-1'],
        },
      },
    },
  })
  await showTab(view, 'archived')
  assert.equal(
    shownTimes(view),
    false,
    'hidden among the sample changes, where nobody showed them'
  )
  // A press chooses for the list, whatever scope shows.
  await pressHeader(view, 'busy')
  assert.equal(shownTimes(view), true)
  assert.deepEqual(view.persisted.plugin?.rowAmounts, { archive: 'time' })
  await done(view)
})

test('[lJvILkT5ubOgkz2F5W2ZOH] rounds the percentage in the progress row to a whole number, but never to an end it has not reached', async () => {
  // "A share that rounds to an end".
  const tasks = (checked: number) => [
    group(
      '1. Many',
      ...Array.from({ length: 300 }, (_, i) => task(`1.${i + 1}`, i < checked))
    ),
  ]
  for (const [checked, shown] of [
    [1, '1/300 · 1%'],
    [299, '299/300 · 99%'],
  ] as const) {
    const view = await mountWith([change('many', tasks(checked))])
    assert.deepEqual(await underLine(view, 'many'), [[shown, 'muted']])
    await done(view)
  }
})

test('[BaMeyj4Z5DhHH7NOuYGi9a] starts an archived change\'s progress row with "<1d" when it was archived the day it was created, and its archive date in the middle', async () => {
  // "Less than a day". The date as Orca writes its own, without the year while it is the current one.
  const year = new Date().getFullYear()
  const name = `${year}-12-17-quick-fix`
  const view = await mountWith(
    [],
    [
      {
        ...archived(name, [group('1. Fix', task('1.1', true))]),
        created: `${year}-12-17`,
      },
    ]
  )
  await showTab(view, 'archived')
  assert.deepEqual(await underLine(view, `archive/${name}`), [
    ['<1d', 'muted'],
    ['Dec 17', 'muted'],
    ['1 · 100%', 'muted'],
  ])
  await done(view)
})

test("[iqFa1q8abqBROeI5uCwTlh] [hD3SHLv1i4FG29LhCfKqUJ] [cBKKkefW7mRlAC279X07Zg] [aE16dEkOsY5U73aFkSIHha] starts a change's progress row with its time and cost, a dot apart, and an archived change's with its days in the middle", async () => {
  const year = new Date().getFullYear()
  const name = `${year}-12-19-show-spent-times`
  const tidy = [group('1. Tidy', task('1.1', true))]
  const view = await mountWith(
    // An active change's row shows its cost too.
    [{ ...change('add-notes', tidy), busyMs: 73 * 60_000, cost: 2 }],
    [
      { ...archived(name, tidy), busyMs: 73 * 60_000, cost: 12.345 },
      // Without a cost, as when the rates can't price a request, its time alone.
      { ...archived(`${year}-12-18-unpriced`, tidy), busyMs: 60_000 },
    ]
  )
  assert.deepEqual(await underLine(view, 'add-notes'), [
    ['1h 13m · $2', 'muted'],
    ['1 · 100%', 'muted'],
  ])
  await showTab(view, 'archived')
  // Its time and cost at the start, its days in the middle, and its count at the end, all muted.
  assert.deepEqual(await underLine(view, `archive/${name}`), [
    ['1h 13m · $12', 'muted'],
    ['Dec 19', 'muted'],
    ['1 · 100%', 'muted'],
  ])
  // The two ends take equal shares of the row and the middle its own width, so it stands in the middle.
  await openPage(view, `archive/${name}`)
  assert.deepEqual(
    view
      .findAll({ type: 'Box' })
      .filter((item) =>
        item.path.includes(`/change-page-progress-archive/${name}/`)
      )
      .map(({ props }) => [
        props.grow,
        props.width,
        props.shrink,
        props.justify,
      ])
      .slice(-3),
    [
      [true, 0, undefined, undefined],
      [undefined, undefined, false, undefined],
      [true, 0, undefined, 'end'],
    ]
  )
  // In a narrow panel the two ends give way, with an ellipsis, and the days in the middle stay whole.
  assert.deepEqual(
    view
      .findAll({ type: 'Text' })
      .filter((item) =>
        item.path.includes(`/change-page-progress-archive/${name}/`)
      )
      .slice(progressTitles(view, `archive/${name}`).length)
      .map(({ props }) => props.truncate ?? false),
    [true, false, true]
  )
  await goBack(view)
  assert.deepEqual(
    (await underLine(view, `archive/${year}-12-18-unpriced`)).slice(0, 2),
    [
      ['1m', 'muted'],
      ['Dec 18', 'muted'],
    ]
  )
  await done(view)
})

test("[4Gy9QHeNxTwipBpeoysx3x] [nOaPF05KD8mqrd3u8BIsob] starts an archived change's progress row with its archive date alone without a time", async () => {
  const view = await mountWith(
    [],
    [
      archived('2019-01-01-no-created', [group('1. Fix', task('1.1', true))]),
      archived('old-experiment', [group('1. Fix', task('1.1', true))]),
      {
        ...archived('old-logged', [group('1. Fix', task('1.1', true))]),
        busyMs: 13 * 60_000,
      },
    ]
  )
  await showTab(view, 'archived')
  // With the year, as it isn't the current one.
  assert.deepEqual(await underLine(view, 'archive/2019-01-01-no-created'), [
    ['Jan 1, 2019', 'muted'],
    ['1 · 100%', 'muted'],
  ])
  // A name without a date: the count alone.
  assert.deepEqual(await underLine(view, 'archive/old-experiment'), [
    ['1 · 100%', 'muted'],
  ])
  // A name without a date, but a time: the time alone.
  assert.deepEqual(await underLine(view, 'archive/old-logged'), [
    ['13m', 'muted'],
    ['1 · 100%', 'muted'],
  ])
  await done(view)
})

// Groups, tasks, the read-only checklist and changes without tasks.

test('[VEmBzx2ZyWKPS3mxn8SrnC] [6crcvD5b5EZJWuEU7EcdK0] [ChppMPKYl17uMDhpsciEWC] [x4Tzmp9GBlWAFsszZz53F3] [NTEpzNm4YIIEFfNK9eek5n] [gWNnwg2YnKhP4FNz1tqiZs] lists the task groups with their counts, leaving out groups without tasks', async () => {
  const view = await mountWith([
    change('add-data-worker', [
      group('1. Worker entry', task('1.1', true), task('1.2', true)),
      group(
        '2. Load changes',
        task('2.1', false),
        task('2.2', false),
        task('2.3', false),
        task('2.4', false)
      ),
      group('Workflow follow-up'),
    ]),
  ])
  await openPage(view, 'add-data-worker')
  assert.equal(
    text(view, 'change-page-group-add-data-worker:1'),
    '1. Worker entry 2'
  )
  // None checked: the total alone.
  assert.equal(
    text(view, 'change-page-group-add-data-worker:2'),
    '2. Load changes 4'
  )
  // Each title is one line of 12px text, shortened to fit: its number, muted, as a task's is, a
  // space, then the rest, not muted: the same colour as a change's name.
  assert.deepEqual(
    [1, 2].map((n) => line(view, `change-page-group-add-data-worker:${n}`)),
    [
      ['1.', true, ' Worker entry', 'xs', true, false],
      ['2.', true, ' Load changes', 'xs', true, false],
    ]
  )
  const plain = ['Box', undefined, undefined, false]
  assert.deepEqual(
    [1, 2].map((n) => count(view, `change-page-count-add-data-worker:${n}`)),
    [
      [plain, ['2', 'xs', 'success']],
      [plain, ['4', 'xs', 'muted']],
    ],
    'each group count is plain text, muted with none checked, green once the group is done'
  )
  assert.deepEqual(
    [1, 2].map((n) =>
      countLine(view, `change-page-count-add-data-worker:${n}`)
    ),
    [
      [24, bar(100, 2, 2)],
      [24, empty],
    ],
    'then a progress line, full once the group is done'
  )
  assert.equal(
    view.find({ testId: 'change-page-group-add-data-worker:3' }),
    null,
    'no row for the notes-only group'
  )
  assert.ok(
    !(text(view, 'change-page-body-add-data-worker:tasks') ?? '').includes(
      'Workflow follow-up'
    )
  )
  // Group 1 comes first, after the progress line and the strip; group 2 (open) then lists its tasks.
  assert.deepEqual(detailKeys(view, 'change-page').slice(0, 5), [
    'progress-add-data-worker',
    'artifacts-add-data-worker',
    'group-add-data-worker:1',
    'group-add-data-worker:2',
    'task-add-data-worker:2:1',
  ])
  await done(view)
})

test('[a1eSPWdB1PzWmTsBGLgSS2] [iSod4xOfqAIU4voAyUBLM2] opens and collapses a group from its chevron, named after the group', async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  const chevron = () =>
    view.find({ testId: 'change-page-chevron-add-data-worker:1' })
  assert.deepEqual(
    [chevron()?.label, chevron()?.props.icon, chevron()?.props.size],
    ['Expand 1. Worker entry', 'next', 'xs']
  )
  assert.equal(
    view.find({ testId: 'change-page-task-add-data-worker:1:1' }),
    null,
    'collapsed: no tasks'
  )
  // At the page's left edge, as its strip is.
  const groupIndents = nodes(view)
    .filter((node) => node.key?.startsWith('change-page-group-'))
    .map((node) => startOf(view, node.key ?? ''))
  assert.deepEqual(groupIndents, [0, 0, 0])

  await pressChevron(view, 'add-data-worker', 1)
  assert.deepEqual(
    [chevron()?.label, chevron()?.props.icon],
    ['Collapse 1. Worker entry', 'expand']
  )
  const keys = detailKeys(view, 'change-page')
  const at = keys.indexOf('group-add-data-worker:1')
  assert.deepEqual(
    keys.slice(at + 1, at + 3),
    ['task-add-data-worker:1:1', 'task-add-data-worker:1:2'],
    'its tasks under it'
  )

  await pressChevron(view, 'add-data-worker', 1)
  assert.equal(
    view.find({ testId: 'change-page-task-add-data-worker:1:1' }),
    null,
    'collapsed again'
  )
  await done(view)
})

test('[xgHx6medC7fyQXZuuH3188] [pQDTUXzUDM2dChkh0AmWSk] [0MUZf8hcxt4VFlOp7depVz] [YGcZIglkdalBtLwTfSxYsS] [fkOVag7W0KdW9kzS11byE3] [vXG04UiH7JMOfivKESF5Lr] shows each task with its mark, its number and the first line of its text', async () => {
  const long =
    "Parse each change's `tasks.md` into task groups, keeping `## ` headings as titles and every `- [ ] X.Y` line as a task.\n- nested bullet\n\nVerify with fixtures."
  const view = await mountWith([
    change('add-data-worker', [
      group('2. Load changes', task('2.1', true), task('2.2', false, long)),
    ]),
  ])
  // Its only group holds the first unchecked task, so it is open already.
  await openPage(view, 'add-data-worker')
  // Keyed by position: the first group's first and second tasks.
  assert.equal(
    text(view, 'change-page-task-add-data-worker:1:1'),
    '● 2.1 Task 2.1'
  )
  const row = view.find({ testId: 'change-page-task-add-data-worker:1:2' })
  assert.equal(
    row?.text,
    // `text` collapses runs of spaces, such as the one a removed "`## `" leaves.
    "○ 2.2 Parse each change's tasks.md into task groups, keeping ## headings as titles and every - [ ] X.Y line as a task.",
    'the first line only, without backticks'
  )
  // What the box of a row's mark holds, after the space before it.
  const marks = [1, 2].map((i) => {
    const drawn = nodes(view).find(
      ({ key }) => key === `change-page-task-add-data-worker:1:${i}`
    )
    const [mark] = boxes(boxes(drawn?.children)[1]?.children)
    return [mark?.type, mark?.props, mark?.children]
  })
  assert.deepEqual(marks, [
    ['Text', doneMark, ['●']],
    ['Text', { size: 'xs', muted: true }, ['○']],
  ])
  assert.deepEqual(
    [1, 2].map((i) => line(view, `change-page-task-add-data-worker:1:${i}`)),
    [
      ['2.1', true, ' Task 2.1', 'xs', true, false],
      [
        '2.2',
        true,
        " Parse each change's tasks.md into task groups, keeping ##  headings as titles and every - [ ] X.Y line as a task.",
        'xs',
        true,
        false,
      ],
    ],
    'after the mark, one line: the number, muted, a space, then the text, shortened to fit'
  )
  // The mark's left edge sits 1px before where the group's title starts, 23px in: it is drawn from
  // the left of a 16px box, so the number starts 4px after the 12px mark.
  const taskRows = nodes(view).filter((node) =>
    node.key?.startsWith('change-page-task-')
  )
  const indents = taskRows.map((node) => startOf(view, node.key ?? ''))
  assert.deepEqual(indents, [23, 23])
  const markBoxes = taskRows.map((node) => {
    const props = (node.children?.[1] as TreeSnapshot | undefined)?.props
    return [props?.width, props?.align, props?.shrink]
  })
  assert.deepEqual(markBoxes, Array(2).fill([16, 'start', false]))
  await done(view)
})

test("[MvKdPbIeEd9qMS49cphmUs] [ufc5Vrvm7vnAzwdHjzzBai] [MrCpJ3vyTR7pqYOTiO68k6] [5yprubRqHgEZYXE3MCUB5N] shows a task's full text in its row while its details show, each line on its own", async () => {
  const long =
    "Parse each change's `tasks.md` into task groups, keeping every `- [ ] X.Y` line as a task.\nVerify with `fixtures`.\n\nThen a last line."
  const view = await mountWith([
    change('add-data-worker', [
      group('2. Load changes', task('2.1', false, long)),
    ]),
  ])
  await openPage(view, 'add-data-worker')
  const row = () =>
    nodes(view).find(
      (node) => node.key === 'change-page-task-add-data-worker:1:1'
    )
  const label = () => row()?.children?.[2] as TreeSnapshot | undefined
  const first =
    "Parse each change's tasks.md into task groups, keeping every - [ ] X.Y line as a task."
  const shortened = ['2.1', true, ` ${first}`, 'xs', true, false]
  assert.deepEqual(
    line(view, 'change-page-task-add-data-worker:1:1'),
    shortened,
    'the first line alone, shortened'
  )

  await view.press({ testId: 'change-page-expander-add-data-worker:1:1' })
  // The label is now one block, the column of lines itself, in place of the number's cell and the
  // text's: the row holds the indent, the mark, the column and the expander.
  assert.deepEqual(
    (row()?.children ?? []).map(
      (child) => (child as TreeSnapshot).key ?? (child as TreeSnapshot).type
    ),
    [
      'Box',
      'Box',
      'change-page-task-details-add-data-worker:1:1',
      'change-page-expander-add-data-worker:1:1',
    ],
    'the indent, the mark, the full text and the expander'
  )
  // Each line is an untruncated Text of its own, whole and without backticks, the blank line left
  // out. The first starts with the number, a muted Text inside it, which Orca draws inline, so what
  // wraps starts under the number.
  const lines = (label()?.children ?? []) as TreeSnapshot[]
  assert.deepEqual(
    lines.map((line) => [
      line.type,
      line.props?.size,
      line.props?.truncate ?? false,
    ]),
    Array(3).fill(['Text', 'xs', false])
  )
  const number = lines[0]?.children?.[0] as TreeSnapshot | undefined
  assert.deepEqual(
    [number?.type, number?.props?.muted, number?.children],
    ['Text', true, ['2.1']],
    'the number, muted'
  )
  assert.equal(
    text(view, 'change-page-task-details-add-data-worker:1:1'),
    `2.1 ${first} Verify with fixtures. Then a last line.`,
    'the number, a space, then the lines'
  )
  // The row aligns its parts to the top, and the column pads 4px above and below, so the mark,
  // centered in its 24px box, and the 24px expander sit level with the first line.
  assert.deepEqual(
    [row()?.props?.align, label()?.props?.paddingY],
    ['start', 'xs'],
    'level with the first line'
  )

  await view.press({ testId: 'change-page-expander-add-data-worker:1:1' })
  assert.deepEqual(
    line(view, 'change-page-task-add-data-worker:1:1'),
    shortened,
    'the first line alone again'
  )
  assert.deepEqual(
    [row()?.props?.align, label()?.props?.paddingY],
    ['center', undefined]
  )
  await done(view)
})

test("keeps a task's number when its details show and it has no text", async () => {
  const view = await mountWith([
    change('add-data-worker', [
      group('2. Load changes', task('2.1', false, '``')),
    ]),
  ])
  await openPage(view, 'add-data-worker')
  await view.press({ testId: 'change-page-expander-add-data-worker:1:1' })
  assert.equal(
    text(view, 'change-page-task-details-add-data-worker:1:1'),
    '2.1'
  )
  await done(view)
})

test("[3YBjuuowSU52FUmOdBu0xK] keeps the checklist read-only: a task row's only control is its details expander", async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  for (let n = 1; n <= 3; n++) {
    if (!openGroups(view, 'add-data-worker').includes(n))
      await pressChevron(view, 'add-data-worker', n)
  }
  const taskRows = nodes(view).filter((node) =>
    node.key?.startsWith('change-page-task-')
  )
  assert.equal(taskRows.length, 6, 'every task shows')
  const controls = [
    'Button',
    'IconButton',
    'Link',
    'Checkbox',
    'Switch',
    'ListItem',
  ]
  const inside = (node: TreeSnapshot): TreeSnapshot[] =>
    (node.children ?? []).flatMap((child) =>
      typeof child === 'object' && child ? [child, ...inside(child)] : []
    )
  assert.deepEqual(
    taskRows
      .flatMap(inside)
      .filter((node) => controls.includes(node.type))
      .map((node) => [node.type, node.key]),
    ['1:1', '1:2', '2:1', '2:2', '3:1', '3:2'].map((at) => [
      'IconButton',
      `change-page-expander-add-data-worker:${at}`,
    ]),
    'no checkbox, only the expander'
  )
  assert.ok(
    taskRows.every((node) => node.props?.onPress === undefined),
    'the row itself is not pressable'
  )
  await done(view)
})

test("[0MUZf8hcxt4VFlOp7depVz] [MvKdPbIeEd9qMS49cphmUs] [ufc5Vrvm7vnAzwdHjzzBai] [eAVoa4VlGL8s7Rfh5WfE3h] shows and hides a task's details from the expander at the end of its row", async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  // Group 2 holds the first unchecked task, so it is open: its first task is 2.1.
  const expander = () =>
    view.find({ testId: 'change-page-expander-add-data-worker:2:1' })
  const row = nodes(view).find(
    (node) => node.key === 'change-page-task-add-data-worker:2:1'
  )
  assert.equal(
    (row?.children?.at(-1) as TreeSnapshot | undefined)?.key,
    'change-page-expander-add-data-worker:2:1',
    'at the end of the row'
  )
  assert.deepEqual(
    [expander()?.label, expander()?.props.icon, expander()?.props.size],
    ['Show details for task 2.1', 'add', 'xs']
  )
  assert.equal(
    view.find({ testId: 'change-page-task-details-add-data-worker:2:1' }),
    null
  )
  const before = text(view, 'change-page-task-add-data-worker:2:1')

  await view.press({ testId: 'change-page-expander-add-data-worker:2:1' })
  assert.deepEqual(
    [expander()?.label, expander()?.props.icon],
    ['Hide details for task 2.1', 'remove']
  )
  // The task's own row shows its full text, in place of its first line: nothing comes under it.
  const keys = detailKeys(view, 'change-page')
  const at = keys.indexOf('task-add-data-worker:2:1')
  assert.deepEqual(
    keys.slice(at + 1, at + 3),
    ['task-details-add-data-worker:2:1', 'task-add-data-worker:2:2'],
    'its full text, then the next task: no line under it'
  )
  assert.ok(
    view
      .find({ testId: 'change-page-task-details-add-data-worker:2:1' })
      ?.path.includes('/change-page-task-add-data-worker:2:1/'),
    'in its row'
  )
  assert.equal(
    text(view, 'change-page-task-details-add-data-worker:2:1'),
    '2.1 Task 2.1'
  )
  assert.ok(
    !view
      .findAll({ type: 'Text' })
      .some((item) => item.text.includes('Details will show up here'))
  )

  // A second task's details show too, without hiding the first's.
  await view.press({ testId: 'change-page-expander-add-data-worker:2:2' })
  assert.ok(
    view.find({ testId: 'change-page-task-details-add-data-worker:2:1' }),
    'the first still shows'
  )
  assert.ok(
    view.find({ testId: 'change-page-task-details-add-data-worker:2:2' }),
    'the second shows'
  )

  await view.press({ testId: 'change-page-expander-add-data-worker:2:1' })
  assert.equal(
    view.find({ testId: 'change-page-task-details-add-data-worker:2:1' }),
    null,
    'hidden again'
  )
  assert.equal(expander()?.label, 'Show details for task 2.1')
  assert.equal(
    text(view, 'change-page-task-add-data-worker:2:1'),
    before,
    'checked or unchecked as it was'
  )
  await done(view)
})

test("[UvhrBUeVlD3nWTm1s04Nn1] [JEGizd5h4l4vf1R3NbuMIw] says in the name of a task's details button that the task is done, and not in its tooltip", async () => {
  // Task 2.1 is done and 2.2 isn't.
  const view = await mountWith([worker(3)])
  await openPage(view, 'add-data-worker')
  const buttons = () =>
    [1, 2].map((i) => {
      const button = view.find({
        testId: `change-page-expander-add-data-worker:2:${i}`,
      })
      return [button?.label, button?.props.tooltip]
    })
  assert.deepEqual(buttons(), [
    ['Show details for task 2.1, done', 'Expand'],
    ['Show details for task 2.2', 'Expand'],
  ])
  for (const i of [1, 2])
    await view.press({ testId: `change-page-expander-add-data-worker:2:${i}` })
  assert.deepEqual(buttons(), [
    ['Hide details for task 2.1, done', 'Collapse'],
    ['Hide details for task 2.2', 'Collapse'],
  ])
  await done(view)
})

test('shows tasks that repeat a number, as a mistyped tasks.md can', async () => {
  const view = await mountWith([
    change('add-data-worker', [
      group(
        '1. Worker entry',
        task('1.1', false, 'First'),
        task('1.1', false, 'Second')
      ),
      group('2. Load changes', task('1.1', false, 'Third')),
    ]),
  ])
  await openPage(view, 'add-data-worker')
  await pressChevron(view, 'add-data-worker', 2)
  assert.deepEqual(
    ['1:1', '1:2', '2:1'].map((at) =>
      text(view, `change-page-task-add-data-worker:${at}`)
    ),
    ['○ 1.1 First', '○ 1.1 Second', '○ 1.1 Third'],
    'every task shows, each under its own key'
  )
  await done(view)
})

test('[4UMNnnfOOBDiSbhMU4BkBS] says "No tasks yet." under the artifacts of a change without task groups', async () => {
  const states = artifacts({
    proposal: 'done',
    specs: 'ready',
    design: 'ready',
    tasks: 'blocked',
  })
  const view = await mountWith([change('add-view-switcher', [], states)])
  await openPage(view, 'add-view-switcher')
  assert.deepEqual(detailKeys(view, 'change-page'), [
    'progress-add-view-switcher',
    'artifacts-add-view-switcher',
    'no-tasks-add-view-switcher',
  ])
  assert.equal(
    text(view, 'change-page-no-tasks-add-view-switcher'),
    'No tasks yet.'
  )
  assert.equal(
    startOf(view, 'change-page-no-tasks-add-view-switcher'),
    24,
    'where group titles start'
  )
  await done(view)
})

// Changes without artifacts, such as those on a schema other than spec-driven.

test("[0MUZf8hcxt4VFlOp7depVz] [5yprubRqHgEZYXE3MCUB5N] gives a task's full text and its first line, without code marks", () => {
  const three = {
    id: '2.1',
    done: false,
    text: 'Read `tasks.md`\nkeep `## ` headings\nand the `last` line',
  }
  assert.equal(
    taskText(three),
    'Read tasks.md\nkeep ##  headings\nand the last line',
    'every line kept, no backticks'
  )
  assert.equal(taskLine(three), 'Read tasks.md', 'the first line alone')
  assert.equal(
    taskLine({ id: '1', done: false, text: '' }),
    '',
    'an empty text'
  )
})

// change-page, "Long texts in a task list"

test("[cfvh0vEYdSysyArfHVgmw1] [clIC35IF9KBWwdyk6VPclu] [Z6CRFquZzaFA1N5i7sMPwN] cuts a task's first line after 300 characters until its details show, and the details after 10,000 or 200 lines", async () => {
  const lines = (count: number) =>
    Array.from({ length: count }, (_, n) => `Line ${n + 1}`).join('\n')
  const texts = [
    'a'.repeat(2000),
    'b'.repeat(300),
    'c'.repeat(20_000),
    lines(3000),
    lines(200),
  ]
  const view = await mountWith([
    change('long', [
      group(
        '1. Long',
        ...texts.map((text, i) => task(`1.${i + 1}`, false, text))
      ),
    ]),
  ])
  await openPage(view, 'long')
  const row = (i: number) => text(view, `change-page-task-long:1:${i}`)
  assert.deepEqual([1, 2, 3, 4].map(row), [
    `○ 1.1 ${'a'.repeat(300)}…`,
    `○ 1.2 ${'b'.repeat(300)}`,
    `○ 1.3 ${'c'.repeat(300)}…`,
    '○ 1.4 Line 1',
  ])
  for (let i = 1; i <= 5; i++)
    await view.press({ testId: `change-page-expander-long:1:${i}` })
  assert.deepEqual([1, 2, 3].map(row), [
    `○ 1.1 ${'a'.repeat(2000)}`,
    `○ 1.2 ${'b'.repeat(300)}`,
    `○ 1.3 ${'c'.repeat(10_000)}…`,
  ])
  assert.deepEqual([4, 5].map(row), [
    `○ 1.4 ${lines(200).replaceAll('\n', ' ')}…`,
    `○ 1.5 ${lines(200).replaceAll('\n', ' ')}`,
  ])
  // "More lines than a page takes": the row ends with the button that hides them.
  const cut = nodes(view).find(({ key }) => key === 'change-page-task-long:1:4')
  const button = boxes(cut?.children).at(-1)
  assert.deepEqual(
    [button?.key, button?.props?.label],
    ['change-page-expander-long:1:4', 'Hide details for task 1.4']
  )
  await done(view)
})

test('cuts the title of a group after 300 characters, in the name of its chevron too', async () => {
  // Orca refuses a layout with a text over 16,384 characters, and draws a placeholder for a button named with over
  // 1,024.
  const view = await mountWith([
    change('long', [group(`1. ${'x'.repeat(20_000)}`, task('1.1', false))]),
  ])
  await openPage(view, 'long')
  const cut = `1. ${'x'.repeat(297)}…`
  assert.equal(text(view, 'change-page-group-long:1'), `${cut} 1`)
  assert.equal(
    view.find({ testId: 'change-page-chevron-long:1' })?.label,
    `Collapse ${cut}`
  )
  await pressChevron(view, 'long', 1)
  assert.deepEqual(openGroups(view, 'long'), [], 'it closes')
  await done(view)
})

test('[NTEpzNm4YIIEFfNK9eek5n] [hUIHHaam8oWAhvLYMZrqrs] splits a group title into its number and the rest', () => {
  assert.deepEqual(splitGroupTitle('1. Worker entry'), {
    number: '1.',
    name: 'Worker entry',
  })
  assert.deepEqual(splitGroupTitle('2.3 Parse tasks'), {
    number: '2.3',
    name: 'Parse tasks',
  })
  assert.deepEqual(splitGroupTitle('README'), { name: 'README' }, 'no number')
  assert.deepEqual(splitGroupTitle('1.2. Nested'), {
    number: '1.2.',
    name: 'Nested',
  })
  assert.deepEqual(
    splitGroupTitle('2024 roadmap'),
    { name: '2024 roadmap' },
    'a number without a dot is part of the title'
  )
})

test("[hUIHHaam8oWAhvLYMZrqrs] shows a group's title without a number whole, in the color of a change's name", async () => {
  const view = await mountWith([
    change('plan', [group('2024 roadmap', task('1.1', false))]),
  ])
  /** The first text in the row keyed `key`, as [its words, its tone, whether it is muted]. */
  const firstText = (key: string) => {
    const [first] = view
      .findAll({ type: 'Text' })
      .filter(({ path }) => path.includes(`/${key}/`))
    return [first?.text, first?.props.tone, first?.props.muted ?? false]
  }
  assert.deepEqual(firstText('changes-row-plan'), ['plan', undefined, false])
  await openPage(view, 'plan')
  assert.deepEqual(firstText('change-page-group-plan:1'), [
    '2024 roadmap',
    undefined,
    false,
  ])
  await done(view)
})

// The current group and the person's own choices.

test('[nHxhJJClfXLI1GvNU2Kaer] opens the group with the first unchecked task and collapses the rest', async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  assert.deepEqual(openGroups(view, 'add-data-worker'), [2])
  assert.ok(
    view.find({ testId: 'change-page-task-add-data-worker:2:1' }),
    'and lists its tasks'
  )
  assert.equal(
    view.find({ testId: 'change-page-task-add-data-worker:1:1' }),
    null
  )
  assert.equal(
    view.find({ testId: 'change-page-task-add-data-worker:3:1' }),
    null
  )
  await done(view)
})

test('[kKnmzvCjQcVA7MjmFVn8yz] collapses every group once every task is checked', async () => {
  const view = await mountWith([
    change('add-openspec-panel', [
      group('1. One', task('1.1', true)),
      group('2. Two', task('2.1', true)),
    ]),
  ])
  await openPage(view, 'add-openspec-panel')
  assert.deepEqual(openGroups(view, 'add-openspec-panel'), [])
  assert.equal(
    detailKeys(view, 'change-page').filter((key) => key.startsWith('task-'))
      .length,
    0
  )
  await done(view)
})

test('[Sy9Lmr7CdjUZlMCSLAqMO8] moves the open group with the work after a reload', async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  assert.deepEqual(openGroups(view, 'add-data-worker'), [2])
  await reload(view, [worker(4)])
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [3],
    'group 2 is done: it closes and group 3 opens'
  )
  await done(view)
})

test('[NkyJe7fPkg1o4eYmaPEfJZ] keeps a group the person opened open across a reload', async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  await pressChevron(view, 'add-data-worker', 1)
  assert.deepEqual(openGroups(view, 'add-data-worker'), [1, 2])
  await reload(view, [worker()])
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [1, 2],
    'group 1 stays open'
  )
  // Untouched groups still follow the work.
  await reload(view, [worker(4)])
  assert.deepEqual(openGroups(view, 'add-data-worker'), [1, 3])
  await done(view)
})

test('[wQWBC7e2rDc0kp0mZb5Unn] keeps a group the person collapsed collapsed when the page closes and opens again', async () => {
  const view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  await pressChevron(view, 'add-data-worker', 2)
  assert.deepEqual(openGroups(view, 'add-data-worker'), [])
  await goBack(view)
  await openPage(view, 'add-data-worker')
  assert.deepEqual(openGroups(view, 'add-data-worker'), [], 'still collapsed')
  await reload(view, [worker()])
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [],
    'and after a reload'
  )
  await done(view)
})

test('keeps a separate choice for each of two groups with the same title', async () => {
  const twins = () =>
    change('add-data-worker', [
      group('Tests', task('1.1', false)),
      group('Tests', task('2.1', false)),
      group('Docs', task('3.1', false)),
    ])
  const view = await mountWith([twins()])
  await openPage(view, 'add-data-worker')
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [1],
    'the first "Tests" is current'
  )
  await pressChevron(view, 'add-data-worker', 2)
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [1, 2],
    'opening the second leaves the first as it was'
  )
  await pressChevron(view, 'add-data-worker', 1)
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [2],
    'collapsing the first leaves the second open'
  )
  await reload(view, [twins()])
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [2],
    'both choices survive a reload'
  )
  await done(view)
})

// Remembered choices: a second mount with what the first persisted stands for the panel shown again
// after being hidden, which Orca unloads, and for Orca restarted (see `remount`).

test('[BjDjkGTGGChbxfLjc8rUep] [wN1QhhKIhLOleq7R14S7oM] keeps the groups the person opened or collapsed when the panel shows again, as after a restart', async () => {
  let view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  // The current group is the second: the person opens the first and collapses it.
  await pressChevron(view, 'add-data-worker', 1)
  await pressChevron(view, 'add-data-worker', 2)
  assert.deepEqual(openGroups(view, 'add-data-worker'), [1])
  await goBack(view)
  view = await remount(view)
  // Only the person's own choices are stored, by change and by title, under the sample changes' scope.
  assert.deepEqual(view.persisted.plugin.memory, {
    scopes: {
      sample: {
        changes: {
          'add-data-worker': {
            groups: { '1. Worker entry\n0': true, '2. Load changes\n0': false },
          },
        },
      },
    },
    recent: ['sample'],
  })
  await openPage(view, 'add-data-worker')
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [1],
    'the first open, the current one collapsed'
  )
  await done(view)
})

test("[aBoJBGBPY4ihZQEZa24vHT] keeps a task's details shown when the panel shows again", async () => {
  let view = await mountWith([worker()])
  await openPage(view, 'add-data-worker')
  await view.press({ testId: 'change-page-expander-add-data-worker:2:1' })
  view = await remount(view)
  assert.equal(
    text(view, 'change-page-task-details-add-data-worker:2:1'),
    '2.1 Task 2.1',
    'its full text'
  )
  assert.equal(
    view.find({ testId: 'change-page-task-details-add-data-worker:2:2' }),
    null,
    'that task alone'
  )
  await done(view)
})

test("[gWNnwg2YnKhP4FNz1tqiZs] [5KlTvFmyrHXDILSVAp8jjb] shows the sample changes' pages as the spec's cases", async () => {
  const view = await mountPanel()
  await onPages(
    view,
    [
      'add-view-switcher',
      'add-openspec-panel',
      'add-data-worker',
      'update-readme',
    ],
    (name) => {
      if (name === 'add-view-switcher')
        assert.equal(
          text(view, `change-page-no-tasks-${name}`),
          'No tasks yet.'
        )
      const open: Record<string, number[]> = {
        'add-data-worker': [2],
        'update-readme': [1],
      }
      assert.deepEqual(
        openGroups(view, name),
        open[name] ?? [],
        `${name}: complete, or without tasks, none open`
      )
      assert.ok(
        !(text(view, `change-page-body-${name}:tasks`) ?? '').includes(
          'Workflow follow-up'
        ),
        'its notes-only section hidden'
      )
    }
  )
  await openPage(view, 'update-readme')
  assert.deepEqual(strip(view, 'update-readme'), [
    ['Tasks', true, false],
    ['Log', false, true],
    ['Artifacts', false, false],
  ])
  await pressEntry(view, 'update-readme', 'artifacts')
  assert.deepEqual(
    artifactRow(view, 'update-readme'),
    [
      ['Proposal', true, false],
      ['Specs', false, true],
      ['Design', false, false],
    ],
    'specs skipped'
  )
  await done(view)
})

// change-page, "Tasks that don't fit", "Which tasks show first", "A task list of any length" and "Groups that don't
// fit"

/** One group of `count` tasks, or `groups` groups of ten each, the first `checked` tasks of all checked. */
const tasksIn = ({
  groups = 1,
  count = 10,
  checked = 0,
}: {
  groups?: number
  count?: number
  checked?: number
}) =>
  Array.from({ length: groups }, (_, g) =>
    group(
      `${g + 1}. Group`,
      ...Array.from({ length: count }, (_, i) =>
        task(`${g + 1}.${i + 1}`, g * count + i < checked)
      )
    )
  )

/**
 * What stands under each open group of the change "long" on its page, as [the group's number, how many of its tasks,
 * the line that counts the others]. Fails unless the tasks are its first ones, in order, and that line comes last.
 */
function underGroups(view: TestPanel): [number, number, string?][] {
  return openGroups(view, 'long').map((n) => {
    const keys = treeRows(view, `change-page-children-long:${n}`).map(
      ({ key }) => key ?? ''
    )
    const shown = keys.filter((key) =>
      key.startsWith('change-page-task-')
    ).length
    const left = `change-page-tasks-left-long:${n}`
    const tasks = Array.from(
      { length: shown },
      (_, i) => `change-page-task-long:${n}:${i + 1}`
    )
    const line = keys.includes(left)
    assert.deepEqual(keys, [
      ...tasks,
      ...(line ? [left] : []),
      `change-page-end-long:${n}`,
    ])
    return line ? [n, shown, text(view, left)] : [n, shown]
  })
}

/** What the line about `count` tasks left out says, while other groups are open, or `alone`. */
const leftLine = (count: number, alone = false) =>
  `${count === 1 ? "1 task isn't" : `${count} tasks aren't`} shown.${alone ? '' : ' Collapse other groups to make room.'}`

/** Whether the line keyed `key`, which counts the tasks or groups left out, is muted. */
const isLineMuted = (view: TestPanel, key: string) =>
  view.findAll({ type: 'Text' }).find(({ path }) => path.includes(`/${key}/`))
    ?.props.muted === true

test('[mOB3sz1OfTwLmmJKUA9Cyv] [lAyvcdLdXDhsQh9CrNteni] shows as many tasks as fit with every group open, and counts the others under their groups', async () => {
  // "Every group opened"
  const view = await mountPage({
    item: change('long', tasksIn({ groups: 50 })),
  })
  assert.deepEqual(underGroups(view), [[1, 10]])
  await view.press({ testId: 'change-page-groups-long' })
  const under = underGroups(view)
  // The first groups are whole, one shows a part, and those after it none.
  const cut = under.findIndex(([, shown]) => shown < 10)
  assert.ok(cut > 20, `${cut} whole`)
  assert.deepEqual(
    under,
    Array.from({ length: 50 }, (_, i) => {
      const shown = i < cut ? 10 : i === cut ? under[cut][1] : 0
      return shown === 10 ? [i + 1, 10] : [i + 1, shown, leftLine(10 - shown)]
    })
  )
  assert.equal(
    under.at(-1)?.[2],
    "10 tasks aren't shown. Collapse other groups to make room."
  )
  assert.ok(isLineMuted(view, 'change-page-tasks-left-long:50'))
  assert.ok(layoutSize(view) > 4800, `${layoutSize(view)} of 5,000`)
  // "Making room"
  await view.press({ testId: 'change-page-groups-long' })
  await pressChevron(view, 'long', 50)
  assert.deepEqual(underGroups(view), [[50, 10]])
  await done(view)
})

test('[n8jJanbiB0LcHrJNkrCrAK] [FNKcyTgTqo6YodXhSIUo5D] counts the tasks of one group that is too long by itself, from where their text starts', async () => {
  // "One group too long by itself"
  const view = await mountPage({
    item: change('long', tasksIn({ count: 1000 })),
  })
  const [[, shown, line]] = underGroups(view)
  assert.ok(shown > 400 && shown < 450, `${shown} shown`)
  assert.equal(line, `${1000 - shown} tasks aren't shown.`)
  // Muted, in the rows' size, under the tasks' numbers.
  const key = 'change-page-tasks-left-long:1'
  assert.equal(
    startOf(view, key),
    startOf(view, 'change-page-task-long:1:1') + 16
  )
  const [words] = view
    .findAll({ type: 'Text' })
    .filter(({ path }) => path.includes(`/${key}/`))
  assert.deepEqual([words.props.size, words.props.muted], ['xs', true])
  await done(view)
  // "One task left out": a checked task takes some room off the others, so one of the two lists just doesn't fit.
  const lines: (string | undefined)[] = []
  for (const checked of [0, 1]) {
    const all = await mountPage({
      item: change('long', tasksIn({ count: 1000, checked })),
    })
    const [[, most]] = underGroups(all)
    await done(all)
    const more = await mountPage({
      item: change('long', tasksIn({ count: most + 1, checked })),
    })
    lines.push(underGroups(more)[0][2])
    await done(more)
  }
  assert.ok(lines.includes("1 task isn't shown."), lines.join())
})

test('[7i167SYyEdEYC5Fn7W2FLz] shows more of a long group once the sessions under it are collapsed', async () => {
  // "Sessions collapsed"
  const item = change('long', tasksIn({ count: 400 }))
  const view = await mountPage({
    item,
    chats: mostChats(['long', 'second', 'third']),
  })
  const [[, shown, line]] = underGroups(view)
  assert.ok(shown > 200 && shown < 300, `${shown} shown`)
  assert.equal(line, `${400 - shown} tasks aren't shown.`)
  // The earlier ones first, then the whole footer, and all of it again.
  await view.press({ testId: 'sessions-earlier-toggle' })
  const [[, more]] = underGroups(view)
  assert.ok(more > shown + 50 && more < 400, `${more} shown`)
  await view.press({ testId: 'sessions-toggle' })
  assert.deepEqual(underGroups(view), [[1, 400]])
  await view.press({ testId: 'sessions-toggle' })
  await view.press({ testId: 'sessions-earlier-toggle' })
  assert.deepEqual(underGroups(view), [[1, shown, line]])
  assert.deepEqual(view.errors, [])
  await done(view)
})

test('[UuxVL3uX5QIHZKWyswAKtw] leaves tasks out once the rows show times, and shows them again without', async () => {
  // "More at a row's end"
  const item = change('long', tasksIn({ groups: 2, count: 200 }))
  const timed = item.taskGroups.map((of) => ({
    ...of,
    tasks: of.tasks.map((it) => ({ ...it, busyMs: 60_000 })),
  }))
  const view = await mountPage({
    item: { ...item, taskGroups: timed, busyMs: 24_000_000 },
    left: { groups: { '2. Group\n0': true } },
  })
  const whole = [
    [1, 200],
    [2, 200],
  ]
  assert.deepEqual(underGroups(view), whole)
  await pressHeader(view, 'busy', 'tasks')
  assert.equal(text(view, 'change-page-task-time-long:1:200'), '1m')
  const [first, [, shown, line]] = underGroups(view)
  assert.deepEqual(first, [1, 200])
  assert.ok(shown > 50 && shown < 150, `${shown} shown`)
  assert.equal(line, leftLine(200 - shown))
  await pressHeader(view, 'tasks', 'tasks')
  assert.deepEqual(underGroups(view), whole)
  await done(view)
})

test('[7HOIcct0V4rCom0PkLG9so] [zXAFxVJfXVDKhpVffjL3KP] shows the tasks of the group with the first unchecked task before the others', async () => {
  // "Work in a late group"
  const view = await mountPage({
    item: change('long', tasksIn({ groups: 50, checked: 485 })),
  })
  assert.deepEqual(underGroups(view), [[49, 10]])
  await view.press({ testId: 'change-page-groups-long' })
  let under = underGroups(view)
  assert.deepEqual(
    [1, 48, 49, 50].map((n) => under[n - 1]),
    [
      [1, 10],
      [48, 0, leftLine(10)],
      [49, 10],
      [50, 0, leftLine(10)],
    ]
  )
  await done(view)
  // "Every task checked"
  const checked = await mountPage({
    item: change('long', tasksIn({ groups: 50, checked: 500 })),
  })
  assert.deepEqual(underGroups(checked), [])
  await checked.press({ testId: 'change-page-groups-long' })
  under = underGroups(checked)
  assert.deepEqual(
    [1, 49, 50].map((n) => under[n - 1]),
    [
      [1, 10],
      [49, 0, leftLine(10)],
      [50, 0, leftLine(10)],
    ]
  )
  await done(checked)
})

test('[Yjokj73QWuwvhZVgKjajvp] shows a long list again after the panel was hidden with every group open, and goes on updating', async () => {
  // "Shown again"
  const long = (checked: number) =>
    change('long', tasksIn({ groups: 50, checked }))
  let view = await mountWith([long(0)])
  await openPage(view, 'long')
  await view.press({ testId: 'change-page-groups-long' })
  view = await remount(view)
  assert.equal(text(view, 'change-page-title'), 'long')
  assert.equal(openGroups(view, 'long').length, 50)
  assert.equal(text(view, 'change-page-task-long:1:1'), '○ 1.1 Task 1.1')
  await reload(view, [long(1)])
  assert.equal(text(view, 'change-page-task-long:1:1'), '● 1.1 Task 1.1')
  await done(view)
})

/** The numbers of the groups of the change "long" whose rows its page draws, in the order it draws them. */
const drawnGroups = (view: TestPanel) =>
  nodes(view)
    .flatMap(
      ({ key }) => /^change-page-group-long:(\d+)$/.exec(key ?? '')?.[1] ?? []
    )
    .map(Number)

/** The numbers from 1 to `count`. */
const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1)

/** `count` groups of two tasks, the first of them checked in each. */
const startedGroups = (count: number) =>
  upTo(count).map((n) =>
    group(`${n}. Group`, task(`${n}.1`, true), task(`${n}.2`, false))
  )

test('[lgys1BiYtdhbBWs7S7X4IJ] shows the first of so many groups that their rows do not fit, then that at work, and counts the others', async () => {
  // "More groups than fit"
  const item = (checked: number) =>
    change('long', tasksIn({ groups: 1000, count: 3, checked }))
  const view = await mountWith([item(899 * 3)])
  await openPage(view, 'long')
  const shown = drawnGroups(view)
  assert.ok(shown.length > 200, `${shown.length} shown`)
  assert.deepEqual(shown, [...upTo(shown.length - 1), 900])
  assert.deepEqual(underGroups(view), [[900, 3]])
  const line = 'change-page-groups-left-long'
  assert.equal(
    text(view, line),
    `${1000 - shown.length} groups aren't shown. Collapse other groups to make room.`
  )
  assert.ok(isLineMuted(view, line))
  assert.equal(startOf(view, line), 24, 'where a title starts')
  assert.equal(pageRows(view).at(-1)?.key, line)
  await reload(view, [item(899 * 3 + 1)])
  assert.equal(text(view, 'change-page-count-long:900'), '1/3')
  // Collapsed, it leaves room for more, and there are no others to collapse.
  await pressChevron(view, 'long', 900)
  const more = drawnGroups(view)
  assert.deepEqual(more, [...upTo(more.length - 1), 900])
  assert.ok(more.length > shown.length)
  assert.equal(text(view, line), `${1000 - more.length} groups aren't shown.`)
  await done(view)
})

test('[z1baumVwcD8piPsAwqs7kB] leaves out the last groups once their rows no longer fit all open, and shows them again collapsed', async () => {
  // "Opening more groups than fit"
  const view = await mountPage({ item: change('long', startedGroups(200)) })
  const line = 'change-page-groups-left-long'
  assert.deepEqual(
    [drawnGroups(view), underGroups(view)],
    [upTo(200), [[1, 2]]]
  )
  assert.equal(view.find({ testId: line }), null)
  await view.press({ testId: 'change-page-groups-long' })
  const shown = drawnGroups(view)
  assert.ok(shown.length > 150 && shown.length < 200, `${shown.length} shown`)
  assert.deepEqual(shown, upTo(shown.length))
  assert.equal(openGroups(view, 'long').length, shown.length)
  assert.equal(
    text(view, line),
    `${200 - shown.length} groups aren't shown. Collapse other groups to make room.`
  )
  assert.ok(isLineMuted(view, line))
  await view.press({ testId: 'change-page-groups-long' })
  assert.deepEqual([drawnGroups(view), underGroups(view)], [upTo(200), []])
  assert.equal(view.find({ testId: line }), null)
  await done(view)
})

test('shows every group and the tasks at work over the longest Sessions footer', async () => {
  const groups = [
    ...startedGroups(99).map((of) => ({ ...of, tasks: of.tasks.slice(0, 1) })),
    ...tasksIn({ count: 5 }),
  ]
  const view = await mountPage({
    item: change('long', groups),
    chats: mostChats(['long', 'second', 'third']),
  })
  assert.deepEqual(
    [drawnGroups(view), underGroups(view)],
    [upTo(100), [[100, 5]]]
  )
  await done(view)
})

test("shows a task only where its details fit too, so a press on its button takes away only others' rows", async () => {
  const text = Array.from(
    { length: 40 },
    (_, n) => `Line ${n + 1} of a task that says a lot`
  ).join('\n')
  const tasks = Array.from({ length: 1000 }, (_, i) =>
    task(`1.${i + 1}`, false, text)
  )
  const view = await mountPage({
    item: change('long', [group('1. Long', ...tasks)]),
  })
  const [[, shown]] = underGroups(view)
  const isOpen = (n: number) =>
    view
      .find({ testId: `change-page-expander-long:1:${n}` })
      ?.label?.startsWith('Hide')
  const press = (n: number) =>
    view.press({ testId: `change-page-expander-long:1:${n}` })
  await press(shown)
  assert.deepEqual(
    [underGroups(view)[0][1], isOpen(shown)],
    [shown, true],
    'the last one keeps its place'
  )
  // The first one's push the last ones out, which come back with it.
  await press(1)
  assert.equal(isOpen(1), true)
  assert.ok(
    underGroups(view)[0][1] < shown,
    `${underGroups(view)[0][1]} of ${shown}`
  )
  await press(1)
  assert.deepEqual([underGroups(view)[0][1], isOpen(shown)], [shown, true])
  await press(shown)
  assert.deepEqual([underGroups(view)[0][1], isOpen(shown)], [shown, false])
  await done(view)
})

// What the rows count for as the view works out how many fit (see src/widgets/changes/room.ts), held to what they draw.

/**
 * The change `name` with a busy time and a cost on each of its tasks, and what opens all its groups and, for `details`, its tasks'
 * details.
 */
function allOpen(
  name: string,
  groups: TaskGroup[],
  details: boolean
): { item: Change; left: ChangeMemory } {
  const timed = groups.map((of) => ({
    ...of,
    tasks: of.tasks.map((it) => ({ ...it, busyMs: 60_000, cost: 1 })),
  }))
  const tasks = groups.flatMap((of, g) =>
    of.tasks.map((_, i) => `${g + 1}:${i + 1}`)
  )
  return {
    item: { ...change(name, timed), busyMs: 60_000_000, cost: 1000 },
    left: {
      groups: Object.fromEntries(
        groups.map(({ title }) => [`${title}\n0`, true])
      ),
      tasks: details ? tasks : [],
    },
  }
}

test('counts what the row of a group and of a task uses up of a layout, whatever their texts and the name of the change', async () => {
  const usual = ['One line', 'x'.repeat(300)]
  // Many lines, more than a row shows, and texts in a script that takes 3 bytes for each letter.
  const long = [
    'A line\n'.repeat(400),
    'x'.repeat(2500),
    'x'.repeat(20_000),
    '任'.repeat(300),
    '任'.repeat(20_000),
  ]
  for (const name of ['long', 'n'.repeat(255)]) {
    for (const words of [...usual, ...long]) {
      const title = words.split('\n')[0]
      const groups = [
        group('1. Work', task('1.1', false, words)),
        group('2. Started', task('2.1', true, words)),
        group(`3. ${title}`, task('3.1', false, words)),
      ]
      for (const amount of ['none', 'time', 'cost'] as const) {
        const timed = amount !== 'none'
        for (const open of [false, true]) {
          const { item, left } = allOpen(name, groups, open)
          const view = await mountPage({
            item,
            left,
            amount,
          })
          /**
           * Fails unless `count` is what the row keyed `key` uses up at least, and little more for a text that fits it.
           */
          const holds = (key: string, count: number, fits: boolean) => {
            const row = nodes(view).find((node) => node.key === key)
            const [drawn, uses] = row ? [sizeOf(row), weightOf(row)] : [0, 0]
            const most =
              fits && name === 'long' ? drawn + 2 : Number.POSITIVE_INFINITY
            assert.ok(
              drawn > 0 && count >= uses && count <= most,
              `${key}: ${count} for ${drawn} that use ${uses}`
            )
          }
          for (const [g, of] of item.taskGroups.entries()) {
            const fits = g < 2 || words === 'One line'
            holds(
              `change-page-group-${name}:${g + 1}`,
              groupNodes(of, { key: name, amount }),
              fits
            )
            const { nodes: count, most } = taskNodes(of.tasks[0], {
              key: name,
              open,
              timed,
            })
            holds(
              `change-page-task-${name}:${g + 1}:1`,
              count,
              usual.includes(words)
            )
            const other = taskNodes(of.tasks[0], {
              key: name,
              open: !open,
              timed,
            })
            assert.equal(
              most,
              Math.max(count, other.nodes),
              'after a press on its button'
            )
          }
          await done(view)
        }
      }
    }
  }
})

test('counts a task for no less than its row uses up, also with a text just short of counting for more', async () => {
  // Lengths around that point, of letters of 1 byte and of 3.
  const words = [
    ...Array.from({ length: 20 }, (_, i) => 'x'.repeat(250 + 10 * i)),
    ...Array.from({ length: 20 }, (_, i) => '任'.repeat(65 + 5 * i)),
  ]
  const groups = [true, false].map((checked, g) =>
    group(
      `${g + 1}. Work`,
      ...words.map((of, i) => task(`${g + 1}.${i + 1}`, checked, of))
    )
  )
  for (const timed of [false, true]) {
    for (const open of [false, true]) {
      const { item, left } = allOpen('long', groups, open)
      const amount = timed ? 'time' : 'none'
      const view = await mountPage({ item, left, amount })
      const drawn = nodes(view)
      const short = groups.flatMap(({ tasks }, g) =>
        tasks.flatMap((it, i) => {
          const key = `change-page-task-long:${g + 1}:${i + 1}`
          const row = drawn.find((node) => node.key === key)
          const uses = row ? weightOf(row) : Number.POSITIVE_INFINITY
          const count = taskNodes(it, { key: 'long', open, timed }).nodes
          return count < uses ? [`${key}: ${count} for ${uses}`] : []
        })
      )
      assert.deepEqual(short, [], `${amount}, details ${open}`)
      await done(view)
    }
  }
})

test('draws no more than `pageNodes` around the rows of a page, with all that it can show', async () => {
  const more = {
    goal: 'Read the changes in a worker',
    created: '2026-12-01',
    busyMs: 73 * 60_000,
    cost: 12.3,
  }
  // With a time and a cost, so the header over the groups has its entries.
  const ticked = { ...task('1.1', true), busyMs: 60_000, cost: 0.5 }
  const groups = [group('1. Work', ticked, task('1.2', false))]
  const bare = change('bare', groups, [])
  const view = await mountWith(
    [
      { ...change('long', groups), ...more },
      // The name of a sample change with a session on it that needs the person, whose mark takes the most nodes.
      { ...change('add-view-switcher', groups), ...more },
      // Without artifacts, so without a strip.
      { ...bare, ...more },
      // Without tasks, the planning alone.
      { ...change('planned'), ...more },
    ],
    [
      {
        ...archived('2026-12-20-long', groups),
        ...more,
        archivedAt: new Date().toISOString(),
      },
    ]
  )
  /** The layout without the rows of its page's view, and without the footer, with a workspace named on its first line. */
  const around = (at: TestPanel = view) => {
    assert.ok(
      at
        .findAll({ type: 'Text' })
        .some((item) => item.path.includes('/change-page-workspace/')),
      'the workspace counts'
    )
    const sessions = nodes(at).find(({ key }) => key === 'sessions')
    const content = nodes(at).find(({ key }) => key === 'change-page-content')
    const rows = boxes(boxes(content?.children)[0]?.children)
    return [...rows, ...(sessions ? [sessions] : [])].reduce(
      (sum, node) => sum - sizeOf(node),
      layoutSize(at)
    )
  }
  const sizes: number[] = []
  await onPages(view, ['long', 'add-view-switcher', 'bare', 'planned'], () =>
    sizes.push(around())
  )
  assert.ok((sizes[1] ?? 0) > (sizes[0] ?? 0), 'the mark counts')
  // The Artifacts row is around its view's rows, with its buttons at both ends.
  await openPage(view, 'add-view-switcher')
  await pressEntry(view, 'add-view-switcher', 'artifacts')
  for (const artifact of ['proposal', 'design']) {
    await pressArtifact(view, 'add-view-switcher', artifact)
    const row = 'change-page-artifact-row-add-view-switcher'
    const { start, end } = stripParts(view, row)
    assert.ok(start && end, artifact)
    sizes.push(around())
  }
  await goBack(view)
  await openArchived(view, '2026-12-20-long')
  assert.equal(headerEntries(view, 'tasks')?.length, 3)
  sizes.push(around())
  // So are the Log row and the header over the phases, here with the longest mark in the dashboard too.
  await withHeartbeats(async (beat) => {
    const item = { ...change('long', groups), ...more }
    const breakdown = sampleTimings['show-change-time']
    const spent = await mountPage({
      item,
      left: { view: 'log', log: 'spent' },
      chats: mostChats(['long']),
      breakdown,
    })
    beat()
    await landed(spent, () =>
      Boolean(spent.find({ testId: 'change-page-phases-long' }))
    )
    assert.equal(headerEntries(spent, 'spent')?.length, 2)
    sizes.push(around(spent))
    await done(spent)
  })
  assert.ok(
    Math.max(...sizes) <= pageNodes && Math.min(...sizes) > pageNodes / 2,
    sizes.join()
  )
  await done(view)
})

test('[OzNp75HNzIEm5uBH0aYU4a] keeps 1,000 tasks of 2,000 characters within what Orca takes, over no sessions and the most there can be', async () => {
  // In a script that takes 3 bytes for each letter too, where the size of Orca's message is what limits them.
  for (const [letter, name] of [
    ['x', 'long'],
    ['任', 'long'],
    ['任', 'n'.repeat(255)],
  ]) {
    const words = letter.repeat(2000)
    for (const [count, each] of [
      [1, 1000],
      [200, 5],
    ] as const) {
      const groups = Array.from({ length: count }, (_, g) =>
        group(
          `${g + 1}. ${words}`,
          ...Array.from({ length: each }, (_, i) =>
            task(`${g + 1}.${i + 1}`, true, words)
          )
        )
      )
      for (const [details, amount] of [
        [false, 'none'],
        [true, 'time'],
        [true, 'cost'],
      ] as const) {
        const { item, left } = allOpen(name, groups, details)
        for (const chats of [
          undefined,
          mostChats([name, 'second', 'third'], letter.repeat(512)),
        ]) {
          const view = await mountPage({
            item,
            left,
            amount,
            ...(chats ? { chats } : {}),
          })
          const of = `${count} groups of "${letter}", details ${details}, ${amount}, ${chats ? 'with' : 'without'} sessions`
          assert.deepEqual(view.errors, [], of)
          assert.ok(
            layoutWeight(view) <= mostInLayout,
            `${of}: ${layoutSize(view)} that use ${layoutWeight(view)}`
          )
          // "A long list in Chinese": the group's first tasks, then a muted line that counts the others.
          if (name === 'long' && count === 1) {
            const [[, shown, line]] = underGroups(view)
            assert.ok(shown > 0, of)
            assert.equal(line, leftLine(1000 - shown, true), of)
            assert.ok(isLineMuted(view, 'change-page-tasks-left-long:1'), of)
          }
          await done(view)
        }
      }
    }
  }
})
