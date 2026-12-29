// How an open chat with a coding agent is doing, as a mark and in words, wherever it shows: on a change's row in the
// list, on its page and in the Sessions footer.

import { read } from 'orca'
import { changeKey, dataSource } from '../../entities/change'
import { isMarkFull, statusOn } from '../../entities/chat'
import type { Change, ChatStatus } from '../../shared/openspec'
import type { LeafMark } from '../../shared/ui'

/** An open chat's mark, and the one that takes its place at every other beat, if any, by how it is doing. */
const chatMarks: Readonly<
  Record<ChatStatus, { mark: LeafMark; offBeat?: LeafMark }>
> = {
  working: {
    mark: { dot: 'warning', pulse: 'full' },
    offBeat: { dot: 'warning', pulse: 'small' },
  },
  'needs-you': { mark: { dot: 'warning' }, offBeat: { kind: 'blank' } },
  idle: { mark: { dot: 'muted' } },
}

/**
 * The mark of an open chat now, by its `status`, in the Sessions footer and on the row and the page of the change it is
 * on alike: a dot, yellow while it works or needs the person and gray while it is idle. At every other beat it is a
 * smaller one while the chat works, and none at all while it needs the person (see `pulse`), so the two can be told
 * apart where no word stands beside them.
 */
export function chatMark(status: ChatStatus): LeafMark {
  const { mark, offBeat = mark } = chatMarks[status]
  return isMarkFull() ? mark : offBeat
}

/** How an open chat is doing, in words, by its status: its row in the Sessions footer ends with them. */
export const statusWords: Readonly<Record<ChatStatus, string>> = {
  working: 'working',
  'needs-you': 'needs you',
  idle: 'idle',
}

/** How the open chat on `change` is doing (see `statusOn`), or `undefined` without one, as for any archived change. */
export function chatStatusOf(change: Change): ChatStatus | undefined {
  return change.archived
    ? undefined
    : statusOn(changeKey(change), read(dataSource) === 'sample')
}
