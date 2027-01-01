import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, realpathSync } from 'node:fs'
import {
  chmod,
  mkdir,
  readFile,
  rename,
  rm,
  symlink,
  utimes,
  writeFile,
} from 'node:fs/promises'
import { env, execPath } from 'node:process'
import { mock } from 'node:test'
import { fileURLToPath } from 'node:url'
import { assert, test } from 'orca/testing'
import {
  bash,
  command,
  ends,
  inFolder,
  logLines,
  minute,
  moment,
  runs,
  save,
  sent,
  sessionFile,
  sessionStart,
  taskEnds,
  tasksText,
  typed,
  withWorktree,
  writeEntries,
} from '../testing'
import { type Bookmark, newBookmark, openBookmark, storable } from './bookmark'
import { pass } from './pass'
import { BEHIND, type Entry } from './session'

/** The whole ids of two sessions. */
const a1 = 'a1a1a1a1-0000-4000-8000-000000000001'
const b2 = 'b2b2b2b2-0000-4000-8000-000000000002'

/** The real time, in the minutes of the made-up sessions: a session's file is made now, and what is older is a copy. */
const clock = (): number => (Date.now() - sessionStart) / 60_000

/** For a project where logging was turned on right before that minute, as the time of a file that is made then can be behind. */
const turnedOnBefore = (at: number): Bookmark =>
  newBookmark(minute(at) - BEHIND)

/**
 * A project where logging was just turned on: a Git repository with the changes "add-notes" and "fix-footer", and Claude
 * Code's folder beside it. The bookmark takes the way through the storage between any two passes, and before the lines of
 * one are written.
 */
type Project = {
  root: string
  changes: string
  projects: string
  /** When it was turned on, in the minutes of the made-up sessions. */
  start: number
  /** The file of a session. */
  fileOf: (session: string) => string
  writes: (session: string, ...entries: Entry[][]) => Promise<void>
  /** Has the tasks with these numbers ticked in a change, by a save at that minute. */
  tick: (at: number, change: string, ...ticked: string[]) => Promise<void>
  /** Reads on, writes the lines unless it `stops` before that, and returns the problems. */
  pass: (stops?: 'stops') => string[]
  bookmark: () => Bookmark
  /** Goes back to an earlier bookmark. */
  restore: (bookmark: Bookmark) => void
  /** The lines of a change's log (see `logLines`). */
  log: (change: string, path?: string) => Promise<string[]>
  git: (...args: string[]) => string
}

const withProject = (use: (project: Project) => Promise<void>) =>
  withWorktree({}, async (home) => {
    const root = `${realpathSync(home)}/work`
    const changes = `${root}/openspec/changes`
    const projects = `${realpathSync(home)}/claude`
    await mkdir(projects)
    const git: Project['git'] = (...args) =>
      execFileSync('git', args, { cwd: root, encoding: 'utf8' })
    await save(`${changes}/add-notes/tasks.md`, tasksText(), minute(0))
    await save(`${changes}/fix-footer/tasks.md`, tasksText(), minute(0))
    git('init', '--quiet')
    git('config', 'user.name', 'Somebody')
    git('config', 'user.email', 'somebody@example.com')
    git('config', 'commit.gpgsign', 'false')
    git('add', '.')
    git('commit', '--quiet', '--message', 'Before')
    const start = clock()
    let stored = turnedOnBefore(start)
    const project: Project = {
      root,
      changes,
      projects,
      start,
      git,
      fileOf: (session) => sessionFile(projects, root, session),
      writes: (session, ...entries) =>
        writeEntries(project.fileOf(session), ...entries),
      tick: (at, change, ...ticked) =>
        save(`${changes}/${change}/tasks.md`, tasksText(...ticked), minute(at)),
      pass: (stops) => {
        const bookmark = openBookmark(stored, projects, Date.now())
        const store = () => {
          stored = JSON.parse(JSON.stringify(storable(bookmark)))
        }
        const { problems, write } = pass(bookmark, root, projects)
        store()
        if (stops) return problems
        const written = write()
        store()
        return [...problems, ...written.problems]
      },
      bookmark: () => stored,
      restore: (bookmark) => {
        stored = bookmark
      },
      log: (change, path = `${changes}/${change}/timing.jsonl`) =>
        logLines(path),
    }
    // The first look only notes what is there.
    project.pass()
    await use(project)
  })

const applies = (at: number, change: string) =>
  command(at, 'openspec-apply-change', change)

