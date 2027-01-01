import type { OrcaNode } from 'orca'
import { Box } from 'orca'
import type { RowAmount } from '../../entities/change'
import { endStrip, slot } from '../../shared/ui'

/** The entry of a header for each amount that rows can show at their end: what its keys end with, and its name. */
const entryOf: Readonly<Record<RowAmount, { id: string; name: string }>> = {
  none: { id: 'tasks', name: 'Tasks' },
  time: { id: 'busy', name: 'Busy' },
  cost: { id: 'cost', name: 'Cost' },
}

/** An entry of a header: the amount that rows show once it is pressed, whether they show it now, and whether they can't. */
export type AmountEntry = {
  amount: RowAmount
  current: boolean
  disabled?: boolean
}

/**
 * The entries of a header over rows with a count of tasks, which show it alone or before an amount: "Tasks", "Busy" and
 * "Cost", the one for the amount `shown` being the current one, and those for an amount that no row `has` disabled. None
 * where the rows have neither a time nor a cost, as there is nothing to choose.
 */
export function countedEntries(
  shown: RowAmount,
  has: (amount: Exclude<RowAmount, 'none'>) => boolean
): AmountEntry[] {
  const amounts = (['time', 'cost'] as const).map((amount) => ({
    amount,
    current: amount === shown,
    disabled: !has(amount),
  }))
  return amounts.every(({ disabled }) => disabled)
    ? []
    : [{ amount: 'none', current: shown === 'none' }, ...amounts]
}

/**
 * The header over rows that end with an amount, a list's (see `listHeader`) or a view's on a change's page (see
 * `tasksHeader` and `spentHeader`), on one row (see `endStrip`):
 * - `button`, an `xs` icon button that expands or collapses the rows, over their own; for null its place stays empty, so
 *   the caption keeps its own;
 * - over the rows' names, what a full bar stands for in them: `full`, such as "4h 26m" or "$37", the largest or the whole
 *   that their bars are shares of, as "Full: $37", or, without it, over the progress of tasks, "Full: all done";
 * - over the rows' ends, what these show, as `entries`: "Tasks" for `none`, "Busy" for `time` and "Cost" for `cost`. A
 *   press on one that isn't disabled calls `onChoose` with its amount, also on the current one;
 * - `end`, an `xs` button, for a header without entries.
 *
 * Keys: `key` for the header, `<key>-no-button` for the empty place, `<key>-caption` for the caption, and
 * `<key>-slot-<entry>` and `<key>-<entry>` for each entry's box and its list row, with `tasks`, `busy` or `cost`.
 */
export function amountHeader({
  key,
  button,
  full = 'all done',
  entries,
  onChoose,
  end = null,
}: {
  key: string
  button: OrcaNode
  full?: string | undefined
  entries: readonly AmountEntry[]
  onChoose: (amount: RowAmount) => void
  end?: OrcaNode
}): OrcaNode {
  return endStrip({
    key,
    start: button ?? (
      <Box key={`${key}-no-button`} width={slot} shrink={false} />
    ),
    caption: `Full: ${full}`,
    end,
    tabs: entries.map(({ amount, current, disabled = false }) => {
      const { id, name } = entryOf[amount]
      return {
        rowKey: `${key}-${id}`,
        slotKey: `${key}-slot-${id}`,
        name,
        current,
        disabled,
        onPress: () => {
          if (!disabled) onChoose(amount)
        },
      }
    }),
  })
}
