import { env } from 'node:process'
import { mock } from 'node:test'
import type { TestPanel } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import type {
  Change,
  ChangesAnswer,
  ChatsAnswer,
  ForWorkspace,
  ListInput,
  Unchanged,
} from '../shared/openspec'
import {
  agentEvent,
  boxes,
  change,
  changeRequests,
  chatRequests,
  chatsAnswer,
  deferred,
  drawn,
  focus,
  footerRows,
  group,
  localTime,
  markIn,
  mountCounting,
  nodes,
  openChat,
  openPage,
  pinTimeZone,
  pressAbout,
  pressDataSwitch,
  progress,
  startOf,
  task,
  text,
  withHeartbeats,
} from '../testing'

pinTimeZone()

// panel-data, "Keeping the worktree's changes current": what the panel works out from the clock and the
// time zone as it draws stays right past midnight and after a change of zone, though a read that finds
// nothing new draws nothing, save the first in a new minute, which moves the time of the last sync.

/**
 * Mounts the counting panel (see `mountCounting`) on the worktree's changes, `listed` alone, over a
 * worker that names its list, so every read after the first is answered `unchanged`. Orca then names the
 * focused worktree, whose scope keeps the change's page, which opens. `shown()` says what the change's progress row reads, from its span on, and how
 * many reads there were; `beat(n)` passes n heartbeats, on the `Date` and `setInterval` the test faked.
 */
async function mountUnchanged(listed: Change) {
  const host = mockHost({
    requests: {
      'openspec.changes': (input: unknown): ChangesAnswer | Unchanged =>
        (input as ListInput | undefined)?.have === 'v1'
          ? { kind: 'unchanged' }
          : { kind: 'changes', changes: [listed], version: 'v1' },
    },
  })
  const { view, draws } = await mountCounting({
    host,
    persisted: { plugin: { dataSource: 'worktree' } },
  })
  const context = {
    workspaceId: 'workspace-main',
    branch: 'main',
    displayName: 'main',
    terminals: [],
  }
  await view.emit('workspace.changed', { context })
  await view.settled()
  await openPage(view, listed.name)
  return {
    view,
    draws,
    shown: () => [
      progress(view, listed.name)?.[1],
      changeRequests(view.host).length,
    ],
    beat: async (seconds: number) => {
      for (let i = 0; i < seconds; i++) mock.timers.tick(1000)
      await view.settled()
    },
  }
}

test('[tqnwd024ZcnMlEBZUTmQ8P] draws the panel once when the local day changes, while its reads find nothing new', async () => {
  // Eight seconds before midnight: `Date` is faked with the heartbeat's timer, and moves with its beats.
  mock.timers.enable({
    apis: ['setInterval', 'Date'],
    now: Date.parse(localTime('2026-12-20T23:59:52')),
  })
  try {
    // A change without a timing log shows a rough span, in days from the day it was created to today.
    const noLog: Change = {
      ...change('add-notes', [
        group('1. Work', task('1.1', true), task('1.2', false)),
      ]),
      created: '2026-12-17',
    }
    const { view, draws, shown, beat } = await mountUnchanged(noLog)
    assert.deepEqual(shown(), ['~3d 1/2 · 50%', 1])
    draws()
    // 23:59:57: a read that finds nothing new.
    await beat(5)
    assert.deepEqual([shown(), draws()], [['~3d 1/2 · 50%', 2], 0])
    // 23:59:59, and then midnight, between two reads.
    await beat(2)
    assert.equal(draws(), 0, 'not before midnight')
    await beat(1)
    assert.deepEqual(
      [shown(), draws()],
      [['~4d 1/2 · 50%', 2], 1],
      'the day alone drew it, once'
    )
    // 00:00:02: the first read in the new minute draws it once more, as it moves the time the changes
    // were synced, under the title. The next, in the same minute, draws nothing.
    await beat(4)
    assert.deepEqual(
      [shown(), draws()],
      [['~4d 1/2 · 50%', 3], 1],
      'a new sync time, once'
    )
    await beat(5)
    assert.deepEqual(
      [shown(), draws()],
      [['~4d 1/2 · 50%', 4], 0],
      'and nothing after it'
    )
    assert.deepEqual(view.errors, [])
    await view.unmount()
  } finally {
    mock.timers.reset()
  }
})

