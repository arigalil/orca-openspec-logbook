// Which sessions a change's page lists and what their rows say, for those who draw them (page-sessions.tsx) and those
// who count what they take of a layout (room.ts).
import { read } from 'orca'
import { changeKey, dataSource, rowAmountText } from '../../entities/change'
import { goError, linkedChat } from '../../entities/chat'
import type { Change, ChatStatus } from '../../shared/openspec'
import { amountAlone } from './state'

/** The most sessions that a change's page lists: a change mostly has one. */
const mostSessions = 3

/** What the row of a session on a change's page says. */
export type SessionRow = {
  /** The session, as the change's log names it. */
  id: string
  /** Its title, or "Session" and its id where Orca doesn't list it. */
  title: string
  /** Set only while it is open in Orca. */
  status?: ChatStatus
  terminalId?: string
  /** What it spent on the change, as the row shows it. Left out where the log records none, or no time worth a minute. */
  amount?: string
  /** When it wrote its last line in the change's log, in milliseconds since the epoch. */
  lastAt: number
}

/**
 * The sessions that the page of `change` lists: the open ones first, and of each kind the one with the most time on the
 * change first, as `sessions` has them, but `mostSessions` at most, and how many `more` there are. Each has its cost
 * while rows show costs, else its busy time, also while they show nothing (see `amountAlone`). `failed` is why Orca
 * didn't show the one whose button on this page was pressed last, if it didn't (see `goToChat`).
 */
export function sessionRows(change: Change): {
  rows: SessionRow[]
  more: number
  failed?: string
} {
  const sampleShown = read(dataSource) === 'sample'
  const all = (change.sessions ?? []).map((session): SessionRow => {
    const { title, status, terminalId } = linkedChat(session.id, sampleShown)
    const amount = rowAmountText(amountAlone(), [session])
    return {
      id: session.id,
      title: title ?? `Session ${session.id}`,
      ...(status === undefined ? {} : { status }),
      ...(terminalId === undefined ? {} : { terminalId }),
      ...(amount === undefined ? {} : { amount }),
      lastAt: session.lastAt,
    }
  })
  const rows = [
    ...all.filter(({ status }) => status !== undefined),
    ...all.filter(({ status }) => status === undefined),
  ].slice(0, mostSessions)
  const error = read(goError)
  return {
    rows,
    more: all.length - rows.length,
    ...(error?.page === changeKey(change) ? { failed: error.reason } : {}),
  }
}
