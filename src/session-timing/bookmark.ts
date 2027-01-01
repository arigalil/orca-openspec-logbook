// How far the plugin has read a project where it logs: what it needs to go on from there, for Orca's storage. What it
// logged is in the changes' logs alone.
import { existsSync } from 'node:fs'
import { allSessions } from './files'
import type { Seen } from './look'
import type { Edit, Line, Session } from './session'

/** A session, and how far its file is read. */
export type ReadSession = {
  /** Up to which byte. */
  offset: number
  /** When the file had changed last by then, in milliseconds. */
  changedAt: number
  state: Session
  /**
   * The worktree that it works in, by the first entry that tells (see `homeOf`). It isn't stored: of a session's file, only
   * ids, names, times and counts are.
   */
  home?: string
  /** When its last turn began that the timing hook logs (see hook.ts). */
  hookTurn?: number
}

/** The lines that go to a change's log: those of the turns that the timing hook logs, which go beside it, or the others. */
export type Lines = { change: string; isOfHook: boolean; lines: Line[] }

/** What was seen of a worktree's changes last, and what waits there. */
type ReadWorktree = {
  seen: Seen
  /** The edits that wait for the call that made them. */
  waiting: Edit[]
  /** The lines that no log has yet: those of the last pass, and those that no log took, as while nobody may write to it. */
  unwritten: Lines[]
}

export type Bookmark = {
  /** Which form this has. A later version of the plugin may need another. */
  form: 1
  /** From when on a session counts that isn't in here, in milliseconds: at first, since the person turned logging on. */
  since: number
  /** By the sessions' whole ids, as a session can move to another worktree. */
  sessions: Record<string, ReadSession>
  /** By the worktrees' paths. */
  worktrees: Record<string, ReadWorktree>
}

/** The most bytes that a stored one may take, as Orca takes up to 256 KiB for a value, and that its worktrees may. */
const MOST = 250_000
const MOST_OF_WORKTREES = 180_000

/** How many of a worktree's lines wait at most until they are written. */
const MOST_UNWRITTEN = 200

export const newBookmark = (since: number): Bookmark => ({
  form: 1,
  since,
  sessions: {},
  worktrees: {},
})

/**
 * The bookmark in a stored `value`, without the sessions whose files are gone from `projects` (see `sessionFiles`), nor the
 * worktrees that are. A value of another form is no use, so the project counts anew from `now` on.
 */
export function openBookmark(
  value: unknown,
  projects: string,
  now: number
): Bookmark {
  if ((value as Bookmark | null | undefined)?.form !== 1)
    return newBookmark(now)
  const { since, sessions, worktrees } = value as Bookmark
  const kept = <T>(of: Record<string, T>, isThere: (key: string) => boolean) =>
    Object.fromEntries(Object.entries(of).filter(([key]) => isThere(key)))
  return {
    form: 1,
    since,
    sessions: kept(sessions, isThereIn(projects)),
    worktrees: kept(worktrees, existsSync),
  }
}

/** Whether a session still has a file: each has where that can't be told, as it would count again once it is back. */
function isThereIn(projects: string): (id: string) => boolean {
  try {
    const ids = allSessions(projects)
    return (id) => ids.has(id)
  } catch {
    return () => true
  }
}

/** The latest of the lines that no log has yet (see `MOST_UNWRITTEN`). */
export function latestOf(unwritten: readonly Lines[]): Lines[] {
  const all = unwritten.flatMap(({ lines }) => lines)
  all.sort((a, b) => Date.parse(a.t) - Date.parse(b.t))
  const kept = new Set(all.slice(-MOST_UNWRITTEN))
  return unwritten.map((each) => ({
    ...each,
    lines: each.lines.filter((line) => kept.has(line)),
  }))
}

/**
 * The bookmark as it is stored, with the latest of the lines that no log has yet. If it is too large, the worktrees that were
 * looked at the longest ago stay out, whose next look then only notes what is there. So do the sessions whose files changed
 * the longest ago, and `since` moves on to the last of those changes: should one of them go on, what it did before that
 * isn't logged again.
 */
export function storable(bookmark: Bookmark): Bookmark {
  const { since, sessions, worktrees } = bookmark
  const looked = latest(
    Object.entries(worktrees).map(([path, each]): [string, ReadWorktree] => [
      path,
      { ...each, unwritten: latestOf(each.unwritten) },
    ]),
    ({ seen }) => seen.at,
    MOST_OF_WORKTREES
  )
  const bare = Object.entries(sessions).map(
    ([id, { home: _, ...session }]): [string, ReadSession] => [id, session]
  )
  const room = MOST - sizeOf(looked.kept)
  const read = latest(bare, ({ changedAt }) => changedAt, room)
  return {
    ...bookmark,
    since: Math.max(since, read.left?.changedAt ?? since),
    sessions: read.kept,
    worktrees: looked.kept,
  }
}

/** The latest of some entries that have `room` together, by the time that `at` gives, and the latest that has none. */
function latest<T>(
  entries: readonly [string, T][],
  at: (entry: T) => number,
  room: number
): { kept: Record<string, T>; left?: T } {
  const sorted = [...entries].sort(([, a], [, b]) => at(b) - at(a))
  let rest = room
  const kept = sorted.filter((each) => {
    rest -= sizeOf(each)
    return rest > 0
  })
  return { kept: Object.fromEntries(kept), left: sorted[kept.length]?.[1] }
}

const encoder = new TextEncoder()

/** How many bytes a value takes in the storage. */
const sizeOf = (value: unknown): number =>
  encoder.encode(JSON.stringify(value)).length
