import { assert, test } from 'orca/testing'
import {
  type Change,
  costOf,
  idsIn,
  parseDesign,
  parseProposal,
  splitArchiveName,
  withoutIds,
} from '../../shared/openspec'
import { pinTimeZone } from '../../testing'
import { changeKey } from './keys'
import { archivedDayText, changeTimeText } from './labels'
import { sampleDesigns } from './sample-designs'
import { sampleEvents } from './sample-events'
import { sampleProposals } from './sample-proposals'
import { sampleScenarios } from './sample-scenarios'
import {
  sampleArchivedChanges,
  sampleChanges,
  sampleDay,
  sampleTimings,
} from './samples'

// Archive times are read in a known zone (see `pinTimeZone`).
pinTimeZone()

test("every sample change's counts match its tasks", () => {
  for (const change of [...sampleChanges, ...sampleArchivedChanges]) {
    const tasks = change.taskGroups.flatMap((group) => group.tasks)
    assert.equal(change.totalTasks, tasks.length, `${change.name}: total`)
    assert.equal(
      change.completedTasks,
      tasks.filter((task) => task.done).length,
      `${change.name}: checked`
    )
    const status =
      change.totalTasks === 0
        ? 'no-tasks'
        : change.completedTasks === change.totalTasks
          ? 'complete'
          : 'in-progress'
    assert.equal(
      change.status,
      status,
      `${change.name}: status, as the CLI derives it`
    )
  }
})

test('the sample changes cover each case of the change list, newest first', () => {
  assert.deepEqual(
    sampleChanges.map((change) => [
      change.name,
      `${change.completedTasks}/${change.totalTasks}`,
    ]),
    [
      ['add-view-switcher', '0/0'],
      ['add-openspec-panel', '16/16'],
      ['add-data-worker', '4/11'],
      ['show-change-time', '7/11'],
      ['update-readme', '0/2'],
    ]
  )
  const times = sampleChanges.map((change) => Date.parse(change.lastModified))
  assert.deepEqual(
    [...times].sort((a, b) => b - a),
    times,
    'newest first'
  )
  // The archived change's notes-only section comes through as a group without tasks.
  const panel = sampleChanges.find(
    (change) => change.name === 'add-openspec-panel'
  )
  assert.deepEqual(panel?.taskGroups.at(-1), {
    title: 'Workflow follow-up',
    tasks: [],
  })
  const statuses = new Set(
    sampleChanges.flatMap((change) =>
      change.artifacts.map((artifact) => artifact.status)
    )
  )
  assert.deepEqual(
    [...statuses].sort(),
    ['blocked', 'done', 'ready', 'skipped'],
    'every artifact state appears'
  )
})

test('[GFfGLalvkqdAZpBTwOwM6Y] some sample changes on each tab have a goal, of 80 characters at most, and some have none', () => {
  const without = (changes: readonly Change[]) =>
    changes
      .filter((change) => change.goal === undefined)
      .map((change) => change.name)
  assert.deepEqual(without(sampleChanges), [
    'add-openspec-panel',
    'update-readme',
  ])
  assert.deepEqual(without(sampleArchivedChanges), [
    '2026-12-10-show-archive-dates',
    '2026-12-08-note-panel-limits',
  ])
  assert.ok(
    sampleChanges.length > 2 && sampleArchivedChanges.length > 2,
    'the others have one'
  )
  for (const { name, goal = '' } of [
    ...sampleChanges,
    ...sampleArchivedChanges,
  ])
    assert.ok(goal.length <= 80, `${name}: ${goal.length} characters`)
})

