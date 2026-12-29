import { derived, read } from 'orca'
import type { Change } from '../../shared/openspec'
import { panelData } from './data'
import type { ListName } from './keys'

/** The longest busy time, in milliseconds, and the highest cost, in dollars, of some changes: each `undefined` without one. */
export type LargestAmounts = { time?: number; cost?: number }

/** The largest amounts of `changes`, which may be two different changes'. */
function largestOf(changes: readonly Change[]): LargestAmounts {
  const largest = (amounts: readonly (number | undefined)[]) =>
    amounts.reduce(
      (most, amount) =>
        most === undefined || (amount !== undefined && amount > most)
          ? amount
          : most,
      undefined
    )
  return {
    time: largest(changes.map(({ busyMs }) => busyMs)),
    cost: largest(changes.map(({ cost }) => cost)),
  }
}

/**
 * What a full bar of a time or a cost stands for in a row of each list, while rows show times or costs: the largest
 * amounts of all the active changes, for the Active tab and the Sessions footer alike, and those of the archived ones.
 */
export const largestAmounts = derived((): Record<ListName, LargestAmounts> => {
  const { changes, archive } = read(panelData)
  return { active: largestOf(changes), archive: largestOf(archive) }
})
