import type { MockHost, TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, hostError, mockHost, test } from 'orca/testing'
import type {
  Change,
  ChangeSession,
  ChatsInput,
  LinkedChat,
  OpenChat,
} from '../../shared/openspec'
import {
  archived,
  boxes,
  change,
  changeRequests,
  chatRequests,
  chatsAnswer,
  done,
  focus,
  footerRows,
  landed,
  mostSessions,
  mountCounting,
  mountPanel,
  nodes,
  openChat,
  openPage,
  pressDataSwitch,
  rootKeys,
  scopeMemory,
  showTab,
  sizeOf,
  startOf,
  text,
  treeRows,
  weightOf,
  withHeartbeats,
  worker,
} from '../../testing'
import { changeSessionsNodes } from './room'

// The sessions on a change's page, as the person sees them: which show, in what order, what their rows say and what
// their buttons do. When they are looked up is in src/app/page-chats.test.ts.

const minute = 60_000

/** A session of a change's log: its id, its minutes of work, and more of it, such as its cost. */
const session = (
  id: string,
  minutes: number,
  more: Partial<ChangeSession> = {}
): ChangeSession => ({
  id,
  busyMs: minutes * minute,
  lastAt: Date.now(),
  ...more,
})

/** `item` with `sessions`, whose times, and whose costs where all have one, add up to its own. */
function workedOn(item: Change, ...sessions: ChangeSession[]): Change {
  const costs = sessions.map(({ cost }) => cost ?? Number.NaN)
  const cost = costs.reduce((sum, own) => sum + own, 0)
  return {
    ...item,
    busyMs: sessions.reduce((sum, { busyMs }) => sum + busyMs, 0),
    ...(Number.isNaN(cost) ? {} : { cost }),
    sessions,
  }
}

/** What Orca knows of a session titled "Chat <id>": closed, unless `more` says. */
const linked = (
  session: string,
  more: Partial<LinkedChat> = {}
): LinkedChat => ({ session, title: `Chat ${session}`, ...more })

type Given = {
  /** What Orca knows of the change's sessions, or undefined where it can't look them up. */
  linked?: LinkedChat[]
  /** The footer's chats. */
  open?: OpenChat[]
  amount?: 'none' | 'time' | 'cost'
  /** Why Orca's lists can't be read, where they can't. */
  fails?: string
  /** Set once the change is in neither list. */
  gone?: boolean
}

/**
 * A worktree with the change `item` alone, active or archived, its page left open there. `given()` says what the worker
 * answers of its chats now, and `focusChat` how Orca shows one.
 */
function pageOf(
  item: Change,
  given: () => Given,
  focusChat: () => { focused: boolean } = () => ({ focused: true })
) {
  const key = item.archived ? `archive/${item.name}` : item.name
  const listed = (archive: boolean) =>
    (item.archived === true) === archive && !given().gone ? [item] : []
  const host = mockHost({
    requests: {
      'openspec.mode': { dev: true },
      'openspec.note': { note: '' },
      'openspec.timing': { kind: 'no-log' },
      'openspec.changes': () => ({ kind: 'changes', changes: listed(false) }),
      'openspec.archive': () => ({
        kind: 'changes',
        changes: listed(true),
        older: 0,
      }),
      'openspec.chats': (input: unknown) => {
        const { open = [], linked: found, fails } = given()
        if (fails !== undefined) throw hostError('action_failed', fails)
        return {
          ...chatsAnswer(open),
          ...((input as ChatsInput | undefined)?.change === key && found
            ? { linked: found }
            : {}),
        }
      },
      'openspec.focusChat': focusChat,
    },
  })
  return {
    host,
    persisted: {
      plugin: {
        dataSource: 'worktree',
        rowAmount: given().amount ?? 'none',
        ...scopeMemory({ page: key }, 'worktree:workspace-main'),
      },
    },
  }
}

/** Mounts the panel on that page (see `pageOf`), its sessions looked up. */
async function mountSessions(
  item: Change,
  given: Given = {},
  focusChat?: () => { focused: boolean }
): Promise<TestPanel> {
  const view = await mountPanel(pageOf(item, () => given, focusChat))
  await view.emit('workspace.changed', focus('workspace-main'))
  await landed(view)
  return view
}

/** The words of each row of the page's sessions, its lines too, in drawing order. */
const rows = (view: TestPanel) =>
  treeRows(view, 'change-page-sessions').map((row) => text(view, row.key ?? ''))