test('draws the panel once when the time zone changes, though the local day stays the same', async () => {
  // Noon in Kyiv, which is 19:00 in Tokyo: the same day in both.
  mock.timers.enable({
    apis: ['setInterval', 'Date'],
    now: Date.parse(localTime('2026-12-20T12:00')),
  })
  try {
    // A change with every task checked ends on the local day its files last changed: 22:30 on Dec 19 in
    // Kyiv, which is 05:30 on Dec 20 in Tokyo.
    const done: Change = {
      ...change('add-notes', [
        group('1. Work', task('1.1', true), task('1.2', true)),
      ]),
      created: '2026-12-17',
      lastModified: localTime('2026-12-19T22:30'),
    }
    const { view, draws, shown, beat } = await mountUnchanged(done)
    assert.deepEqual(shown(), ['~2d 2 · 100%', 1])
    draws()
    await beat(5)
    assert.deepEqual(
      [shown(), draws()],
      [['~2d 2 · 100%', 2], 0],
      'a read that finds nothing new'
    )
    env.TZ = 'Asia/Tokyo'
    await beat(1)
    assert.deepEqual(
      [shown(), draws()],
      [['~3d 2 · 100%', 2], 1],
      'the zone alone drew it, once'
    )
    await beat(4)
    assert.deepEqual(
      [shown(), draws()],
      [['~3d 2 · 100%', 3], 0],
      'and nothing after it'
    )
    assert.deepEqual(view.errors, [])
    await view.unmount()
  } finally {
    pinTimeZone()
    mock.timers.reset()
  }
})

// sessions, "Keeping the footer current" and "Chats of the newly focused worktree": when the chats are read.

const main = 'workspace-main'

/**
 * Runs `use` with the counting panel on the worktree `main`, with `changes`, none unless given, whose chats `chats`
 * gives, and with heartbeats that `beat` steps. `asked()` says how many reads of the chats there were since it was last asked,
 * and `footer()` the words of the footer's rows.
 */
async function withFooter(
  chats: () =>
    | (ChatsAnswer & ForWorkspace)
    | Promise<ChatsAnswer & ForWorkspace>,
  use: (given: {
    view: TestPanel
    draws: () => number
    asked: () => number
    footer: () => (string | undefined)[]
    beat: (seconds?: number) => Promise<void>
  }) => Promise<void>,
  changes: Change[] = []
): Promise<void> {
  await withHeartbeats(async (step) => {
    const host = mockHost({
      requests: {
        'openspec.mode': { dev: true },
        'openspec.changes': (input: unknown): ChangesAnswer | Unchanged =>
          (input as ListInput | undefined)?.have === 'v1'
            ? { kind: 'unchanged' }
            : { kind: 'changes', changes, version: 'v1' },
        'openspec.chats': chats,
      },
    })
    const { view, draws } = await mountCounting({
      host,
      persisted: { plugin: { dataSource: 'worktree' } },
    })
    await view.emit('workspace.changed', focus(main))
    await view.settled()
    let before = 0
    const asked = () => {
      const now = chatRequests(host)
      const since = now - before
      before = now
      return since
    }
    asked()
    draws()
    const footer = () => footerRows(view)
    // One at a time, so a read that a beat starts lands before the next.
    const beat = async (seconds = 1) => {
      for (let i = 0; i < seconds; i++) {
        step()
        await view.settled()
      }
    }
    await use({ view, draws, asked, footer, beat })
    await view.unmount()
  })
}

test("[GFkifRPv2g8qcovf7wzEYJ] [wNn2JWiiJcCGuiA5Lqyh1e] reads the chats at once when Orca tells of an agent's new status, for the focused worktree alone", async () => {
  let status: 'working' | 'needs-you' | 'idle' = 'idle'
  await withFooter(
    () => chatsAnswer([openChat('a', { status })]),
    async ({ view, asked, footer }) => {
      assert.deepEqual(footer(), ['● Chat a idle'])
      status = 'working'
      await view.emit('agent.status.changed', agentEvent('a', 'working'))
      assert.deepEqual([asked(), footer()], [1, ['Chat a working']])
      // As with every tool call of a working chat: nothing new.
      await view.emit('agent.status.changed', agentEvent('a', 'working'))
      assert.equal(asked(), 0)
      await view.emit(
        'agent.status.changed',
        agentEvent('a', 'done', 'workspace-other')
      )
      assert.equal(asked(), 0, 'another worktree')
      // An event that names no worktree may be of this one.
      status = 'needs-you'
      await view.emit('agent.status.changed', agentEvent('a', 'waiting', ''))
      assert.deepEqual([asked(), footer()], [1, ['● Chat a needs you']])
      await view.emit('agent.status.changed', agentEvent('new', 'done'))
      assert.equal(asked(), 1, 'a chat not listed yet')
      // The sample chats show: nothing is read.
      await pressDataSwitch(view)
      await view.emit('agent.status.changed', agentEvent('a', 'done'))
      assert.equal(asked(), 0)
    }
  )
})