test('[4NCw6aFf440xt0pTZ6dXv8] [umKyt4ysTQMU7hZdLuTdRR] every sample change whose proposal is done has one, and among them they show each way its parts draw', () => {
  const all = [...sampleChanges, ...sampleArchivedChanges]
  const written = all.filter(({ artifacts }) =>
    artifacts.some(({ id, status }) => id === 'proposal' && status === 'done')
  )
  assert.deepEqual(
    Object.keys(sampleProposals).sort(),
    written.map(changeKey).sort()
  )
  const proposals = Object.entries(sampleProposals).map(([key, text]) => ({
    key,
    text,
    proposal: parseProposal(text),
  }))
  for (const { key, proposal } of proposals) {
    assert.deepEqual(proposal.intro, [], key)
    assert.deepEqual(
      proposal.sections.slice(0, 4).map(({ title }) => title),
      ['Why', 'What Changes', 'Capabilities', 'Impact'],
      key
    )
  }
  // "Both looks", in panel-data's "Sample changes' proposals".
  assert.ok(
    proposals.some(({ text, proposal }) => {
      const kinds = proposal.sections.flatMap(({ capabilities = [] }) =>
        capabilities.map(({ change }) => change)
      )
      return (
        kinds.includes('new')
        && kinds.includes('modified')
        && text.includes('**BREAKING')
      )
    }),
    'one names a new and a modified capability and a breaking change'
  )
  assert.ok(
    proposals.some(({ proposal }) =>
      proposal.sections.some(({ blocks }) =>
        blocks.some(
          (block) =>
            block.kind === 'markdown' && /^\|.*\|\n\| ?-/.test(block.content)
        )
      )
    ),
    'one holds a table'
  )
  // The three that a design has too, each in the size of the other text.
  const blocks = proposals.flatMap(({ proposal }) =>
    proposal.sections.flatMap((section) => section.blocks)
  )
  const items = blocks.flatMap((block) =>
    block.kind === 'list' ? block.items : []
  )
  assert.ok(
    items.some(({ spans: [first] }) => first?.em),
    'one has a label in italics'
  )
  assert.ok(
    blocks.some(
      (block) =>
        block.kind === 'list'
        && block.start === 1
        && block.items.some(({ under }) =>
          under.some((it) => it.kind === 'code')
        )
    ),
    'one has a numbered list with a code block in it'
  )
})

// panel-data, "Sample changes' designs"

test('[CMleGSCcUuxH3jMgsxfvVN] [lCtHLOmG4Ha5C8vBCyjKMz] every sample change whose design is done has one, and among them they show each way its parts draw', () => {
  const all = [...sampleChanges, ...sampleArchivedChanges]
  const written = all.filter(({ artifacts }) =>
    artifacts.some(({ id, status }) => id === 'design' && status === 'done')
  )
  assert.deepEqual([written.length, all.length - written.length], [7, 2])
  assert.deepEqual(
    Object.keys(sampleDesigns).sort(),
    written.map(changeKey).sort()
  )
  const designs = Object.entries(sampleDesigns).map(([key, text]) => ({
    key,
    text,
    design: parseDesign(text),
  }))
  for (const { key, design } of designs) {
    assert.deepEqual(design.intro, [], key)
    const titles = design.sections.map(({ title }) => title)
    for (const title of ['Context', 'Decisions', 'Risks / Trade-offs'])
      assert.ok(titles.includes(title), `${key}: ${title}`)
  }
  // "Every look"
  const decisions = designs.flatMap(({ design }) =>
    design.sections.flatMap((section) => section.decisions ?? [])
  )
  const blocks = decisions.flatMap((decision) => decision.blocks)
  const looks = {
    // About 45 characters fit on a line at 320px.
    'a title of two lines': decisions.some(({ title }) => title.length > 60),
    'an alternative in italics': blocks.some(
      (block) =>
        block.kind === 'list'
        && block.items.some(
          ({ spans: [first] }) => first?.em && /^Alternative/.test(first.text)
        )
    ),
    'a numbered list': blocks.some(
      (block) => block.kind === 'list' && block.start === 1
    ),
    'a code block': blocks.some(
      (block) => block.kind === 'code' && block.language === 'ts'
    ),
    'a table': blocks.some(
      (block) =>
        block.kind === 'markdown' && /^\|.*\|\n\| ?-/.test(block.content)
    ),
    'a Decisions section without decisions': designs.some(({ design }) =>
      design.sections.some(
        ({ title, decisions: some }) =>
          title === 'Decisions' && some === undefined
      )
    ),
  }
  for (const [look, shows] of Object.entries(looks)) assert.ok(shows, look)
  // The samples' tasks name decisions by number.
  const named = sampleChanges.flatMap(({ name, taskGroups }) =>
    taskGroups.flatMap(({ tasks }) =>
      tasks.flatMap(({ text }) =>
        [...text.matchAll(/design decision (\d+)/g)].map(
          ([, number]) => [name, number] as const
        )
      )
    )
  )
  assert.ok(named.length >= 3)
  for (const [name, number] of named) {
    const { sections = [] } =
      designs.find(({ key }) => key === name)?.design ?? {}
    const titles = sections
      .flatMap((section) => section.decisions ?? [])
      .map(({ title }) => title)
    assert.ok(
      titles.some((title) => title.startsWith(`${number}. `)),
      `${name}: decision ${number}`
    )
  }
})