test('[YJTxBbrX7zAsljmGnwioNM] logs the rest of a turn in whose middle the plugin stopped', () =>
  withProject(async ({ start, writes, tick, pass, log }) => {
    await writes(
      a1,
      applies(start, 'add-notes'),
      bash(start + 1, start + 4, 'node finish.mjs')
    )
    await tick(start + 3, 'add-notes', '1.1')
    pass()
    const before = ['a1 prompt +0', 'a1 phase apply +0', 'a1 task 1.1 +4']
    assert.deepEqual(await log('add-notes'), before)
    await writes(a1, ends(start + 7))
    pass()
    assert.deepEqual(await log('add-notes'), [...before, 'a1 stop +3'])
  }))

test('writes each line once when the plugin stopped right before it wrote it, or before it noted that', () =>
  withProject(async ({ start, writes, tick, pass, log, bookmark, restore }) => {
    await writes(
      a1,
      applies(start, 'add-notes'),
      bash(start + 1, start + 4, 'node finish.mjs')
    )
    await tick(start + 3, 'add-notes', '1.1')
    pass('stops')
    assert.deepEqual(await log('add-notes'), [])
    const before = bookmark()
    // Nobody could tell the first tick's time any more.
    await writes(a1, bash(start + 5, start + 7, 'node finish.mjs'))
    await tick(start + 6, 'add-notes', '1.1', '1.2')
    const lines = [
      'a1 prompt +0',
      'a1 phase apply +0',
      'a1 task 1.1 +4',
      'a1 task 1.2 +3',
    ]
    pass()
    assert.deepEqual(await log('add-notes'), lines)
    restore(before)
    pass()
    assert.deepEqual(await log('add-notes'), lines)
  }))

test('[j2ltyRYy6NHfkKh3xUvnmc] brings no line back that the person discarded', () =>
  withProject(async ({ start, writes, pass, log, git, changes }) => {
    const turn = (at: number, text: string) => [
      ...typed(at, text),
      ...ends(at + 2),
    ]
    await writes(a1, applies(start, 'add-notes'), ends(start + 5))
    pass()
    const kept = await log('add-notes')
    git('add', '.')
    git('commit', '--quiet', '--message', 'One turn')
    await writes(a1, turn(start + 10, 'And this'))
    pass()
    assert.equal((await log('add-notes')).length, kept.length + 2)
    git('checkout', '--', `${changes}/add-notes/timing.jsonl`)
    await writes(a1, turn(start + 20, 'And that'))
    pass()
    assert.deepEqual(await log('add-notes'), [
      ...kept,
      'a1 prompt +0',
      'a1 stop +2',
    ])
    const text = await readFile(`${changes}/add-notes/timing.jsonl`, 'utf8')
    const last = JSON.parse(text.trim().split('\n').at(-1) ?? '')
    assert.equal(last.t, new Date(minute(start + 22)).toISOString())
  }))

test('[bPlEMt1rs6CGd4DxiQJcHe] leaves a line that comes after the commit to the next one', () =>
  withProject(async ({ start, writes, tick, pass, git }) => {
    const path = 'openspec/changes/add-notes/timing.jsonl'
    await writes(a1, sent(start, '/openspec-apply-change add-notes'))
    pass()
    await tick(start + 2, 'add-notes', '1.1')
    git('add', '.')
    git('commit', '--quiet', '--message', 'Do the first part')
    assert.equal(git('status', '--porcelain'), '')
    await writes(
      a1,
      bash(
        start + 1,
        start + 3,
        "sed -i '' s/a/b/ tasks.md && git commit -am 'Do it'"
      )
    )
    pass()
    assert.equal(git('status', '--porcelain'), ` M ${path}\n`)
    git('commit', '--quiet', '--all', '--message', 'Do the next part')
    assert.equal(git('status', '--porcelain'), '')
    assert.equal(git('show', `HEAD:${path}`).includes('"id":"1.1"'), true)
  }))

/** Moves a change to the archive, as at that moment, and returns its new folder. */
async function archive(changes: string, change: string): Promise<string> {
  await mkdir(`${changes}/archive`, { recursive: true })
  const folder = `archive/2026-12-14-${change}`
  await rename(`${changes}/${change}`, `${changes}/${folder}`)
  await moment()
  return folder
}

test('[18vQYMvIg781BRhFACG941] ends the log with the archive, also when it is committed after that', () =>
  withProject(async ({ writes, pass, log, git, changes }) => {
    const began = clock()
    await writes(a1, applies(began, 'add-notes'))
    pass()
    const folder = await archive(changes, 'add-notes')
    await writes(a1, bash(began, clock(), 'openspec archive add-notes --yes'))
    pass()
    const path = `${changes}/${folder}/timing.jsonl`
    const events = async () =>
      (await log('', path)).map((line) => line.split(' ')[1])
    assert.deepEqual(await events(), ['prompt', 'phase', 'archived'])
    const committing = clock()
    git('add', '.')
    git('commit', '--quiet', '--message', 'Archive it')
    await writes(
      a1,
      bash(committing, clock(), "git commit -am 'Archive it'"),
      ends(clock())
    )
    pass()
    assert.deepEqual(await events(), ['prompt', 'phase', 'archived'])
    assert.equal(git('status', '--porcelain'), '')
  }))

