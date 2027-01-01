import { realpathSync } from 'node:fs'
import { appendFile, mkdir, rm, symlink, writeFile } from 'node:fs/promises'
import { assert, test } from 'orca/testing'
import { withWorktree } from '../testing'
import {
  allSessions,
  entriesOf,
  homeOf,
  rootOf,
  type SessionFile,
  sessionFiles,
} from './files'

const a1 = 'a1a1a1a1-0000-4000-8000-000000000001'

/** Runs `use` with a session's file of a worktree at `<folder>/work_1.é`, whose path has a dash for each odd character. */
const withFile = (
  use: (
    file: { path: string; projects: string; work: string },
    found: () => SessionFile[]
  ) => Promise<void>
) =>
  withWorktree({}, async (home) => {
    const root = realpathSync(home)
    const [work, projects] = [`${root}/work_1.é`, `${root}/claude`]
    const folder = `${projects}/${root.replace(/[^A-Za-z0-9]/g, '-')}-work-1--`
    await mkdir(folder, { recursive: true })
    await mkdir(work)
    await use({ path: `${folder}/${a1}.jsonl`, projects, work }, () =>
      sessionFiles(projects, rootOf(work) ?? '')
    )
  })

test("finds the sessions of a worktree with a long path, of whose folder's name Claude Code writes only the start", () =>
  withWorktree({}, async (home) => {
    const root = realpathSync(home)
    // As Claude Code 2.1.358 names them: 200 characters are whole, and more are cut there.
    const long = `/work/${'a-rather-long-name/'.repeat(12)}app`
    const names = {
      [`/${'x'.repeat(199)}`]: `-${'x'.repeat(199)}`,
      [long]: `${long.replaceAll('/', '-').slice(0, 200)}-bacyxe`,
    }
    for (const [path, name] of Object.entries(names)) {
      await mkdir(`${root}/${name}`)
      await writeFile(`${root}/${name}/${a1}.jsonl`, lineOf('One'))
      assert.deepEqual(
        sessionFiles(root, path).map(({ id }) => id),
        [a1],
        path
      )
      assert.equal(homeOf(`${path}/src`, path), path)
    }
    assert.equal(homeOf(long.replace('/app', '-app'), long), undefined)
  }))

const entry = (content: string, at?: number) => ({
  type: 'user',
  ...(at === undefined ? {} : { timestamp: new Date(at).toISOString() }),
  message: { content },
})
const lineOf = (content: string, at?: number) =>
  `${JSON.stringify(entry(content, at))}\n`

/** What the entries of a file say from `place` on. */
const read = (
  [file]: SessionFile[],
  place = { offset: 0 },
  until = Number.POSITIVE_INFINITY
) =>
  file
    ? [
        ...entriesOf(
          file,
          place,
          ({ timestamp }) => Date.parse(timestamp ?? '') > until
        ),
      ].map(({ message }) => message?.content)
    : undefined

test("finds a worktree's sessions by its path, also through a link", () =>
  withFile(async ({ path, projects, work }, found) => {
    assert.deepEqual(found(), [], 'no file yet')
    await writeFile(path, lineOf('One'))
    await writeFile(path.replace(a1, 'agent-a1a1a1a1'), lineOf('Not this'))
    assert.deepEqual(
      found().map((file) => [file.id, file.path, file.size]),
      [[a1, path, lineOf('One').length]]
    )
    await symlink(work, `${work}-link`)
    assert.equal(rootOf(`${work}-link`), rootOf(work))
    // It goes away right after its folder is listed.
    await symlink(`${path}-gone`, path.replace(/^(.*)a1a1a1a1/, '$1b2b2b2b2'))
    assert.deepEqual(
      found().map(({ id }) => id),
      [a1]
    )
    await rm(path.replace(/^(.*)a1a1a1a1/, '$1b2b2b2b2'))
    assert.equal(rootOf(`${work}-gone`), undefined)
    assert.deepEqual(sessionFiles(projects, `${work}-gone`), [])
    assert.deepEqual([...allSessions(projects)], [a1])
  }))

test('reads on from where it was, and leaves a line that is not complete yet', () =>
  withFile(async ({ path }, found) => {
    const place = { offset: 0 }
    await writeFile(path, `${lineOf('One')}${lineOf('Two')}{"type":"us`)
    assert.deepEqual(read(found(), place), ['One', 'Two'])
    assert.equal(place.offset, `${lineOf('One')}${lineOf('Two')}`.length)
    assert.deepEqual(read(found(), place), [])
    await appendFile(path, `er","message":{"content":"Three"}}\n`)
    assert.deepEqual(read(found(), place), ['Three'])
  }))

test('stops anywhere, and notes each entry that it gave', () =>
  withFile(async ({ path }, found) => {
    await writeFile(
      path,
      ['One', 'Two', 'Three'].map((text) => lineOf(text)).join('')
    )
    const [file] = found()
    if (!file) throw new Error('no file')
    const place = { offset: 0 }
    const entries = entriesOf(file, place, () => false)
    entries.next()
    entries.next()
    assert.deepEqual(read(found(), place), ['Three'])
  }))

test('passes over a line that holds no entry', () =>
  withFile(async ({ path }, found) => {
    await writeFile(path, `not JSON\n\n1\nnull\n${lineOf('One')}`)
    assert.deepEqual(read(found()), ['One'])
  }))

test('reads what is larger than a part of the file', () =>
  withFile(async ({ path }, found) => {
    // Letters of two bytes each, so parts end within one, and a line of its own over several parts.
    const texts = ['é'.repeat(700_001), 'One', 'ü'.repeat(1_600_000), 'Two']
    await writeFile(path, texts.map((text) => lineOf(text)).join(''))
    const place = { offset: 0 }
    const contents = read(found(), place)
    assert.equal(contents?.length, 4)
    assert.equal(
      contents?.every((text, n) => text === texts[n]),
      true
    )
    assert.equal(place.offset, found()[0]?.size)
  }))

test('leaves what is later than the time that it is given, and all after it', () =>
  withFile(async ({ path }, found) => {
    await writeFile(
      path,
      [
        lineOf('One', 1000),
        lineOf('Two'),
        lineOf('Three', 3000),
        lineOf('Four'),
      ].join('')
    )
    const place = { offset: 0 }
    assert.deepEqual(read(found(), place, 2000), ['One', 'Two'])
    assert.deepEqual(read(found(), place, 3000), ['Three', 'Four'])
  }))

test('reads nothing again from a file that got shorter', () =>
  withFile(async ({ path }, found) => {
    const place = { offset: 0 }
    await writeFile(path, `${lineOf('One')}${lineOf('Two')}`)
    read(found(), place)
    await writeFile(path, lineOf('One'))
    assert.deepEqual(read(found(), place), [])
    await appendFile(path, lineOf('Three'))
    assert.deepEqual(read(found(), place), ['Three'])
  }))
