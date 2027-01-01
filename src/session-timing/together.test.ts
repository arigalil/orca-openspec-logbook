import { assert, test } from 'orca/testing'
import {
  bash,
  command,
  ends,
  interrupted,
  launches,
  leavesQueue,
  minute,
  ranAsSubagent,
  runs,
  save,
  started,
  taskEnds,
  tasksText,
  turnedDown,
  typed,
  withWorktree,
} from '../testing'
import { look } from './look'
import { type Entry, type Line, newSession } from './session'
import { readTogether } from './together'

/** Two changes with four tasks each, and the sessions that work there. */
type Worktree = {
  /** Has the change's tasks with these numbers ticked, by a save at that minute. */
  tick: (at: number, change: string, ...ticked: string[]) => Promise<void>
  /** Reads on: what each session's file gained, by the session's id, and what was saved meanwhile. */
  pass: (at: number, gained?: Record<string, readonly Entry[]>) => void
  /** The lines of a change's log about tasks, as "a1 1.1 at 3 +2": the session, the minute and those of work. */
  ticks: (change: string) => string[]
}

const withSessions = (use: (worktree: Worktree) => Promise<void>) =>
  withWorktree({}, async (root) => {
    const dir = `${root}/openspec/changes`
    const tick: Worktree['tick'] = (at, change, ...ticked) =>
      save(`${dir}/${change}/tasks.md`, tasksText(...ticked), minute(at))
    await tick(0, 'add-notes')
    await tick(0, 'fix-footer')
    let { seen } = look(dir)
    const logs: Record<string, Line[]> = {}
    let sessions = ['a1', 'b2'].map((id) =>
      newSession(id, minute(0), minute(0))
    )
    let waiting: ReturnType<typeof readTogether> = []
    await use({
      tick,
      pass: (at, gained = {}) => {
        const found = look(dir, seen)
        seen = JSON.parse(JSON.stringify(found.seen))
        waiting = readTogether({
          gained: sessions.map((session) => ({
            session,
            entries: gained[session.id] ?? [],
            log: (change, line) => {
              logs[change] = [...(logs[change] ?? []), line]
            },
          })),
          edits: [...waiting, ...found.edits],
          places: found.places,
          now: minute(at),
          roots: ['/w'],
          isCommand: () => true,
          unread: new Set(),
        })
        // As the next pass finds them in the storage.
        sessions = JSON.parse(JSON.stringify(sessions))
        waiting = JSON.parse(JSON.stringify(waiting))
      },
      ticks: (change) =>
        (logs[change] ?? [])
          .filter(({ e }) => e === 'task')
          .map(({ s, id, done, t, ms }) => {
            const at = (Date.parse(t) - minute(0)) / 60_000
            return `${s} ${id}${done ? '' : ' undone'} at ${at} +${ms / 60_000}`
          }),
    })
  })

const applies = (at: number, change: string) =>
  command(at, 'openspec-apply-change', change)

/** A millisecond, in minutes. */
const ms = 1 / 60_000

test('[XH3fBADSVf7jv3ruDKQpXB] logs what a script ticked for the session that ran it', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    await tick(3, 'add-notes', '1.1', '1.2', '1.3')
    pass(5, {
      a1: [...applies(0, 'add-notes'), ...bash(1, 4, 'node finish.mjs')],
    })
    assert.deepEqual(ticks('add-notes'), [
      'a1 1.1 at 4 +4',
      'a1 1.2 at 4 +0',
      'a1 1.3 at 4 +0',
    ])
  }))

test('[xfoNEQMN2E40kTQFSh03c4] logs a tick for the session on that change, of two with calls at a time', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    await tick(3, 'add-notes', '1.1')
    pass(6, {
      a1: [...applies(0, 'add-notes'), ...bash(1, 4, 'node finish.mjs')],
      // Its call began last.
      b2: [...applies(0, 'fix-footer'), ...bash(2, 5, 'node finish.mjs')],
    })
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 4 +4'])
    assert.deepEqual(ticks('fix-footer'), [])
  }))

test('[4D6xU62g791GTL7GoBbpHw] never logs what was ticked by hand while no session ran a call', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(5, { a1: [...applies(0, 'add-notes'), ...ends(4)] })
    await tick(10, 'add-notes', '1.2')
    pass(16, { a1: typed(15, 'Go on') })
    await tick(18, 'add-notes', '1.2', '1.3')
    pass(20, { a1: bash(17, 19, 'node finish.mjs') })
    assert.deepEqual(ticks('add-notes'), ['a1 1.3 at 19 +4'])
  }))

