import { chmod, mkdir, rename, rm, symlink, utimes } from 'node:fs/promises'
import { assert, test } from 'orca/testing'
import { minute, moment, save, tasksText, withWorktree } from '../testing'
import { type Look, look } from './look'

/** What a look found, as "add-notes 1.1 done" at its minute. */
const found = ({ edits }: Look): [number, string][] =>
  edits.map(({ change, at, what }) => [
    (at - minute(0)) / 60_000,
    what === undefined
      ? `${change} another file`
      : what.e === 'task'
        ? `${change} ${what.id} ${what.done ? 'done' : 'undone'}`
        : what.e === 'artifact'
          ? `${change} ${what.file} ${what.op}`
          : `${change} ${what.as} archived`,
  ])

/** Runs `use` over a worktree with the change "add-notes" of two documents, both saved at the start. */
const withNotes = (
  use: (dir: string, notes: string, first: Look) => Promise<void>
) =>
  withWorktree({}, async (root) => {
    const dir = `${root}/openspec/changes`
    const notes = `${dir}/add-notes`
    await save(`${notes}/tasks.md`, tasksText('1.1'), minute(0))
    await save(`${notes}/design.md`, 'As before', minute(0))
    await use(dir, notes, look(dir))
  })

test('only notes what is there at the first look', () =>
  withNotes(async (dir, _, first) => {
    assert.deepEqual(first.edits, [])
    assert.deepEqual(look(dir, first.seen).edits, [], 'nothing since')
  }))

test('finds what was saved since the last look, by its save time', () =>
  withNotes(async (dir, notes, first) => {
    await save(`${notes}/tasks.md`, tasksText('1.2', '1.3'), minute(7))
    await save(`${notes}/design.md`, 'Another way', minute(3))
    await save(`${notes}/specs/list/spec.md`, '# Spec', minute(5))
    await save(`${dir}/fix-footer/proposal.md`, '## Why', minute(1))
    const second = look(dir, first.seen)
    assert.deepEqual(found(second), [
      [1, 'fix-footer proposal.md created'],
      [3, 'add-notes design.md edited'],
      [5, 'add-notes specs/list/spec.md created'],
      [7, 'add-notes 1.2 done'],
      [7, 'add-notes 1.3 done'],
      [7, 'add-notes 1.1 undone'],
    ])
    assert.deepEqual(look(dir, second.seen).edits, [], 'each once')
  }))

test('tells once of any other file that was saved beside them, but not of the log', () =>
  withNotes(async (dir, notes, first) => {
    await save(`${notes}/.openspec.yaml`, 'goal: Notes', minute(4))
    await save(`${notes}/notes.txt`, 'No document', minute(2))
    await save(`${notes}/timing.jsonl`, '{}', minute(6))
    const second = look(dir, first.seen)
    assert.deepEqual(found(second), [[4, 'add-notes another file']])
    assert.deepEqual(look(dir, second.seen).edits, [])
  }))

test("tells the times in whole milliseconds, as a session's file does", () =>
  withNotes(async (dir, notes, first) => {
    // A call that ends in the millisecond of its save would else be over before that.
    const at = minute(3) / 1000 + 0.0007
    for (const file of ['tasks.md', '.openspec.yaml']) {
      await save(`${notes}/${file}`, tasksText('1.2'), minute(3))
      await utimes(`${notes}/${file}`, at, at)
    }
    await mkdir(`${dir}/archive`)
    await moment()
    const second = look(dir, first.seen)
    assert.deepEqual(
      new Set(second.edits.map((edit) => edit.at)),
      new Set([minute(3)])
    )
    await rename(notes, `${dir}/archive/2026-12-14-add-notes`)
    await moment()
    const { edits, places } = look(dir, second.seen)
    const { archivedAt } = places.get('add-notes') ?? {}
    assert.deepEqual(
      edits.map((edit) => edit.at),
      [archivedAt]
    )
    assert.equal(Number.isInteger(archivedAt), true)
  }))

