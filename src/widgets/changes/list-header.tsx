import type { OrcaNode } from 'orca'
import { Box, Button, read, Separator } from 'orca'
import type { ListName, RowAmount } from '../../entities/change'
import {
  largestAmounts,
  listOf,
  logging,
  rowAmountText,
} from '../../entities/change'
import { knownVersions } from '../../entities/release'
import type { Change } from '../../shared/openspec'
import { amountHeader, countedEntries } from './amount-header'
import { changesToggle } from './list'
import type { ChangeListState } from './state'
import { chooseRowAmount, hasAmount, listAmount, rowAmount } from './state'

/**
 * What a full bar stands for in the rows of the list `list` while they show `amount`: the largest time or cost of the
 * list, as its row writes it ("4h 26m", "$37"; see `largestAmounts`), or nothing over the changes' progress.
 */
function fullBar(list: ListName, amount: RowAmount): string | undefined {
  const { time, cost } = read(largestAmounts)[list]
  return rowAmountText(amount, [
    {
      ...(time === undefined ? {} : { busyMs: time }),
      ...(cost === undefined ? {} : { cost }),
    },
  ])
}

/**
 * Whether nothing logs times in the focused worktree's project: neither the plugin itself, as the last read of its changes
 * said, nor the timing hook, as the last check of the versions did. False where the panel can't tell, as before the first
 * check, and over the sample changes, which nothing logs.
 */
function isUnlogged(): boolean {
  const hook = read(knownVersions).installed?.hook.kind
  const isWithoutHook =
    hook === 'missing' || hook === 'off' || hook === 'no-claude'
  return read(logging) === 'off' && isWithoutHook
}

/**
 * The header of a list of `changes`, as the rows to pin over it, 16px under its dashboard, twice the room between other
 * pinned rows, so the two read apart: with `divider`, a line across the panel that sets it apart from the list, which
 * the archive doesn't need, as it starts with a month's, and over that (see `amountHeader`):
 * - the button that expands or collapses the changes' details, over the rows' own (see `changesToggle`);
 * - what a full bar stands for in the rows (see `fullBar`), or that it stands for every task done;
 * - over the rows' ends, what their color and bar are about, as three entries: "Tasks", "Busy" and "Cost". The current
 *   one is what the rows show (see `listAmount`), and a press on another has rows show that (see `chooseRowAmount`), in
 *   this list and on its changes' pages. "Busy" is disabled while no change of the list has a time to show, and "Cost"
 *   while none has a cost (see `hasAmount`). With neither there is nothing to choose, and so no entries. A press on the
 *   current one does nothing, but for "Tasks" where it stands in for a time or cost that the list lacks: that press
 *   makes it the choice, so the rows stay on their tasks once the list has the other;
 * - in place of the entries, where there are none because nothing logs times there (see `isUnlogged`), a button "Turn on
 *   times", which calls `onShowAbout` for the page where that can be done.
 *
 * No rows without changes.
 *
 * Keys: `<id>-header` for the header, which those of its entries start with (see `amountHeader`), `<id>-header-space` for
 * the room over it, `<id>-header-divider` for the line under it, `<id>-toggle` for the button that starts it, and
 * `<id>-turn-on` for "Turn on times".
 */
export function listHeader({
  id,
  changes,
  state,
  onShowAbout,
  divider = false,
}: {
  id: string
  changes: readonly Change[]
  state: ChangeListState
  onShowAbout: () => void
  divider?: boolean
}): OrcaNode[] {
  const [first] = changes
  if (!first) return []
  const list = listOf(first)
  const shown = listAmount(changes)
  const entries = countedEntries(shown, (amount) => hasAmount(changes, amount))
  return [
    // An empty row, which has the pinned rows' 8px on both sides.
    <Box key={`${id}-header-space`} height={0} shrink={false} />,
    amountHeader({
      key: `${id}-header`,
      button: changesToggle({ id, changes, state }),
      full: fullBar(list, shown),
      entries,
      onChoose: (amount) => {
        if (amount !== rowAmount(list)) chooseRowAmount(list, amount)
      },
      end:
        entries.length === 0 && isUnlogged() ? (
          <Button
            key={`${id}-turn-on`}
            size="xs"
            variant="outline"
            onPress={onShowAbout}
          >
            Turn on times
          </Button>
        ) : null,
    }),
    ...(divider ? [<Separator key={`${id}-header-divider`} />] : []),
  ]
}