test('[4D6xU62g791GTL7GoBbpHw] never logs what was ticked by hand while a call waited for the word that it got a no to', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    await tick(3, 'add-notes', '1.2')
    const call = { name: 'Bash', input: { command: 'node finish.mjs' } }
    pass(6, { a1: [...applies(0, 'add-notes'), ...turnedDown(1, 5, call)] })
    await tick(8, 'add-notes', '1.2', '1.3')
    pass(10, { a1: bash(7, 9, 'node finish.mjs') })
    assert.deepEqual(ticks('add-notes'), ['a1 1.3 at 9 +5'])
  }))

test('[PLwOjKTEUaYCeeBrFwkDdX] logs what a subagent in the background ticked after the turn', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(5, {
      a1: [
        ...applies(0, 'add-notes'),
        ...runs(1, 2, {
          name: 'Agent',
          input: { prompt: 'Do the last one' },
          result: { status: 'async_launched', agentId: 'a9' },
        }),
        ...ends(4),
      ],
    })
    await tick(30, 'add-notes', '1.4')
    pass(31)
    assert.deepEqual(ticks('add-notes'), ['a1 1.4 at 30 +0'])
  }))

test('[PLwOjKTEUaYCeeBrFwkDdX] logs what the subagent of a command that the person typed ticked', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(5, {
      a1: [
        ...applies(0, 'add-notes'),
        ...ends(3),
        ...launches(4, 'code-review', 'a9'),
      ],
    })
    await tick(30, 'add-notes', '1.4')
    pass(31)
    assert.deepEqual(ticks('add-notes'), ['a1 1.4 at 30 +0'])
  }))

test('knows when a subagent in the background is done', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    const launch = (id: string) =>
      runs(1, 2, {
        name: 'Agent',
        input: { prompt: 'Do one' },
        result: { status: 'async_launched', agentId: id },
      })
    pass(5, {
      a1: [...applies(0, 'add-notes'), ...launch('a8'), ...ends(4)],
      b2: [...applies(0, 'fix-footer'), ...launch('a9'), ...ends(4)],
    })
    await tick(30, 'add-notes', '1.1')
    // The notice of its end is there before the tick was found.
    pass(41, { a1: taskEnds(40, 'a8') })
    await tick(50, 'add-notes', '1.1', '1.2')
    // No notice came, but the session was closed long ago.
    await tick(65, 'fix-footer', '1.1')
    pass(66)
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 30 +0'])
    assert.deepEqual(ticks('fix-footer'), [])
  }))

test('waits with a tick for a call that comes into the file later', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(1, { a1: applies(0, 'add-notes') })
    await tick(3, 'add-notes', '1.1')
    pass(4)
    pass(5)
    assert.deepEqual(ticks('add-notes'), [])
    pass(7, { a1: bash(2, 6, 'node finish.mjs') })
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 6 +6'])
  }))

test('waits a second for the turn that a tick was made in, which may be missing from the file as well', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(5, { a1: [...applies(0, 'add-notes'), ...ends(4)] })
    await tick(11, 'add-notes', '1.1')
    pass(11.01)
    pass(13, {
      a1: [...typed(10, 'Go on'), ...bash(10.5, 12, 'node finish.mjs')],
    })
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 12 +2'])
  }))

test('waits with a tick for the end of a call that runs for hours', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    const call = runs(2, 200, {
      name: 'Agent',
      input: { prompt: 'Do all of it' },
    })
    pass(3, { a1: [...applies(0, 'add-notes'), ...call.slice(0, -1)] })
    await tick(150, 'add-notes', '1.1')
    pass(151)
    assert.deepEqual(ticks('add-notes'), [])
    pass(201, { a1: call.slice(-1) })
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 200 +200'])
  }))

test('waits with a tick for a command that runs as a subagent in a chat, which comes into the file at its end', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(5, { a1: [...applies(0, 'add-notes'), ...ends(4)] })
    pass(11, { a1: leavesQueue(10) })
    await tick(13, 'add-notes', '1.1')
    pass(14)
    pass(15)
    assert.deepEqual(ticks('add-notes'), [])
    pass(19, { a1: ranAsSubagent(10, 18, '/tick-one 1.1') })
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 18 +8'])
  }))

