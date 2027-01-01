// Whether the plugin itself logs what Claude Code spends on the changes (see src/session-timing/), in the project of the
// focused worktree, and the press that turns that on or off.

import { atom, plugin, read, set } from 'orca'
import type {
  ChangesAnswer,
  ForProject,
  Logging,
  Unchanged,
} from '../../shared/openspec'
import { focusedWorktree } from './memory'
import { reasonOf } from './worktree'

/**
 * Whether it logs there: `on` or `off`, `nowhere` where no worktree on this computer is focused, and `unknown` where the
 * worker couldn't tell. Undefined until a read of the worktree's changes has said it, and so over the sample changes.
 */
export const logging = atom<Logging | 'nowhere' | 'unknown' | undefined>(
  undefined
)

/** The person's last press: what it asks for, and, once it failed, why. Null before one, and once one went through. */
export const loggingPress = atom<{ to: Logging; failed?: string } | null>(null)

/**
 * Grows as a press starts, as it ends, and as the panel turns to other changes. What was asked for at another count is out
 * of date as it lands: a press for a worktree that the panel has left, or a read that may not know of a press.
 */
let count = 0

/** The count as a read of the changes begins, for `noteLogging` once it lands. */
export const loggingCount = (): number => count

/** Notes what a read of the changes that began at the count `began` says of the logging. An equal state draws nothing. */
export function noteLogging(
  answer: (ChangesAnswer | Unchanged) & ForProject,
  began: number
): void {
  if (began !== count) return
  const isNowhere = answer.kind === 'no-worktree' || answer.kind === 'remote'
  set(logging, isNowhere ? 'nowhere' : (answer.logging ?? 'unknown'))
}

/**
 * Turns the logging on or off in the focused worktree's project, on the person's press. The worker is told which worktree
 * the panel shows, as Orca may focus another before it looks. A press that fails leaves the state as it was.
 */
export async function turnLogging(to: Logging): Promise<void> {
  const began = ++count
  const workspaceId = read(focusedWorktree)?.id
  set(loggingPress, { to })
  let failed: string | undefined
  try {
    await plugin.request('openspec.setLogging', {
      logging: to,
      ...(workspaceId === undefined ? {} : { workspaceId }),
    })
  } catch (error) {
    failed = reasonOf(error)
  }
  if (began !== count) return
  count += 1
  if (failed === undefined) set(logging, to)
  set(loggingPress, failed === undefined ? null : { to, failed })
}

/** Takes away why the last press failed, for a page that opens anew. One that still runs stays. */
export function forgetLoggingFailure(): void {
  if (read(loggingPress)?.failed !== undefined) set(loggingPress, null)
}

/** Forgets all of it, as the panel turns to another worktree or to the sample changes. */
export function forgetLogging(): void {
  count += 1
  set(logging, undefined)
  set(loggingPress, null)
}