/** What the page's dashboard holds, by key, in drawing order. */
const parts = (view: TestPanel) =>
  boxes(nodes(view).find(({ key }) => key === dashboard)?.children).flatMap(
    ({ key }) => key ?? []
  )

const row = (view: TestPanel, id: string) =>
  nodes(view).find(({ key }) => key === `change-page-session-${id}`)

const [list, dashboard] = ['change-page-sessions', 'change-page-dashboard']

/** Where the texts and the images of the row or line `item` start, by what they say: how its props look. */
const looks = (item: TreeSnapshot | undefined): unknown[] =>
  boxes(item?.children).flatMap((child) =>
    child.type === 'Text'
      ? [
          [
            (child.children ?? [])
              .filter((part) => typeof part === 'string')
              .join(''),
            child.props?.tone ?? (child.props?.muted ? 'muted' : 'plain'),
          ],
        ]
      : child.type === 'Image'
        ? [['image', child.props?.src]]
        : looks(child)
  )

test("lists a change's sessions between its dashboard's cells and its progress, and nothing without any", async () => {
  const one = await mountSessions(workedOn(worker(), session('aaaaaaaa', 75)), {
    linked: [linked('aaaaaaaa', { title: 'Show the design', status: 'idle' })],
  })
  assert.deepEqual(rootKeys(one).slice(0, 2), ['header', dashboard])
  assert.deepEqual(parts(one), [
    `${dashboard}-cells`,
    `${dashboard}-after-cells`,
    list,
    'change-page-progress-add-data-worker',
  ])
  assert.deepEqual(rows(one), ['● Show the design 1h 15m'])
  await done(one)

  // It ran in another worktree, so the footer doesn't list it.
  const old = await mountSessions(
    workedOn(archived('2026-12-24-old'), session('aaaaaaaa', 9)),
    { linked: [linked('aaaaaaaa')], open: [openChat('mine')] }
  )
  assert.deepEqual(parts(old).slice(0, 3), [
    `${dashboard}-cells`,
    `${dashboard}-after-cells`,
    list,
  ])
  assert.deepEqual(rows(old), ['• Chat aaaaaaaa 9m'])
  assert.deepEqual(footerRows(old), ['● Chat mine idle'])
  await done(old)

  const none = await mountSessions(worker(), { linked: [] })
  assert.deepEqual(rootKeys(none).slice(0, 2), ['header', dashboard])
  assert.deepEqual(parts(none).slice(0, 2), [
    `${dashboard}-cells`,
    `${dashboard}-after-cells`,
  ])
  await done(none)

  // Without tasks, there is no progress for them to stand above.
  const bare = await mountSessions(
    workedOn(change('bare'), session('aaaaaaaa', 9)),
    { linked: [linked('aaaaaaaa')] }
  )
  assert.deepEqual(parts(bare), [
    `${dashboard}-cells`,
    `${dashboard}-after-cells`,
    list,
  ])
  await done(bare)
})

test('shows no session once a reload no longer finds the change', async () => {
  const item = workedOn(worker(), session('aaaaaaaa', 9))
  await withHeartbeats(async (beat) => {
    let gone = false
    const view = await mountPanel(
      pageOf(item, () => ({
        linked: [linked('aaaaaaaa')],
        ...(gone ? { gone } : {}),
      }))
    )
    await view.emit('workspace.changed', focus('workspace-main'))
    await landed(view)
    assert.equal(rows(view).length, 1)
    gone = true
    for (let i = 0; i < 6; i++) {
      beat()
      await view.settled()
    }
    assert.ok(view.find({ testId: 'change-page-gone' }))
    assert.deepEqual(rows(view), [])
    await done(view)
  })
})

test('starts a row with the mark that the session has in the footer, or a muted bullet, then its title under the name', async () => {
  const item = workedOn(
    worker(),
    session('aaaaaaaa', 9),
    session('bbbbbbbb', 8),
    session('1a923ee0', 7)
  )
  const view = await mountSessions(item, {
    linked: [
      linked('aaaaaaaa', { status: 'needs-you', terminalId: 't1' }),
      linked('bbbbbbbb', { title: 'codex' }),
      { session: '1a923ee0' },
    ],
    open: [openChat('aaaaaaaa-1', { status: 'needs-you' })],
  })
  assert.deepEqual(looks(row(view, 'aaaaaaaa')), [
    ['image', 'src/shared/ui/yellow-dot-dark.png'],
    ['Chat aaaaaaaa-1', 'plain'],
    ['9m', 'muted'],
  ])
  assert.deepEqual(looks(row(view, 'bbbbbbbb')), [
    ['•', 'muted'],
    ['codex', 'plain'],
    ['8m', 'muted'],
  ])
  assert.deepEqual(looks(row(view, '1a923ee0')), [
    ['•', 'muted'],
    ['Session 1a923ee0', 'plain'],
    ['7m', 'muted'],
  ])
  // Its indent and its mark's box, which end where the change's name starts, after the back button.
  const [indent, mark] = boxes(row(view, 'bbbbbbbb')?.children)
  assert.deepEqual([indent?.props?.width, mark?.props?.width], [8, 16])
  assert.equal(startOf(view, 'change-page-session-bbbbbbbb'), 8)
  await done(view)
})

