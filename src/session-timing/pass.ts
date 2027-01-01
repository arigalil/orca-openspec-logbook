// One pass over a worktree: reads what its sessions' files gained, looks at what was done to its changes, and appends the
// lines that this makes to the changes' logs.
//
// The sizes of the files are taken first and the look second, so that it finds every edit of a call whose result is read.
// The lines are written before the caller stores the bookmark. If the plugin stops in between, the next pass makes the
// same lines again, and writes none twice (see `append`). Lines that couldn't be written go into the bookmark, for the next
// pass.
import { isGone } from '../openspec-reader'
import type { Bookmark, Lines, ReadSession } from './bookmark'
import {
  entriesOf,
  homeOf,
  rootOf,
  type SessionFile,
  sessionFiles,
} from './files'
import { folderBeside, type Hook, hookIn } from './hook'
import { append, hasArchive, isCommitted, refuseLink } from './logs'
import { look } from './look'
import { isCommandIn, textOr } from './names'
import {
  type Entry,
  isAtWork,
  type Line,
  newSession,
  type Session,
} from './session'
import { ON_ITS_WAY, readTogether } from './together'

/** A line that a pass made for a change's log, and the turn in which its session made it. */
type Made = { change: string; line: Line; turn: Session['turn'] }

/** How many of a worktree's lines wait at most until they can be written: the latest, as the storage has little room. */
const MOST_UNWRITTEN = 200

/**
 * Reads a worktree on from where `bookmark` says, and moves that along. `projects` is the folder of Claude Code's session
 * files (see `sessionFiles`). `isNews` says whether the bookmark is worth storing: once lines were written, an edit was found
 * or given up, or a turn ended. `problems` are the reasons for what couldn't be read or written. It fails where nothing
 * can be read, and then changes nothing.
 */
export function pass(
  bookmark: Bookmark,
  worktree: string,
  projects: string
): { isNews: boolean; problems: string[] } {
  const now = Date.now()
  const root = rootOf(worktree)
  if (root === undefined) return { isNews: false, problems: [] }
  refuseLink(`${worktree}/openspec`)
  const changesDir = `${worktree}/openspec/changes`
  const hook = hookIn(worktree)
  // The hook may still run for what happened just now. Only then can anybody tell whether it logs that turn.
  const until = hook ? now - ON_ITS_WAY : Number.POSITIVE_INFINITY
  /** Whether a session works in another worktree, whose sessions have their files in the same folder. */
  const isElsewhere = ({ home }: ReadSession): boolean =>
    home !== undefined && home !== root && homeOf(home, root) !== undefined
  const files = sessionFiles(projects, root).flatMap((file) => {
    const session = sessionOf(bookmark, file)
    return session && !isElsewhere(session)
      ? { file, session, readTo: session.offset }
      : []
  })
  const before = bookmark.worktrees[worktree]
  const looked = look(changesDir, before?.seen)
  const { seen, edits: found, places } = looked
  const problems = looked.problems.map(reasonOf)
  const edits = [...(before?.waiting ?? []), ...found].sort(
    (a, b) => a.at - b.at
  )

  const made: Made[] = []
  /** The turns that the hook logs. */
  const hooks = new Set<Session['turn']>()
  const unread = new Set<Session>()
  /** What a session's file gained. What can't be read of it is left for the next pass. */
  const gainedBy = function* (
    file: SessionFile,
    session: ReadSession
  ): Generator<Entry> {
    const isLeft = ({ cwd, timestamp }: Entry) => {
      // The first folder that tells counts: a session can go to the other worktree for a while.
      if (session.home !== root)
        session.home = homeOf(textOr(cwd), root) ?? session.home
      return isElsewhere(session) || Date.parse(timestamp ?? '') > until
    }
    try {
      yield* entriesOf(file, session, isLeft)
      session.changedAt = file.changedAt
    } catch (error) {
      if (isGone(error)) return
      unread.add(session.state)
      problems.push(reasonOf(error))
    }
  }
  const waiting = readTogether({
    gained: files.map(({ file, session }) => ({
      session: session.state,
      entries: gainedBy(file, session),
      log: (change, line) => {
        const { turn } = session.state
        made.push({ change, line, turn })
        // The hook forgets a session once its turn is over that archived the change, but the change's log has that.
        const log = `${changesDir}/${places.get(change)?.folder}/timing.jsonl`
        const isLogged = () => line.e === 'archived' && hasArchive(log)
        if (isHooks(session, hook) || (hook && isLogged())) hooks.add(turn)
      },
    })),
    edits,
    places,
    now,
    roots: [worktree, root],
    isCommand: (name) => isCommandIn(worktree, name),
    unread,
  })
  const due = before?.unwritten ?? []
  const unwritten: Lines[] = []
  for (const each of linesFor(due, made, hooks)) {
    const { change, isOfHook, lines } = each
    const place = places.get(change)
    // A change that is away, as while another branch is checked out, has no log.
    if (!place) continue
    try {
      const isArchived = place.archivedAt !== undefined
      if (isArchived && isCommitted(changesDir, place.folder)) continue
      const path = isOfHook
        ? `${folderBeside(worktree)}/${change}.jsonl`
        : `${changesDir}/${place.folder}/timing.jsonl`
      append(path, lines, isArchived)
    } catch (error) {
      problems.push(reasonOf(error))
      unwritten.push(each)
    }
  }
  bookmark.worktrees[worktree] = {
    seen,
    waiting,
    unwritten: latestOf(unwritten),
  }
  const hasEnded = files.some(
    ({ session, readTo }) => session.offset > readTo && !isAtWork(session.state)
  )
  return {
    isNews:
      !before
      || made.length > 0
      || found.length > 0
      || waiting.length < edits.length
      || unwritten.length < due.length
      || hasEnded,
    problems,
  }
}

const reasonOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

/** The latest of the lines that no log took (see `MOST_UNWRITTEN`). */
function latestOf(unwritten: readonly Lines[]): Lines[] {
  const all = unwritten.flatMap(({ lines }) => lines)
  all.sort((a, b) => Date.parse(a.t) - Date.parse(b.t))
  const latest = new Set(all.slice(-MOST_UNWRITTEN))
  return unwritten.map((each) => ({
    ...each,
    lines: each.lines.filter((line) => latest.has(line)),
  }))
}

/** The lines for each log, with those that are `due` there first. `hooks` are the turns whose lines go beside the log. */
function linesFor(
  due: readonly Lines[],
  made: readonly Made[],
  hooks: ReadonlySet<Session['turn']>
): Lines[] {
  const all = due.map((each) => ({ ...each, lines: [...each.lines] }))
  for (const { change, line, turn } of made) {
    const isOfHook = hooks.has(turn)
    let own = all.find(
      (each) => each.change === change && each.isOfHook === isOfHook
    )
    if (!own) {
      own = { change, isOfHook, lines: [] }
      all.push(own)
    }
    own.lines.push(line)
  }
  return all
}

/** How far a session is read. One that isn't known yet counts only if its file changed since the bookmark's start. */
function sessionOf(
  { since, sessions }: Bookmark,
  { id, madeAt, changedAt }: SessionFile
): ReadSession | undefined {
  const known = sessions[id]
  if (known || changedAt <= since) return known
  // A copy of another session begins with that one's entries, which are older than its file. A session's own first
  // entry can be a moment older too.
  const from = Math.max(since, madeAt - ON_ITS_WAY)
  const session = { offset: 0, changedAt, state: newSession(id, from) }
  sessions[id] = session
  return session
}

/** Whether the timing hook logs the turn of a session: if it did at one of the turn's lines, it does at all that follow. */
function isHooks(session: ReadSession, hook?: Hook): boolean {
  const { id, turn } = session.state
  if (turn && hook?.logs(id, turn.start)) session.hookTurn = turn.start
  return turn !== undefined && session.hookTurn === turn.start
}
