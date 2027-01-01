// How many of the scenarios under a task a change's page shows (src/widgets/changes/task-scenarios.tsx, by the counts of
// room.ts), so that Orca takes the layout, in the mounted panel. Apart from task-scenarios.test.tsx, as these layouts are
// the largest: test files run side by side, and the tests of one file one after another.
import type { TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, test } from 'orca/testing'
import type { ChangeMemory } from '../../entities/change'
import { scenarioTitles } from '../../entities/change'
import { moveScenarios } from '../../entities/change/scenarios'
import type { ChatsAnswer, NamedScenario, Task } from '../../shared/openspec'
import {
  change,
  done,
  group,
  isMuted,
  layoutWeight,
  mostChats,
  mountPage,
  nodes,
  nodesIn,
  pageRows,
  reload,
  sizeOf,
  startOf,
  task,
  text,
  weightOf,
} from '../../testing'
import { taskNodes } from './details'
import { mostInLayout } from './room'
import { changeListState } from './state'
import { namesUnder, scenarioNodes } from './task-scenarios'

const steps = `- **GIVEN** a list of changes
- **WHEN** it shows
- **THEN** each has a row`

/** `count` scenarios, `S-1` and so on, ten to a requirement, each with `title` after its number, and with `says`. */
const numbered = (
  count: number,
  { title = 'Scenario', says = steps }: { title?: string; says?: string } = {}
): NamedScenario[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `S-${i + 1}`,
    capability: 'change-list',
    requirement: `${Math.floor(i / 10) + 1}. ${title}`,
    title: `${i + 1}. ${title}`,
    text: says,
  }))

/** The task `id`, whose text names `scenarios`. */
const naming = (id: string, scenarios: readonly NamedScenario[]): Task =>
  task(id, false, `Do it (${scenarios.map((of) => `[${of.id}]`).join(', ')}).`)

/** Mounts the panel on the page of the change `name`, "long" unless given, with `tasks` in one group. */
const mountTasks = ({
  name = 'long',
  tasks,
  ...page
}: {
  name?: string
  tasks: readonly Task[]
  scenarios: NamedScenario[] | Error
  left?: ChangeMemory
  chats?: ChatsAnswer
}): Promise<TestPanel> =>
  mountPage({ item: change(name, [group('1. Work', ...tasks)]), ...page })

/** The numbers from 1 to `count`. */
const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1)

/** The numbers of the scenarios whose rows show under the nth task of the change "long", in order. */
const shownUnder = (view: TestPanel, n = 1): number[] =>
  nodes(view).flatMap(({ key }) => {
    const [, at, s] =
      /^change-page-scenario-long:1:(\d+):(\d+)$/.exec(key ?? '') ?? []
    return Number(at) === n ? [Number(s)] : []
  })

const leftLine = 'change-page-scenarios-left-long:1:1'

/** The chevron of the sth scenario under the nth task of the change "long", which says whether it is open. */
const chevron = (view: TestPanel, s: number, n = 1) =>
  view.find({ testId: `change-page-scenario-chevron-long:1:${n}:${s}` })
const isOpen = (view: TestPanel, s: number, n = 1) =>
  chevron(view, s, n)?.props.icon === 'expand'
const press = (view: TestPanel, s: number, n = 1) =>
  view.press({ testId: `change-page-scenario-chevron-long:1:${n}:${s}` })
const pressTask = (view: TestPanel, n = 1) =>
  view.press({ testId: `change-page-expander-long:1:${n}` })

// change-page, "Scenarios that don't fit"

test('[7Wpo1B6YwfYjc5uDrllDIg] shows the first of 1,000 scenarios under their task, then a line that counts the others', async () => {
  const scenarios = numbered(1000)
  const tasks = [naming('1.1', scenarios), task('1.2', false)]
  const view = await mountTasks({ tasks, scenarios })
  await pressTask(view)
  const shown = shownUnder(view)
  assert.ok(shown.length > 150, `${shown.length} shown`)
  assert.deepEqual(shown, upTo(shown.length))
  const line = `${1000 - shown.length} scenarios aren't shown.`
  assert.equal(text(view, leftLine), line)
  assert.equal(isMuted(view, line), true)
  assert.equal(
    startOf(view, leftLine),
    startOf(view, 'change-page-scenario-chevron-long:1:1:1') + 24,
    'where their titles start'
  )
  const keys = pageRows(view).map(({ key }) => key)
  const place = keys.indexOf(leftLine)
  assert.deepEqual(
    [keys[place - 1], keys[place + 1]],
    [
      `change-page-scenario-long:1:1:${shown.length}`,
      'change-page-task-long:1:2',
    ],
    'under the last of them'
  )
  // The panel goes on updating.
  assert.ok(layoutWeight(view) <= mostInLayout)
  await reload(view, [
    change('long', [group('1. Work', tasks[0], task('1.2', true))]),
  ])
  assert.equal(text(view, 'change-page-count-long:1'), '1/2')
  await done(view)
})

