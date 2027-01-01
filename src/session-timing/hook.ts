// Makes way for the timing hook, which logs the same in Claude Code itself: a turn that it logs is in the change's log
// already. The plugin's own lines of such a turn go to a file of their own, to compare the two (`pnpm run timing
// --compare`). All of this goes once the hook does.
import { lstatSync, mkdirSync } from 'node:fs'
import { isGone } from '../openspec-reader'
import { textOf } from './logs'
import { ON_ITS_WAY } from './session'

/** The hook's folder in a worktree's `openspec`. It has Git ignore everything in there. */
const FOLDER = ['.local', 'timing']

/** How long the hook takes at most to write its state, in milliseconds. */
const WRITING = 10_000

export type Hook = {
  /** Whether it logs the turn of a session, by its short id, that began at `start`. */
  logs: (session: string, start: number) => boolean
}

/** The hook as its state in a worktree tells, or `undefined` where it never ran. Fails where a part of its path is a link. */
export function hookIn(worktree: string): Hook | undefined {
  let path = `${worktree}/openspec`
  for (const part of FOLDER) {
    path = `${path}/${part}`
    if (!isFolder(path)) return undefined
  }
  const state = stateIn(`${path}/state.json`)
  if (!state) return undefined
  const { seen, spent } = state
  return {
    // `seen` has the time of its last run for a session whose turn is under way, and `spent` that of the last line of any
    // other. A prompt can have a time that is a little later than that of the run for it.
    logs: (session, start) =>
      Math.max(seen?.[session] ?? 0, spent?.[session]?.at ?? 0)
      > start - 2 * ON_ITS_WAY,
  }
}

/** The folder for the plugin's own lines of the hook's turns, which is made if need be. No part of its path is a link. */
export function folderBeside(worktree: string): string {
  let path = `${worktree}/openspec`
  for (const part of [...FOLDER, 'plugin']) {
    path = `${path}/${part}`
    if (!isFolder(path)) mkdirSync(path)
  }
  return path
}

/** Whether a folder is there. Fails for a link or a file in its place. */
function isFolder(path: string): boolean {
  try {
    if (lstatSync(path).isDirectory()) return true
  } catch (error) {
    if (isGone(error)) return false
    throw error
  }
  throw new Error(`${path} is no folder`)
}

/** What the plugin reads of the hook's state. */
type State = {
  seen?: Record<string, number>
  spent?: Record<string, { at?: number }>
}

/** The hook's state, or `undefined` where it has none, or a damaged one: then the hook stops at that, and logs nothing. */
function stateIn(path: string): State | undefined {
  const text = textOf(path)
  if (text === undefined) return undefined
  try {
    return (JSON.parse(text) ?? {}) as State
  } catch {
    const age = Date.now() - lstatSync(path).mtimeMs
    if (Math.abs(age) > WRITING) return undefined
    // The hook may be writing it. The next pass can tell, so this one does nothing.
    throw new Error(`can't read the timing hook's state, ${path}`)
  }
}
