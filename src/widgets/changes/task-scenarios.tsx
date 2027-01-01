import type { OrcaNode, Tone } from 'orca'
import { read } from 'orca'
import type { ScenariosRead } from '../../entities/change'
import { scenariosOf } from '../../entities/change'
import type { Block, NamedScenario, Task } from '../../shared/openspec'
import { idsIn, parseBlocks } from '../../shared/openspec'
import type { NameTones } from '../../shared/ui'
import {
  childInset,
  mutedLine,
  prose,
  proseNodes,
  slot,
  treeNode,
} from '../../shared/ui'
import { oneLine } from './document-view'
import { leftOut, lineNodes, rowNodes, rowsThatFit } from './room'
import type { ChangeListState } from './state'
import { toggleScenario } from './state'

/**
 * The tone of what belongs to a scenario, which is yellow: its title in a task's text (see `namesUnder`), and the keyword
 * that each of its steps starts with (see `taskScenarios`).
 */
const scenarioTone = 'warning'

/**
 * The most characters that show of a requirement's or a scenario's title, which are more than any title of a line has,
 * and of the reason why the scenarios couldn't be read, which stands under every open task.
 */
const longestTitle = 1000

/**
 * The most nodes that a layout has for what is under one task (see `rowsThatFit`): some 200 collapsed scenarios. Beside
 * the longest usual Sessions footer, a page has 2,739 for its rows (see `pageRoom`), and a task's own text takes 940 at
 * most, which leaves room for other tasks. In this repository's archive, one task names 166 scenarios, which all show.
 */
const mostUnderTask = 1500

/**
 * The most nodes that what a scenario says takes in rows of its own: one that would take more is drawn by one Markdown
 * (see `prose`), so that it can always open. The largest in this repository's specs takes 62.
 */
const mostSteps = 400

/** What a scenario says under its title, and what its row counts for in the change keyed `key` (see `rowNodes`). */
type Measured = {
  key: string
  blocks: readonly Block[]
  collapsed: number
  open: number
}

/** What each scenario was measured to, once a row has needed it: a page counts them all anew at each draw. */
const measured = new WeakMap<NamedScenario, Measured>()

/**
 * What `scenario` says under its title, such as its steps, as `prose` draws it, none for one that says nothing, and what
 * its row counts for at most, collapsed and open: it draws 6 nodes, and open 4 more, for its guide and the boxes around
 * its steps, and these. Its title is in its chevron's name too.
 */
function measure(scenario: NamedScenario, key: string): Measured {
  const known = measured.get(scenario)
  if (known?.key === key) return known
  const parsed = parseBlocks(scenario.text.split('\n'))
  const blocks =
    proseNodes(parsed) > mostSteps
      ? [{ kind: 'markdown' as const, content: scenario.text }]
      : parsed
  const texts = [oneLine(scenario.title, longestTitle), oneLine(scenario.title)]
  const now = {
    key,
    blocks,
    collapsed: rowNodes({ row: 'title', nodes: 6, texts, key }),
    open: rowNodes({
      row: 'title',
      nodes: 10 + proseNodes(blocks),
      texts: [...texts, scenario.text],
      key,
    }),
  }
  measured.set(scenario, now)
  return now
}

/** A requirement with those of its scenarios that a task names. */
type NamedRequirement = { title: string; scenarios: NamedScenario[] }

/**
 * Those of `scenarios`, by their IDs, that the text of `task` names, each once, under their requirements: these in the
 * order in which the text first names a scenario of theirs, and each one's scenarios in the order in which it names them.
 */
function namedBy(
  task: Task,
  scenarios: ReadonlyMap<string, NamedScenario>
): NamedRequirement[] {
  const requirements = new Map<string, NamedRequirement>()
  for (const id of idsIn(task.text)) {
    const scenario = scenarios.get(id)
    if (!scenario) continue
    // Two specs can have a requirement of the same title.
    const of = `${scenario.capability}\n${scenario.requirement}`
    const known = requirements.get(of)
    if (known) known.scenarios.push(scenario)
    else
      requirements.set(of, {
        title: scenario.requirement,
        scenarios: [scenario],
      })
  }
  return [...requirements.values()]
}

const noNames: NameTones = new Map()

