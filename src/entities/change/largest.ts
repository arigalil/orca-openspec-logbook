import { derived, read } from 'orca'
import type { Change } from '../../shared/openspec'
import { panelData } from './data'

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
 * What a full bar of a time or a cost stands for in a row of each list, while the lists hide their tasks: the largest
 * amounts of all the active changes, for the Active tab and the Sessions footer alike, and those of the archived ones.
 */
export const largestAmounts = derived(
  (): { active: LargestAmounts; archive: LargestAmounts } => {
    const { changes, archive } = read(panelData)
    return { active: largestOf(changes), archive: largestOf(archive) }
  }
)
