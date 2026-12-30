import { read, set } from 'orca'
import { assert, test } from 'orca/testing'
import {
  dataSource,
  focusedWorktree,
  panelMemory,
  rememberChange,
  rowAmountChoices,
  sharedRowAmount,
} from '../../entities/change'
import { archived, change, group, task } from '../../testing'
import {
  changeListState,
  chooseArtifact,
  chooseLog,
  chooseRowAmount,
  chooseView,
  hasAmount,
  hasTasksAmount,
  listAmount,
  rowAmount,
  tasksAmount,
} from './state'

/** Starts from nothing remembered, the sample changes showing and no worktree known. */
function reset(): void {
  set(panelMemory, { scopes: {}, recent: [] })
  set(dataSource, 'sample')
  set(focusedWorktree, undefined)
  set(rowAmountChoices, {})
  set(sharedRowAmount, null)
}

const logged = [change('no-log'), { ...change('logged'), busyMs: 60_000 }]
const priced = { ...change('priced'), busyMs: 60_000, cost: 0.02 }

// change-list, "Choosing what rows show" and "Lists without the chosen time or cost"
test('shows what the person chose in a list that has it, and its tasks elsewhere, leaving the choice alone', () => {
  reset()
  const all = [...logged, priced]
  assert.equal(listAmount(all), 'none', 'the tasks, before any choice')
  const lists = { all, logged, none: [change('no-log')], empty: [] }
  const shown = () => [
    ...Object.values(lists).map(listAmount),
    read(rowAmountChoices).active,
  ]
  chooseRowAmount('active', 'time')
  assert.deepEqual(shown(), ['time', 'time', 'none', 'none', 'time'])
  chooseRowAmount('active', 'cost')
  assert.deepEqual(shown(), ['cost', 'none', 'none', 'none', 'cost'])
  chooseRowAmount('active', 'none')
  assert.deepEqual(shown(), ['none', 'none', 'none', 'none', 'none'])
})

// change-list, "Remembered times"
test('[rtBqVkxDe9bd1MkRAYp0nn] keeps a choice for each list, starting from the one that earlier versions kept for both', () => {
  reset()
  const both = () => [rowAmount('active'), rowAmount('archive')]
  set(sharedRowAmount, 'cost')
  assert.deepEqual(both(), ['cost', 'cost'])
  chooseRowAmount('archive', 'time')
  assert.deepEqual(both(), ['cost', 'time'])
  chooseRowAmount('active', 'none')
  assert.deepEqual(both(), ['none', 'time'])
  assert.equal(read(sharedRowAmount), 'cost', 'which stays as it was left')
})

// change-list, "When the list header shows": "A log without time yet"
test('[Wb3xcBFKwQYFQwyZXjy5vh] counts a time that rounds to nothing as none', () => {
  reset()
  chooseRowAmount('active', 'time')
  const started = (busyMs: number) => [
    change('no-log'),
    { ...change('started'), busyMs },
  ]
  assert.deepEqual(
    [0, 499, 500].map((ms) => [
      hasAmount(started(ms), 'time'),
      listAmount(started(ms)),
    ]),
    [
      [false, 'none'],
      [false, 'none'],
      [true, 'time'],
    ]
  )
  assert.deepEqual(
    [hasAmount(logged, 'cost'), hasAmount([...logged, priced], 'cost')],
    [false, true]
  )
})

/** Tasks that took `seconds` each and cost `dollars` each, in a group of their own. */
const took = (seconds: number[], dollars?: number) =>
  group(
    '1. Work',
    ...seconds.map((s, i) => ({
      ...task(`1.${i + 1}`, true),
      busyMs: s * 1000,
      ...(dollars === undefined ? {} : { cost: dollars }),
    }))
  )

// change-page, "Tasks without the chosen time or cost"
test('[Myvii8y3xzMlJSBZd7hj8E] [vjxDeKTOs7TDlksX5mD1SX] shows what the person chose on a page whose groups have it, and their counts elsewhere, leaving the choice alone', () => {
  reset()
  const plain = group('2. Rest', task('2.1', false))
  const pages = {
    both: change('both', [plain, took([60, 120], 0.4)]),
    'no costs': change('no-costs', [took([60]), plain]),
    // Its own log has a time and a cost, but no task ticked in it.
    neither: { ...change('neither', [plain]), busyMs: 360_000, cost: 4 },
    'no tasks': { ...change('no-tasks'), busyMs: 360_000, cost: 4 },
  }
  const shown = () => [
    ...Object.values(pages).map(tasksAmount),
    read(rowAmountChoices).active,
  ]
  assert.deepEqual(shown(), ['none', 'none', 'none', 'none', undefined])
  chooseRowAmount('active', 'time')
  assert.deepEqual(shown(), ['time', 'time', 'none', 'none', 'time'])
  chooseRowAmount('active', 'cost')
  assert.deepEqual(shown(), ['cost', 'none', 'none', 'none', 'cost'])
  // An archived change follows the choice for its own list.
  const old = archived('2026-12-17-old', [took([60], 0.4)])
  assert.equal(tasksAmount(old), 'none')
  chooseRowAmount('archive', 'time')
  assert.equal(tasksAmount(old), 'time')
  chooseRowAmount('active', 'none')
  assert.deepEqual(shown(), ['none', 'none', 'none', 'none', 'none'])
})

