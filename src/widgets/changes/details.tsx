import type { OrcaNode } from 'orca'
import { Box, IconButton, read, Text } from 'orca'
import type { LogView, RowAmount } from '../../entities/change'
import {
  changeKey,
  changeTimeText,
  currentGroup,
  noteScenariosView,
  planningParts,
  rowAmountText,
  scenarioTitles,
  shownGroups,
} from '../../entities/change'
import type { Change, Task, TaskGroup } from '../../shared/openspec'
import {
  costText,
  isDocumentId,
  roundedHours,
  withoutIds,
} from '../../shared/openspec'
import type {
  DashboardCell,
  LeafMark,
  NameTones,
  ProgressPart,
} from '../../shared/ui'
import {
  cellAddition,
  childInset,
  countBadge,
  expanderTooltip,
  markWidth,
  mutedLine,
  nameNodes,
  quotedNames,
  slot,
  tabStrip,
  treeNode,
} from '../../shared/ui'
import { chatMark, chatStatusOf, statusWords } from './chat-status'
import { designToggle, designView } from './design-view'
import { oneLine, openDocumentButton } from './document-view'
import { eventsView } from './events-view'
import { proposalView, sectionsToggle } from './proposal-view'
import { leftOut, pageRoom, rowNodes, rowsThatFit } from './room'
import { countAndAmount, shareOf } from './row-amount'
import { spentView } from './spent-view'
import type { ChangeListState } from './state'
import {
  chooseArtifact,
  chooseGroupStates,
  chooseLog,
  chooseView,
  tasksAmount,
  toggleTaskDetails,
} from './state'
import { namesUnder, scenarioNodes, taskScenarios } from './task-scenarios'

/**
 * A change's time, without a label (see `changeTimeText`), then, when it has one, its cost (see `costText`), a dot
 * apart, as in "1h 13m · $12": the start of its page's progress row, unless a chat is on it (see `progressStart`).
 */
export function timeAndCost(change: Change): string | undefined {
  const parts = [
    changeTimeText(change),
    change.cost === undefined ? undefined : costText(change.cost),
  ].filter((part) => part !== undefined)
  return parts.length === 0 ? undefined : parts.join(' · ')
}

/**
 * What the progress row of an active change's page starts with: how the open chat on the change is doing, its mark and
 * then its status in words, as on the chat's row in the Sessions footer (see `chatStatusOf`), or, without one, the
 * change's time and cost (see `timeAndCost`). The page's "Spent" cell shows those either way.
 */
export function progressStart(change: Change): {
  start: string | undefined
  mark?: LeafMark
} {
  const status = chatStatusOf(change)
  return status === undefined
    ? { start: timeAndCost(change) }
    : { start: statusWords[status], mark: chatMark(status) }
}

/**
 * The parts of the line of a change's progress row, on its page, before its tasks (see `planningParts`): one for each
 * of its planning artifacts, full once that is done or was left out, and named so for screen readers, as in "Proposal
 * done" and "Specs skipped". None for a change whose artifacts the panel doesn't know, whose line then stays whole.
 */
export function progressParts(change: Change): ProgressPart[] {
  return planningParts(change).map(({ id, state }) => ({
    key: id,
    title: artifactName(id),
    full: state !== 'missing',
    label: `${artifactName(id)} ${state}`,
  }))
}

/**
 * A dashboard's Spent cell, keyed `spent`: "Spent" over `time`, or a dash, with `cost`, when there is one, small and green
 * at its right end (see `cellAddition`), whatever rows show at their ends.
 *
 * With a cost and a busy time of an hour or more, such as "1h 03m $34", it is a wide cell (see `DashboardCell.wide`), as
 * the two don't fit an equal share side by side; otherwise, with one short value or a short time and a cost, such as
 * "13m $6", it takes an equal share, leaving the others room.
 *
 * `busyMs`, the busy time `time` writes, shows in whole hours from 10h up, after a small muted "≈" that marks it rounded
 * (see `roundedHours`), so the cost beside it has room: "≈14h" for 13h 55m. The header of a change's Spent view has its
 * minutes (see `spentHeader`).
 */