test('logs an archive from right before its command began, as the time of its move can be behind', () =>
  withProject(async ({ writes, pass, log, changes }) => {
    const folder = `${changes}/${await archive(changes, 'add-notes')}`
    const times = [
      lstatSync(folder).ctimeMs,
      lstatSync(`${changes}/archive`).mtimeMs,
    ]
    const began = (Math.min(...times) + 8 - sessionStart) / 60_000
    await writes(
      a1,
      typed(began, 'Archive it'),
      bash(began, clock(), 'openspec archive add-notes --yes')
    )
    pass()
    const lines = await log('', `${folder}/timing.jsonl`)
    assert.deepEqual(
      lines.map((line) => line.split(' ')[1]),
      ['prompt', 'archived']
    )
  }))

test('[q0qG6kN5Wrfvw6Gz5feUaa] writes nothing to an archive that its own command committed', () =>
  withProject(async ({ writes, pass, git, changes }) => {
    const began = clock()
    await writes(a1, applies(began, 'add-notes'))
    pass()
    await archive(changes, 'add-notes')
    git('add', '.')
    git('commit', '--quiet', '--message', 'Archive it')
    await writes(
      a1,
      bash(
        began,
        clock(),
        "openspec archive add-notes --yes && git commit -am 'Archive it'"
      ),
      ends(clock())
    )
    pass()
    assert.equal(git('status', '--porcelain'), '')
    const log = git(
      'show',
      'HEAD:openspec/changes/archive/2026-12-14-add-notes/timing.jsonl'
    )
    assert.equal(log.trim().split('\n').length, 2)
  }))

const hookPath = fileURLToPath(
  new URL('../../claude-plugin/hooks/openspec-timing.mjs', import.meta.url)
)

/** Runs the timing hook for what happens in a session, as Claude Code does. */
function hook(
  { root, fileOf }: Project,
  session: string,
  event: { hook_event_name: string } & Record<string, unknown>
): void {
  const input = {
    session_id: session,
    transcript_path: fileOf(session),
    cwd: root,
    ...event,
  }
  execFileSync(execPath, [hookPath, '--plugin'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...env, CLAUDE_PROJECT_DIR: root },
    input: JSON.stringify(input),
  })
}

/** A command, which `make` does the work of, in a session where the timing hook runs. */
async function callsWithHook(
  project: Project,
  session: string,
  { work, make }: { work: string; make: () => Promise<unknown> }
): Promise<void> {
  const { writes } = project
  const began = clock()
  await make()
  const call = bash(began, clock(), work)
  await writes(session, call.slice(0, -1))
  hook(project, session, {
    hook_event_name: 'PostToolUse',
    tool_name: 'Bash',
    tool_input: { command: work },
    tool_use_id: call.find(({ toolUseId }) => toolUseId)?.toolUseId,
  })
  await writes(session, call.slice(-1))
}

/** The start of a turn that ticks task 1.1 of a change, in a session where the timing hook runs. */
async function ticksWithHook(
  project: Project,
  session: string,
  change = 'add-notes'
): Promise<void> {
  hook(project, session, {
    hook_event_name: 'UserPromptSubmit',
    prompt: `/openspec-apply-change ${change}`,
  })
  await project.writes(session, applies(clock(), change))
  const work = `sed -i '' s/a/b/ openspec/changes/${change}/tasks.md`
  await callsWithHook(project, session, {
    work,
    make: () => project.tick(clock(), change, '1.1'),
  })
}

/** Runs `use` as if two seconds had passed: what just happened waits for the next pass where the hook may still run. */
function later<T>(use: () => T): T {
  mock.timers.enable({ apis: ['Date'], now: Date.now() + 2000 })
  try {
    return use()
  } finally {
    mock.timers.reset()
  }
}

const beside = ({ root }: Project, change = 'add-notes') =>
  `${root}/openspec/.local/timing/plugin/${change}.jsonl`

