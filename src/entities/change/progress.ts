import type { Change, TaskGroup } from '../../shared/openspec'

/** The groups the list shows: those with tasks, in their order. A section of notes has none. */
export function shownGroups(change: Change): readonly TaskGroup[] {
  return change.taskGroups.filter((group) => group.tasks.length > 0)
}

/** The group holding the change's first unchecked task, or undefined when every task is checked. */
export function currentGroup(change: Change): TaskGroup | undefined {
  return shownGroups(change).find((group) =>
    group.tasks.some((task) => !task.done)
  )
}

/** Whether a change has tasks left: one unchecked task at least. A change without tasks has none. */
function hasTasksLeft(change: Change): boolean {
  return change.completedTasks < change.totalTasks
}

/**
 * The first incomplete change among `changes`: the first active one with an unchecked task, or
 * undefined when there is none. A change without tasks has none to check, and the work on an
 * archived one is over, so neither is ever the current one.
 */
export function currentChange(changes: readonly Change[]): Change | undefined {
  return changes.find((change) => !change.archived && hasTasksLeft(change))
}

/**
 * Whether a change is done: every one of its tasks checked, as the CLI's "complete" status says. A
 * change without tasks isn't, as its work is still to plan.
 */
export function isDone(change: Change): boolean {
  return change.status === 'complete'
}

/** The tasks of all `changes`: how many of them are checked, and how many there are. */
export function taskCounts(changes: readonly Change[]): {
  checked: number
  total: number
} {
  return {
    checked: changes.reduce((sum, change) => sum + change.completedTasks, 0),
    total: changes.reduce((sum, change) => sum + change.totalTasks, 0),
  }
}

/**
 * A planning artifact's part of a change's progress: the artifact's id, such as "design", and whether it is `done`,
 * was left out of the change (`skipped`), or is still `missing`.
 */
export type PlanningPart = {
  id: string
  state: 'done' | 'skipped' | 'missing'
}

/** What each planning artifact counts for in a change's progress, in percent. The tasks count for the rest. */
const planningShare = 15

/**
 * The parts of a change's progress before its tasks: one for each of its artifacts other than tasks, in the order the
 * change gives them, which is that of its Artifacts row. An artifact is `skipped` where the CLI says so, and also where
 * the change has tasks and no file for it: the CLI plans the tasks last, so such a change was planned without it. A
 * change whose artifacts the panel doesn't know, as on a schema other than spec-driven, has none.
 */
export function planningParts(change: Change): PlanningPart[] {
  return change.artifacts
    .filter(({ id }) => id !== 'tasks')
    .map(({ id, status }) => {
      if (status === 'done') return { id, state: 'done' }
      const leftOut = status === 'skipped' || change.totalTasks > 0
      return { id, state: leftOut ? 'skipped' : 'missing' }
    })
}

/**
 * The part of a change's progress that the work is on: the id of its first planning part that is missing (see
 * `planningParts`), such as "specs", or else "tasks", also before it has any. `undefined` once every task is checked,
 * and for an archived change, as the work on it is over, whatever it left.
 */
export function currentPart(change: Change): string | undefined {
  if (change.archived || isDone(change)) return undefined
  const missing = planningParts(change).find(({ state }) => state === 'missing')
  return missing?.id ?? 'tasks'
}

/**
 * A change's progress in whole percent: `planningShare` for each of its planning parts that isn't missing (see
 * `planningParts`), and the rest filled to the share of its tasks that are checked. Only a change with every task
 * checked is at 100. `undefined` for a change with neither parts nor tasks, of which there is nothing to say.
 */
export function changeProgress(change: Change): number | undefined {
  const parts = planningParts(change)
  const { completedTasks: checked, totalTasks: total } = change
  if (parts.length === 0 && total === 0) return undefined
  const planned =
    planningShare * parts.filter(({ state }) => state !== 'missing').length
  if (total === 0) return planned
  if (checked >= total) return 100
  const tasks = (100 - planningShare * parts.length) * (checked / total)
  // A checked task always shows, also where there are no parts before it.
  const least = checked > 0 ? planned + 1 : planned
  return Math.min(99, Math.max(least, Math.round(planned + tasks)))
}