test('logs what such a command ticked before the person interrupted it', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(5, { a1: [...applies(0, 'add-notes'), ...ends(4)] })
    pass(11, { a1: leavesQueue(10) })
    await tick(13, 'add-notes', '1.1')
    pass(14)
    pass(19, {
      a1: [
        ...ranAsSubagent(10, 18, '/tick-one 1.1').slice(0, -1),
        ...interrupted(18),
      ],
    })
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 18 +8'])
  }))

test('gives up a tick once no session under way can have made it', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    pass(1, { a1: applies(0, 'add-notes') })
    await tick(3, 'add-notes', '1.1')
    // Its next call began after the tick.
    pass(5, { a1: [started(4, 'c1')] })
    pass(7, { a1: bash(4, 6, 'ls') })
    // Had it been kept, this call would cover it by its times.
    pass(8, { a1: bash(2, 7, 'ls') })
    assert.deepEqual(ticks('add-notes'), [])
  }))

test('logs a tick for the session whose call began last, of two on one change', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    await tick(3, 'add-notes', '1.1')
    pass(6, {
      a1: [...applies(0, 'add-notes'), ...bash(1, 4, 'pnpm test')],
      b2: [...applies(0, 'add-notes'), ...bash(2, 5, 'node finish.mjs')],
    })
    assert.deepEqual(ticks('add-notes'), ['b2 1.1 at 5 +5'])
  }))

test('leaves a tick to the session on that change while another only reads there', () =>
  withSessions(async ({ tick, pass, ticks }) => {
    const file = 'openspec/changes/fix-footer/tasks.md'
    await tick(3, 'fix-footer', '1.1')
    pass(6, {
      a1: [...applies(0, 'fix-footer'), ...bash(1, 5, 'node finish.mjs')],
      // It began last.
      b2: [...applies(0, 'add-notes'), ...bash(2, 4, `grep -c x ${file}`)],
    })
    assert.deepEqual(ticks('fix-footer'), ['a1 1.1 at 5 +5'])
  }))

test('leaves a session on its change whose command only reads another one, though somebody edits that later', async () => {
  const reads = 'cat openspec/changes/fix-footer/design.md'
  for (const command of [
    `${reads}; sed -i '' s/a/b/ src/app.ts`,
    `${reads} > openspec/changes/add-notes/design.md`,
  ])
    await withSessions(async ({ tick, pass, ticks }) => {
      await tick(6, 'fix-footer', '1.1')
      await tick(9, 'add-notes', '1.1')
      pass(11, {
        a1: [
          ...applies(0, 'add-notes'),
          ...bash(1, 2, command),
          ...bash(8, 10, 'node finish.mjs'),
        ],
        b2: [...applies(4, 'fix-footer'), ...bash(5, 7, 'node finish.mjs')],
      })
      assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 10 +10'], command)
      assert.deepEqual(ticks('fix-footer'), ['b2 1.1 at 7 +3'], command)
    })
})

test('logs a first edit of a change for the session that goes there with it', async () => {
  // The time of its file can be behind its call's start.
  for (const at of [3, 2 - 8 * ms])
    await withSessions(async ({ tick, pass, ticks }) => {
      await tick(at, 'fix-footer', '1.1')
      pass(6, {
        a1: [...applies(0, 'fix-footer'), ...bash(1, 4, 'pnpm test')],
        b2: [
          ...applies(0, 'add-notes'),
          ...bash(
            2,
            5,
            "sed -i '' s/a/b/ openspec/changes/fix-footer/tasks.md"
          ),
        ],
      })
      assert.deepEqual(ticks('fix-footer'), ['b2 1.1 at 5 +0'])
    })
})

test("logs a tick from right before its call, as its file's time can be behind, but none from before that", () =>
  withSessions(async ({ tick, pass, ticks }) => {
    await tick(1 - 8 * ms, 'add-notes', '1.1')
    await tick(1 - 50 * ms, 'fix-footer', '1.1')
    pass(6, {
      a1: [...applies(0, 'add-notes'), ...bash(1, 4, 'node finish.mjs')],
      b2: [...applies(0, 'fix-footer'), ...bash(1, 4, 'node finish.mjs')],
    })
    // At the session's next entry after that time.
    assert.deepEqual(ticks('add-notes'), ['a1 1.1 at 1 +1'])
    assert.deepEqual(ticks('fix-footer'), [])
  }))
