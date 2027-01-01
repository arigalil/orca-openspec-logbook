// How much of a long list of tasks a change's page shows (src/widgets/changes/details.tsx, by the counts of room.ts), so
// that Orca takes the layout, in the mounted panel. Apart from details.test.tsx, as these layouts are the largest: test
// files run side by side, and the tests of one file one after another.
import type { TestPanel } from 'orca/testing'
import { assert, test } from 'orca/testing'
import type { ChangeMemory } from '../../entities/change'
import { sampleTimings } from '../../entities/change'
import type { Change, TaskGroup } from '../../shared/openspec'
import {
  archived,
  boxes,
  change,
  done,
  goBack,
  group,
  headerEntries,
  landed,
  layoutSize,
  layoutWeight,
  mostChats,
  mountPage,
  mountWith,
  nodes,
  nodesIn,
  onPages,
  openArchived,
  openGroups,
  openPage,
  pageRows,
  pressArtifact,
  pressChevron,
  pressEntry,
  pressHeader,
  reload,
  remount,
  sizeOf,
  startOf,
  stripParts,
  task,
  text,
  treeRows,
  weightOf,
  withHeartbeats,
  words,
} from '../../testing'
import { groupNodes, taskNodes } from './details'
import { mostInLayout, pageNodes } from './room'

/** For tasks that name no scenario (see `taskText`). */
const noTitles = new Map<string, string>()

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
    const rows = treeRows(view, `change-page-children-long:${n}`)
    const keys = rows.map(({ key }) => key ?? '')
    const shown = keys.filter((key) =>
      key.startsWith('change-page-task-')
    ).length
    const left = `change-page-tasks-left-long:${n}`
    const tasks = Array.from(
      { length: shown },
      (_, i) => `change-page-task-long:${n}:${i + 1}`
    )
    const line = rows.find(({ key }) => key === left)
    assert.deepEqual(keys, [
      ...tasks,
      ...(line ? [left] : []),
      `change-page-end-long:${n}`,
    ])
    return line ? [n, shown, words(line)] : [n, shown]
  })
}

/** What the line about `count` tasks left out says, while other groups are open, or `alone`. */
const leftLine = (count: number, alone = false) =>
  `${count === 1 ? "1 task isn't" : `${count} tasks aren't`} shown.${alone ? '' : ' Collapse other groups to make room.'}`

/** Whether the line keyed `key`, which counts the tasks or groups left out, is muted. */
const isLineMuted = (view: TestPanel, key: string) => {
  const line = nodes(view).find((node) => node.key === key)
  const [words] = nodesIn(line ?? null).filter(({ type }) => type === 'Text')
  return words?.props?.muted === true
}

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
              titles: noTitles,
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
              titles: noTitles,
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
          const count = taskNodes(it, {
            key: 'long',
            open,
            timed,
            titles: noTitles,
          }).nodes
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
