// Reads the sessions of one worktree on together, so that each edit goes to the one that made it.
//
// That is a session with a call or a subagent at work when the file was saved, and only for the change that the session
// works on. Of two such sessions, it is the one whose call began last. An edit of another change has a session go on to
// that one only if its call names it and none on that change was at work. The edit is logged at the next entry of its
// session, such as the call's result, so its line counts the time up to there. What a subagent does while its session rests
// has no such entry, and is logged at once.
//
// Claude Code writes an answer into the session's file only once it is complete, and its calls run before that. So an
// edit that nobody has made yet waits for as long as a session under way may still turn out to have. After that it
// is given up: somebody else made it, such as the person in an editor.
import type { Place } from './look'
import {
  type Edit,
  type Entry,
  isAtWork,
  type Line,
  runningSince,
  type Session,
  sessionReader,
  worksOn,
} from './session'

/** A session, and what its file gained since it was read last. `log` takes its lines for the log of a change. */
export type Gained = {
  session: Session
  entries: Iterable<Entry>
  log: (change: string, line: Line) => void
}

/** How long an edit waits at most: a session that was closed in the middle of a call never tells of its end. */
const PATIENCE = 24 * 60 * 60 * 1000

/** How long it can take, in milliseconds, until a session's file and the timing hook have what just happened. */
export const ON_ITS_WAY = 1000

/** Reads what the sessions gained, and returns the edits that wait for the call that made them. */
export function readTogether({
  gained,
  edits,
  places,
  now,
  roots,
  isCommand,
  unread,
}: {
  /** Every session of the worktree, also one whose file gained nothing. */
  gained: readonly Gained[]
  /** What was done to the changes and isn't logged, oldest first (see look.ts). */
  edits: readonly Edit[]
  places: ReadonlyMap<string, Place>
  now: number
  /** See `Worktree`. */
  roots: readonly string[]
  isCommand: (name: string) => boolean
  /** The sessions whose files can't be read, as it turns out while they are. */
  unread: ReadonlySet<Session>
}): Edit[] {
  let left = [...edits]
  const sessions = gained.map(({ session }) => session)

  function madeBy(session: Session, { change, at }: Edit): boolean {
    const since = runningSince(session, at)
    if (since === undefined) return false
    const isOn = worksOn(session, change)
    return !sessions.some((other) => {
      if (other === session || !worksOn(other, change)) return false
      const its = runningSince(other, at)
      return its !== undefined && (!isOn || its > since)
    })
  }

  const readers = gained.map(({ session, entries, log }) => ({
    entries,
    reader: sessionReader(session, {
      roots,
      hasChange: (name, at) => {
        const place = places.get(name)
        return place !== undefined && at < (place.archivedAt ?? Infinity)
      },
      isArchived: (name, at) =>
        (places.get(name)?.archivedAt ?? Infinity) <= at,
      isCommand,
      isEdited: (change, from, until) =>
        left.some(
          (edit) =>
            edit.change === change
            && edit.at >= from
            && edit.at <= until
            && (edit.at > session.at || madeBy(session, edit))
        ),
      takeEdits: (change, until) => {
        const own = left.filter(
          (edit) =>
            edit.change === change && edit.at <= until && madeBy(session, edit)
        )
        left = left.filter((edit) => !own.includes(edit))
        return own
      },
      log,
    }),
  }))

  for (const { reader, entry } of inOrder(readers)) reader.read(entry)
  for (const [n, { reader }] of readers.entries())
    if (!isAtWork(sessions[n])) reader.takeEdits(now)
  /** Whether the file of a session may still tell that it had a call running at `at`. */
  const mayHaveMade = (session: Session, at: number): boolean => {
    if (now - Math.max(session.at, at) > PATIENCE) return false
    if (unread.has(session)) return true
    if (session.unseen !== undefined && session.unseen <= at) return true
    return (
      isAtWork(session)
      && (session.at <= at || runningSince(session, at) !== undefined)
    )
  }
  return left.filter(
    ({ at }) =>
      now - at < ON_ITS_WAY
      || sessions.some((session) => mayHaveMade(session, at))
  )
}

/** The entries of all sessions in the order of their times, each session's own in the order of its file. */
function* inOrder<T extends { entries: Iterable<Entry> }>(
  sources: readonly T[]
): Generator<T & { entry: Entry }> {
  type Head = { source: T; rest: Iterator<Entry>; entry: Entry; time: number }
  /** The next entry of a session, if it has one more. */
  const nextOf = (source: T, rest: Iterator<Entry>, before = 0): Head[] => {
    const { value: entry, done } = rest.next()
    if (done) return []
    // One without a time belongs to the one before it, and one with an older time comes after that all the same.
    const time = Math.max(before, Date.parse(entry.timestamp ?? '') || 0)
    return [{ source, rest, entry, time }]
  }
  let heads = sources.flatMap((source) =>
    nextOf(source, source.entries[Symbol.iterator]())
  )
  while (heads.length > 0) {
    const first = heads.reduce((least, head) =>
      head.time < least.time ? head : least
    )
    yield { ...first.source, entry: first.entry }
    heads = heads.flatMap((head) =>
      head === first ? nextOf(head.source, head.rest, head.time) : head
    )
  }
}
