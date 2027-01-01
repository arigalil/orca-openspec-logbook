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
import type { ChangeListState } from '../../widgets/changes'
import { changesContent, listHeader, spentCell } from '../../widgets/changes'

/**
 * The active changes' dashboard (see `dashboard`), under the tabs that switch the lists:
 * - "Spent": the busy times of those with a timing log added up (see `spentTotal`). When some have a cost, their costs
 *   added up show at the right end of its value, in green, Orca's success tone (see `costTotal` and `spentCell`);
 * - "Changes": those with every task checked, which can be archived, of their number;
 * - "Tasks": their checked tasks of all their tasks.
 *
 * The three show the same whatever the rows show at their end, which the header under them sets (see `listHeader`). The
 * last two cells count as a change's row counts its tasks, as in the archived changes' dashboard (see `countCell`): their
 * number alone once every one is done, else yellow, "+" and the number left after it.
 *
 * Unlike a change's dashboard, it has no progress line. An empty list, or one without a logged change,
 * shows a dash for the time spent. It starts half a `slot` in, with
 * a line before "Spent" over the middle of the chevrons that start the
 * list's rows below it, and the text of its first cell over the rows' names (see `changesContent`).
 */
function activeDashboard(changes: readonly Change[]): OrcaNode {
  const spent = spentTotal(changes)
  const { checked, total } = taskCounts(changes)
  const done = changes.filter(isDone).length
  const cells: DashboardCell[] = [
    spentCell({
      time: spent === '–' ? undefined : spent,
      busyMs: busyTotal(changes),
      cost: costTotal(changes),
    }),
    { cell: 'changes', heading: 'Changes', ...countCell(done, changes.length) },
    { cell: 'tasks', heading: 'Tasks', ...countCell(checked, total) },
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
 * The Active tab's page, for the tabs layout: the active changes' dashboard, once a read of them works
 * (see `activeDashboard`), and under it the list's header, which expands or collapses their details and sets what the
 * rows end with (see `listHeader`); and the list of them all, done or not, in the worker's order, or what takes its
 * place (see `changesContent`). `onOpen` opens a change's page, `onShowArchived` shows the archived changes, from the
 * button of an empty list, and `onShowAbout` the About page, from the header's "Turn on times".
 */
export function activePage({
  state,
  onOpen,
  onShowArchived,
  onShowAbout,
}: {
  state: ChangeListState
  onOpen: (key: string) => void
  onShowArchived: () => void
  onShowAbout: () => void
}): { dashboard: OrcaNode[]; body: OrcaNode } {
  const { changes } = read(panelData)
  const list = activeListState()
  return {
    dashboard:
      list.kind === 'changes'
        ? [
            activeDashboard(changes),
            ...listHeader({
              id: 'changes',
              changes,
              state,
              onShowAbout,
              divider: true,
            }),
          ]
        : [],
    body: changesContent({
      id: 'changes',
      changes,
      list,
      state,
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