test("[6nV610qh6E2ffVxqYbrp55] reads the chats alike while a change's page shows: none as it opens, and nothing about other worktrees", async () => {
  // sessions, "What is read of a session"
  await withFooter(
    () => chatsAnswer([openChat('a', { changes: ['add-scan'] })]),
    async ({ view, asked, footer, beat }) => {
      await openPage(view, 'add-scan')
      assert.equal(asked(), 0, 'nothing more to read for a page')
      await view.emit(
        'agent.status.changed',
        agentEvent('b', 'working', 'workspace-other')
      )
      assert.equal(asked(), 0, 'another worktree')
      await beat(5)
      assert.equal(asked(), 1, 'with the changes, as ever')
      await view.emit('agent.status.changed', agentEvent('a', 'working'))
      assert.equal(asked(), 1, 'the footer follows its chats')
      assert.equal(footer()[0], '● Chat a idle')
      const inputs = (
        view.host.callsOf('plugin.request') as {
          name: string
          input?: unknown
        }[]
      )
        .filter(({ name }) => name === 'openspec.chats')
        .map(({ input }) => input)
      assert.deepEqual([...new Set(inputs)], [undefined], 'it names no change')
    },
    [change('add-scan')]
  )
})

/** The box of the mark of the chat `id` in the footer's heading, and where its row starts: what stays as the mark moves. */
const placeOf = (view: TestPanel, id: string) => {
  const box = nodes(view).find(({ key }) => key === `sessions-mark-${id}`)
  return [
    box?.props?.width,
    box?.props?.shrink,
    startOf(view, `sessions-chat-${id}`),
  ]
}

// sessions, "Pulsing mark"
test('[F585hpKrzQg2IDRAPYJqh4] [6TveKT3mU2XSlDasHrSPld] [pAkz9DEVZUJENTPimy3nYp] [Inj7vzIEFMui6hmaDyPx1o] has the marks of a chat that works pulse each second, never out, and nothing else draws the panel', async () => {
  let status: 'idle' | 'working' = 'working'
  await withFooter(
    () => chatsAnswer([openChat('a', { status }), openChat('b')]),
    async ({ view, draws, footer, beat }) => {
      /** The widths of the dots that are images, those that pulse: in the heading, then on the row. */
      const marks = () =>
        nodes(view).flatMap(({ props, children }) =>
          boxes(children)[0]?.type === 'Image' ? [props?.width] : []
        )
      const [full, small] = [
        [9, 9],
        [6, 6],
      ]
      const place = placeOf(view, 'a')
      assert.deepEqual(place.slice(0, 2), [12, false])
      assert.deepEqual([marks(), footer()[0]], [full, 'Chat a working'])
      for (const size of [small, full, small, full]) {
        await beat()
        assert.deepEqual([marks(), draws()], [size, 1])
        // It keeps its place, in the heading and on the row.
        assert.deepEqual(
          [placeOf(view, 'a'), footer()[0]],
          [place, 'Chat a working']
        )
      }
      // On the About page there is no footer, and nothing to draw.
      await beat()
      await pressAbout(view)
      draws()
      await beat(4)
      assert.equal(draws(), 0)
      await pressAbout(view)
      // Its turn ended while the dot was small: a gray one in the same place, and no longer an image to pulse.
      status = 'idle'
      await view.emit('agent.status.changed', agentEvent('a', 'done'))
      assert.deepEqual(
        [marks(), footer()[0], placeOf(view, 'a')],
        [[], '● Chat a idle', place]
      )
      await beat()
      draws()
      await beat(10)
      assert.equal(draws(), 0, 'only idle chats')
      // The next one starts at its full size.
      status = 'working'
      await view.emit('agent.status.changed', agentEvent('a', 'working'))
      assert.deepEqual(marks(), full)
    }
  )
})