// panel-data, "Sample changes' scenarios"

test("[aRQ31hnoNhpRS8njM4zmom] the sample changes' tasks and scenarios hold each way in which IDs and scenarios show", () => {
  const tasks = sampleChanges.flatMap((change) => {
    const scenarios = sampleScenarios[changeKey(change)] ?? []
    const byId = new Map(scenarios.map((it) => [it.id, it]))
    const titles = new Map(scenarios.map(({ id, title }) => [id, title]))
    return change.taskGroups.flatMap((group) =>
      group.tasks.map(({ text }) => {
        const ids = idsIn(text)
        const named = ids.flatMap((id) => byId.get(id) ?? [])
        return { ids, named, shown: withoutIds(text, titles) }
      })
    )
  })
  const all = Object.values(sampleScenarios).flat()
  const looks = {
    'a task that names scenarios of two requirements': tasks.some(
      ({ named }) => new Set(named.map((it) => it.requirement)).size === 2
    ),
    'a task with an ID inside a sentence': tasks.some(({ named, shown }) =>
      named.some(({ title }) => shown.includes(` "${title}"`))
    ),
    'a task with an ID of no scenario': tasks.some(({ ids, named, shown }) =>
      ids.some(
        (id) =>
          /^[A-Z]+-\d+$/.test(id)
          && !named.some((it) => it.id === id)
          && shown.includes(`[${id}]`)
      )
    ),
    'a task that names none': tasks.some(({ ids }) => ids.length === 0),
    'a scenario with code in its steps': all.some(({ text }) =>
      /^- .*[^`]`[^`]+`/m.test(text)
    ),
    // About 35 characters fit on a line at 280px.
    'a title of two lines': all.some(({ title }) => title.length > 45),
    'a scenario without steps': all.some(({ text }) => text === ''),
  }
  for (const [look, shows] of Object.entries(looks)) assert.ok(shows, look)
})

test('each sample scenario is one that a task of its change names, by an ID of its own', () => {
  for (const [key, scenarios] of Object.entries(sampleScenarios)) {
    const change = sampleChanges.find((it) => changeKey(it) === key)
    const named = new Set(
      change?.taskGroups.flatMap(({ tasks }) =>
        tasks.flatMap(({ text }) => idsIn(text))
      )
    )
    const ids = scenarios.map(({ id }) => id)
    assert.equal(new Set(ids).size, ids.length, `${key}: each ID once`)
    for (const id of ids) assert.ok(named.has(id), `${key}: ${id}`)
  }
})

test("the archived sample changes cover each case of an archived change's row, newest first", () => {
  // Every task checked, with a long priced log and a short one, one left unchecked, and no tasks.
  assert.deepEqual(
    sampleArchivedChanges.map((change) => [
      change.name,
      change.archived,
      `${change.completedTasks}/${change.totalTasks}`,
    ]),
    [
      ['2026-12-11-pin-header-and-scroll-body', true, '5/5'],
      ['2026-12-10-show-archive-dates', true, '3/3'],
      ['2026-12-09-try-html-panel', true, '2/3'],
      ['2026-12-08-note-panel-limits', true, '0/0'],
    ]
  )
  const dates = sampleArchivedChanges.map(
    (change) => splitArchiveName(change.name).date
  )
  assert.ok(
    dates.every((date) => date !== undefined),
    'each with a date'
  )
  assert.deepEqual([...dates].sort().reverse(), dates, 'newest first')
  assert.ok(
    sampleChanges.every((change) => change.archived === undefined),
    'no active one marked archived'
  )
})

test('the sample changes show each kind of time: a busy time, a rough span, under a day, and none', () => {
  // The samples are dated as their module loads, in the machine's zone, before this file pins its own:
  // their spans are read at noon on the day they were dated from, so neither the zone nor midnight moves them.
  const today = new Date(`${sampleDay}T12:00`)
  assert.deepEqual(
    [...sampleChanges, ...sampleArchivedChanges]
      .filter((change) => change.totalTasks > 0)
      .map((change) => [change.name, changeTimeText(change, today)]),
    [
      ['add-openspec-panel', '1h 13m'],
      ['add-data-worker', '~3d'],
      ['show-change-time', '13m'],
      ['update-readme', undefined],
      ['2026-12-11-pin-header-and-scroll-body', '4h 00m'],
      ['2026-12-10-show-archive-dates', '9m'],
      ['2026-12-09-try-html-panel', '2m'],
    ]
  )
})

test("one archived sample change was archived on the day after its folder's date, which its page shows", () => {
  // The year is left out only in 2026, so the days are compared without it.
  const withoutYear = (text: string | undefined) =>
    text?.replaceAll(', 2026', '')
  assert.deepEqual(
    sampleArchivedChanges.map((change) => [
      change.name,
      withoutYear(archivedDayText(change)),
    ]),
    [
      ['2026-12-11-pin-header-and-scroll-body', 'Dec 11, 14:00'],
      ['2026-12-10-show-archive-dates', 'Dec 10, 14:00'],
      ['2026-12-09-try-html-panel', 'Dec 9 → Dec 10, 14:00'],
      // No tasks, so no progress row shows this.
      ['2026-12-08-note-panel-limits', 'Dec 8, 14:00'],
    ]
  )
})

test("[SA2kUrhOAIPS8Xpka0x0xa] every sample change's time breakdown adds up to its busy time and its tasks' times", () => {
  const all = [...sampleChanges, ...sampleArchivedChanges]
  const timed = all
    .filter((change) => change.busyMs !== undefined)
    .map(changeKey)
  assert.deepEqual(
    Object.keys(sampleTimings).sort(),
    timed.sort(),
    'one for each sample change with a busy time'
  )
  const near = (a: number, b: number) => Math.abs(a - b) < 0.0005
  for (const [key, breakdown] of Object.entries(sampleTimings)) {
    const change = all.find((item) => changeKey(item) === key)
    assert.equal(breakdown.ms, change?.busyMs, `${key}: total`)
    // The cost its list row and the dashboards add up is the one its Spent view shows.
    assert.equal(change?.cost, breakdown.cost, `${key}: cost`)
    assert.equal(
      breakdown.phases.reduce((sum, phase) => sum + phase.ms, 0),
      breakdown.ms,
      `${key}: phases`
    )
    assert.equal(
      breakdown.phases.reduce((sum, phase) => sum + phase.wallMs, 0),
      breakdown.wallMs,
      `${key}: phases' wall times`
    )
    for (const phase of breakdown.phases) {
      if (phase.items.length === 0) continue
      assert.equal(
        phase.items.reduce((sum, item) => sum + item.ms, 0),
        phase.ms,
        `${key}: ${phase.phase}'s items`
      )
      if (phase.cost !== undefined) {
        const cost = phase.items.reduce(
          (sum, item) => sum + (item.cost ?? 0),
          0
        )
        assert.ok(
          near(cost, phase.cost),
          `${key}: ${phase.phase}'s costs, ${cost} for ${phase.cost}`
        )
      }
    }
    if (breakdown.cost !== undefined) {
      const cost = breakdown.phases.reduce(
        (sum, phase) => sum + (phase.cost ?? 0),
        0
      )
      assert.ok(
        near(cost, breakdown.cost),
        `${key}: costs, ${cost} for ${breakdown.cost}`
      )
    }
    // The models' costs add up to it too: the rates price the made-up usage as the part's cost.
    const priced = costOf(breakdown.use)
    if (breakdown.cost === undefined)
      assert.equal(priced, undefined, `${key}: a price for its requests`)
    else
      assert.ok(
        near(priced ?? 0, breakdown.cost),
        `${key}: its models' costs, ${priced} for ${breakdown.cost}`
      )
    // Each task item's time and cost are its task's.
    const tasks = new Map(
      change?.taskGroups.flatMap((group) =>
        group.tasks.map((task) => [task.id, task])
      )
    )
    for (const item of breakdown.phases.flatMap((phase) => phase.items)) {
      if (item.kind !== 'task') continue
      assert.equal(
        item.ms,
        tasks.get(item.id)?.busyMs,
        `${key}: task ${item.id}`
      )
      assert.equal(
        item.cost,
        tasks.get(item.id)?.cost,
        `${key}: task ${item.id}'s cost`
      )
    }
  }
})

// panel-data, "Sample changes' events"
test("[5RvSySuMqyNiPSHxP5QmNl] every sample change's events start its phases, write its documents and tick its tasks, as its time breakdown has them", () => {
  assert.deepEqual(
    Object.keys(sampleEvents).sort(),
    Object.keys(sampleTimings).sort(),
    'some for each sample change with a busy time'
  )
  const kinds = new Set<string>()
  for (const [key, { phases, ms, wallMs }] of Object.entries(sampleTimings)) {
    const answer = sampleEvents[key]
    assert.equal(answer.kind, 'events')
    if (answer.kind !== 'events') continue
    const events = [...answer.events].reverse()
    for (const event of events)
      kinds.add(
        [
          event.kind,
          event.kind === 'prompt' && event.command ? 'command' : '',
          event.kind === 'prompt' ? (event.by ?? '') : '',
          event.kind === 'document' ? event.op : '',
          event.kind === 'task' && !event.done ? 'unticked' : '',
        ]
          .filter(Boolean)
          .join(' ')
      )
    assert.deepEqual(
      events.flatMap((event) => (event.kind === 'phase' ? [event.phase] : [])),
      phases.flatMap(({ phase }) => (phase === undefined ? [] : [phase])),
      `${key}: phases`
    )
    for (const [index, event] of events.entries())
      if (event.kind === 'prompt' && event.command?.startsWith('openspec-')) {
        const next = events[index + 1]
        assert.ok(
          next?.kind === 'phase' && event.command.includes(next.phase),
          `${key}: ${event.command} starts its phase`
        )
      }
    const items = phases.flatMap((phase) => phase.items)
    const unique = (names: string[]) => [...new Set(names)].sort()
    assert.deepEqual(
      unique(events.flatMap((it) => (it.kind === 'document' ? [it.file] : []))),
      unique(items.flatMap((it) => (it.kind === 'artifact' ? [it.file] : []))),
      `${key}: documents`
    )
    // Those that the log leaves ticked.
    const ticked = new Map(
      events.flatMap((it) =>
        it.kind === 'task' ? [[it.id, it.done] as const] : []
      )
    )
    assert.deepEqual(
      unique([...ticked].flatMap(([id, isDone]) => (isDone ? [id] : []))),
      unique(items.flatMap((it) => (it.kind === 'task' ? [it.id] : []))),
      `${key}: tasks`
    )
    // In order from the log's first line on, over the time that the breakdown gives.
    const times = events.map(({ at }) => at)
    assert.deepEqual(
      times,
      [...times].sort((a, b) => a - b),
      `${key}: in order`
    )
    assert.equal(times[0], answer.start, `${key}: from the first line`)
    assert.ok(times[times.length - 1] <= wallMs, `${key}: within its wall time`)
    assert.ok(times[times.length - 1] >= ms, `${key}: past its busy time`)
    assert.equal(
      events.filter(({ kind }) => kind === 'archived').length,
      key.startsWith('archive/') ? 1 : 0,
      `${key}: archived`
    )
  }
  // "Every look"
  assert.deepEqual([...kinds].sort(), [
    'archived',
    'document created',
    'document edited',
    'phase',
    'prompt',
    'prompt command',
    'prompt job',
    'stop',
    'task',
    'task unticked',
  ])
})