/**
 * The names of what shows under `task`, a task of the change keyed `key`, with their tones in its text: the titles of the
 * scenarios that it names, in `scenarioTone`, and those of their requirements (see `namedBy`), without one. A name that is
 * both is a scenario's. None before the scenarios are read.
 */
export function namesUnder(key: string, task: Task): NameTones {
  const answer = scenariosOf(key)?.answer
  if (answer?.kind !== 'scenarios') return noNames
  const requirements = namedBy(task, answer.scenarios)
  const titles = requirements.flatMap(({ scenarios }) => scenarios)
  // Of two entries with one name, a map keeps the later one's tone.
  return new Map<string, Tone>([
    ...requirements.map(({ title }): [string, Tone] => [title, 'neutral']),
    ...titles.map(({ title }): [string, Tone] => [title, scenarioTone]),
  ])
}

/** A task of the change keyed `key`, whose place is `at`: `<n>:<i>` for the ith task of the nth shown group, from 1. */
type PlacedTask = {
  key: string
  at: string
  task: Task
  state: ChangeListState
}

/** A scenario's row under a task, with the title of its requirement over it where it is that one's first. */
type ScenarioRow = {
  title?: string
  scenario: NamedScenario
  open: boolean
  /** What it counts for in a layout as it is, with the title over it, and, as `most`, open (see `Branch`). */
  nodes: number
  most: number
}

/** The line in the place of a change's scenarios until they are known: its name in keys, and its words. */
type LineInPlace = { name: 'reading' | 'error'; words: string }

/** That line, for what is `known` of the scenarios, or undefined once an answer is. */
function lineInPlace(
  known: ScenariosRead | undefined
): LineInPlace | undefined {
  if (known?.answer) return undefined
  if (!known?.error) return { name: 'reading', words: 'Reading the scenarios…' }
  const words = `Couldn't read the scenarios: ${known.error}`
  return { name: 'error', words: oneLine(words, longestTitle) }
}

/**
 * What there is to show under a task's text: the rows of the scenarios that it names, of which the first `shown` fit
 * (see `mostUnderTask`), or a `line` in their place.
 */
function underTask({ key, at, task, state }: PlacedTask): {
  line?: LineInPlace
  rows: readonly ScenarioRow[]
  shown: number
} {
  const none = { rows: [], shown: 0 }
  if (idsIn(task.text).length === 0) return none
  const known = scenariosOf(key)
  const line = lineInPlace(known)
  if (line) return { ...none, line }
  if (known?.answer?.kind !== 'scenarios') return none
  const opened = new Set(read(state.openScenarios))
  const rows = namedBy(task, known.answer.scenarios).flatMap(
    ({ title, scenarios }) => {
      const over = oneLine(title, longestTitle)
      const overNodes = rowNodes({
        row: 'line',
        nodes: lineNodes,
        texts: [over],
        key,
      })
      return scenarios.map((scenario, index): ScenarioRow => {
        const { blocks, collapsed, open: all } = measure(scenario, key)
        const canOpen = blocks.length > 0
        const open = canOpen && opened.has(`${key}:${at}:${scenario.id}`)
        const isUnder = index === 0 && over !== ''
        const added = isUnder ? overNodes : 0
        return {
          ...(isUnder ? { title: over } : {}),
          scenario,
          open,
          nodes: added + (open ? all : collapsed),
          most: added + (canOpen ? all : collapsed),
        }
      })
    }
  )
  const [shown = 0] = rowsThatFit(
    [{ own: 0, rows, first: true }],
    mostUnderTask
  )
  return { rows, shown }
}

/**
 * What `taskScenarios` draws for a task counts for at most in a layout, and as `most`, what it may ever take, with every
 * scenario open that fits. No press on a scenario changes that, so a task that fits with it keeps its place, whatever
 * the person opens under it.
 */
export function scenarioNodes(of: PlacedTask): { nodes: number; most: number } {
  const { line, rows, shown } = underTask(of)
  if (line) {
    const nodes = rowNodes({
      row: 'line',
      nodes: lineNodes,
      texts: [line.words],
      key: of.key,
    })
    return { nodes, most: nodes }
  }
  const nodes = rows
    .slice(0, shown)
    .reduce((sum, row) => sum + row.nodes, shown < rows.length ? lineNodes : 0)
  const all = rows.reduce((sum, { most }) => sum + most, 0)
  return { nodes, most: Math.max(nodes, Math.min(mostUnderTask, all)) }
}