// sessions, "Blinking mark", and "Pulsing mark" for the chat beside it
test('[hXIRVJWKgUMi16cbYjtbrq] [GFkifRPv2g8qcovf7wzEYJ] [pX2GpBWlcn4dd6HyPU32Jj] [RwFcSLk44JQuXFS8FUV8dU] [t7wbZWGUN8HfWH5FiIC2Eq] [6TveKT3mU2XSlDasHrSPld] [oKargnyjkG9usCOdrRHGTE] [bgY3Bb3MDZDNL6JzAWTYLF] has the marks of a chat that needs the person blink each second, on the step of one that works, in one draw', async () => {
  let status: 'needs-you' | 'working' = 'needs-you'
  await withFooter(
    () =>
      chatsAnswer([
        openChat('a', { status }),
        openChat('b', { status: 'working' }),
        openChat('c'),
      ]),
    async ({ view, draws, footer, beat }) => {
      const ids = ['a', 'b', 'c']
      const marks = () => ids.map((id) => markIn(view, `sessions-mark-${id}`))
      const places = () => ids.map((id) => placeOf(view, id))
      const before = places()
      const [there, out] = [
        [['yellow', 'pulse 9', 'gray'], '● Chat a needs you'],
        [['none', 'pulse 6', 'gray'], 'Chat a needs you'],
      ]
      assert.deepEqual([marks(), footer()[0]], there)
      for (const look of [out, there, out, there]) {
        await beat()
        assert.deepEqual([marks(), footer()[0]], look)
        assert.deepEqual([places(), draws()], [before, 1])
      }
      // Answered as its dot is out, its agent works on: a dot that pulses, on the same step as the other.
      await beat()
      status = 'working'
      await view.emit('agent.status.changed', agentEvent('a', 'working'))
      draws()
      for (const look of ['pulse 9', 'pulse 6', 'pulse 9']) {
        await beat()
        assert.deepEqual(marks(), [look, look, 'gray'])
        assert.deepEqual([places(), draws()], [before, 1])
      }
      // And asks again.
      status = 'needs-you'
      await view.emit('agent.status.changed', agentEvent('a', 'waiting'))
      assert.deepEqual([marks(), footer()[0], places()], [...there, before])
      // The heading's marks go on over a collapsed footer, each in a box that stays as it was.
      const heading = () =>
        boxes(
          nodes(view).find(({ key }) => key === 'sessions-status')?.children
        ).map(({ key, props }) => [key, props])
      const kept = heading()
      await view.press({ testId: 'sessions-toggle' })
      for (const [look] of [out, there, out, there]) {
        await beat()
        assert.deepEqual([marks(), heading(), footer()], [look, kept, []])
      }
    }
  )
})

test('[Inj7vzIEFMui6hmaDyPx1o] moves the mark of a chat that needs the person alone too, and none while all are idle', async () => {
  let status: 'needs-you' | 'idle' = 'needs-you'
  await withFooter(
    () => chatsAnswer([openChat('a', { status }), openChat('b')]),
    async ({ view, draws, beat }) => {
      const marks = () =>
        ['a', 'b'].map((id) => markIn(view, `sessions-mark-${id}`))
      for (const look of ['none', 'yellow', 'none']) {
        await beat()
        assert.deepEqual([marks(), draws()], [[look, 'gray'], 1])
      }
      status = 'idle'
      await view.emit('agent.status.changed', agentEvent('a', 'done'))
      await beat()
      draws()
      for (let i = 0; i < 3; i++) {
        await beat()
        assert.deepEqual([marks(), draws()], [['gray', 'gray'], 0])
      }
    }
  )
})

test('[Rmx3dMVbrC5i5k6FWX5S9i] [P0GSOMBZ9Txg237j8UbCtN] reads the chats with the changes, every five heartbeats, and draws nothing while they stay the same', async () => {
  let title = 'Before'
  await withFooter(
    () => chatsAnswer([openChat('a', { title })]),
    async ({ asked, draws, footer, beat }) => {
      await beat(4)
      assert.equal(asked(), 0)
      await beat()
      assert.equal(asked(), 1)
      await beat(20)
      assert.deepEqual([asked(), draws()], [4, 0], 'five reads learned nothing')
      title = 'After'
      await beat(5)
      assert.deepEqual([asked(), draws(), footer()], [1, 1, ['● After idle']])
    }
  )
})