test('[xRnzmBXPwSMkiNzsG1JzU5] shows more scenarios once those open among them are collapsed', async () => {
  const scenarios = numbered(1000)
  const view = await mountTasks({
    tasks: [naming('1.1', scenarios)],
    scenarios,
    left: { tasks: ['1:1'], scenarios: upTo(10).map((n) => `1:1:S-${n}`) },
  })
  const before = shownUnder(view).length
  assert.deepEqual(
    upTo(11).map((n) => isOpen(view, n)),
    [...upTo(10).map(() => true), false]
  )
  assert.equal(
    text(view, leftLine),
    `${1000 - before} scenarios aren't shown. Collapse other scenarios to make room.`
  )
  for (const n of upTo(10)) await press(view, n)
  const after = shownUnder(view).length
  assert.ok(after > before + 20, `${before}, then ${after}`)
  assert.equal(text(view, leftLine), `${1000 - after} scenarios aren't shown.`)
  await done(view)
})

test("opens a scenario only at the cost of others' rows, never of its own", async () => {
  const scenarios = numbered(300, { says: Array(8).fill(steps).join('\n') })
  const view = await mountTasks({
    tasks: [naming('1.1', scenarios)],
    scenarios,
    left: { tasks: ['1:1'] },
  })
  const last = shownUnder(view).length
  assert.ok(last < 300)
  await press(view, last)
  assert.deepEqual(
    [shownUnder(view).length, isOpen(view, last)],
    [last, true],
    'the last one keeps its place'
  )
  // The first one's steps push the last ones out, which come back with it.
  await press(view, 1)
  assert.equal(isOpen(view, 1), true)
  assert.ok(shownUnder(view).length < last)
  await press(view, 1)
  assert.deepEqual([shownUnder(view).length, isOpen(view, last)], [last, true])
  await done(view)
})

test('keeps a task in its place whatever the person opens under it', async () => {
  const scenarios = numbered(40, { says: Array(8).fill(steps).join('\n') })
  const tasks = upTo(500).map((n) => naming(`1.${n}`, scenarios))
  const view = await mountTasks({ tasks, scenarios })
  const shown = nodes(view).filter(({ key }) =>
    key?.startsWith('change-page-task-long:')
  ).length
  assert.ok(shown > 100 && shown < 500, `${shown} shown`)
  // The last one that shows has the least room.
  await pressTask(view, shown)
  assert.deepEqual(shownUnder(view, shown), upTo(40))
  let opened = 0
  while (shownUnder(view, shown).includes(opened + 1)) {
    opened += 1
    await press(view, opened, shown)
    assert.equal(isOpen(view, opened, shown), true, `${opened} opened`)
    assert.ok(layoutWeight(view) <= mostInLayout)
  }
  assert.ok(opened > 1 && opened < 40, `${opened} opened`)
  await done(view)
})

// What is under a task, held to Orca's limits: each row's count to what the row uses up, and whole layouts.

/** Texts of a scenario in `letter`: with nothing, short ones, with each kind of part, and as long as they get. */
const textsIn = (letter: string): string[] => {
  const line = letter.repeat(60)
  return [
    '',
    `- ${letter}`,
    steps,
    `- **WHEN** ${line}\n  - \`${line}\`\n    1. *${line}*`,
    `${line}\n\n\`\`\`bash\n${line}\n\`\`\``,
    `| a | b |\n| - | - |\n| ${line} | ${line} |`,
    `- **WHEN** ${line}\n`.repeat(30),
    `- **WHEN** ${line}\n`.repeat(90),
    `- ${letter}\n`.repeat(2500),
    `${letter.repeat(10_000)}…`,
  ]
}

/**
 * What shows under the nth task of the change `name`, `of`: how many rows, with what each holds while it is open as one
 * more, and how many nodes they draw. Fails unless the task's `count` for them is what they use up of a layout at least
 * (see `weightOf`).
 */
function under(
  view: TestPanel,
  { name, n, of }: { name: string; n: number; of: Task }
) {
  const at = `1:${n}`
  const parts = ['requirement', 'scenario', 'scenario-children']
  const starts = parts.map((part) => `change-page-${part}-${name}:${at}:`)
  const line = new RegExp(`^change-page-scenarios-\\w+-${name}:${at}$`)
  const rows = nodes(view).filter(
    ({ key = '' }) =>
      line.test(key) || starts.some((start) => key.startsWith(start))
  )
  const sum = (each: (node: TreeSnapshot) => number) =>
    rows.reduce((total, node) => total + each(node), 0)
  const [drawn, use] = [sum(sizeOf), sum(weightOf)]
  const count = scenarioNodes({
    key: name,
    at,
    task: of,
    state: changeListState(),
  })
  const about = `task ${n}: ${count.nodes} for ${drawn} that use ${use}`
  assert.ok(count.nodes >= use && count.most >= count.nodes, about)
  return { rows: rows.length, drawn, count, about }
}

