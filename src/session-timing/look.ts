// Looks at the changes of a worktree for what was done there since the last look: documents written, tasks ticked and
// unticked, and changes archived. It reads only the documents that were saved since, and follows no link. What it may not
// read stays as it was seen last, for a later look.
//
// A document's edit has the document's save time, and an archive the time of its folder's move (see `movedAt`), in whole
// milliseconds as in a session's file: else a call could seem to be over before it saved something. Several edits between
// two looks are one, with the time of the last.
import { createHash } from 'node:crypto'
import { lstatSync, readdirSync } from 'node:fs'
import { isGone, listFolders, readListed } from '../openspec-reader'
import { splitArchiveName } from '../shared/openspec'
import type { Edit } from './session'

/** What a look keeps of a document: which save it saw, a mark of its text, and in `tasks.md` the ticked tasks. */
type SeenDocument = { save: string; mark: string; ticks?: string[] }

/** What a look saw of a change. */
type SeenChange = {
  /** Its documents, by their paths in its folder. */
  documents: Record<string, SeenDocument>
  /** When a file beside them was saved last, such as `.openspec.yaml`, the log aside. */
  other: number
  /** Since when the change is gone, if it wasn't archived: it may be back with the next checkout. */
  goneSince?: number
}

/** What the next look compares with: plain data, for the plugin's storage. */
export type Seen = {
  /** Up to when it saw the archives. */
  at: number
  /** The changes that weren't archived. */
  changes: Record<string, SeenChange>
}

/** Where a change is: its folder, as a path in the one of the changes, and when it was archived. */
export type Place = { folder: string; archivedAt?: number }

export type Look = {
  seen: Seen
  /** What was done since the last look, oldest first. */
  edits: Edit[]
  /** Every change by its name, the archived ones too. Of several with one name, the one that isn't archived, or the newest. */
  places: ReadonlyMap<string, Place>
  /** The errors for what it couldn't read. */
  problems: unknown[]
}

/** Gives what `read` does, or `undefined` for what is gone or can't be read. */
type Attempt = <T>(read: () => T) => T | undefined

/** How long a change that is gone is remembered. */
const REMEMBERED = 30 * 24 * 60 * 60 * 1000

/** The path of a document in a change's folder: its proposal, design and tasks, and the specs. */
const DOCUMENT = /^(?:proposal|design|tasks)\.md$|^specs\/.*\.md$/s

/** A task with its number and whether it is ticked, as the timing hook finds them. */
const TASK = /^\s*- \[([ xX])\] (\d+(?:\.\d+)*)/gm

/**
 * Looks at the changes in `changesDir`, a worktree's `openspec/changes`. Without a `last` look it only notes what is there:
 * nobody can tell who did that.
 */
export function look(changesDir: string, last?: Seen): Look {
  // Some file systems take the time of a move from a clock that is a few milliseconds behind: a move that is
  // newer than this is for the next look.
  const at = Date.now() - 10
  const changes: Seen['changes'] = {}
  const places = new Map<string, Place>()
  const edits: Edit[] = []
  const problems: unknown[] = []
  const attempt: Attempt = (read) => {
    try {
      return read()
    } catch (error) {
      if (!isGone(error)) problems.push(error)
      return undefined
    }
  }
  const archives = attempt(() => archivesIn(changesDir))
  for (const { name, archivedAt } of archives ?? []) {
    const folder = `archive/${name}`
    const change = splitArchiveName(name).name
    places.set(change, { folder, archivedAt })
    if (!last || archivedAt <= last.at || archivedAt > at) continue
    const before = last.changes[change]
    const { news } = changeIn(`${changesDir}/${folder}`, attempt, before)
    edits.push(
      ...news.map((edit) => ({
        change,
        ...edit,
        at: Math.min(edit.at, archivedAt),
      })),
      { change, at: archivedAt, what: { e: 'archived', as: name } }
    )
  }
  const archived = new Set(
    edits.flatMap(({ change, what }) => (what?.e === 'archived' ? change : []))
  )
  for (const change of listFolders(changesDir)) {
    if (change === 'archive') continue
    places.set(change, { folder: change })
    const before = last?.changes[change]
    const { seen, news } = changeIn(`${changesDir}/${change}`, attempt, before)
    changes[change] = seen
    if (last) edits.push(...news.map((edit) => ({ change, ...edit })))
  }
  for (const [change, seen] of Object.entries(last?.changes ?? {})) {
    const goneSince = seen.goneSince ?? at
    if (Object.hasOwn(changes, change) || archived.has(change)) continue
    if (goneSince > at - REMEMBERED) changes[change] = { ...seen, goneSince }
  }
  return {
    // An archive that couldn't be seen is still new to the next look.
    seen: { at: archives ? at : (last?.at ?? at), changes },
    // Sorting keeps those of one time in order, so an archive stays after what was done before it.
    edits: edits.sort((a, b) => a.at - b.at),
    places,
    problems,
  }
}