test('[L7ONZyqxTvH4UtlKoN9mjO] leaves the log to the timing hook, and writes its own lines beside it', () =>
  withProject(async (project) => {
    const { changes, pass, log, git } = project
    await ticksWithHook(project, a1)
    const path = `${changes}/add-notes/timing.jsonl`
    const text = await readFile(path, 'utf8')
    assert.equal(text.split('"id":"1.1"').length, 2, 'the hook has the tick')
    assert.deepEqual(later(pass), [])
    assert.equal(await readFile(path, 'utf8'), text)
    const own = await log('', beside(project))
    assert.deepEqual(
      own.map((line) => line.replace(/ \+.*/, '')),
      ['a1 prompt', 'a1 phase apply', 'a1 task 1.1']
    )
    assert.equal(git('status', '--porcelain').includes('.local'), false)
  }))

test('[L7ONZyqxTvH4UtlKoN9mjO] does so for a turn that ends with an archive, after which the hook forgets the session', () =>
  withProject(async (project) => {
    const { changes, writes, tick, pass, log } = project
    // The turn works on two changes, and archives the second.
    await ticksWithHook(project, a1, 'fix-footer')
    const edit = "sed -i '' s/a/b/ openspec/changes/add-notes/tasks.md"
    await callsWithHook(project, a1, {
      work: edit,
      make: () => tick(clock(), 'add-notes', '1.2'),
    })
    let folder = ''
    await callsWithHook(project, a1, {
      work: 'openspec archive add-notes --yes',
      make: async () => {
        folder = await archive(changes, 'add-notes')
      },
    })
    await writes(a1, ends(clock()))
    hook(project, a1, { hook_event_name: 'Stop' })
    const logs = async () => [
      await log('fix-footer'),
      await log('', `${changes}/${folder}/timing.jsonl`),
    ]
    const before = await logs()
    assert.deepEqual(
      before.map((lines) => lines.length),
      [4, 3],
      'the hook has all of the turn'
    )
    later(pass)
    assert.deepEqual(await logs(), before)
    const own = async (change: string) =>
      (await log('', beside(project, change))).map((line) =>
        line.replace(/ \+.*/, '')
      )
    assert.deepEqual(
      [await own('fix-footer'), await own('add-notes')],
      [
        ['a1 prompt', 'a1 phase apply', 'a1 task 1.1', 'a1 stop'],
        ['a1 prompt', 'a1 task 1.2', 'a1 archived'],
      ]
    )
  }))

test('[nlcH04De5iTY0mNbm6Riau] logs a new session in the log of the timing hook, once that is gone', () =>
  withProject(async (project) => {
    const { writes, pass, log } = project
    await ticksWithHook(project, a1)
    await writes(a1, ends(clock()))
    hook(project, a1, { hook_event_name: 'Stop' })
    later(pass)
    const before = await log('add-notes')
    assert.equal(before.at(-1)?.startsWith('a1 stop'), true)
    const start = clock()
    await writes(b2, applies(start, 'add-notes'), ends(start))
    later(pass)
    assert.deepEqual(await log('add-notes'), [
      ...before,
      'b2 prompt +0',
      'b2 phase apply +0',
      'b2 stop +0',
    ])
  }))

test('keeps a turn of the timing hook out of the log up to its end', () =>
  withProject(async (project) => {
    const { root, writes, pass, log } = project
    await ticksWithHook(project, a1)
    later(pass)
    const before = await log('add-notes')
    // As the hook forgets a session whose turn no log took the end of.
    await writeFile(`${root}/openspec/.local/timing/state.json`, '{}')
    await writes(a1, ends(clock()))
    later(pass)
    assert.deepEqual(await log('add-notes'), before)
    const own = await log('', beside(project))
    assert.equal(own.at(-1)?.startsWith('a1 stop'), true)
  }))

test('waits a moment where the timing hook may still run for what just happened', () =>
  withProject(async (project) => {
    const { root, writes, pass, log } = project
    await mkdir(`${root}/openspec/.local/timing`, { recursive: true })
    const state = `${root}/openspec/.local/timing/state.json`
    await writeFile(state, '{}')
    await writes(a1, applies(clock(), 'add-notes'))
    pass()
    assert.deepEqual(await log('add-notes'), [])
    // The hook is done now.
    await writeFile(state, JSON.stringify({ seen: { a1a1a1a1: Date.now() } }))
    later(pass)
    assert.deepEqual(await log('add-notes'), [])
    assert.equal((await log('', beside(project))).length, 2)
  }))

test('does nothing while it cannot tell what the timing hook logs', () =>
  withProject(async (project) => {
    const { root, writes, pass, log } = project
    await writes(a1, applies(clock(), 'add-notes'))
    await mkdir(`${root}/openspec/.local/timing`, { recursive: true })
    const state = `${root}/openspec/.local/timing/state.json`
    await writeFile(state, '{"seen":{"a1a1')
    assert.throws(() => later(pass), /can't read the timing hook's state/)
    await writeFile(state, '{}')
    later(pass)
    assert.equal((await log('add-notes')).length, 2)
  }))

