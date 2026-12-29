import { assert, test } from 'orca/testing'
import type { ArtifactStatus } from '../../shared/openspec'
import { archived, artifacts, change, group, task } from '../../testing'
import { changeProgress, currentPart, planningParts } from './progress'

/** A change with `checked` of `total` tasks checked, in one group, and `states` for its artifacts. */
const withTasks = (
  checked: number,
  total: number,
  states?: ReturnType<typeof artifacts>
) =>
  change(
    'add-data-worker',
    total === 0
      ? []
      : [
          group(
            '1. Work',
            ...Array.from({ length: total }, (_, index) =>
              task(`1.${index + 1}`, index < checked)
            )
          ),
        ],
    states
  )

/** Artifacts with a file for each of `done`, and the rest as given, ready to be written unless they are skipped. */
const states = (
  done: readonly string[],
  specs: ArtifactStatus = 'ready'
): ReturnType<typeof artifacts> => {
  const state = (id: string, otherwise: ArtifactStatus = 'ready') =>
    done.includes(id) ? 'done' : otherwise
  return artifacts({
    proposal: state('proposal'),
    specs: state('specs', specs),
    design: state('design'),
    tasks: state('tasks', 'blocked'),
  })
}

// change-list, "Parts of a change's progress"
test('counts 15% for each planning artifact that is done, and the rest for the tasks', () => {
  const planned = ['proposal', 'specs', 'design', 'tasks']
  assert.deepEqual(
    {
      created: changeProgress(withTasks(0, 0, states([]))),
      proposed: changeProgress(withTasks(0, 0, states(['proposal']))),
      planning: changeProgress(withTasks(0, 0, states(['proposal', 'design']))),
      planned: changeProgress(withTasks(0, 11, states(planned))),
      underWay: changeProgress(withTasks(2, 11, states(planned))),
      done: changeProgress(withTasks(11, 11, states(planned))),
    },
    {
      created: 0,
      proposed: 15,
      planning: 30,
      planned: 45,
      underWay: 55,
      done: 100,
    }
  )
})

test('counts a skipped artifact as done, and a missing one once the change has tasks', () => {
  const noSpecs = states(['proposal', 'design'], 'skipped')
  assert.equal(changeProgress(withTasks(0, 0, noSpecs)), 45)
  const noDesign = states(['proposal', 'specs', 'tasks'])
  assert.deepEqual(
    [0, 2, 4].map((checked) => changeProgress(withTasks(checked, 4, noDesign))),
    [45, 73, 100]
  )
  // Without tasks, the design may still come.
  assert.equal(changeProgress(withTasks(0, 0, noDesign)), 30)
})

test('is at 100% only once every task is checked, and moves with the first one', () => {
  assert.equal(changeProgress(withTasks(299, 300)), 99)
  assert.equal(changeProgress(withTasks(1, 300)), 46)
  assert.equal(changeProgress(withTasks(1, 300, [])), 1)
})

test('counts the tasks alone where the artifacts are unknown, and nothing without tasks', () => {
  assert.deepEqual(
    [0, 1, 4].map((checked) => changeProgress(withTasks(checked, 4, []))),
    [0, 25, 100]
  )
  assert.equal(changeProgress(withTasks(0, 0, [])), undefined)
})

test("gives an archived change's progress as an active one's", () => {
  const groups = [group('1. Work', task('1.1', true), task('1.2', false))]
  assert.equal(changeProgress(archived('2026-12-17-tidy-up', groups)), 73)
})

// change-page, "Progress line in parts"
test("gives the parts in the change's order, each done, skipped or missing", () => {
  const partsOf = (item: ReturnType<typeof withTasks>) =>
    planningParts(item).map(({ id, state }) => `${id} ${state}`)
  assert.deepEqual(partsOf(withTasks(0, 0, states(['proposal', 'design']))), [
    'proposal done',
    'specs missing',
    'design done',
  ])
  assert.deepEqual(
    partsOf(withTasks(0, 4, states(['proposal', 'tasks'], 'skipped'))),
    ['proposal done', 'specs skipped', 'design skipped']
  )
  assert.deepEqual(planningParts(withTasks(1, 4, [])), [])
})

// change-page, "Current part of a progress line"
test('is on the first artifact that is missing, then on the tasks until every one is checked', () => {
  const planned = ['proposal', 'specs', 'design']
  const at = (done: readonly string[], specs?: ArtifactStatus) =>
    currentPart(withTasks(0, 0, states(done, specs)))
  assert.deepEqual(
    {
      created: at([]),
      proposed: at(['proposal']),
      designFirst: at(['proposal', 'design']),
      specified: at(['proposal', 'specs']),
      noSpecs: at(['proposal'], 'skipped'),
      planned: at(planned),
    },
    {
      created: 'proposal',
      proposed: 'specs',
      designFirst: 'specs',
      specified: 'design',
      noSpecs: 'design',
      planned: 'tasks',
    }
  )
  const withAll = states([...planned, 'tasks'])
  assert.deepEqual(
    [0, 2, 10, 11].map((checked) =>
      currentPart(withTasks(checked, 11, withAll))
    ),
    ['tasks', 'tasks', 'tasks', undefined]
  )
  // Planned without a design, which won't come once there are tasks.
  const noDesign = states(['proposal', 'specs', 'tasks'])
  assert.equal(currentPart(withTasks(0, 4, noDesign)), 'tasks')
})

test('is on no part of an archived change, also of one with tasks left or without any', () => {
  const groups = [group('1. Work', task('1.1', true), task('1.2', false))]
  assert.equal(currentPart(archived('2026-12-17-tidy-up', groups)), undefined)
  assert.equal(currentPart(archived('2026-12-17-tidy-up', [])), undefined)
})
