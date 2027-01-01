// One pass over a worktree: reads what its sessions' files gained, looks at what was done to its changes, and makes the
// lines of this for the changes' logs.
//
// The sizes of the files are taken first and the look second, so that it finds every edit of a call whose result is read.
// The lines go into the bookmark first, and to the logs only once the caller has stored that. So if the plugin stops in
// between, the next pass has the very same lines, and writes none twice (see `append`). Made again they could differ, as by
// then a later edit can hide one (see look.ts). Lines that can't be written stay in the bookmark, for the next pass.
import { isGone } from '../openspec-reader'
import {
  type Bookmark,
  type Lines,
  latestOf,
  type ReadSession,
} from './bookmark'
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
  ON_ITS_WAY,
  type Session,
} from './session'
import { readTogether } from './together'

/** A line that a pass made for a change's log, and the turn in which its session made it. */
type Made = { change: string; line: Line; turn: Session['turn'] }

/**
 * What a step of a pass came to. `isNews` says whether the bookmark is worth storing now, and `problems` are the reasons for
 * what couldn't be read or written.
 */
export type Step = { isNews: boolean; problems: string[] }

/**
 * Reads a worktree on from where `bookmark` says, and moves that along. `projects` is the folder of Claude Code's session
 * files (see `sessionFiles`). It is news if that made lines, if an edit was found or given up, or if a turn ended. `write`
 * then appends the lines that wait to their logs, for which the bookmark has to be stored first. It fails where nothing can
 * be read, and then changes nothing.
 */
export function pass(
  bookmark: Bookmark,
  worktree: string,
  projects: string
): Step & { write: () => Step } {
  const now = Date.now()
  const root = rootOf(worktree)
  if (root === undefined) {
    const nothing = { isNews: false, problems: [] }
    return { ...nothing, write: () => nothing }
  }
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
  const all = linesFor(before?.unwritten ?? [], made, hooks)
  const read = { seen, waiting, unwritten: all }
  bookmark.worktrees[worktree] = read
  const write = (): Step => {
    const unwritten: Lines[] = []
    const problems: string[] = []
    for (const each of all) {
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
    read.unwritten = latestOf(unwritten)
    return { isNews: unwritten.length < all.length, problems }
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
      || hasEnded,
    problems,
    write,
  }
}

const reasonOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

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
  const state = newSession(id, since, madeAt)
  const session = { offset: 0, changedAt, state }
  sessions[id] = session
  return session
}

/** Whether the timing hook logs the turn of a session: if it did at one of the turn's lines, it does at all that follow. */
function isHooks(session: ReadSession, hook?: Hook): boolean {
  const { id, turn } = session.state
  if (turn && hook?.logs(id, turn.start)) session.hookTurn = turn.start
  return turn !== undefined && session.hookTurn === turn.start
}