for (const [script, letter] of [
  ['Latin', 'x'],
  ['Chinese', '任'],
])
  test(`counts a scenario's row for what it uses up of a layout, whatever its title, its text and the name of the change, in ${script}`, async () => {
    const says = textsIn(letter)
    for (const name of ['long', 'n'.repeat(255)])
      for (const length of [4, 40, 90, 200, 2000]) {
        const title = letter.repeat(length)
        const scenarios = numbered(says.length, { title }).map((of, i) => ({
          ...of,
          requirement: of.title,
          text: says[i],
        }))
        // Each under a task of its own.
        const tasks = scenarios.map((of, i) => naming(`1.${i + 1}`, [of]))
        const counts: { nodes: number; most: number }[][] = []
        for (const open of [[], scenarios]) {
          const view = await mountTasks({
            name,
            tasks,
            scenarios,
            left: {
              tasks: tasks.map((_, i) => `1:${i + 1}`),
              scenarios: open.map(({ id }, i) => `1:${i + 1}:${id}`),
            },
          })
          // A count that is much too large would leave out rows that fit.
          const isUsual = script === 'Latin' && name === 'long' && length < 100
          counts.push(
            tasks.map((of, i) => {
              const { rows, drawn, count, about } = under(view, {
                name,
                n: i + 1,
                of,
              })
              assert.equal(rows, open.length > 0 && says[i] ? 3 : 2, about)
              if (isUsual && says[i].length < 300)
                assert.ok(count.nodes <= drawn + 4, about)
              return count
            })
          )
          await done(view)
        }
        // `most` is what it takes open, whether it is or not.
        const [collapsed, opened] = counts
        assert.deepEqual(
          [collapsed, opened].map((all) => all.map(({ most }) => most)),
          [opened, opened].map((all) => all.map((count) => count.nodes))
        )
      }
  })

test("counts the line that says why the scenarios couldn't be read, cut where the reason is long", async () => {
  const item = naming('1.1', numbered(2))
  for (const [reason, name] of [
    ['EACCES', 'long'],
    ['任'.repeat(5000), 'n'.repeat(255)],
  ]) {
    const view = await mountTasks({
      name,
      tasks: [item],
      scenarios: new Error(reason),
      left: { tasks: ['1:1'] },
    })
    const { rows, drawn, count } = under(view, { name, n: 1, of: item })
    assert.deepEqual([rows, drawn, count.most], [1, 4, count.nodes])
    assert.match(
      text(view, `change-page-scenarios-error-${name}:1:1`) ?? '',
      /: (EACCES|任{900,1000}…)$/
    )
    await done(view)
  }
})

test('counts the rows anew once their change is archived, as its key is longer then', async () => {
  const scenarios = numbered(20, { title: '任'.repeat(60) })
  const item = naming('1.1', scenarios)
  const view = await mountTasks({ tasks: [item], scenarios })
  const countIn = (key: string) => {
    const state = changeListState()
    return scenarioNodes({ key, at: '1:1', task: item, state }).nodes
  }
  const before = countIn('long')
  moveScenarios('long', 'archive/2026-12-28-long')
  assert.ok(countIn('archive/2026-12-28-long') > before)
  await done(view)
})

// change-page, "Names in an open task's text"

/** The task `id`, whose text names the three `scenarios` and has their titles in quotes, `count` in all. */
const quoting = (
  id: string,
  scenarios: readonly NamedScenario[],
  count: number
): Task => {
  const quoted = upTo(count).map((n) => `"${scenarios[n % 3].title}"`)
  const ids = scenarios.map((of) => `[${of.id}]`)
  return task(id, false, `Test ${quoted.join(' ')} (${ids.join(', ')}).`)
}

/** The row of the nth task of the change "long", and the texts in medium weight in it. */
const rowOf = (view: TestPanel, n = 1) => {
  const key = `change-page-task-long:1:${n}`
  const row = nodes(view).find((node) => node.key === key)
  assert.ok(row, `${key} shows`)
  const bolder = nodesIn(row).filter(({ props }) => props?.weight === 'medium')
  return { row, bolder: bolder.length }
}

