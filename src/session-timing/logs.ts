// Writes lines to the changes' logs. A repository can hold links that lead out of it, so only a regular file is written to, in
// a folder that is none either.
import { execFileSync } from 'node:child_process'
import { appendFileSync, lstatSync, readFileSync } from 'node:fs'
import { isGone } from '../openspec-reader'
import type { Line } from './session'

/** Fails where a path is a link, as that could lead out of the project. */
export function refuseLink(path: string): void {
  if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink())
    throw new Error(`${path} is a link`)
}

/** The text of a file, or `undefined` where there is none. Fails for a link, a folder and the like in its place. */
export function textOf(path: string): string | undefined {
  try {
    if (!lstatSync(path).isFile()) throw new Error(`${path} is no regular file`)
    return readFileSync(path, 'utf8')
  } catch (error) {
    if (isGone(error)) return undefined
    throw error
  }
}

const linesIn = (text = ''): string[] =>
  text.split('\n').filter((line) => line !== '')

const isArchive = (line?: string): boolean =>
  line?.includes('"e":"archived"') === true

/** Whether a log ends with its change's archive. One that can't be read doesn't. */
export function hasArchive(path: string): boolean {
  try {
    return isArchive(linesIn(textOf(path)).at(-1))
  } catch {
    return false
  }
}

/**
 * Appends lines to a log, the earliest first and an archive's last, but none that the log has already: a pass that was
 * stopped before it noted what it wrote makes the same lines again. An archived change's log ends with the archive.
 */
export function append(
  path: string,
  lines: readonly Line[],
  isArchived: boolean
): void {
  const text = textOf(path) ?? ''
  const had = linesIn(text)
  if (isArchived && isArchive(had.at(-1))) return
  const isLast = ({ e }: Line) => Number(e === 'archived')
  const gained = [...lines]
    .sort((a, b) => isLast(a) - isLast(b) || Date.parse(a.t) - Date.parse(b.t))
    .map((line) => JSON.stringify(line))
    .filter((line) => !had.includes(line))
  if (gained.length === 0) return
  const start = text === '' || text.endsWith('\n') ? '' : '\n'
  appendFileSync(path, `${start}${gained.join('\n')}\n`)
}

/**
 * Whether Git's last commit has a folder of `changesDir`. Where Git can't tell, it doesn't, as without a repository or after
 * a second without an answer.
 */
export function isCommitted(changesDir: string, folder: string): boolean {
  try {
    execFileSync('git', ['cat-file', '-e', `HEAD:./${folder}`], {
      cwd: changesDir,
      encoding: 'utf8',
      stdio: ['ignore', 'ignore', 'ignore'],
      timeout: 1000,
      windowsHide: true,
    })
    return true
  } catch {
    return false
  }
}