export function spentCell({
  time,
  busyMs,
  cost,
}: {
  time: string | undefined
  busyMs: number | undefined
  cost: string | undefined
}): DashboardCell {
  const hours = busyMs === undefined ? undefined : roundedHours(busyMs)
  const value = hours === undefined ? (time ?? '–') : rounded(hours)
  const wide =
    cost !== undefined
    && busyMs !== undefined
    && Math.round(busyMs / 1000) >= 3600
  return {
    cell: 'spent',
    heading: 'Spent',
    value,
    wide,
    ...cellAddition(cost, 'success'),
  }
}

/** A rounded amount, `text`, after a small muted "≈", inline in the cell's own 16px text. */
function rounded(text: string): OrcaNode {
  return (
    <Text size="md">
      <Text size="xs" muted>
        ≈
      </Text>
      {text}
    </Text>
  )
}

/**
 * Names a group among its change's by its title, as `<title>\n<index>`, so a choice survives groups
 * added or removed above it. A title that several groups share also takes the group's place among
 * them (0 for the first), so each of those groups keeps its own choice.
 */
function groupId(change: Change, group: TaskGroup): string {
  const sameTitle = shownGroups(change).filter(
    (other) => other.title === group.title
  )
  return `${group.title}\n${sameTitle.indexOf(group)}`
}

/** Keys a group by its change's key (see `changeKey`) and its name among the change's groups (see `groupId`). */
function groupKey(change: Change, group: TaskGroup): string {
  return `${changeKey(change)}\n${groupId(change, group)}`
}

/** Whether a group is open: as the person last left it, otherwise only while it is the current one. */
function isOpen(
  choices: Readonly<Record<string, boolean>>,
  change: Change,
  group: TaskGroup
): boolean {
  const key = groupKey(change, group)
  return key in choices ? choices[key] : group === currentGroup(change)
}

/**
 * Records a choice for each of `change`'s groups, as pressing each group's chevron would: open for
 * the groups `opens` accepts and collapsed for the rest. Call it from a press, not while rendering.
 */
function chooseGroups(
  change: Change,
  opens: (group: TaskGroup) => boolean
): void {
  chooseGroupStates(
    changeKey(change),
    Object.fromEntries(
      shownGroups(change).map((group) => [groupId(change, group), opens(group)])
    )
  )
}

/** The titles of the scenarios that a change's tasks name, by their IDs (see `scenarioTitles`). */
type Titles = ReadonlyMap<string, string>

/**
 * A task's full text, without Markdown code marks and without the IDs of the scenarios whose `titles` are given (see
 * `withoutIds`): its lines kept, joined by line breaks.
 */
