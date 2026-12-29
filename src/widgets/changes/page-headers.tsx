import type { OrcaNode } from 'orca'
import { read, Separator } from 'orca'
import {
  changeKey,
  listOf,
  rowAmountText,
  shownGroups,
  timingOf,
} from '../../entities/change'
import type { Change } from '../../shared/openspec'
import { costText, minuteDuration } from '../../shared/openspec'
import { amountHeader, countedEntries } from './amount-header'
import { groupsToggle, largestGroup } from './details'
import { phasesToggle, shownMeasure } from './spent-view'
import type { ChangeListState } from './state'
import {
  chooseRowAmount,
  hasTasksAmount,
  rowAmount,
  tasksAmount,
} from './state'

/**
 * The header over the task groups of `change`, as the rows its page pins over its Tasks view: the header itself, drawn as
 * a list's is (see `amountHeader` and `listHeader`), then a line across the page that sets it apart from the groups. It
 * has:
 * - the button that steps the groups, over their chevrons (see `groupsToggle`);
 * - what a full bar stands for in their rows: the time or cost of the largest group, as its row writes it (see
 *   `largestGroup`), or every task done;
 * - "Tasks", "Busy" and "Cost", the current one being what the rows show (see `tasksAmount`). A press on another has rows
 *   show that, on this page and wherever else the choice for the change's list holds (see `chooseRowAmount`). "Busy" and
 *   "Cost" are disabled while no group has a time or a cost to show, and with neither there are no entries. A press on
 *   the current one does nothing, but for "Tasks" where it stands in for what the groups lack: that makes it the choice.
 *
 * No rows without task groups.
 *
 * Keys: `<id>-tasks-header` for the header, which those of its entries start with (see `amountHeader`),
 * `<id>-tasks-header-divider` for the line under it, and the groups button's own.
 */
export function tasksHeader({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): OrcaNode[] {
  if (shownGroups(change).length === 0) return []
  const key = `${id}-tasks-header`
  const list = listOf(change)
  const shown = tasksAmount(change)
  const largest = shown === 'none' ? 0 : largestGroup(change, shown)
  return [
    amountHeader({
      key,
      button: groupsToggle({ id, change, state }),
      full: rowAmountText(shown, [{ busyMs: largest, cost: largest }]),
      entries: countedEntries(shown, (amount) =>
        hasTasksAmount(change, amount)
      ),
      onChoose: (amount) => {
        if (amount !== rowAmount(list)) chooseRowAmount(list, amount)
      },
    }),
    <Separator key={`${key}-divider`} />,
  ]
}

/**
 * The header over the phases of `change`, as the rows its page pins over its Spent view: drawn as that of the Tasks view
 * is (see `tasksHeader`), with the line under it. It has:
 * - the button that opens or collapses the phases, over their chevrons (see `phasesToggle`), or its empty place while no
 *   phase has an item;
 * - what a full bar stands for in the rows, whose bars are shares of the whole: the change's busy time, or the cost of its
 *   requests that can be priced;
 * - "Busy" and "Cost", the current one being what the rows show (see `shownMeasure`), with "Cost" disabled while no request
 *   can be priced. A press on the other has rows show that, here and wherever else the choice for the change's list holds
 *   (see `chooseRowAmount`). A press on the current one does nothing, so a list that shows its tasks still does.
 *
 * No rows until the change's time is read, nor for a change whose log is gone, as then the view has no phases either.
 *
 * Keys: `<id>-spent-header` for the header, which those of its entries start with (see `amountHeader`),
 * `<id>-spent-header-divider` for the line under it, and the phases button's own.
 */
export function spentHeader({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): OrcaNode[] {
  const answer = timingOf(changeKey(change))?.answer
  if (answer?.kind !== 'timing') return []
  const { breakdown } = answer
  const key = `${id}-spent-header`
  const list = listOf(change)
  const costs = shownMeasure(breakdown, read(state.rowAmounts)[list]) === 'cost'
  return [
    amountHeader({
      key,
      button: phasesToggle({ id, change, state }),
      full: costs
        ? costText(breakdown.pricedCost)
        : minuteDuration(breakdown.ms),
      entries: [
        { amount: 'time', current: !costs },
        { amount: 'cost', current: costs, disabled: !breakdown.anyPriced },
      ],
      onChoose: (amount) => {
        if ((amount === 'cost') !== costs) chooseRowAmount(list, amount)
      },
    }),
    <Separator key={`${key}-divider`} />,
  ]
}
