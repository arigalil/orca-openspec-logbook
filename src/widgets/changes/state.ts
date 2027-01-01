import type { ReadonlyAtom } from 'orca'
import { derived, read, set } from 'orca'
import type {
  ChangeMemory,
  ListName,
  LogView,
  RowAmount,
} from '../../entities/change'
import {
  changeView,
  listOf,
  rememberChange,
  rememberChanges,
  rowAmountChoices,
  rowAmountText,
  sharedRowAmount,
  shownGroups,
  shownMemory,
} from '../../entities/change'
import type { Change } from '../../shared/openspec'

/**
 * What a change list remembers, read from the person's choices for the changes that show (see
 * `shownMemory`), which last across panel runs and Orca restarts: the changes whose details the person
 * showed (true) or hid (false) themselves, by `<change>`, the task groups the person opened (true) or collapsed (false)
 * themselves, by `<change>\n<title>\n<index>` (see `groupKey`), and the tasks showing their details,
 * as `<change>:<n>:<i>` for the ith task of the nth shown group, the scenarios open under a task, as the same with
 * `:<id>` after it (see `toggleScenario`), the view the person chose for each
 * change in its artifact strip and those chosen in its Artifacts row and its Log row, all by `<change>` (see
 * `chooseView`, `chooseArtifact` and `chooseLog`), what the rows of each list's changes show at their end and their Spent views measure (see `rowAmount`), the phases of
 * Spent views the person opened (true) or collapsed (false), by `<change>\n<phase>` (see `choosePhase`), and the
 * branches of Spent views' footers they opened or collapsed, by `<change>\n<branch>` (see `chooseFooter`), and the
 * sections of proposals they opened or collapsed, by `<change>\n<title>\n<index>` (see `chooseSection`), and
 * the rows of designs, by `<change>\n` and the row's id (see `chooseDesignRows`). `<change>` is the change's key (see
 * `changeKey`), so an active and an archived change in folders of the same name each keep their own.
 * Changes missing from `detailChoices` follow the current change, and groups missing from
 * `groupChoices` the current group, so a list nobody has touched shows the work to do next, and
 * changes missing from `views` show Tasks, those missing from `artifacts` their first artifact, and those missing from
 * `logViews` Spent.
 *
 * The list and the change pages share one, so a change shows the same choices in both. They change
 * only through the functions below, which remember them.
 */
export type ChangeListState = {
  detailChoices: ReadonlyAtom<Readonly<Record<string, boolean>>>
  groupChoices: ReadonlyAtom<Readonly<Record<string, boolean>>>
  taskDetails: ReadonlyAtom<readonly string[]>
  openScenarios: ReadonlyAtom<readonly string[]>
  views: ReadonlyAtom<Readonly<Record<string, string>>>
  artifacts: ReadonlyAtom<Readonly<Record<string, string>>>
  logViews: ReadonlyAtom<Readonly<Record<string, LogView>>>
  rowAmounts: ReadonlyAtom<Readonly<Record<ListName, RowAmount>>>
  phaseChoices: ReadonlyAtom<Readonly<Record<string, boolean>>>
  footerChoices: ReadonlyAtom<Readonly<Record<string, boolean>>>
  sectionChoices: ReadonlyAtom<Readonly<Record<string, boolean>>>
  designChoices: ReadonlyAtom<Readonly<Record<string, boolean>>>
}

/** The remembered changes, by key, with their choices. */
const rememberedChanges = (): [string, ChangeMemory][] =>
  Object.entries(read(shownMemory).changes)

