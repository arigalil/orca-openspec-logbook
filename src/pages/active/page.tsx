import type { OrcaNode } from 'orca'
import { read } from 'orca'
import {
  activeListState,
  busyTotal,
  costTotal,
  isDone,
  panelData,
  spentTotal,
  taskCounts,
} from '../../entities/change'
import type { Change } from '../../shared/openspec'
import type { DashboardCell } from '../../shared/ui'
import { countCell, dashboard, slot } from '../../shared/ui'
import type { ChangeListState, RowEnd } from '../../widgets/changes'
import {
  canHideTasks,
  changesContent,
  changesToggle,
  rowEnd,
  spentCell,
  tasksCell,
} from '../../widgets/changes'

/**
 * The active changes' dashboard (see `dashboard`), under the tabs that switch the lists:
 * - "Spent": the busy times of those with a timing log added up (see `spentTotal`). With a time, an info
 *   button after its heading, keyed `changes-spent-info`, steps what each change's, group's and task's row
 *   shows at its end: busy times, costs or nothing. When some have a cost, their costs added up show at the
 *   right end of its value, in green, Orca's success tone (see `costTotal`); while rows show times or costs,
 *   it is "Busy" or "Cost" and shows that alone (see `spentCell`);
 * - "Changes": those with every task checked, which can be archived, of their number;
 * - "Tasks": their checked tasks of all their tasks. Where a row has an amount to show in their place (see
 *   `canHideTasks`), an info button after its heading, keyed `changes-tasks-info`, hides the tasks of the lists' rows
 *   and shows them again (see `tasksCell`).
 *
 * The rows end as `end` says (see `rowEnd`), and the two buttons change it. The last two cells count as a change's row
 * counts its tasks, as in the archived changes' dashboard (see `countCell`): their number alone once every one is done,
 * else yellow, "+" and the number left after it.
 *
 * Unlike a change's dashboard, it has no progress line. An empty list, or one without a logged change,
 * shows a dash for the time spent. It starts half a `slot` in, with
 * a line before "Spent" over the middle of the chevrons that start the
 * list's rows below it, and the text of its first cell over the rows' names (see `changesContent`).
 */
function activeDashboard(changes: readonly Change[], end: RowEnd): OrcaNode {
  const spent = spentTotal(changes)
  const { checked, total } = taskCounts(changes)
  const done = changes.filter(isDone).length
  const cells: DashboardCell[] = [
    spentCell({
      time: spent === '–' ? undefined : spent,
      busyMs: busyTotal(changes),
      cost: costTotal(changes),
      infoKey: spent === '–' ? undefined : 'changes-spent-info',
      end,
    }),
    { cell: 'changes', heading: 'Changes', ...countCell(done, changes.length) },
    tasksCell({
      checked,
      total,
      infoKey: canHideTasks(changes) ? 'changes-tasks-info' : undefined,
      end,
    }),
  ]
  return dashboard({
    id: 'changes',
    cells,
    progress: null,
    tabs: 'above',
    inset: slot / 2,
  })
}

/**
 * The Active tab's page, for the tabs layout: the button that expands or collapses the active
 * changes' details (see `changesToggle`), ending the tabs' row; their dashboard, once a read of them
 * works (see `activeDashboard`); and the list of them all, done or not, in the worker's order, or what takes
 * its place (see `changesContent`). `onOpen` opens a change's page, and `onShowArchived` shows the archived
 * changes, from the button of an empty list.
 */
export function activePage({
  state,
  onOpen,
  onShowArchived,
}: {
  state: ChangeListState
  onOpen: (key: string) => void
  onShowArchived: () => void
}): { end: OrcaNode; dashboard: OrcaNode[]; body: OrcaNode } {
  const { changes } = read(panelData)
  const list = activeListState()
  const end = rowEnd(changes)
  return {
    end: changesToggle({ id: 'changes', changes, state }),
    dashboard: list.kind === 'changes' ? [activeDashboard(changes, end)] : [],
    body: changesContent({
      id: 'changes',
      changes,
      list,
      state,
      end,
      onOpen,
      reading: 'Reading changes',
      failed: "Couldn't read changes",
      // A pencil stands for changes being worked on.
      empty: {
        icon: 'edit',
        title: 'No active changes',
        description: 'New changes will show up here.',
        button: 'Archived changes',
        onPress: onShowArchived,
      },
    }),
  }
}