test("logs by itself where the timing hook's state stays damaged, as the hook then logs nothing", () =>
  withProject(async ({ root, writes, pass, log }) => {
    await writes(a1, applies(clock(), 'add-notes'))
    const state = `${root}/openspec/.local/timing/state.json`
    // Also where the clock was set back after that.
    for (const ago of [60_000, -60_000]) {
      await save(state, '{"seen":{"a1a1', Date.now() - ago)
      assert.deepEqual(pass(), [])
      assert.equal((await log('add-notes')).length, 2)
    }
  }))

test("[uHWAtpeUQbtJaZYYYKs0Jf] changes no log while Claude Code's folder can't be opened", () =>
  withProject(async ({ start, projects, writes, tick, pass, log }) => {
    await writes(a1, applies(start, 'add-notes'))
    pass()
    const before = await log('add-notes')
    await tick(start + 2, 'add-notes', '1.1')
    await writes(a1, bash(start + 1, start + 3, 'node finish.mjs'))
    await chmod(projects, 0o000)
    try {
      assert.throws(pass, /EACCES/)
      assert.deepEqual(await log('add-notes'), before)
    } finally {
      await chmod(projects, 0o755)
    }
    pass()
    assert.deepEqual(await log('add-notes'), [...before, 'a1 task 1.1 +3'])
  }))

test("goes on without a session's file that can't be opened", () =>
  withProject(async ({ start, fileOf, writes, pass, log }) => {
    await writes(a1, applies(start, 'add-notes'))
    await writes(b2, applies(start, 'fix-footer'))
    await chmod(fileOf(a1), 0o000)
    const problems = pass()
    assert.equal(problems.length, 1)
    assert.equal(problems[0]?.includes('EACCES'), true)
    assert.equal((await log('fix-footer')).length, 2)
    await chmod(fileOf(a1), 0o644)
    assert.deepEqual(pass(), [])
    assert.equal((await log('add-notes')).length, 2)
  }))

test('keeps two worktrees apart that have one folder for their sessions', () =>
  withWorktree({}, async (home) => {
    const projects = `${realpathSync(home)}/claude`
    await mkdir(projects)
    const [one, other] = ['/app/v2', '/app-v2'].map(
      (path) => `${realpathSync(home)}${path}`
    ) as [string, string]
    const tick = (root: string, at: number, ...ticked: string[]) =>
      save(
        `${root}/openspec/changes/add-notes/tasks.md`,
        tasksText(...ticked),
        minute(at)
      )
    await tick(one, 0)
    await tick(other, 0)
    const start = clock()
    const bookmark = turnedOnBefore(start)
    const passes = () => {
      for (const root of [one, other, one])
        pass(bookmark, root, projects).write()
    }
    passes()
    const file = sessionFile(projects, other, a1)
    assert.equal(file, sessionFile(projects, one, a1))
    const call = bash(start + 1, start + 4, 'node finish.mjs')
    const begins = [...applies(start, 'add-notes'), ...call.slice(0, -1)]
    await writeEntries(file, inFolder(other, begins))
    passes()
    await tick(one, start + 2, '1.1')
    await tick(other, start + 3, '1.2')
    await writeEntries(file, inFolder(other, call.slice(-1)))
    passes()
    // It goes to the other one for a while.
    await writeEntries(file, inFolder(one, bash(start + 5, start + 6, 'ls')))
    await writeEntries(file, inFolder(other, ends(start + 8)))
    passes()
    const log = (root: string) =>
      logLines(`${root}/openspec/changes/add-notes/timing.jsonl`)
    assert.deepEqual(await log(one), [])
    assert.deepEqual(await log(other), [
      'a1 prompt +0',
      'a1 phase apply +0',
      'a1 task 1.2 +4',
      'a1 stop +4',
    ])
  }))

test("keeps the lines for a log that can't be written to for a while", () =>
  withProject(async ({ start, changes, writes, pass, log }) => {
    const path = `${changes}/add-notes/timing.jsonl`
    await writes(a1, applies(start, 'add-notes'))
    pass()
    const before = await log('add-notes')
    await chmod(path, 0o444)
    await writes(a1, ends(start + 2))
    const problems = pass()
    assert.equal(problems.length, 1)
    assert.equal(problems[0]?.includes('EACCES'), true)
    await writes(a1, typed(start + 5, 'Go on'))
    await writes(b2, applies(start + 5, 'fix-footer'))
    assert.deepEqual(pass(), problems)
    assert.equal((await log('fix-footer')).length, 2)
    await writes(a1, ends(start + 6))
    await chmod(path, 0o644)
    assert.deepEqual(pass(), [])
    const all = [...before, 'a1 stop +2', 'a1 prompt +0', 'a1 stop +1']
    assert.deepEqual(await log('add-notes'), all)
    pass()
    assert.deepEqual(await log('add-notes'), all, 'each once')
  }))