/** A change list's state, read from what the panel remembers. Create it once, outside rendering. */
export function changeListState(): ChangeListState {
  return {
    detailChoices: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, { details }]) =>
          details === undefined ? [] : [[key, details]]
        )
      )
    ),
    groupChoices: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, { groups = {} }]) =>
          Object.entries(groups).map(([group, open]) => [
            `${key}\n${group}`,
            open,
          ])
        )
      )
    ),
    taskDetails: derived(() =>
      rememberedChanges().flatMap(([key, { tasks = [] }]) =>
        tasks.map((task) => `${key}:${task}`)
      )
    ),
    openScenarios: derived(() =>
      rememberedChanges().flatMap(([key, { scenarios = [] }]) =>
        scenarios.map((scenario) => `${key}:${scenario}`)
      )
    ),
    views: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, memory]) => {
          const { view } = changeView(memory)
          return view ? [[key, view]] : []
        })
      )
    ),
    artifacts: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, memory]) => {
          const { artifact } = changeView(memory)
          return artifact ? [[key, artifact]] : []
        })
      )
    ),
    logViews: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, memory]) => {
          const { log } = changeView(memory)
          return log ? [[key, log]] : []
        })
      )
    ),
    rowAmounts: derived(() => ({
      active: rowAmount('active'),
      archive: rowAmount('archive'),
    })),
    phaseChoices: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, { phases = {} }]) =>
          Object.entries(phases).map(([phase, open]) => [
            `${key}\n${phase}`,
            open,
          ])
        )
      )
    ),
    footerChoices: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, { footer = {} }]) =>
          Object.entries(footer).map(([branch, open]) => [
            `${key}\n${branch}`,
            open,
          ])
        )
      )
    ),
    sectionChoices: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, { sections = {} }]) =>
          Object.entries(sections).map(([section, open]) => [
            `${key}\n${section}`,
            open,
          ])
        )
      )
    ),
    designChoices: derived(() =>
      Object.fromEntries(
        rememberedChanges().flatMap(([key, { design = {} }]) =>
          Object.entries(design).map(([row, open]) => [`${key}\n${row}`, open])
        )
      )
    ),
  }
}

/** Shows (true) or hides (false) the details of each change in `choices`, by its key, as the person chose. */
export function chooseDetails(
  choices: Readonly<Record<string, boolean>>
): void {
  rememberChanges(
    Object.fromEntries(
      Object.entries(choices).map(([key, details]) => [
        key,
        (memory: ChangeMemory) => ({ ...memory, details }),
      ])
    )
  )
}

/**
 * Opens (true) or collapses (false) each group in `groups` of the change keyed `key`, by
 * `<title>\n<index>`, as the person chose, and keeps its other groups as they were.
 */
export function chooseGroupStates(
  key: string,
  groups: Readonly<Record<string, boolean>>
): void {
  rememberChange(key, (memory) => ({
    ...memory,
    groups: { ...memory.groups, ...groups },
  }))
}

/** Opens (true) or collapses (false) the phases of the Spent view of the change keyed `key`, by their names, at once. */
export function choosePhaseStates(
  key: string,
  phases: Readonly<Record<string, boolean>>
): void {
  rememberChange(key, (memory) => ({
    ...memory,
    phases: { ...memory.phases, ...phases },
  }))
}

/** `list` without `item`, or with it where it lacks it. */
const toggled = (list: readonly string[], item: string): readonly string[] =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item]

/** Shows the details of the task `task`, as `<n>:<i>`, of the change keyed `key`, or hides them while they show. */
export function toggleTaskDetails(key: string, task: string): void {
  rememberChange(key, ({ tasks = [], ...memory }) => ({
    ...memory,
    tasks: toggled(tasks, task),
  }))
}

/**
 * Opens the scenario `scenario`, as `<n>:<i>:<id>`, under a task of the change keyed `key`, by the task's place and the
 * scenario's ID, or collapses it while it is open. Under another task that names it, it stays as it is, so a press
 * changes the height of one row alone, which the count of what fits relies on (see `taskNodes`).
 */
export function toggleScenario(key: string, scenario: string): void {
  rememberChange(key, ({ scenarios = [], ...memory }) => ({
    ...memory,
    scenarios: toggled(scenarios, scenario),
  }))
}

/**
 * What the rows of the changes of `list` show at their end, in the list and on the changes' pages: the person's choice
 * for that list (see `rowAmountChoices`), or, until they first make one, what an earlier version kept for both lists
 * (see `sharedRowAmount`), then the busy times where they showed them for the changes that show before even that was one
 * choice, and nothing elsewhere.
 */
export function rowAmount(list: ListName): RowAmount {
  return (
    read(rowAmountChoices)[list]
    ?? read(sharedRowAmount)
    ?? (read(shownMemory).rowTimes ? 'time' : 'none')
  )
}

/**
 * Whether some change of `listed` has `amount` to show at the end of its row, a time or a cost (see `rowAmountText`). A
 * log has neither while its lines hold no time yet, as when its session has just started, and no cost where the rates
 * price none of its requests.
 */
export function hasAmount(
  listed: readonly Change[],
  amount: Exclude<RowAmount, 'none'>
): boolean {
  return listed.some((change) => rowAmountText(amount, [change]) !== undefined)
}

/**
 * What the rows of a list of `listed` show at their end, and so the current entry of its header (see `listHeader`): what
 * the person chose for the list (see `rowAmount`), or `none`, so their tasks, where no change of it has that amount. The
 * choice stays as it is, for when one has.
 */