test('tells a tick from other edits of the tasks, and a save without an edit from both', () =>
  withNotes(async (dir, notes, first) => {
    const more = `${tasksText('1.1', '1.2')}\nAnd a line more.\n`
    await save(`${notes}/tasks.md`, more, minute(2))
    await save(`${notes}/design.md`, 'As before', minute(2))
    assert.deepEqual(found(look(dir, first.seen)), [
      [2, 'add-notes tasks.md edited'],
      [2, 'add-notes 1.2 done'],
    ])
  }))

test('finds an archive once, after what was done just before it', () =>
  withNotes(async (dir, notes, first) => {
    const before = Date.now()
    await save(`${notes}/tasks.md`, tasksText('1.1', '1.2'), before - 1000)
    // Saved after the move, as far as the times go.
    await save(`${notes}/design.md`, 'Another way', before + 60_000)
    await save(`${dir}/archive/2026-12-01-old/tasks.md`, tasksText(), 0)
    const as = '2026-12-14-add-notes'
    await rename(notes, `${dir}/archive/${as}`)
    // What is this new is for the next look.
    await moment()
    const second = look(dir, first.seen)
    const own = second.edits.filter(({ change }) => change === 'add-notes')
    assert.deepEqual(
      own.map(({ what }) => what),
      [
        { e: 'task', id: '1.2', done: true },
        { e: 'artifact', file: 'design.md', op: 'edited' },
        { e: 'archived', as },
      ]
    )
    assert.equal(own[0]?.at, before - 1000)
    const { folder, archivedAt = 0 } = second.places.get('add-notes') ?? {}
    assert.equal(folder, `archive/${as}`)
    assert.equal(archivedAt >= before - 20 && archivedAt <= Date.now(), true)
    assert.equal(own[2]?.at, archivedAt)
    assert.deepEqual(look(dir, second.seen).edits, [])
  }))

/** How long after `moved`, in milliseconds, a look dates the archive of "add-notes". */
function delayOf({ edits }: Look, moved: number): number {
  const archive = edits.find(
    ({ change, what }) => change === 'add-notes' && what?.e === 'archived'
  )
  return (archive?.at ?? Infinity) - moved
}

test('dates an archive by its move, also where a file came into its folder since', () =>
  withNotes(async (dir, notes, first) => {
    await save(`${dir}/archive/2026-12-01-old/tasks.md`, tasksText(), 0)
    const as = `${dir}/archive/2026-12-14-add-notes`
    await rename(notes, as)
    const moved = Date.now()
    await moment()
    await save(`${as}/timing.jsonl`, '{}', moved)
    await moment()
    const delay = delayOf(look(dir, first.seen), moved)
    assert.equal(delay <= 1, true, `${delay} ms`)
  }))

test('dates an archive by its move, also where another change was archived since', () =>
  withNotes(async (dir, notes, first) => {
    await save(`${dir}/fix-footer/tasks.md`, tasksText(), minute(0))
    await save(`${dir}/archive/2026-12-01-old/tasks.md`, tasksText(), 0)
    await rename(notes, `${dir}/archive/2026-12-14-add-notes`)
    const moved = Date.now()
    await moment()
    await rename(`${dir}/fix-footer`, `${dir}/archive/2026-12-14-fix-footer`)
    await moment()
    const delay = delayOf(look(dir, first.seen), moved)
    assert.equal(delay <= 1, true, `${delay} ms`)
  }))

test('takes no old archive for a new one, whatever is saved in its folder', () =>
  withNotes(async (dir, notes) => {
    const old = `${dir}/archive/2026-12-01-add-notes`
    await save(`${old}/design.md`, 'As before', 0)
    await moment()
    const { seen } = look(dir)
    await moment()
    // As an editor saves it: a new file in the place of the old one.
    await save(`${old}/design.md.new`, 'Without the typo', Date.now())
    await rename(`${old}/design.md.new`, `${old}/design.md`)
    await save(`${notes}/tasks.md`, tasksText('1.1', '1.2'), minute(7))
    await moment()
    assert.deepEqual(found(look(dir, seen)), [[7, 'add-notes 1.2 done']])
  }))