test('puts such lines ahead of the archive, if that comes meanwhile', () =>
  withProject(async ({ changes, writes, pass, log }) => {
    const began = clock()
    await writes(a1, applies(began, 'add-notes'))
    await save(`${changes}/add-notes/timing.jsonl`, '', minute(began))
    await chmod(`${changes}/add-notes/timing.jsonl`, 0o444)
    assert.equal(pass().length, 1)
    const folder = await archive(changes, 'add-notes')
    await chmod(`${changes}/${folder}/timing.jsonl`, 0o644)
    await writes(a1, bash(began, clock(), 'openspec archive add-notes --yes'))
    assert.deepEqual(pass(), [])
    const lines = await log('', `${changes}/${folder}/timing.jsonl`)
    assert.deepEqual(
      lines.map((line) => line.split(' ')[1]),
      ['prompt', 'phase', 'archived']
    )
  }))

test('keeps no more of such lines than the storage has room for, and the latest', () =>
  withProject(async ({ start, changes, writes, pass, log }) => {
    const names = ['add-notes', 'fix-footer']
    const logs = names.map((name) => `${changes}/${name}/timing.jsonl`)
    for (const path of logs) {
      await save(path, '', minute(start))
      await chmod(path, 0o444)
    }
    // Two lines each.
    const turns = (at: number, count: number) =>
      Array.from({ length: count }, () => [
        ...typed(at, 'Go on'),
        ...ends(at),
      ]).flat()
    await writes(a1, applies(start, 'add-notes'), ends(start))
    await writes(a1, turns(start + 1, 80))
    await writes(b2, applies(start + 2, 'fix-footer'), ends(start + 2))
    await writes(b2, turns(start + 3, 60))
    assert.equal(pass().length, 2)
    for (const path of logs) await chmod(path, 0o644)
    assert.deepEqual(pass(), [])
    const [older, newer] = await Promise.all(names.map((name) => log(name)))
    assert.equal(newer?.length, 123)
    assert.equal(older?.length, 77)
  }))

test("keeps a tick for a session whose file can't be read for a while", () =>
  withProject(async ({ writes, fileOf, tick, pass, log }) => {
    const began = clock()
    await writes(a1, applies(began, 'add-notes'), ends(began))
    pass()
    const before = await log('add-notes')
    await writes(
      a1,
      typed(began, 'Go on'),
      bash(began, clock(), 'node finish.mjs')
    )
    await tick(began, 'add-notes', '1.1')
    await chmod(fileOf(a1), 0o000)
    assert.equal(later(pass).length, 1)
    await chmod(fileOf(a1), 0o644)
    assert.deepEqual(later(pass), [])
    assert.deepEqual(await log('add-notes'), [
      ...before,
      'a1 prompt +0',
      'a1 task 1.1 +0',
    ])
  }))

test("goes on where a file of a change can't be read", () =>
  withProject(async ({ start, changes, writes, tick, pass, log }) => {
    await save(`${changes}/fix-footer/design.md`, 'Two rows', minute(start))
    await chmod(`${changes}/fix-footer/design.md`, 0o000)
    await writes(
      a1,
      applies(start, 'add-notes'),
      bash(start + 1, start + 3, 'node finish.mjs')
    )
    await tick(start + 2, 'add-notes', '1.1')
    const problems = pass()
    assert.equal(problems.length, 1)
    assert.equal(problems[0]?.includes('EACCES'), true)
    assert.equal((await log('add-notes')).at(-1), 'a1 task 1.1 +3')
  }))

test('neither reads nor writes where the openspec folder is a link', () =>
  withProject(async ({ root, start, changes, writes, pass, bookmark }) => {
    await rename(`${root}/openspec`, `${root}/../elsewhere`)
    await symlink(`${root}/../elsewhere`, `${root}/openspec`)
    const before = bookmark()
    await writes(a1, applies(start, 'add-notes'))
    assert.throws(pass, /openspec is a link/)
    assert.equal(existsSync(`${changes}/add-notes/timing.jsonl`), false)
    assert.deepEqual(bookmark(), before)
  }))