/** The archived changes by their folders' names, in the order of these, with when each was archived. */
function archivesIn(
  changesDir: string
): { name: string; archivedAt: number }[] {
  return listFolders(`${changesDir}/archive`)
    .sort()
    .flatMap((name) => {
      const archivedAt = movedAt(changesDir, `archive/${name}`)
      return archivedAt === undefined ? [] : { name, archivedAt }
    })
}

/**
 * When a change's folder was moved to the archive, or `undefined` if it went away. The move changes both the folder's
 * `ctime` and the archive's own `mtime`. A file that is made in the folder later changes the first alone, and another
 * folder that is moved to the archive later the second alone.
 */
function movedAt(changesDir: string, folder: string): number | undefined {
  try {
    const { ctimeMs } = lstatSync(`${changesDir}/${folder}`)
    const { mtimeMs } = lstatSync(`${changesDir}/archive`)
    return Math.floor(Math.min(ctimeMs, mtimeMs))
  } catch (error) {
    if (isGone(error)) return undefined
    throw error
  }
}

/**
 * A change as it is in `folder`, with what is new about it since `before`. A document that is gone stays as it was seen, as it
 * can come back.
 */
function changeIn(
  folder: string,
  attempt: Attempt,
  before?: SeenChange
): { seen: SeenChange; news: Omit<Edit, 'change'>[] } {
  const documents = { ...before?.documents }
  let other = before?.other ?? 0
  const news: Omit<Edit, 'change'>[] = []
  for (const file of filesIn(folder, attempt)) {
    if (!DOCUMENT.test(file)) {
      const at = attempt(() => lstatSync(`${folder}/${file}`).mtimeMs) ?? 0
      other = Math.max(other, at)
      continue
    }
    const old = Object.hasOwn(documents, file) ? documents[file] : undefined
    const found = attempt(() => readDocument(folder, file, old))
    if (!found || found.seen === old) continue
    documents[file] = found.seen
    news.push(
      ...editsOf(file, found.seen, old).map((what) => ({ at: found.at, what }))
    )
  }
  if (other > (before?.other ?? 0)) news.push({ at: Math.floor(other) })
  return { seen: { documents, other }, news }
}

/** The paths of the documents in a change's folder, and of the other files beside them but for its log. */
function filesIn(folder: string, attempt: Attempt): string[] {
  const walk = (path: string): string[] => {
    const entries = attempt(() =>
      readdirSync(`${folder}/${path}`, { withFileTypes: true })
    )
    return (entries ?? []).flatMap((entry) => {
      const file = `${path}${entry.name}`
      if (entry.isDirectory())
        return path !== '' || file === 'specs' ? walk(`${file}/`) : []
      const isOther = path === '' && file !== 'timing.jsonl'
      return entry.isFile() && (isOther || DOCUMENT.test(file)) ? file : []
    })
  }
  return walk('')
}

/** A document as it is now, `old` itself where it wasn't saved since, with its save time. `undefined` if it went away. */
function readDocument(
  folder: string,
  file: string,
  old?: SeenDocument
): { seen: SeenDocument; at: number } | undefined {
  const path = `${folder}/${file}`
  const { mtimeMs, size } = lstatSync(path)
  const save = `${mtimeMs}:${size}`
  const at = Math.floor(mtimeMs)
  if (old?.save === save) return { seen: old, at }
  const text = readListed(path)
  if (text === undefined) return undefined
  if (file !== 'tasks.md') return { seen: { save, mark: markOf(text) }, at }
  const ticks = [...text.matchAll(TASK)].flatMap(([, box, id]) =>
    box === ' ' ? [] : id
  )
  // A tick edits only a box: that is news of the task, and none of the document.
  const mark = markOf(text.replace(/^(\s*- )\[[xX]\]/gm, '$1[ ]'))
  return { seen: { save, mark, ticks }, at }
}

const markOf = (text: string): string =>
  createHash('sha1').update(text).digest('hex').slice(0, 12)

/** What was done to a document between two looks. */
function editsOf(
  file: string,
  now: SeenDocument,
  old?: SeenDocument
): NonNullable<Edit['what']>[] {
  const op = !old ? 'created' : old.mark === now.mark ? undefined : 'edited'
  const [was, is] = [old?.ticks ?? [], now.ticks ?? []]
  const tasks = (ids: readonly string[], done: boolean) =>
    ids.map((id) => ({ e: 'task', id, done }) as const)
  return [
    ...(op === undefined ? [] : [{ e: 'artifact', file, op } as const]),
    ...tasks(
      is.filter((id) => !was.includes(id)),
      true
    ),
    ...tasks(
      was.filter((id) => !is.includes(id)),
      false
    ),
  ]
}