test('[ZF3xIY1lO9qUmSgKz9fEJt] reads no chats while the panel is hidden, and reads them on the first heartbeat after', async () => {
  let title = 'Before'
  await withFooter(
    () => chatsAnswer([openChat('a', { title })]),
    async ({ view, asked, footer, beat }) => {
      await view.setVisible(false)
      title = 'After'
      await view.emit('agent.status.changed', agentEvent('a', 'working'))
      await beat(10)
      assert.equal(asked(), 0)
      await view.setVisible(true)
      await beat()
      assert.deepEqual([asked(), footer()], [1, ['● After idle']])
      // Hidden and shown again between two heartbeats, with an event meanwhile.
      await view.setVisible(false)
      await view.emit('agent.status.changed', agentEvent('a', 'working'))
      await view.setVisible(true)
      assert.equal(asked(), 0)
      await beat()
      assert.equal(asked(), 1)
    }
  )
})

test('leaves the read that an event asked for during another for when the panel shows again', async () => {
  const running = deferred<ChatsAnswer>()
  let reads = 0
  await withFooter(
    () =>
      ++reads === 2 ? running.promise : chatsAnswer([openChat(`${reads}`)]),
    async ({ view, asked, footer, beat }) => {
      const first = view.emit(
        'agent.status.changed',
        agentEvent('new', 'working')
      )
      const second = view.emit(
        'agent.status.changed',
        agentEvent('new', 'done')
      )
      const hiding = view.setVisible(false)
      await drawn()
      running.resolve(chatsAnswer([openChat('2')]))
      await Promise.all([first, second, hiding])
      assert.deepEqual(
        [asked(), footer()],
        [1, ['● Chat 2 idle']],
        'only the read that ran'
      )
      await view.setVisible(true)
      await beat()
      assert.deepEqual([asked(), footer()], [1, ['● Chat 3 idle']])
    }
  )
})

test('[ocLUvdQdA1ZfWbTIKCXNXM] [0zg6h7iQPBVEiEGTmxOiKu] [YouHwjYKh9SksmZGEv60TD] drops the chats of the last worktree as Orca focuses another, and an answer that comes late for it', async () => {
  const [late, next] = [
    deferred<ChatsAnswer & ForWorkspace>(),
    deferred<ChatsAnswer & ForWorkspace>(),
  ]
  const answers = [
    () => ({ ...chatsAnswer([openChat('mine')]), workspaceId: main }),
    () => late.promise,
    () => next.promise,
  ]
  let reads = 0
  await withFooter(
    () => {
      const answer = answers[Math.min(reads++, 2)]
      if (!answer) throw new Error('no answer to give')
      return answer()
    },
    async ({ view, footer }) => {
      assert.deepEqual(footer(), ['● Chat mine idle'])
      const reading = view.emit(
        'agent.status.changed',
        agentEvent('new', 'done')
      )
      const focusing = view.emit('workspace.changed', focus('workspace-other'))
      await drawn()
      assert.equal(text(view, 'sessions-heading'), undefined, 'dropped at once')
      late.resolve({ ...chatsAnswer([openChat('late')]), workspaceId: main })
      await drawn()
      assert.equal(text(view, 'sessions-heading'), undefined)
      next.resolve({
        ...chatsAnswer([openChat('theirs')]),
        workspaceId: 'workspace-other',
      })
      await Promise.all([reading, focusing])
      assert.deepEqual(footer(), ['● Chat theirs idle'])
    }
  )
})

test('changes nothing in the footer for an answer read for a worktree the panel does not follow yet', async () => {
  let workspaceId = main
  await withFooter(
    () => ({ ...chatsAnswer([openChat(workspaceId)]), workspaceId }),
    async ({ view, footer, beat }) => {
      assert.deepEqual(footer(), ['● Chat workspace-main idle'])
      // The worker answers for the new focus before Orca tells the panel.
      workspaceId = 'workspace-other'
      await beat(5)
      assert.deepEqual(footer(), ['● Chat workspace-main idle'])
      await view.emit('workspace.changed', focus('workspace-other'))
      await view.settled()
      assert.deepEqual(footer(), ['● Chat workspace-other idle'])
    }
  )
})