export function taskText(task: Task, titles: Titles): string {
  return withoutIds(task.text.replace(/`/g, ''), titles)
}

/**
 * The most characters that a row has of a task's first line or a group's title: more than a panel is wide enough for.
 */
const longestLine = 300

/** The first line of a task's text (see `taskText`), cut after `longestLine`. */
export function taskLine(task: Task, titles: Titles): string {
  return oneLine(taskText(task, titles).split('\n')[0] ?? '', longestLine)
}

/** A group's title as its row has it, cut after `longestLine`. */
const groupTitle = (group: TaskGroup) => oneLine(group.title, longestLine)

/**
 * The most of a task's full text that its details show, so that those of any task fit in a layout, whose texts Orca
 * takes up to 16,384 characters. Of 11,000 tasks in long lists, the longest had 7,310 characters and 58 lines.
 */
const longestDetails = { characters: 10_000, lines: 200 }

/** A task's full text as its details show it (see `taskText`), cut after `longestDetails`. */
function detailsText(task: Task, titles: Titles): string {
  const text = taskText(task, titles)
  const shown = text
    .slice(0, longestDetails.characters)
    .split('\n')
    .slice(0, longestDetails.lines)
    .join('\n')
  return shown.length < text.length ? `${shown}…` : text
}

/**
 * The most names that stand out in a task's full text, so that they alone can't fill a layout. The most that a
 * text has in this repository's archive is 20.
 */
const mostNames = 100

/**
 * How a task's details show its full `text` (see `detailsText`): with those of `names` standing out that it has in quotes,
 * the names of what shows under it (see `namesUnder`), and how many `marks` that makes, or none with more than
 * `mostNames`.
 */
function openText(
  task: Task,
  titles: Titles,
  names: NameTones | undefined
): { text: string; names?: NameTones; marks: number } {
  const text = detailsText(task, titles)
  const marks = names ? quotedNames(text, names).length : 0
  return marks > mostNames ? { text, marks: 0 } : { text, names, marks }
}

/**
 * What a task's row counts for at most in a layout (see `rowNodes`), in the change keyed `key`, with its details `open`
 * or not and, where rows show it, its busy time or cost (`timed`). It draws 11 nodes, and 5 more for a time at its end;
 * or with open details 9, 2 more for each line, `nameNodes` for each of the `names` in it (see `openText`), 2 for a time
 * after the last, and what shows `under` it, its scenarios (see `scenarioNodes`). Its number is in its button's name too.
 * `most` is the larger of the two counts, with all that may ever show under it, as a press on its expander turns one into
 * the other: no press on the row or on what is under it changes that.
 */
export function taskNodes(
  task: Task,
  {
    key,
    open,
    timed,
    titles,
    names,
    under = { nodes: 0, most: 0 },
  }: {
    key: string
    open: boolean
    timed: boolean
    titles: Titles
    names?: NameTones
    under?: { nodes: number; most: number }
  }
): { nodes: number; most: number } {
  const { text, marks } = openText(task, titles, names)
  const closed = rowNodes({
    row: 'leaf',
    nodes: timed ? 16 : 11,
    texts: [task.id, taskLine(task, titles), task.id],
    key,
  })
  const opened = rowNodes({
    row: 'leaf',
    nodes:
      9 + 2 * text.split('\n').length + nameNodes * marks + (timed ? 2 : 0),
    texts: [task.id, text, task.id],
    key,
  })
  return {
    nodes: open ? opened + under.nodes : closed,
    most: Math.max(opened + under.most, closed),
  }
}

/**
 * What a group's row counts for at most in a layout (see `rowNodes`), in the change keyed `key`, while rows show `amount`.
 * It draws 13 nodes, and 7 more once a task is checked, for the fill of its count's line; or, with a busy time or a cost
 * after its count, 22, for the text that the count is in and the fill of the amount's bar. Its title is in its chevron's
 * name too.
 */
export function groupNodes(
  group: TaskGroup,
  { key, amount }: { key: string; amount: RowAmount }
): number {
  const nodes = () => {
    if (rowAmountText(amount, group.tasks) !== undefined) return 22
    return amount === 'none' && group.tasks.some(({ done }) => done) ? 20 : 13
  }
  return rowNodes({
    row: 'branch',
    nodes: nodes(),
    texts: [groupTitle(group), groupTitle(group)],
    key,
  })
}

/** The busy times in milliseconds or the costs in dollars of the tasks of `group`, whichever `amount` says, added up: 0 for none. */
const groupAmount = (
  group: TaskGroup,
  amount: Exclude<RowAmount, 'none'>
): number =>
  group.tasks.reduce(
    (sum, { busyMs = 0, cost = 0 }) =>
      sum + (amount === 'time' ? busyMs : cost),
    0
  )

/**
 * What a full bar stands for in the groups' rows of `change` while they show `amount`: the time or cost of the group with
 * the most of it (see `groupAmount`), 0 where none has any.
 */
export function largestGroup(
  change: Change,
  amount: Exclude<RowAmount, 'none'>
): number {
  return Math.max(
    0,
    ...shownGroups(change).map((group) => groupAmount(group, amount))
  )
}

/**
 * A group's title split into its leading number, such as "1." in "1. Worker entry" or "2.3" in "2.3
 * Parse tasks", and the rest. A title that doesn't start with such a number (digits and at least
 * one dot) and a space has no number, so "2024 roadmap" stays whole.
 */
export function splitGroupTitle(title: string): {
  number?: string
  name: string
} {
  const match = /^(\d+\.(?:\d+\.?)*)\s+(.+)$/.exec(title)
  return match ? { number: match[1], name: match[2] } : { name: title }
}

/** Whether an artifact has nothing to show yet: blocked or skipped. */
function unavailable(artifact: Change['artifacts'][number]): boolean {
  return artifact.status === 'blocked' || artifact.status === 'skipped'
}

/** An entry of a change's artifact strip or of a row under it: its id, its name and whether it is disabled. */
type StripEntry = { id: string; name: string; disabled: boolean }

/**
 * The entries of a change's artifact strip, in its order: Tasks, for its tasks artifact, disabled while
 * that is blocked or skipped; Log, for what its timing log holds (see `logViews`), enabled only for a change with a busy
 * time, which only such a log gives (not `changeTimeText`, which also gives a rough span); and Artifacts, for a
 * change with artifacts other than tasks, disabled while all of them are (see `artifactViews`). A
 * change without artifacts has no strip to choose from, so no entries, not even Log.
 */
function stripViews(change: Change): StripEntry[] {
  if (change.artifacts.length === 0) return []
  const tasks = change.artifacts.find((artifact) => artifact.id === 'tasks')
  const others = artifactViews(change)
  return [
    ...(tasks
      ? [{ id: 'tasks', name: 'Tasks', disabled: unavailable(tasks) }]
      : []),
    { id: 'log', name: 'Log', disabled: change.busyMs === undefined },
    ...(others.length > 0
      ? [
          {
            id: 'artifacts',
            name: 'Artifacts',
            disabled: others.every((it) => it.disabled),
          },
        ]
      : []),
  ]
}

/**
 * The entries of a change's Artifacts row: its artifacts other than tasks, in the order the change
 * gives them, named after them (see `artifactName`), those blocked or skipped disabled, as there is
 * nothing to show yet.
 */
function artifactViews(change: Change): StripEntry[] {
  return change.artifacts
    .filter((artifact) => artifact.id !== 'tasks')
    .map((artifact) => ({
      id: artifact.id,
      name: artifactName(artifact.id),
      disabled: unavailable(artifact),
    }))
}

/** The entries of a change's Log row, in its order: the views drawn from its timing log. */
const logViews: readonly { id: LogView; name: string }[] = [
  { id: 'spent', name: 'Spent' },
  { id: 'events', name: 'Events' },
]

/** The view a change's Log row shows: the one `chosen` in it, or the row's first, Spent, until one is. */
function shownLogView(chosen: LogView | undefined): LogView {
  return (logViews.find(({ id }) => id === chosen) ?? logViews[0]).id
}

/**
 * The view a change shows under its artifact strip, by its entry's id: the view `chosen` for it, while
 * its strip offers it enabled, otherwise `tasks`. A fallback leaves what was chosen remembered, so the
 * view comes back once its entry is enabled again.
 */
function shownView(change: Change, chosen: string | undefined): string {
  const entry = stripViews(change).find((item) => item.id === chosen)
  return entry && !entry.disabled ? entry.id : 'tasks'
}

/**
 * The artifact a change's Artifacts view shows, by its id: the one `chosen` in its Artifacts row while
 * that is enabled, otherwise the first enabled one, so the row never shows without a current entry; ''
 * for a change with none, whose Artifacts entry is disabled. A fallback leaves what was chosen
 * remembered, so it comes back once it is enabled again.
 */
function shownArtifact(change: Change, chosen: string | undefined): string {
  const entries = artifactViews(change).filter((entry) => !entry.disabled)
  return (entries.find((entry) => entry.id === chosen) ?? entries[0])?.id ?? ''
}

/**
 * What a change's page shows: the view chosen in its strip (see `shownView`), the artifact chosen in its Artifacts row
 * (see `shownArtifact`), and the view chosen in its Log row (see `shownLogView`). The page's pinned rows (see
 * `changePageHead`) and the view under them (see `changeDetails`) both go by it, so they can't disagree.
 */
export function shownOf(
  change: Change,
  state: ChangeListState
): { view: string; artifact: string; logView: LogView } {
  const key = changeKey(change)
  return {
    view: shownView(change, read(state.views)[key]),
    artifact: shownArtifact(change, read(state.artifacts)[key]),
    logView: shownLogView(read(state.logViews)[key]),
  }
}

/** An artifact's name as the strip shows it: its id with a capital first letter, such as "Tasks". */
export function artifactName(id: string): string {
  return id.charAt(0).toUpperCase() + id.slice(1)
}

/**
 * A button that steps the task groups of `change` through three modes: all collapsed, then only the
 * first incomplete one open (the current group, with the first unchecked task), then all open, then
 * all collapsed again. A change opens in the middle mode, as only its current group starts open.
 * The button reads the mode from the groups as they show, so it follows groups opened or collapsed
 * by their chevrons too:
 * - while the current group is collapsed, it opens it and collapses the others;
 * - once the current group is open, but not every group, it opens them all;
 * - once every group is open, it collapses them all.
 * A change whose tasks are all checked has no current group, so it skips that step; for a change
 * with one group, opening the current group opens them all.
 *
 * It is an `xs` ghost icon button showing "expand" or "collapse", for what it does next: named
 * "Expand the first incomplete group", "Expand all groups" or "Collapse all groups" for screen
 * readers, with the short tooltip "Expand first incomplete", "Expand all" or "Collapse all".
 * Pressing it records the choice for each group in `state`, as pressing each group's chevron would,
 * so the list and the change's page show the groups the same way. Null for a change without groups,
 * as there is nothing to open.
 *
 * Key: `<id>-groups-<change>`, after the change's key (see `changeKey`).
 */
export function groupsToggle({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): OrcaNode {
  const groups = shownGroups(change)
  if (groups.length === 0) return null
  const choices = read(state.groupChoices)
  const open = (group: TaskGroup) => isOpen(choices, change, group)
  const current = currentGroup(change)
  const next = groups.every(open)
    ? 'collapse'
    : !current || open(current)
      ? 'all'
      : 'current'
  const opens = (group: TaskGroup) =>
    next === 'all' || (next === 'current' && group === current)
  // Opening the current group opens them all when it is the only one: say so.
  const expandAll = next === 'all' || groups.length === 1
  return (
    <IconButton
      key={`${id}-groups-${changeKey(change)}`}
      icon={next === 'collapse' ? 'collapse' : 'expand'}
      label={
        next === 'collapse'
          ? 'Collapse all groups'
          : expandAll
            ? 'Expand all groups'
            : 'Expand the first incomplete group'
      }
      tooltip={
        next === 'collapse'
          ? 'Collapse all'
          : expandAll
            ? 'Expand all'
            : 'Expand first incomplete'
      }
      size="xs"
      variant="ghost"
      onPress={() => chooseGroups(change, opens)}
    />
  )
}

/**
 * A change's artifact strip, as a strip of tabs (see `tabStrip` and `stripViews`): Tasks, Log and
 * Artifacts. The tab of the view the change shows (see `shownView`) is the current one; pressing an enabled
 * tab shows its view, for this change alone (see `chooseView`), and pressing a disabled one does nothing.
 * They take the strip's whole width, as the panel's own tabs do: the buttons that expand all are in the rows under it.
 *
 * Keys: `<id>-artifacts-<change>` for the strip, `<id>-artifact-slot-<change>:<entry>` and
 * `<id>-artifact-<change>:<entry>` for each tab's box and its list row, `<entry>` being `tasks`,
 * `log` or `artifacts` and `<change>` the change's key (see `changeKey`).
 */
export function artifactStrip({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): OrcaNode {
  const key = changeKey(change)
  const { view } = shownOf(change, state)
  return tabStrip({
    key: `${id}-artifacts-${key}`,
    end: [],
    tabs: stripViews(change).map((entry) => ({
      rowKey: `${id}-artifact-${key}:${entry.id}`,
      slotKey: `${id}-artifact-slot-${key}:${entry.id}`,
      name: entry.name,
      current: entry.id === view,
      disabled: entry.disabled,
      onPress: () => {
        if (!entry.disabled) chooseView(key, entry.id)
      },
    })),
  })
}

/**
 * A change's Artifacts row, under its strip while its Artifacts view shows: its artifacts
 * other than tasks (see `artifactViews`), drawn as the strip's tabs are (see `tabStrip`) across the
 * row's width. `artifact`, the one shown (see `shownArtifact`), is the current one; pressing an enabled one shows it, for
 * this change alone (see `chooseArtifact`), and pressing a disabled one does nothing. The row starts with the button
 * that opens or collapses the rows of the document shown, over their chevrons: a proposal's sections (see
 * `sectionsToggle`), or a design's sections and decisions (see `designToggle`). It ends with the button that opens the
 * document's file (see `openDocumentButton`). Where either has nothing to do, its place stays empty, so the entries keep
 * theirs.
 *
 * Keys: `<id>-artifact-row-<change>` for the row, `<id>-artifact-choice-slot-<change>:<artifact>` and
 * `<id>-artifact-choice-<change>:<artifact>` for each entry's box and its list row, and the buttons' own.
 */
export function artifactsRow({
  id,
  change,
  artifact,
  state,
}: {
  id: string
  change: Change
  artifact: string
  state: ChangeListState
}): OrcaNode {
  const key = changeKey(change)
  const toggle = () => {
    if (artifact === 'proposal') return sectionsToggle({ id, change, state })
    return artifact === 'design' ? designToggle({ id, change, state }) : null
  }
  return tabStrip({
    key: `${id}-artifact-row-${key}`,
    start: toggle(),
    end: [
      isDocumentId(artifact) ? openDocumentButton(id, change, artifact) : null,
    ],
    tabs: artifactViews(change).map((entry) => ({
      rowKey: `${id}-artifact-choice-${key}:${entry.id}`,
      slotKey: `${id}-artifact-choice-slot-${key}:${entry.id}`,
      name: entry.name,
      current: entry.id === artifact,
      disabled: entry.disabled,
      onPress: () => {
        if (!entry.disabled) chooseArtifact(key, entry.id)
      },
    })),
  })
}

/**
 * A change's Log row, under its strip while its Log view shows: the views drawn from its timing log (see `logViews`),
 * drawn as the strip's tabs are (see `tabStrip`). Unlike the Artifacts row it ends with no button, so its entries take
 * its whole width. `view`, the one shown (see `shownLogView`), is the current one; pressing an entry shows its view, for
 * this change alone (see `chooseLog`).
 *
 * Keys: `<id>-log-row-<change>` for the row, `<id>-log-choice-slot-<change>:<entry>` and
 * `<id>-log-choice-<change>:<entry>` for each entry's box and its list row.
 */
export function logRow({
  id,
  change,
  view,
}: {
  id: string
  change: Change
  view: LogView
}): OrcaNode {
  const key = changeKey(change)
  return tabStrip({
    key: `${id}-log-row-${key}`,
    end: [],
    tabs: logViews.map((entry) => ({
      rowKey: `${id}-log-choice-${key}:${entry.id}`,
      slotKey: `${id}-log-choice-slot-${key}:${entry.id}`,
      name: entry.name,
      current: entry.id === view,
      onPress: () => chooseLog(key, entry.id),
    })),
  })
}

/**
 * A change's details, as the rows its page shows under those pinned above them (see `changePageHead`): the view that
 * shows (see `shownOf`), Tasks unless the person chose another. For Log, the view shown in its Log row: the change's time
 * tree (see `spentView`) or its events (see `eventsView`). For Artifacts, the artifact shown in its Artifacts row: the
 * change's proposal (see `proposalView`) or its design (see `designView`), or, for another, a muted line keyed
 * `<id>-view-<change>`, such as "Specs will show here.", where a group's title would start. Tasks shows:
 * - its task groups, each with a chevron that opens or collapses it, its title (its number muted)
 *   and its count with its small progress line, or, while the rows show times or costs (see `tasksAmount`), its count,
 *   its tasks' times or costs added up, and a bar filled to its share of the largest group's (see `countAndAmount`);
 * - under an open group, its tasks, with a guide, a line down from the middle of the group's chevron,
 *   beside them: each a mark, the number, the first line of the text and a details expander, which
 *   shows the task's full text in its row while its details show, and under it the scenarios that the text names (see
 *   `taskScenarios`), whose titles, and those of their requirements, stand out where the text has them in quotes (see
 *   `namesUnder`). The expander is the row's only control:
 *   the mark and the text don't react to the pointer, so nothing can check or uncheck a task.
 * The group with the first unchecked task starts open and the others collapsed; a group the person
 * opens or collapses stays that way. In all of these views, and in those of the Log row, the tasks' texts show without
 * the IDs of the scenarios that they name, once these are read, which drawing any of them asks for (see `taskText` and
 * `noteScenariosView`). The groups and their tasks are the branches and leaves of a tree (see
 * `treeNode`): a group's chevron starts at the page's left edge, and a task's mark under its group's title,
 * its left edge under the title's first letter (see `childInset`). "No tasks yet." starts where a
 * group's title would. The groups' counts end at the right edge.
 *
 * Where the tasks of the open groups are more than a layout takes, each group shows its first ones, that with the first
 * unchecked task before the others (see `rowsThatFit`), and under them a muted line counts the rest, from where their
 * text starts: "13 tasks aren't shown. Collapse other groups to make room.", the last part only while another group is
 * open. Of so many groups that their rows don't fit, the last are left out too, but never that with the first unchecked
 * task, and counted under the others: "40 groups aren't shown.", with the same last part while a group is open.
 *
 * Keys start with `id`, and `<change>` in them is the change's key (see `changeKey`): `<id>-group-<change>:<n>`,
 * `<id>-chevron-<change>:<n>` and `<id>-count-<change>:<n>` for its nth shown group, that group's
 * chevron and its count (from 1), `<id>-amount-<change>:<n>` for its count with a time or a cost, and while it is open `<id>-children-<change>:<n>` and
 * `<id>-guide-<change>:<n>` for the box under its row and the guide in it, and `<id>-end-<change>:<n>` and
 * `<id>-end-space-<change>:<n>` for the divider that ends its tasks and the space after it (see `treeNode`);
 * `<id>-task-<change>:<n>:<i>`, `<id>-expander-<change>:<n>:<i>` and
 * `<id>-task-details-<change>:<n>:<i>` for the ith task of that group (from 1), its details expander
 * and, while its details show, the column of its full text inside its row; `<id>-tasks-left-<change>:<n>` for the line
 * about the tasks of that group that aren't shown, and `<id>-groups-left-<change>` for the one about groups; and
 * `<id>-no-tasks-<change>` when there are no groups. Tasks are keyed by position, not by number: a `tasks.md` can
 * repeat a number by mistake, and Orca refuses two children with the same key.
 */
export function changeDetails({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): OrcaNode[] {
  const key = changeKey(change)
  const choices = read(state.groupChoices)
  const taskDetails = read(state.taskDetails)
  // The busy times or costs of the groups and tasks, while the person shows them and a group has one.
  const amount = tasksAmount(change)
  const largest = amount === 'none' ? 0 : largestGroup(change, amount)
  const titles = scenarioTitles(key)

  // A task keyed `taskKey`, a leaf of its group, `inset` in: its mark, the number, the first line of the text,
  // shortened to fit, and at the right edge a details expander. While its details show, the row shows the task's full
  // text instead, each line on its own and wrapped to fit, with the mark, the number and the expander level with its
  // first line, and under it come the scenarios that the text names. The expander shows a plus while they are hidden
  // and a minus while they show, so it reads apart from the chevrons on the left. Its name says when the task is done,
  // for screen readers: the mark, being text, takes no name. While rows show times or costs, the task's comes before
  // the expander, muted, when it has one; while its details show, at the end of its full text instead, after a dot.
  const taskNode = (task: Task, taskKey: string, inset: number): OrcaNode[] => {
    const open = taskDetails.includes(taskKey)
    const time = rowAmountText(amount, [task])
    const at = taskKey.slice(key.length + 1)
    const { text, names } = open
      ? openText(task, titles, namesUnder(key, task))
      : { text: taskLine(task, titles) }
    const row = treeNode({
      key: `${id}-task-${taskKey}`,
      inset,
      lead: { mark: { done: task.done } },
      prefix: task.id,
      inlinePrefix: true,
      text,
      ...(open
        ? {
            wrap: {
              key: `${id}-task-details-${taskKey}`,
              names,
              ...(time === undefined ? {} : { after: time }),
            },
          }
        : {}),
      ...(time === undefined || open
        ? {}
        : {
            trailing: (
              <Box key={`${id}-task-time-${taskKey}`} shrink={false}>
                <Text size="xs" muted>
                  {time}
                </Text>
              </Box>
            ),
          }),
      end: [
        <IconButton
          key={`${id}-expander-${taskKey}`}
          icon={open ? 'remove' : 'add'}
          label={`${open ? 'Hide' : 'Show'} details for task ${task.id}${task.done ? ', done' : ''}`}
          tooltip={expanderTooltip(open)}
          size="xs"
          variant="ghost"
          onPress={() => toggleTaskDetails(key, at)}
        />,
      ],
    })
    if (!open) return row
    const under = inset + markWidth
    return [
      ...row,
      ...taskScenarios({ id, key, at, task, inset: under, state }),
    ]
  }

  // The nth group, a branch whose children are its tasks: its chevron, then its title, its number
  // muted and the rest in the same colour as a change's name, and its count at the right end, or, while rows show times
  // or costs, its count and its tasks' added up. Its tasks' marks start under its title's first letter. While it is
  // `open`, it shows its first `shown` tasks, and a line that counts the rest, with the way to make room for them where
  // `others` are open.
  const groupNode = (
    group: TaskGroup,
    n: number,
    { open, shown, others }: { open: boolean; shown: number; others: boolean }
  ): OrcaNode[] => {
    const title = groupTitle(group)
    const { number, name } = splitGroupTitle(title)
    const countKey = `${id}-count-${key}:${n}`
    const checked = group.tasks.filter((task) => task.done).length
    const total = group.tasks.length
    return treeNode({
      key: `${id}-group-${key}:${n}`,
      lead: {
        chevron: {
          key: `${id}-chevron-${key}:${n}`,
          open,
          label: `${open ? 'Collapse' : 'Expand'} ${title}`,
          onToggle: () =>
            chooseGroupStates(key, { [groupId(change, group)]: !open }),
        },
      },
      prefix: number,
      inlinePrefix: true,
      text: name,
      trailing:
        amount === 'none'
          ? countBadge({ key: countKey, checked, total })
          : countAndAmount({
              keys: { count: countKey, amount: `${id}-amount-${key}:${n}` },
              checked,
              total,
              amount,
              text: rowAmountText(amount, group.tasks),
              share: shareOf(groupAmount(group, amount), largest),
              done: checked === total,
            }),
      children: {
        key: `${id}-children-${key}:${n}`,
        guideKey: `${id}-guide-${key}:${n}`,
        end: {
          key: `${id}-end-${key}:${n}`,
          spaceKey: `${id}-end-space-${key}:${n}`,
        },
        rows: (at) => {
          const markInset = childInset(at.labelStart, 'mark')
          return [
            ...group.tasks
              .slice(0, shown)
              .flatMap((task, i) =>
                taskNode(task, `${key}:${n}:${i + 1}`, markInset)
              ),
            ...leftOut({
              key: `${id}-tasks-left-${key}:${n}`,
              inset: markInset + markWidth,
              count: group.tasks.length - shown,
              noun: 'task',
              others: others ? 'groups' : undefined,
            }),
          ]
        },
      },
    })
  }

  const { view, artifact, logView } = shownOf(change, state)
  if (view !== 'artifacts') noteScenariosView(change)
  if (view === 'log') {
    const tasks = new Map(
      change.taskGroups.flatMap((group) =>
        group.tasks.map((task) => [task.id, task])
      )
    )
    const taskTitle = (taskId: string) => {
      const task = tasks.get(taskId)
      return task ? taskLine(task, titles) : ''
    }
    return logView === 'spent'
      ? spentView({ id, change, state, taskTitle })
      : eventsView({ id, change, taskTitle })
  }
  if (view === 'artifacts') {
    const documentViews = { proposal: proposalView, design: designView }
    return isDocumentId(artifact)
      ? documentViews[artifact]({ id, change, state })
      : [
          mutedLine(
            `${id}-view-${key}`,
            slot,
            `${artifactName(artifact)} will show here.`
          ),
        ]
  }
  const groups = shownGroups(change)
  if (groups.length === 0)
    return [mutedLine(`${id}-no-tasks-${key}`, slot, 'No tasks yet.')]
  const first = currentGroup(change)
  const branches = groups.map((group, index) => ({
    own: groupNodes(group, { key, amount }),
    rows: isOpen(choices, change, group)
      ? group.tasks.map((task, i) => {
          const at = `${index + 1}:${i + 1}`
          return taskNodes(task, {
            key,
            open: taskDetails.includes(`${key}:${at}`),
            timed: rowAmountText(amount, [task]) !== undefined,
            titles,
            names: namesUnder(key, task),
            under: scenarioNodes({ key, at, task, state }),
          })
        })
      : [],
    first: group === first,
  }))
  // Every group here has tasks, so one without rows is collapsed.
  const isBranchOpen = (index: number) => branches[index].rows.length > 0
  const counts = rowsThatFit(branches, pageRoom())
  const openGroups = counts.filter(
    (shown, index) => shown !== undefined && isBranchOpen(index)
  ).length
  return [
    ...counts.flatMap((shown, index) =>
      shown === undefined
        ? []
        : groupNode(groups[index], index + 1, {
            open: isBranchOpen(index),
            shown,
            others: openGroups > 1,
          })
    ),
    ...leftOut({
      key: `${id}-groups-left-${key}`,
      inset: slot,
      count: counts.filter((shown) => shown === undefined).length,
      noun: 'group',
      others: openGroups > 0 ? 'groups' : undefined,
    }),
  ]
}
