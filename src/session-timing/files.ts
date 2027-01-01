// Finds the files that Claude Code keeps of its sessions, and reads what they gained: whole lines alone, as the last one can
// be on its way, and a part at a time, as some of these files are over 100 MB.
import {
  closeSync,
  openSync,
  readdirSync,
  readSync,
  realpathSync,
  statSync,
} from 'node:fs'
import { isGone } from '../openspec-reader'
import type { Entry } from './session'

/** A session's file as it is now, with the session's whole id. The times are in milliseconds. */
export type SessionFile = {
  id: string
  path: string
  size: number
  madeAt: number
  changedAt: number
}

/** How much of a file is read at a time, in bytes. */
const PART = 1 << 20

const NEWLINE = 10
const decoder = new TextDecoder()

/** What `read` gives, or `undefined` where that is gone. */
function unlessGone<T>(read: () => T): T | undefined {
  try {
    return read()
  } catch (error) {
    if (isGone(error)) return undefined
    throw error
  }
}

/** The ids of the sessions that have a file in `folder`, which can be missing. */
function idsIn(folder: string): string[] {
  const names = unlessGone(() => readdirSync(folder)) ?? []
  return names.flatMap(
    (name) => /^([0-9a-f-]{36})\.jsonl$/.exec(name)?.[1] ?? []
  )
}

/** A worktree's path as Claude Code has it, which follows links, or `undefined` if the worktree is gone. */
export function rootOf(worktree: string): string | undefined {
  return unlessGone(() => realpathSync(worktree).normalize('NFC'))
}

/** How many characters of a path are in the name of its folder at most. */
const MOST = 200

/**
 * How Claude Code names its folder for a path: with a dash for every character but the letters A to Z and digits. A name that
 * gets too long is cut, and ends in a number that it works out of the whole path, as tried with 2.1.358.
 */
function folderFor(path: string): string {
  const name = path.replace(/[^A-Za-z0-9]/g, '-')
  if (name.length <= MOST) return name
  let number = 0
  for (let n = 0; n < path.length; n += 1)
    number = (number * 31 + path.charCodeAt(n)) | 0
  return `${name.slice(0, MOST)}-${Math.abs(number).toString(36)}`
}

/**
 * The files of the sessions that work in the worktree at `root`, or in another one with the same name for its folder (see
 * `homeOf`). `projects` is where Claude Code keeps these folders.
 */
export function sessionFiles(projects: string, root: string): SessionFile[] {
  const folder = `${projects}/${folderFor(root)}`
  return idsIn(folder).flatMap((id) => {
    const path = `${folder}/${id}.jsonl`
    const stats = unlessGone(() => statSync(path))
    if (!stats) return []
    const { size, birthtimeMs, mtimeMs } = stats
    return { id, path, size, madeAt: birthtimeMs, changedAt: mtimeMs }
  })
}

/**
 * The worktree that `folder` is in, if Claude Code has its sessions' files where it has those of the worktree at `root`: that
 * one, or another, as "/app/v2" and "/app-v2" have one folder there.
 */
export function homeOf(folder: string, root: string): string | undefined {
  const path = folder.normalize('NFC')
  const home = path.slice(0, root.length)
  const isInside = /^(?:$|[/\\])/.test(path.slice(root.length))
  return isInside && folderFor(home) === folderFor(root) ? home : undefined
}

/** The ids of all sessions that have a file, whatever they work in. Fails where `projects` can't be read, or isn't there. */
export function allSessions(projects: string): ReadonlySet<string> {
  return new Set(
    readdirSync(projects, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? idsIn(`${projects}/${entry.name}`) : []
    )
  )
}

/**
 * The entries of a file from `place.offset` on, which moves along with them. It ends at the size that the file had when it
 * was found, or ahead of the first entry that `isLeft` says is for another time.
 */
export function* entriesOf(
  { path, size }: SessionFile,
  place: { offset: number },
  isLeft: (entry: Entry) => boolean
): Generator<Entry> {
  // A file that got shorter was read already, but for what comes next.
  place.offset = Math.min(place.offset, size)
  let next = place.offset
  let rest = new Uint8Array()
  while (next < size) {
    const part = readPart(path, next, Math.min(PART, size - next))
    if (part.length === 0) return
    next += part.length
    const bytes = new Uint8Array(rest.length + part.length)
    bytes.set(rest)
    bytes.set(part, rest.length)
    let start = 0
    let end = bytes.indexOf(NEWLINE)
    while (end >= 0) {
      const entry = parsed(decoder.decode(bytes.subarray(start, end)))
      if (entry && isLeft(entry)) return
      place.offset += end + 1 - start
      start = end + 1
      if (entry) yield entry
      end = bytes.indexOf(NEWLINE, start)
    }
    rest = bytes.subarray(start)
  }
}

/** Up to `length` bytes of a file from `position` on. */
function readPart(path: string, position: number, length: number): Uint8Array {
  const file = openSync(path, 'r')
  try {
    const bytes = new Uint8Array(length)
    return bytes.subarray(0, readSync(file, bytes, 0, length, position))
  } finally {
    closeSync(file)
  }
}

/** The entry on a line, or `undefined` for a line that holds none. */
function parsed(line: string): Entry | undefined {
  try {
    const entry: unknown = JSON.parse(line)
    return typeof entry === 'object' && entry !== null
      ? (entry as Entry)
      : undefined
  } catch {
    return undefined
  }
}
