import type { OrcaNode } from 'orca'
import { read } from 'orca'
import {
  archiveListState,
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
 * The archived changes' dashboard (see `dashboard`), under the tabs that switch the lists:
 * - "Spent": the busy times of the listed ones with a timing log added up (see `spentTotal`). When some have a cost,
 *   their costs added up show at the right end of its value, in green, Orca's success tone (see `costTotal` and
 *   `spentCell`);
 * - "Changes": the listed ones with every task checked, of their number. The `older` ones the worker left
 *   out of the list aren't counted: it doesn't read them, so it can't tell whether they are done;
 * - "Tasks": the listed ones' checked tasks of all their tasks.
 *
 * The three show the same whatever the rows show at their end, which the header under them sets (see `listHeader`). The
 * last two cells count as the active changes' dashboard does (see `countCell`): their number alone once every one is done, else yellow, the work stopped
 * part way, "+" and the number left after it.
 *
 * Unlike a change's dashboard, it has no progress line. A list without a logged change shows a dash for
 * the time. It starts half a `slot` in, with a line before "Spent" over the middle of the chevrons that start
 * the list's rows below it, and the text of its first cell over the rows' names (see `changesContent`).
 */
function archivedDashboard(changes: readonly Change[]): OrcaNode {
  const { checked, total } = taskCounts(changes)
  const spent = spentTotal(changes)
  const cells: DashboardCell[] = [
    spentCell({
      time: spent === '–' ? undefined : spent,
      busyMs: busyTotal(changes),
      cost: costTotal(changes),
    }),
    {
      cell: 'changes',
      heading: 'Changes',
      ...countCell(changes.filter(isDone).length, changes.length),
    },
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
 * The Archived tab's page, for the tabs layout: the archived changes' dashboard, once a read of them
 * works, and under it the list's header, which expands or collapses their details and sets what the rows end with (see
 * `listHeader`); and their list, or what takes its place (see `changesContent`). `onOpen` opens a change's
 * page, `onShowActive` shows the active changes, from the button of an empty list, and `onShowAbout` the About page, from
 * the header's "Turn on times".
 */
export function archivedPage({
  state,
  onOpen,
  onShowActive,
  onShowAbout,
}: {
  state: ChangeListState
  onOpen: (key: string) => void
  onShowActive: () => void
  onShowAbout: () => void
}): { dashboard: OrcaNode[]; body: OrcaNode } {
  const { archive } = read(panelData)
  const list = archiveListState()
  return {
    dashboard:
      list.kind === 'changes'
        ? [
            archivedDashboard(archive),
            ...listHeader({
              id: 'changes',
              changes: archive,
              state,
              onShowAbout,
            }),
          ]
        : [],
    body: changesContent({
      id: 'changes',
      changes: archive,
      list,
      state,
      onOpen,
      reading: 'Reading archived changes',
      failed: "Couldn't read archived changes",
      // A box stands for the archive, as Orca has no icon of one.
      empty: {
        icon: 'package',
        title: 'No archived changes',
        description: 'Changes you archive will show up here.',
        button: 'Active changes',
        onPress: onShowActive,
      },
    }),
  }
}
