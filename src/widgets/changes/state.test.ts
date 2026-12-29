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
import { change } from '../../testing'
import {
  changeListState,
  chooseArtifact,
  chooseLog,
  chooseRowAmount,
  chooseView,
  hasAmount,
  listAmount,
  nextRowAmount,
  rowAmount,
  stepRowAmount,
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
test('keeps a choice for each list, starting from the one that earlier versions kept for both', () => {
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
test('counts a time that rounds to nothing as none', () => {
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

// change-page, "Times button in a change's Spent cell"
test("steps from what rows show to the next with a page's button: nothing, times, costs, and nothing again", () => {
  reset()
  const step = () => {
    stepRowAmount('archive', rowAmount('archive'))
    return rowAmount('archive')
  }
  assert.deepEqual([step(), step(), step()], ['time', 'cost', 'none'])
  assert.equal(rowAmount('active'), 'none', "and leaves the other list's")
  assert.deepEqual((['none', 'time', 'cost'] as const).map(nextRowAmount), [
    'time',
    'cost',
    'none',
  ])
})

// change-page, "Artifacts row": "The last choice comes back"
test("keeps the artifact chosen in a change's Artifacts row while another view shows, so Artifacts shows it again", () => {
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
test("keeps the entry chosen in a change's Log row while another view shows, so Log shows it again", () => {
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
test('reads views saved by an earlier strip as this one shows them, and keeps them through a press', () => {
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