test('knows a change that was away, as while another branch was checked out', () =>
  withNotes(async (dir, notes, first) => {
    await rename(notes, `${dir}/../stashed`)
    const away = look(dir, first.seen)
    assert.deepEqual(away.edits, [])
    assert.equal(away.places.has('add-notes'), false)
    await rename(`${dir}/../stashed`, notes)
    await save(`${notes}/tasks.md`, tasksText('1.1', '1.4'), minute(9))
    await save(`${notes}/design.md`, 'As before', minute(9))
    assert.deepEqual(found(look(dir, away.seen)), [[9, 'add-notes 1.4 done']])
  }))

test('knows a document that was away', () =>
  withNotes(async (dir, notes, first) => {
    await rm(`${notes}/design.md`)
    const away = look(dir, first.seen)
    await save(`${notes}/design.md`, 'As before', minute(9))
    assert.deepEqual(found(look(dir, away.seen)), [])
  }))

test('passes over what it may not read, and finds later what was done there', () =>
  withNotes(async (dir, notes, first) => {
    await save(`${notes}/design.md`, 'Another way', minute(2))
    await save(`${notes}/specs/list/spec.md`, '# Spec', minute(1))
    await save(`${notes}/tasks.md`, tasksText('1.1', '1.2'), minute(3))
    await chmod(`${notes}/design.md`, 0o000)
    await chmod(`${notes}/specs`, 0o000)
    const second = look(dir, first.seen)
    await chmod(`${notes}/design.md`, 0o644)
    await chmod(`${notes}/specs`, 0o755)
    const { documents } = second.seen.changes['add-notes'] ?? {}
    assert.deepEqual(
      documents?.['design.md'],
      first.seen.changes['add-notes']?.documents['design.md'],
      'as it was seen last'
    )
    assert.deepEqual(found(second), [[3, 'add-notes 1.2 done']])
    assert.deepEqual(
      second.problems.map((error) => (error as { code?: string }).code),
      ['EACCES', 'EACCES']
    )
    const third = look(dir, second.seen)
    assert.deepEqual(third.problems, [])
    assert.deepEqual(found(third), [
      [1, 'add-notes specs/list/spec.md created'],
      [2, 'add-notes design.md edited'],
    ])
  }))

test('finds an archive later that it could not see at first', () =>
  withNotes(async (dir, notes) => {
    const archive = `${dir}/archive`
    await mkdir(archive)
    await moment()
    const { seen } = look(dir)
    await moment()
    await rename(notes, `${archive}/2026-12-14-add-notes`)
    await moment()
    await chmod(archive, 0o000)
    const closed = look(dir, seen)
    await chmod(archive, 0o755)
    assert.deepEqual([closed.edits, closed.problems.length], [[], 1])
    assert.deepEqual(
      found(look(dir, closed.seen)).map(([, what]) => what),
      ['add-notes 2026-12-14-add-notes archived']
    )
  }))

test('follows no link', () =>
  withNotes(async (dir, notes, first) => {
    await save(`${dir}/../elsewhere/design.md`, 'Not here', minute(1))
    await symlink(`${dir}/../elsewhere`, `${dir}/fix-footer`)
    await symlink(`${dir}/../elsewhere/design.md`, `${notes}/proposal.md`)
    await symlink(`${dir}/../elsewhere`, `${notes}/specs`)
    assert.deepEqual(found(look(dir, first.seen)), [])
  }))

test('finds nothing where there are no changes', () =>
  withWorktree({}, async (root) => {
    const first = look(`${root}/openspec/changes`)
    assert.deepEqual(
      [first.edits, first.seen.changes, [...first.places]],
      [[], {}, []]
    )
  }))