test('pulses the mark of a session that needs the person in step with the one in the footer, also of another worktree', async () => {
  await withHeartbeats(async (beat) => {
    let open = [openChat('aaaaaaaa-1', { status: 'needs-you' as const })]
    const { view, draws } = await mountCounting(
      pageOf(workedOn(worker(), session('aaaaaaaa', 9)), () => ({
        linked: [linked('aaaaaaaa', { status: 'needs-you' })],
        open,
      }))
    )
    await view.emit('workspace.changed', focus('workspace-main'))
    await landed(view)
    /** The widths of the dots that are images, by the row or the heading that has them. */
    const sizes = () =>
      ['change-page-sessions', 'sessions'].map((key) => {
        const widths: unknown[] = []
        const walk = (item: TreeSnapshot | undefined): void => {
          for (const child of boxes(item?.children)) {
            if (boxes(child.children)[0]?.type === 'Image')
              widths.push(child.props?.width)
            else walk(child)
          }
        }
        walk(nodes(view).find((item) => item.key === key))
        return widths
      })
    assert.deepEqual(sizes(), [[9], [9, 9]])
    beat()
    await view.settled()
    assert.deepEqual(sizes(), [[6], [6, 6]])
    // The footer lists it no more, as a session of another worktree.
    open = []
    for (let i = 0; i < 5; i++) {
      beat()
      await view.settled()
    }
    draws()
    const [before] = sizes()
    beat()
    await view.settled()
    assert.equal(draws(), 1)
    assert.notDeepEqual(sizes()[0], before)
    assert.deepEqual(sizes()[1], [])
    assert.deepEqual(view.errors, [])
    await view.unmount()
  })
})

test('shortens a long title, and keeps what the row ends with whole', async () => {
  const title = 'A session whose first message is far too long for a row'
  const view = await mountSessions(
    workedOn(worker(), session('aaaaaaaa', 75)),
    { linked: [linked('aaaaaaaa', { title, status: 'idle' })] }
  )
  const label = view.find({ type: 'Text', text: title })
  assert.equal(label?.props.truncate, true)
  const inRow: TreeSnapshot[] = []
  const walk = (item: TreeSnapshot | undefined): void => {
    for (const child of boxes(item?.children)) {
      inRow.push(child)
      walk(child)
    }
  }
  walk(row(view, 'aaaaaaaa'))
  const end = inRow.find((item) =>
    boxes(item.children).some(({ children }) => children?.[0] === '1h 15m')
  )
  assert.equal(end?.props?.shrink, false)
  await done(view)
})

test("ends a row with the session's own time, also while rows show nothing, or its cost while they show costs", async () => {
  const item = workedOn(
    worker(),
    session('aaaaaaaa', 75, { cost: 15.2 }),
    session('bbbbbbbb', 1 / 3, { cost: 2.07 })
  )
  const given = { linked: [linked('aaaaaaaa'), linked('bbbbbbbb')] }
  const times = ['• Chat aaaaaaaa 1h 15m', '• Chat bbbbbbbb <1m']
  const costs = ['• Chat aaaaaaaa $15', '• Chat bbbbbbbb $2']
  const view = await mountSessions(item, given)
  const cell = () => text(view, dashboard)
  assert.deepEqual(rows(view), times)
  assert.match(cell() ?? '', /^Spent/)
  await view.press({ label: 'Show times' })
  assert.deepEqual(rows(view), times)
  assert.match(cell() ?? '', /^Busy/)
  await view.press({ label: 'Show costs' })
  assert.deepEqual(rows(view), costs)
  await done(view)
})