test("writes through no link in a log's place", () =>
  withProject(async ({ root, start, changes, writes, pass, log }) => {
    const outside = `${root}/../outside.txt`
    await writeFile(outside, 'As before')
    await symlink(outside, `${changes}/add-notes/timing.jsonl`)
    await writes(a1, applies(start, 'add-notes'))
    await writes(b2, applies(start, 'fix-footer'))
    const problems = pass()
    assert.equal(await readFile(outside, 'utf8'), 'As before')
    assert.equal(problems.length, 1)
    assert.equal(problems[0]?.endsWith('is no regular file'), true)
    assert.equal((await log('fix-footer')).length, 2)
  }))

test("goes on with the other logs where an archived change's is a link", () =>
  withProject(async ({ root, changes, writes, pass, log }) => {
    // Where the hook has been, that log is asked for the archive.
    await save(`${root}/openspec/.local/timing/state.json`, '{}', Date.now())
    await writeFile(`${root}/../outside.txt`, 'As before')
    await symlink(`${root}/../outside.txt`, `${changes}/add-notes/timing.jsonl`)
    const began = clock()
    await writes(a1, applies(began, 'add-notes'))
    await writes(b2, applies(began, 'fix-footer'))
    await archive(changes, 'add-notes')
    await writes(a1, bash(began, clock(), 'openspec archive add-notes --yes'))
    const problems = later(pass)
    assert.equal(problems.length, 1)
    assert.equal(problems[0]?.endsWith('is no regular file'), true)
    assert.equal((await log('fix-footer')).length, 2)
  }))

test("neither reads nor writes through a link in the place of the timing hook's folder", () =>
  withProject(async ({ root, start, writes, pass, log }) => {
    const outside = `${root}/../outside`
    // As the hook has it for a turn that it logs.
    const state = { seen: { [a1.slice(0, 8)]: minute(start) } }
    await mkdir(`${outside}/timing`, { recursive: true })
    await writeFile(`${outside}/timing/state.json`, JSON.stringify(state))
    await symlink(outside, `${root}/openspec/.local`)
    await writes(a1, applies(start, 'add-notes'))
    assert.throws(() => later(pass), /\.local is no folder/)
    assert.equal(existsSync(`${outside}/timing/plugin`), false)
    assert.deepEqual(await log('add-notes'), [])
  }))

test("reads no link in the place of the timing hook's state", () =>
  withProject(async ({ root, start, writes, pass, log }) => {
    await mkdir(`${root}/openspec/.local/timing`, { recursive: true })
    await writeFile(`${root}/../outside.json`, '{}')
    await symlink(
      `${root}/../outside.json`,
      `${root}/openspec/.local/timing/state.json`
    )
    await writes(a1, applies(start, 'add-notes'))
    assert.throws(() => later(pass), /state\.json is no regular file/)
    assert.deepEqual(await log('add-notes'), [])
  }))

test('writes nothing for a change that is away, and makes no folder for it', () =>
  withProject(async ({ root, start, changes, writes, pass, log }) => {
    await writes(a1, applies(start, 'add-notes'))
    pass()
    const before = await log('add-notes')
    await rename(`${changes}/add-notes`, `${root}/away`)
    await writes(a1, ends(start + 1))
    assert.deepEqual(pass(), [])
    assert.deepEqual(await log('add-notes'), [])
    await rename(`${root}/away`, `${changes}/add-notes`)
    await writes(a1, typed(start + 5, 'Go on'), ends(start + 7))
    pass()
    assert.deepEqual(await log('add-notes'), [
      ...before,
      'a1 prompt +0',
      'a1 stop +2',
    ])
  }))

test('adds nothing after an archive, not even what another session did before it', () =>
  withProject(async ({ writes, pass, log, changes }) => {
    const began = clock()
    await writes(a1, applies(began, 'add-notes'))
    await writes(b2, applies(began, 'add-notes'))
    pass()
    const ending = ends(clock())
    const folder = await archive(changes, 'add-notes')
    await writes(a1, bash(began, clock(), 'openspec archive add-notes --yes'))
    pass()
    const lines = await log('', `${changes}/${folder}/timing.jsonl`)
    assert.equal(lines.at(-1)?.startsWith('a1 archived'), true)
    await writes(b2, ending)
    pass()
    assert.deepEqual(await log('', `${changes}/${folder}/timing.jsonl`), lines)
  }))

test("counts nothing that is older than the session's file, as it is copied", () =>
  withProject(async ({ start, writes, pass, log, restore }) => {
    restore(newBookmark(minute(start - 60)))
    await writes(
      a1,
      applies(start - 30, 'add-notes'),
      ends(start - 20),
      typed(start + 1, 'Go on'),
      ends(start + 3)
    )
    pass()
    assert.deepEqual(await log('add-notes'), ['a1 prompt +0', 'a1 stop +2'])
  }))