// change-page, "Tasks without the chosen time or cost": "No task ticked in the log"
test("[Myvii8y3xzMlJSBZd7hj8E] judges a page's groups by their tasks' times added up, so tasks too short to show one by one count together", () => {
  reset()
  chooseRowAmount('active', 'time')
  const page = (...seconds: number[]) => change('short', [took(seconds)])
  assert.deepEqual(
    [page(0.4), page(0.4, 0.4), page(40)].map((item) => [
      hasTasksAmount(item, 'time'),
      tasksAmount(item),
    ]),
    [
      [false, 'none'],
      [true, 'time'],
      [true, 'time'],
    ]
  )
  assert.equal(read(rowAmountChoices).active, 'time')
})

// change-page, "Artifacts row": "The last choice comes back"
test("[JNWPVSrnnNpODCRtGXarog] keeps the artifact chosen in a change's Artifacts row while another view shows, so Artifacts shows it again", () => {
  reset()
  const state = changeListState()
  chooseArtifact('add-data-worker', 'design')
  assert.equal(
    read(state.views)['add-data-worker'],
    'artifacts',
    'choosing an artifact shows the Artifacts view'
  )
  assert.equal(read(state.artifacts)['add-data-worker'], 'design')
  chooseView('add-data-worker', 'tasks')
  assert.equal(read(state.views)['add-data-worker'], 'tasks')
  assert.equal(
    read(state.artifacts)['add-data-worker'],
    'design',
    'kept while Tasks shows'
  )
  chooseView('add-data-worker', 'artifacts')
  assert.equal(read(state.views)['add-data-worker'], 'artifacts')
  assert.equal(
    read(state.artifacts)['add-data-worker'],
    'design',
    'and shown again'
  )
  assert.equal(
    read(state.artifacts)['update-readme'],
    undefined,
    'another change has none'
  )
})

// change-page, "Log row": "The last choice comes back" and "Another change"
test("[liyYZdF8K214tVqWma4zCx] [8f6EqpMdtbpngP4OzeFBZc] [Zp8lWnRTozQJaaHU3RZQmQ] keeps the entry chosen in a change's Log row while another view shows, so Log shows it again", () => {
  reset()
  const state = changeListState()
  chooseArtifact('add-data-worker', 'design')
  chooseView('add-data-worker', 'log')
  assert.equal(read(state.logViews)['add-data-worker'], undefined, 'none yet')
  chooseLog('add-data-worker', 'events')
  const chosen = () => [
    read(state.views)['add-data-worker'],
    read(state.logViews)['add-data-worker'],
    read(state.artifacts)['add-data-worker'],
  ]
  assert.deepEqual(chosen(), ['log', 'events', 'design'])
  chooseView('add-data-worker', 'tasks')
  assert.deepEqual(chosen(), ['tasks', 'events', 'design'])
  chooseView('add-data-worker', 'log')
  assert.deepEqual(chosen(), ['log', 'events', 'design'])
  assert.equal(read(state.logViews)['update-readme'], undefined)
})

// change-page, "Remembered view": "A view saved before the Artifacts entry", and "A Spent view saved before the Log entry"
test('[BBvBuVUf44yDBgUJN2M6tL] [lHbQBLhqw5EciFyh635nVH] reads views saved by an earlier strip as this one shows them, and keeps them through a press', () => {
  reset()
  rememberChange('add-data-worker', () => ({ view: 'design' }))
  rememberChange('update-readme', () => ({ view: 'time' }))
  const state = changeListState()
  assert.deepEqual(read(state.views), {
    'add-data-worker': 'artifacts',
    'update-readme': 'log',
  })
  assert.deepEqual(read(state.logViews), { 'update-readme': 'spent' })
  assert.deepEqual(read(state.artifacts), { 'add-data-worker': 'design' })
  chooseView('add-data-worker', 'tasks')
  assert.equal(
    read(state.artifacts)['add-data-worker'],
    'design',
    "pressing Tasks keeps the saved view's artifact"
  )
  chooseView('update-readme', 'tasks')
  assert.equal(
    read(state.logViews)['update-readme'],
    'spent',
    "and the saved view's entry of the Log row"
  )
})