test('ends the row of a session without that amount with its status, or with how long ago it was there', async () => {
  const day = 24 * 60 * minute
  const item = {
    ...workedOn(
      worker(),
      session('aaaaaaaa', 30, { lastAt: Date.now() - day }),
      session('bbbbbbbb', 0),
      session('cccccccc', 0, { lastAt: Date.now() - 2 * day })
    ),
    cost: 3,
  }
  const given: Given = {
    linked: [
      linked('aaaaaaaa'),
      linked('bbbbbbbb', { status: 'working' }),
      linked('cccccccc'),
    ],
  }
  const ago = (view: TestPanel, id: string) => {
    const found: unknown[] = []
    const walk = (item: TreeSnapshot | undefined): void => {
      for (const child of boxes(item?.children)) {
        if (child.type === 'RelativeTime')
          found.push(child.props?.at, child.props?.muted)
        walk(child)
      }
    }
    walk(row(view, id))
    return found
  }
  const timed = await mountSessions(item, given)
  assert.equal(rows(timed)[0], '● Chat bbbbbbbb working')
  assert.equal(rows(timed)[1], '• Chat aaaaaaaa 30m')
  assert.deepEqual(ago(timed, 'aaaaaaaa'), [])
  assert.deepEqual(ago(timed, 'cccccccc'), [item.sessions?.[2]?.lastAt, true])
  await done(timed)
  // Its cost isn't known.
  const costed = await mountSessions(item, { ...given, amount: 'cost' })
  assert.deepEqual(ago(costed, 'aaaaaaaa'), [item.sessions?.[0]?.lastAt, true])
  await done(costed)
})

test('lists open sessions first, then those with the most time, three at most, and counts the rest', async () => {
  const [long, brief] = [session('aaaaaaaa', 120), session('bbbbbbbb', 5)]
  const item = workedOn(worker(), long, brief)
  for (const amount of ['none', 'time', 'cost'] as const) {
    const view = await mountSessions(item, {
      linked: [linked('aaaaaaaa'), linked('bbbbbbbb', { status: 'idle' })],
      amount,
    })
    assert.deepEqual(
      treeRows(view, list).map(({ key }) => key),
      ['change-page-session-bbbbbbbb', 'change-page-session-aaaaaaaa'],
      amount
    )
    await done(view)
  }
  const five = workedOn(
    worker(),
    ...[50, 40, 30, 20, 10].map((minutes) => session(`s${minutes}`, minutes))
  )
  const view = await mountSessions(five, { linked: [linked('s50')] })
  assert.deepEqual(rows(view), [
    '• Chat s50 50m',
    '• Session s40 40m',
    '• Session s30 30m',
    '2 more',
  ])
  assert.equal(
    nodes(view).find(({ key }) => key === 'change-page-sessions-more')?.children
      ?.length,
    2
  )
  await done(view)
})

test("has Orca show an open session, of another worktree too, and lines up the rows' ends", async () => {
  const item = workedOn(
    archived('2026-12-24-old'),
    session('aaaaaaaa', 9),
    session('bbbbbbbb', 8),
    session('cccccccc', 7)
  )
  const view = await mountSessions(item, {
    linked: [
      linked('aaaaaaaa', { status: 'working', terminalId: 't1' }),
      linked('bbbbbbbb', { status: 'idle' }),
      linked('cccccccc'),
    ],
  })
  const last = (id: string) => boxes(row(view, id)?.children).at(-1)
  assert.deepEqual(
    [last('aaaaaaaa')?.key, last('aaaaaaaa')?.props?.disabled],
    ['change-page-session-go-aaaaaaaa', undefined]
  )
  assert.equal(last('bbbbbbbb')?.props?.disabled, true, 'no terminal known')
  assert.deepEqual(
    [last('cccccccc')?.type, last('cccccccc')?.props?.width],
    ['Box', 25]
  )
  // 1px between the time and the button, and as much more room where there is none.
  assert.equal(boxes(row(view, 'aaaaaaaa')?.children).at(-2)?.props?.width, 1)
  await view.press({ label: 'Open the session Chat aaaaaaaa' })
  assert.deepEqual(asked(view.host, 'openspec.focusChat'), [
    { terminalId: 't1' },
  ])
  assert.equal(
    view.find({ testId: 'change-page-sessions-failed' }),
    null,
    'it showed'
  )
  await done(view)

  // Without an open one, no row leaves room for a button.
  const closed = await mountSessions(item, { linked: [linked('aaaaaaaa')] })
  assert.equal(boxes(row(closed, 'aaaaaaaa')?.children).length, 3)
  await done(closed)
})

/** The inputs of the requests `name` that the panel sent the worker, in order. */
const asked = (host: MockHost, name: string) =>
  (host.callsOf('plugin.request') as { name: string; input?: unknown }[])
    .filter((call) => call.name === name)
    .map(({ input }) => input)