/**
 * What shows under the text of `task`, a task of the change keyed `key`, while its details show: the scenarios that it
 * names (see `idsIn`), as far as a spec has them, under the titles of their requirements (see `namedBy`). `at` is the
 * task's place, `<n>:<i>` for the ith task of the nth shown group, and `inset` where its text starts.
 *
 * - A requirement's title is a muted line, whole, from where the task's text starts.
 * - A scenario is a branch, drawn as a design's decision is (see `designView`): its title whole, on as many lines as it
 *   takes, its chevron level with the first and under the first letter of the requirement's title. Under it comes what
 *   its spec says (see `prose`), from where its title starts, beside a guide, with no divider after it. The keyword that
 *   each step starts with, such as "WHEN", is yellow, in the warning tone. It is collapsed until the person opens it, for
 *   this task alone (see `toggleScenario`), and its chevron is disabled with nothing in it.
 * - Until the scenarios are read, one muted line says so, "Reading the scenarios…", in their place, or why they couldn't
 *   be: "Couldn't read the scenarios: <reason>". What an earlier read found stays while a later one fails.
 * - Where they are more than a layout has room for under one task (see `mostUnderTask`), the first ones show, and a muted
 *   line under them counts the others, from where their titles start: "12 scenarios aren't shown.", with "Collapse other
 *   scenarios to make room." while one that shows is open. No press takes away the row that it is on.
 *
 * Nothing for a task whose text has no word in brackets, and none for a word that is no scenario's ID.
 *
 * Keys, `<task>` being the change's key and `at`, as in the task's own: `<id>-requirement-<task>:<r>` for the title of
 * the rth requirement under the task, from 1; for the sth scenario under it, from 1, `<id>-scenario-<task>:<s>`,
 * `<id>-scenario-chevron-…`, `<id>-scenario-title-…`, the column of its title, `<id>-scenario-children-…`,
 * `<id>-scenario-guide-…` and `<id>-scenario-steps-…`, for its text by block; `<id>-scenarios-left-<task>` for the line
 * about those that aren't shown; and `<id>-scenarios-reading-<task>` and `<id>-scenarios-error-<task>` for the line in
 * their place. They go by place, as an ID can be of any length.
 */
export function taskScenarios({
  id,
  key,
  at,
  task,
  inset,
  state,
}: PlacedTask & { id: string; inset: number }): OrcaNode[] {
  const { line, rows, shown } = underTask({ key, at, task, state })
  if (line)
    return [
      mutedLine(`${id}-scenarios-${line.name}-${key}:${at}`, inset, line.words),
    ]
  const chevronInset = childInset(inset, 'chevron')
  let requirement = 0

  const scenarioRow = (
    { title, scenario, open }: ScenarioRow,
    index: number
  ): OrcaNode[] => {
    const of = `${key}:${at}:${index + 1}`
    const { blocks } = measure(scenario, key)
    const empty = blocks.length === 0
    const row = treeNode({
      key: `${id}-scenario-${of}`,
      inset: chevronInset,
      lead: {
        chevron: {
          key: `${id}-scenario-chevron-${of}`,
          open,
          label: `${open ? 'Collapse' : 'Expand'} ${oneLine(scenario.title)}`,
          onToggle: () => toggleScenario(key, `${at}:${scenario.id}`),
        },
      },
      text: oneLine(scenario.title, longestTitle),
      wrap: { key: `${id}-scenario-title-${of}` },
      children: {
        key: `${id}-scenario-children-${of}`,
        guideKey: `${id}-scenario-guide-${of}`,
        empty,
        rows: ({ labelStart }) =>
          prose({
            key: `${id}-scenario-steps-${of}`,
            blocks,
            inset: labelStart,
            keywordTone: scenarioTone,
          }),
      },
    })
    if (title === undefined) return row
    requirement += 1
    const titleKey = `${id}-requirement-${key}:${at}:${requirement}`
    return [mutedLine(titleKey, inset, title), ...row]
  }

  const drawn = rows.slice(0, shown)
  return [
    ...drawn.flatMap(scenarioRow),
    ...leftOut({
      key: `${id}-scenarios-left-${key}:${at}`,
      inset: chevronInset + slot,
      count: rows.length - shown,
      noun: 'scenario',
      others: drawn.some(({ open }) => open) ? 'scenarios' : undefined,
    }),
  ]
}