test('counts the names in an open text for what they draw, and shows none bolder where they are more than 100', async () => {
  const scenarios = numbered(3)
  for (const [count, marks] of [
    [0, 0],
    [1, 1],
    [100, 100],
    [101, 0],
  ]) {
    const of = quoting('1.1', scenarios, count)
    const counts: { nodes: number; most: number }[] = []
    for (const open of [false, true]) {
      const left = { tasks: open ? ['1:1'] : [] }
      const view = await mountTasks({ tasks: [of], scenarios, left })
      const { row, bolder } = rowOf(view)
      assert.equal(bolder, open ? marks : 0, `${count} names`)
      const counted = taskNodes(of, {
        key: 'long',
        open,
        timed: false,
        titles: scenarioTitles('long'),
        names: namesUnder('long', of),
      })
      // Its length counts too: a node for each 100 characters.
      const [drawn, long] = [sizeOf(row), of.text.length / 100]
      assert.ok(
        counted.nodes >= weightOf(row) && counted.nodes <= drawn + long + 1,
        `${counted.nodes} for ${drawn}`
      )
      counts.push(counted)
      await done(view)
    }
    // `most` is what it takes open, whether it is or not.
    assert.deepEqual(
      counts.map(({ most }) => most),
      [counts[1].nodes, counts[1].nodes]
    )
  }
})

test("stays within Orca's limits with 100 names in the text of each task", async () => {
  const scenarios = numbered(3)
  const view = await mountTasks({
    tasks: upTo(40).map((n) => quoting(`1.${n}`, scenarios, 100)),
    scenarios,
    left: { tasks: upTo(40).map((n) => `1:${n}`) },
  })
  assert.ok(layoutWeight(view) <= mostInLayout, `${layoutWeight(view)}`)
  assert.equal(rowOf(view, 10).bolder, 100)
  assert.match(
    text(view, 'change-page-tasks-left-long:1') ?? '',
    /^\d+ tasks aren't shown\.$/
  )
  await done(view)
})

// panel-data, "Length and number of a change's scenarios"

test('[VKp1EC7mhXIG5lN7Q4jGlu] shows the first 10,000 characters of a very long scenario, then an ellipsis', async () => {
  // As the worker cuts it.
  const says = `${'x'.repeat(10_000)}…`
  const scenarios = numbered(1, { says })
  const tasks = [naming('1.1', scenarios), task('1.2', false)]
  const view = await mountTasks({
    tasks,
    scenarios,
    left: { tasks: ['1:1'] },
  })
  await press(view, 1)
  assert.equal(text(view, 'change-page-scenario-children-long:1:1:1'), says)
  // The panel goes on updating.
  await reload(view, [
    change('long', [group('1. Work', tasks[0], task('1.2', true))]),
  ])
  assert.equal(text(view, 'change-page-count-long:1'), '1/2')
  await done(view)
})

test('draws a scenario of too many parts with one Markdown, so that it can open', async () => {
  const [few, many] = ['- a\n'.repeat(20), '- a\n'.repeat(2500)]
  const scenarios = numbered(2).map((of, i) => ({
    ...of,
    text: [few, many][i],
  }))
  const view = await mountTasks({
    tasks: [naming('1.1', scenarios)],
    scenarios,
    left: { tasks: ['1:1'], scenarios: ['1:1:S-1', '1:1:S-2'] },
  })
  const markdown = (s: number) => {
    const key = `change-page-scenario-children-long:1:1:${s}`
    const drawn = nodes(view).filter((node) => node.key === key)
    return drawn.flatMap(nodesIn).filter(({ type }) => type === 'Markdown')
  }
  assert.equal(markdown(1).length, 0)
  assert.deepEqual(
    markdown(2).map(({ props }) => props?.content),
    [many]
  )
  await done(view)
})

test("stays within Orca's limits with 1,000 scenarios under each task, in any script, beside the longest footer", async () => {
  for (const letter of ['x', '任'])
    for (const name of ['long', 'n'.repeat(255)])
      for (const length of [40, 2000]) {
        const scenarios = numbered(1000, {
          title: letter.repeat(length),
          says: `- **WHEN** ${letter.repeat(200)}\n`.repeat(6),
        })
        const tasks = upTo(3).map((n) => naming(`1.${n}`, scenarios))
        for (const open of [0, 10, 1000]) {
          const view = await mountTasks({
            name,
            tasks,
            scenarios,
            left: {
              tasks: upTo(3).map((n) => `1:${n}`),
              scenarios: upTo(3).flatMap((n) =>
                scenarios.slice(0, open).map(({ id }) => `1:${n}:${id}`)
              ),
            },
            chats: mostChats([name, 'second', 'third'], letter.repeat(512)),
          })
          const weight = layoutWeight(view)
          const { rows, count, about } = under(view, {
            name,
            n: 1,
            of: tasks[0],
          })
          const all = `${open} open, titles of ${length} "${letter}", a name of ${name.length}: ${weight}, ${about}`
          assert.ok(weight <= mostInLayout, all)
          // The first task's scenarios take what one task may, but for a row that doesn't fit any more.
          assert.ok(rows > 2 && count.nodes <= 1500 && count.most === 1500, all)
          await done(view)
        }
      }
})
