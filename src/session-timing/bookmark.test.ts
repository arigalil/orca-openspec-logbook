import { rm, writeFile } from 'node:fs/promises'
import { assert, test } from 'orca/testing'
import { withWorktree } from '../testing'
import {
  type Bookmark,
  newBookmark,
  openBookmark,
  type ReadSession,
  storable,
} from './bookmark'
import { newSession } from './session'

const a1 = 'a1a1a1a1-0000-4000-8000-000000000001'
const b2 = 'b2b2b2b2-0000-4000-8000-000000000002'

const read = (id: string, changedAt: number): ReadSession => ({
  offset: 10,
  changedAt,
  state: newSession(id, 0, 0),
})

const looked = { seen: { at: 0, changes: {} }, waiting: [], unwritten: [] }

/** Runs `use` over Claude Code's folder with a file of the session `a1` alone. */
const withSessions = (
  use: (projects: string, bookmark: Bookmark) => Promise<void>
) =>
  withWorktree({ 'claude/-work/keep.txt': '' }, async (root) => {
    const projects = `${root}/claude`
    await writeFile(`${projects}/-work/${a1}.jsonl`, '')
    await use(projects, {
      ...newBookmark(5),
      sessions: { [a1]: read(a1, 7), [b2]: read(b2, 8) },
      worktrees: { [root]: looked, [`${root}/gone`]: looked },
    })
  })

test('opens a bookmark without the sessions and worktrees that are gone', () =>
  withSessions(async (projects, bookmark) => {
    const opened = openBookmark(bookmark, projects, 100)
    assert.equal(opened.since, 5)
    assert.deepEqual(Object.keys(opened.sessions), [a1])
    assert.deepEqual(Object.keys(opened.worktrees), [
      projects.replace(/\/claude$/, ''),
    ])
  }))

test("keeps every session while Claude Code's folder is not there", () =>
  withSessions(async (projects, bookmark) => {
    await rm(projects, { recursive: true })
    const opened = openBookmark(bookmark, projects, 100)
    assert.deepEqual(Object.keys(opened.sessions), [a1, b2])
  }))

test('starts anew from a value of another form', () =>
  withSessions(async (projects, bookmark) => {
    for (const value of [null, 'on', {}, { ...bookmark, form: 2 }])
      assert.deepEqual(openBookmark(value, projects, 100), newBookmark(100))
  }))

test('stores all of a bookmark that is small enough', () => {
  const bookmark = {
    ...newBookmark(5),
    sessions: { [a1]: read(a1, 7) },
    worktrees: { '/work': looked },
  }
  assert.deepEqual(storable(bookmark), bookmark)
})

test('stores only the latest of many lines that no log has yet', () => {
  const lines = Array.from({ length: 300 }, (_, n) => ({
    t: new Date(n).toISOString(),
    s: 'a1a1a1a1',
    e: 'prompt',
    ms: 0,
  }))
  const unwritten = [{ change: 'add-notes', isOfHook: false, lines }]
  const { worktrees } = storable({
    ...newBookmark(5),
    worktrees: { '/work': { ...looked, unwritten } },
  })
  assert.deepEqual(worktrees['/work']?.unwritten, [
    { ...unwritten[0], lines: lines.slice(-200) },
  ])
  assert.equal(unwritten[0]?.lines.length, 300, 'as it was')
})

test('stores no folder that a session works in, as that is from its file', () => {
  const session = { ...read(a1, 7), home: '/home/olena/notes' }
  const stored = storable({ ...newBookmark(5), sessions: { [a1]: session } })
  assert.deepEqual(stored.sessions, { [a1]: read(a1, 7) })
  assert.equal(session.home, '/home/olena/notes', 'as it was')
})

/** As Orca measures a value. It takes none of over 256 KiB. */
const bytesOf = (value: unknown): number =>
  new TextEncoder().encode(JSON.stringify(value)).length
const MOST = 256 * 1024

/** Many sessions, the latest first. */
const many = Array.from({ length: 2000 }, (_, n): [string, ReadSession] => {
  const id = a1.replace('a1a1a1a1', `${10_000_000 + n}`)
  return [id, read(id, 9000 - n)]
})

test('leaves the oldest sessions out of one that is too large, and counts from there on', () => {
  const stored = storable({
    ...newBookmark(5),
    sessions: Object.fromEntries(many),
    worktrees: { '/work': looked },
  })
  const kept = Object.keys(stored.sessions)
  assert.deepEqual(
    kept,
    many.slice(0, kept.length).map(([id]) => id)
  )
  assert.equal(stored.since, 9000 - kept.length)
  assert.deepEqual(stored.worktrees, { '/work': looked })
  const size = bytesOf(stored)
  assert.equal(size < MOST && size > 0.8 * MOST, true, `${size}`)
})

test('leaves out the worktrees that it looked at the longest ago, if they are too much, and has room for sessions', () => {
  const documents = Object.fromEntries(
    Array.from({ length: 6 }, (_, n) => [
      `specs/можливість-${n}/spec.md`,
      { save: '1767222222222.1234:12345', mark: 'a1b2c3d4e5f6' },
    ])
  )
  const changes = Object.fromEntries(
    Array.from({ length: 20 }, (_, n) => [
      `change-${n}`,
      { documents, other: 0 },
    ])
  )
  // The first is the latest one.
  const paths = Array.from({ length: 40 }, (_, n) => `/work/${n}`)
  const stored = storable({
    ...newBookmark(5),
    sessions: Object.fromEntries(many),
    worktrees: Object.fromEntries(
      paths.map((path, n) => [
        path,
        { ...looked, seen: { at: 9000 - n, changes } },
      ])
    ),
  })
  const kept = Object.keys(stored.worktrees)
  assert.deepEqual(kept, paths.slice(0, kept.length))
  assert.equal(kept.length > 10 && kept.length < 40, true, `${kept.length}`)
  assert.equal(Object.keys(stored.sessions).length > 100, true)
  assert.equal(bytesOf(stored) < MOST, true)
})
