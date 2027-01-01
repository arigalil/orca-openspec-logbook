import { plugin, read } from 'orca'
import type {
  Change,
  ForWorkspace,
  NamedScenario,
  ScenariosAnswer,
} from '../../shared/openspec'
import { idsIn } from '../../shared/openspec'
import { changeKey } from './keys'
import { changeView, shownMemory } from './memory'
import { sampleScenarios } from './sample-scenarios'
import { dataSource } from './source'
import type { DrawnView, ViewRead } from './view-reads'
import { viewReads } from './view-reads'

/** What the worker found of the scenarios that a change's tasks name: each by its ID, and their titles alone. */
type ScenariosFound =
  | {
      kind: 'scenarios'
      scenarios: ReadonlyMap<string, NamedScenario>
      titles: ReadonlyMap<string, string>
    }
  | Exclude<ScenariosAnswer, { kind: 'scenarios' }>

/** What is known of the scenarios that a change's tasks name (see `ViewRead`). */
export type ScenariosRead = ViewRead<ScenariosFound>

/** `scenarios` as the views look them up. */
const byId = (scenarios: readonly NamedScenario[]): ScenariosFound => ({
  kind: 'scenarios',
  scenarios: new Map(scenarios.map((scenario) => [scenario.id, scenario])),
  titles: new Map(scenarios.map(({ id, title }) => [id, title])),
})

/** The reads of the scenarios of the changes whose tasks show, by the change's key (see `ViewReads`). */
const scenarioViews = viewReads<DrawnView, ScenariosFound>({
  ask: async ({ of: key }) => {
    const { workspaceId, ...answer }: ScenariosAnswer & ForWorkspace =
      await plugin.request('openspec.scenarios', { key })
    return {
      workspaceId,
      answer: answer.kind === 'scenarios' ? byId(answer.scenarios) : answer,
    }
  },
  // The worker writes the fields of every scenario in one order.
  isSame: (a, b) =>
    a.kind === 'scenarios' && b.kind === 'scenarios'
      ? JSON.stringify([...a.scenarios]) === JSON.stringify([...b.scenarios])
      : a.kind === b.kind,
})

/** Starts a new drawing pass: the views with tasks that it draws note themselves again (see `noteScenariosView`). */
export const startScenarioViews = scenarioViews.start

/**
 * What the scenarios of `change` are read for: its last-modified time, which any file of it moves, and how many specs it
 * has, as one that goes away can leave that time as it was.
 */
const versionOf = ({ lastModified, specFiles = 0 }: Change): string =>
  `${lastModified} ${specFiles}`

/**
 * Notes, while drawing, that a view with the tasks of `change` shows: its Tasks, its Spent or its Events view. Its
 * scenarios are then read, for its `versionOf`, unless no task's text has a word in brackets, which may be an ID (see
 * `idsIn`).
 */
export function noteScenariosView(change: Change): void {
  const namesSome = change.taskGroups.some(({ tasks }) =>
    tasks.some(({ text }) => idsIn(text).length > 0)
  )
  if (namesSome)
    scenarioViews.note({ of: changeKey(change), version: versionOf(change) })
}

/**
 * Reads the scenarios of each change that the last pass noted and that needs it (see `ViewReads`), asks for all read
 * before to be read again, or for those whose last read failed.
 */
export const {
  refresh: refreshScenarios,
  stale: staleScenarios,
  retry: retryScenarios,
} = scenarioViews

/**
 * Reads the scenarios of `change` at once, for its page that opens, where that opens on a view with its tasks (see
 * `changeView`): the IDs leave the tasks' texts with the answer, and what is under such a text then moves up, which should
 * be over before the person presses anything. The other views wait for the next heartbeat.
 */
export function readPageScenarios(change: Change): void {
  const memory = read(shownMemory).changes[changeKey(change)] ?? {}
  if (changeView(memory).view === 'artifacts') return
  noteScenariosView(change)
  refreshScenarios()
}

/** Drops the reads of scenarios still running (see `dropReads`), and forgets what was read too (see `forgetWorktree`). */
export const { drop: dropScenarioReads, forget: forgetScenarios } =
  scenarioViews

/** Has what was read of the scenarios of the change keyed `from` show for the one keyed `to` (see `ViewReads`). */
export function moveScenarios(from: string, to: string): void {
  scenarioViews.move([[from, to]])
}

/** The sample changes' scenarios as the views look them up, each change's once. */
const samples = new Map<string, ScenariosRead>()

/**
 * What is known of the scenarios that the tasks of the change keyed `key` name: the sample changes' own while they show
 * (see `sampleScenarios`), else what reading them found, or undefined before a first read has finished.
 */
export function scenariosOf(key: string): ScenariosRead | undefined {
  if (read(dataSource) !== 'sample') return read(scenarioViews.data)[key]
  const known = samples.get(key)
  if (known) return known
  const sample = { answer: byId(sampleScenarios[key] ?? []), error: '' }
  samples.set(key, sample)
  return sample
}

const noTitles: ReadonlyMap<string, string> = new Map()

/** The titles of the scenarios that the tasks of the change keyed `key` name, by their IDs, as far as they are known. */
export function scenarioTitles(key: string): ReadonlyMap<string, string> {
  const answer = scenariosOf(key)?.answer
  return answer?.kind === 'scenarios' ? answer.titles : noTitles
}