test("says why a session couldn't be shown under the page's rows, not in the footer, and shows it as closed", async () => {
  const item = workedOn(worker(), session('aaaaaaaa', 9))
  let status: 'idle' | undefined = 'idle'
  const options = pageOf(
    item,
    () => ({
      linked: [linked('aaaaaaaa', status ? { status, terminalId: 't1' } : {})],
      open: [openChat('mine', { terminalId: 't2' })],
    }),
    () => {
      throw hostError('not_found', 'the terminal is closed')
    }
  )
  const view = await mountPanel(options)
  await view.emit('workspace.changed', focus('workspace-main'))
  await landed(view)
  status = undefined
  await view.press({ label: 'Open the session Chat aaaaaaaa' })
  await landed(view)
  const failed = "Couldn't open the session: the terminal is closed"
  assert.deepEqual(rows(view), ['• Chat aaaaaaaa 9m', failed])
  assert.deepEqual(footerRows(view), ['● Chat mine idle'])
  // One of the footer's goes there, and the page's line goes away.
  await view.press({ label: 'Open the session Chat mine' })
  await landed(view)
  assert.deepEqual(rows(view), ['• Chat aaaaaaaa 9m'])
  assert.deepEqual(footerRows(view), [failed, '● Chat mine idle'])
  await done(view)
})

test("shows the log's sessions with their times where Orca's lists can't be read", async () => {
  const item = workedOn(worker(), session('1a923ee0', 75))
  const view = await mountSessions(item, { fails: 'no history' })
  assert.deepEqual(rows(view), ['• Session 1a923ee0 1h 15m'])
  await done(view)
})

test("lists the sample changes' sessions, and reads none from Orca", async () => {
  const view = await mountSessions(change('mine'))
  await pressDataSwitch(view)
  const before = [chatRequests(view.host), changeRequests(view.host).length]
  await openPage(view, 'add-data-worker')
  assert.deepEqual(rows(view), [
    "● Load the worktree's changes in a worker working",
  ])
  await view.press({ label: 'Back to Changes' })
  await openPage(view, 'show-change-time')
  assert.deepEqual(rows(view), [
    '• Show how long changes take 12m',
    '• Session c04be8d7 1m',
  ])
  await view.press({ label: 'Back to Changes' })
  await showTab(view, 'archived')
  await openPage(view, 'archive/2026-12-11-pin-header-and-scroll-body')
  assert.deepEqual(rows(view), [
    "● Load the worktree's changes in a worker 8m",
    '• Pin the header and scroll the body 3h 52m',
  ])
  assert.deepEqual(
    [chatRequests(view.host), changeRequests(view.host).length],
    before
  )
  await done(view)
})

// What the sessions count for as a page works out how many rows of its view fit (see src/widgets/changes/room.ts), held
// to what they draw.
test("counts what a page's sessions use up of a layout, whatever their titles", async () => {
  for (const title of ['Chat', 'x'.repeat(300), '任'.repeat(300)]) {
    for (const reason of ['closed', title.repeat(9)]) {
      const { sessions, linked: open } = mostSessions(title)
      const item = workedOn(worker(), ...sessions)
      const closed = open.map(({ session }) => ({ session, title }))
      for (const [found, amount] of [
        [open, 'none'],
        [open.slice(0, 1), 'cost'],
        [closed, 'time'],
      ] as const) {
        const view = await mountSessions(
          item,
          { linked: [...found], amount },
          () => {
            throw hostError('not_found', reason)
          }
        )
        const holds = (state: string) => {
          const box = nodes(view).find(({ key }) => key === list)
          const count = changeSessionsNodes(item)
          const [drawn, uses] = box ? [sizeOf(box), weightOf(box)] : [0, 0]
          const of = `${title.slice(0, 4)}, ${found.length} ${amount}, ${state}: ${count} for ${drawn} that use ${uses}`
          assert.ok(drawn > 0 && count >= uses, of)
          // Little more, where all that they say is short.
          if (title === 'Chat' && reason === 'closed')
            assert.ok(count <= drawn + 6, of)
        }
        holds('listed')
        const button = `change-page-session-go-${sessions[0]?.id}`
        if (view.find({ testId: button })) {
          await view.press({ testId: button })
          await landed(view)
          assert.ok(view.find({ testId: 'change-page-sessions-failed' }))
          holds('one not shown')
        }
        await done(view)
      }
    }
  }
  assert.equal(changeSessionsNodes(worker()), 0, 'without sessions')
})
