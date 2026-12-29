import type { OrcaNode } from 'orca'
import type { RowAmount } from '../../entities/change'
import { countWords, progressPercent, shareBadge } from '../../shared/ui'

/** `part` as a fraction of `whole`, 0 of nothing. */
export const shareOf = (part: number, whole: number) =>
  whole > 0 ? part / whole : 0

/**
 * What a row with a count of tasks ends with while rows show times or costs, that is `amount`, a change's in a list (see
 * `changeStatus`) and a group's on a change's page alike: its count, `checked` of `total` tasks, when it has tasks, muted,
 * then a dot, its time or cost as `text`, and a bar in the place of a count's progress line, filled to its `share` of the
 * largest among the rows, a fraction of 1, and named "20% of the longest time" or "20% of the highest cost" for screen
 * readers. The amount and its bar have a count's colors: green once it is `done`, and yellow until then. Without a
 * `text`, the count alone, muted, with the bar's place left empty, so every row's text ends in one place. Null with
 * neither.
 *
 * Keys: `keys.amount` for the amount with its bar, after the count, and `keys.count` for a count alone.
 */
export function countAndAmount({
  keys,
  checked,
  total,
  amount,
  text,
  share,
  done,
}: {
  keys: { count: string; amount: string }
  checked: number
  total: number
  amount: Exclude<RowAmount, 'none'>
  text: string | undefined
  share: number
  done: boolean
}): OrcaNode {
  const count = total === 0 ? undefined : countWords(checked, total)
  if (text === undefined)
    return count === undefined
      ? null
      : shareBadge({ key: keys.count, text: count })
  return shareBadge({
    key: keys.amount,
    text,
    share,
    label: `${progressPercent(share, 1)}% of the ${amount === 'time' ? 'longest time' : 'highest cost'}`,
    tone: done ? 'success' : 'warning',
    before: count,
  })
}