test('counts a first turn whose prompt is older than the file, as a hook of the person ran before that was made', () =>
  withProject(async ({ writes, pass, log, restore }) => {
    restore(newBookmark(minute(clock() - 60)))
    const second = 1 / 60
    await writes(a1, applies(clock() - 5 * second, 'add-notes'))
    pass()
    assert.deepEqual(await log('add-notes'), [], 'it may still be a copy')
    await writes(a1, bash(clock(), clock(), 'ls'))
    pass()
    const events = async () =>
      (await log('add-notes')).map((line) => line.replace(/ \+.*/, ''))
    assert.deepEqual(await events(), ['a1 prompt', 'a1 phase apply'])
    await writes(a1, ends(clock()))
    pass()
    assert.deepEqual(await events(), ['a1 prompt', 'a1 phase apply', 'a1 stop'])
    // A copy that was made seconds after its last turn began, whose own first prompt came ahead of the file too.
    const began = clock() - 20 * second
    await writes(
      b2,
      applies(began, 'fix-footer'),
      ends(began + 10 * second),
      typed(clock() - 5 * second, 'Another way')
    )
    await moment()
    await writes(b2, ends(clock()))
    pass()
    const lines = await log('fix-footer')
    assert.deepEqual(
      lines.map((line) => line.replace(/ \+.*/, '')),
      ['b2 prompt', 'b2 stop']
    )
  }))

test('reads no session that did nothing since the person turned it on', () =>
  withProject(async ({ start, fileOf, writes, pass, bookmark }) => {
    await writes(a1, applies(start - 30, 'add-notes'), ends(start - 20))
    const then = new Date(minute(start - 20))
    await utimes(fileOf(a1), then, then)
    // One that can't be opened would be a problem.
    await chmod(fileOf(a1), 0o000)
    assert.deepEqual(pass(), [])
    assert.deepEqual(bookmark().sessions, {})
  }))

test('says when there is something to store', () =>
  withProject(async (project) => {
    const { root, changes, projects, start, writes, tick, bookmark } = project
    /** Before it writes lines, after that, both or never. */
    const news = (): string => {
      const { isNews, write } = pass(state, root, projects)
      const steps = { before: isNews, after: write().isNews }
      return Object.entries(steps)
        .flatMap(([step, isIts]) => (isIts ? step : []))
        .join(' and ')
    }
    const state = bookmark()
    assert.equal(news(), '', 'nothing new')
    await writes(a1, typed(start, 'Hello'))
    assert.equal(news(), '', 'a turn under way that made no line')
    await tick(start + 1, 'add-notes', '1.1')
    assert.equal(news(), 'before', 'an edit that waits')
    assert.equal(news(), '')
    await writes(a1, ends(start + 2))
    assert.equal(news(), 'before', 'a turn that ended')
    await writes(a1, applies(start + 3, 'add-notes'))
    assert.equal(news(), 'before and after', 'lines')
    assert.equal(news(), '')
    await chmod(`${changes}/add-notes/timing.jsonl`, 0o444)
    await writes(a1, ends(start + 4))
    assert.equal(news(), 'before', 'lines that no log takes')
    assert.equal(news(), '', 'nor does it now')
    await chmod(`${changes}/add-notes/timing.jsonl`, 0o644)
    assert.equal(news(), 'after', 'now it does')
    assert.equal(news(), '')
    await tick(clock(), 'add-notes', '1.1', '1.2')
    assert.equal(news(), 'before', 'an edit that somebody may still tell of')
    assert.equal(later(news), 'before', 'nobody did')
    assert.equal(later(news), '')
  }))

test('logs what a subagent did in the background, though its session wrote nothing', () =>
  withProject(async ({ writes, pass, log, changes }) => {
    const began = clock()
    await writes(
      a1,
      applies(began, 'add-notes'),
      runs(began, clock(), {
        name: 'Agent',
        input: { prompt: 'Do all of it' },
        result: { status: 'async_launched', agentId: 'a9' },
      }),
      ends(clock())
    )
    pass()
    const before = await log('add-notes')
    await save(`${changes}/add-notes/tasks.md`, tasksText('1.4'), Date.now())
    pass()
    assert.deepEqual(await log('add-notes'), [...before, 'a1 task 1.4 +0'])
    await writes(a1, taskEnds(clock(), 'a9'))
    await rm(`${changes}/add-notes/tasks.md`)
    assert.deepEqual(pass(), [])
  }))