export function listAmount(listed: readonly Change[]): RowAmount {
  const [first] = listed
  const amount = first ? rowAmount(listOf(first)) : 'none'
  return amount !== 'none' && hasAmount(listed, amount) ? amount : 'none'
}

/**
 * Whether some group of `change` has `amount` to show at the end of its row on the change's page: its tasks' times or
 * costs added up (see `rowAmountText`). It asks the groups and not their tasks, as these are added up before they
 * round: two tasks of 0.4 seconds each show no time, and their group "<1m".
 */
export function hasTasksAmount(
  change: Change,
  amount: Exclude<RowAmount, 'none'>
): boolean {
  return shownGroups(change).some(
    ({ tasks }) => rowAmountText(amount, tasks) !== undefined
  )
}

/**
 * What the rows of the groups and tasks of `change` show at their end on its page, and so the current entry of the header
 * over them (see `tasksHeader`): what the person chose for the change's list (see `rowAmount`), or `none`, so their
 * counts, where no group has that amount (see `hasTasksAmount`). The choice stays as it is, for the list and the other pages.
 */
export function tasksAmount(change: Change): RowAmount {
  const amount = rowAmount(listOf(change))
  return amount !== 'none' && hasTasksAmount(change, amount) ? amount : 'none'
}

/** Has the rows of the changes of `list` show `amount` at their end, and leaves the other list's as they are. */
export function chooseRowAmount(list: ListName, amount: RowAmount): void {
  set(rowAmountChoices, { ...read(rowAmountChoices), [list]: amount })
}

/**
 * Shows the view `view` of the change keyed `key`, by its entry's id in the change's artifact strip,
 * `tasks`, `log` or `artifacts`, as the person chose on the change's page. What was chosen in its
 * Artifacts row and in its Log row stays, so each shows it again, even one saved as the view by an
 * earlier version (see `changeView`).
 */
export function chooseView(key: string, view: string): void {
  rememberChange(key, (memory) => ({ ...memory, ...changeView(memory), view }))
}

/**
 * Shows the artifact `artifact` of the change keyed `key`, by its id, such as `design`, in its
 * Artifacts row, and so its Artifacts view, as the person chose on its page.
 */
export function chooseArtifact(key: string, artifact: string): void {
  rememberChange(key, (memory) => ({ ...memory, view: 'artifacts', artifact }))
}

/**
 * Shows the view `log` of the change keyed `key` in its Log row, `spent` or `events`, and so its Log view, as the
 * person chose on its page.
 */
export function chooseLog(key: string, log: LogView): void {
  rememberChange(key, (memory) => ({ ...memory, view: 'log', log }))
}

/**
 * Opens (true) or collapses (false) the phase `phase` of the Spent view of the change keyed `key`, by its
 * name, '' for the lines before its first phase, as the person chose, and keeps its other phases as they
 * were.
 */
export function choosePhase(key: string, phase: string, open: boolean): void {
  rememberChange(key, (memory) => ({
    ...memory,
    phases: { ...memory.phases, [phase]: open },
  }))
}

/**
 * Opens (true) or collapses (false) the branch `branch` of the footer of the Spent view of the change keyed
 * `key`, by its id, such as `models`, as the person chose, and keeps its other branches as they were.
 */
export function chooseFooter(key: string, branch: string, open: boolean): void {
  rememberChange(key, (memory) => ({
    ...memory,
    footer: { ...memory.footer, [branch]: open },
  }))
}

/**
 * Opens (true) or collapses (false) the section `section` of the proposal of the change keyed `key`, by
 * `<title>\n<index>` (the index among the sections of that title, from 0), as the person chose, and keeps its other
 * sections as they were.
 */
export function chooseSection(
  key: string,
  section: string,
  open: boolean
): void {
  chooseSectionStates(key, { [section]: open })
}

/** Opens (true) or collapses (false) the sections of the proposal of the change keyed `key`, by their ids, at once. */
export function chooseSectionStates(
  key: string,
  sections: Readonly<Record<string, boolean>>
): void {
  rememberChange(key, (memory) => ({
    ...memory,
    sections: { ...memory.sections, ...sections },
  }))
}

/**
 * Opens (true) or collapses (false) rows of the design of the change keyed `key`, by their ids, at once, as the person
 * chose, and keeps its other rows as they were: a section by `<title>\n<index>`, a decision by its section's id and
 * then `\n<title>\n<index>`, each index among the rows of that title in the same place, from 0.
 */
export function chooseDesignRows(
  key: string,
  rows: Readonly<Record<string, boolean>>
): void {
  rememberChange(key, (memory) => ({
    ...memory,
    design: { ...memory.design, ...rows },
  }))
}
