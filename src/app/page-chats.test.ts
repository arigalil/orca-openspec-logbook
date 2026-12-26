import type { MockHost, TestPanel } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import { isMarkFull, linkedChat } from '../entities/chat'
import type {
  Change,
  ChangesAnswer,
  ChatStatus,
  ChatsInput,
  LinkedChat,
  ListInput,
  Unchanged,
} from '../shared/openspec'
import {
  agentEvent,
  archived,
  change,
  chatsAnswer,
  focus,
  goBack,
  mountCounting,
  openPage,
  pageTitle,
  pressAbout,
  pressDataSwitch,
  scopeMemory,
  withHeartbeats,
} from '../testing'

// When the panel looks up the sessions of the change whose page shows (change-page, "Keeping a change's sessions
// current"). What it then holds of them is in src/entities/chat/data.test.ts, and how they are drawn in
// src/widgets/changes/page-sessions.test.tsx.

const scope = 'worktree:workspace-main'

/** The change that every chats request since `from` named, in order: null for a request that named none. */
const named = (host: MockHost, from = 0) =>
  (host.callsOf('plugin.request') as { name: string; input?: ChatsInput }[])
    .filter(({ name }) => name === 'openspec.chats')
    .slice(from)
    .map(({ input }) => input?.change ?? null)

/**
 * Runs `use` with the counting panel on a worktree whose changes `lists` gives, each answered `unchanged` while it is
 * the same array, and whose worker finds what `linked` gives for the change that a chats request names. The worktree keeps the page of
 * `page`, if given. `asked()` says what the chats requests since it was last called named (see `named`).
 */
async function withPage(
  {
    lists,
    linked,
    page,
  }: {
    lists: { active: Change[]; archive: Change[] }
    linked: (change: string) => LinkedChat[]
    page?: string
  },
  use: (given: {
    view: TestPanel
    draws: () => number
    asked: () => (string | null)[]
    beat: (seconds?: number) => Promise<void>
  }) => Promise<void>
): Promise<void> {
  const versions = new Map<Change[], string>()
  const versionOf = (list: Change[]) => {
    const version = versions.get(list) ?? `v${versions.size}`
    versions.set(list, version)
    return version
  }
  const answer = (list: Change[], input: unknown) => {
    const version = versionOf(list)
    return (input as ListInput | undefined)?.have === version
      ? { kind: 'unchanged' as const }
      : { kind: 'changes' as const, changes: list, version }
  }
  await withHeartbeats(async (step) => {
    const host = mockHost({
      requests: {
        'openspec.mode': { dev: true },
        'openspec.note': { note: '' },
        'openspec.changes': (input: unknown): ChangesAnswer | Unchanged =>
          answer(lists.active, input),
        'openspec.archive': (input: unknown) => {
          const list = answer(lists.archive, input)
          return list.kind === 'unchanged' ? list : { ...list, older: 0 }
        },
        'openspec.chats': (input: unknown) => {
          const named = (input as ChatsInput | undefined)?.change
          return {
            ...chatsAnswer([]),
            ...(named === undefined ? {} : { linked: linked(named) }),
          }
        },
      },
    })
    const { view, draws } = await mountCounting({
      host,
      persisted: {
        plugin: {
          dataSource: 'worktree',
          ...(page === undefined ? {} : scopeMemory({ page }, scope)),
        },
      },
    })
    await view.emit('workspace.changed', focus('workspace-main'))
    await view.settled()
    let before = 0
    const asked = () => {
      const since = named(host, before)
      before += since.length
      return since
    }
    const beat = async (seconds = 1) => {
      for (let i = 0; i < seconds; i++) {
        step()
        await view.settled()
      }
    }
    await use({ view, draws, asked, beat })
    assert.deepEqual(view.errors, [])
    await view.unmount()
  })
}

const scan = change('add-scan')
const one = (more: Partial<LinkedChat> = {}): LinkedChat[] => [
  { session: 'aaaaaaaa', title: 'Scan the folders', ...more },
]

test("looks up a change's sessions as its page opens, with each read while it shows, and not after", async () => {
  await withPage(
    { lists: { active: [scan], archive: [] }, linked: () => one() },
    async ({ view, asked, beat }) => {
      assert.deepEqual([...new Set(asked())], [null], 'the list shows')
      await openPage(view, 'add-scan')
      assert.deepEqual(asked(), ['add-scan'], 'at once')
      assert.equal(linkedChat('aaaaaaaa', false).title, 'Scan the folders')
      await beat(5)
      assert.deepEqual(asked(), ['add-scan'])
      // The About page shows in its place, and gives way to it again.
      await pressAbout(view)
      await beat(5)
      assert.deepEqual(asked(), [null])
      await pressAbout(view)
      assert.deepEqual(asked(), ['add-scan'], 'at once again')
      await goBack(view)
      await beat(5)
      assert.deepEqual(asked(), [null])
      // Over the sample changes nothing is read, their pages included.
      await pressDataSwitch(view)
      await openPage(view, 'add-data-worker')
      await beat(10)
      assert.deepEqual(asked(), [])
    }
  )
})

test('looks up the sessions of a page left open as soon as Orca names its worktree', async () => {
  await withPage(
    {
      lists: { active: [scan], archive: [] },
      linked: () => one(),
      page: 'add-scan',
    },
    async ({ view, asked }) => {
      assert.equal(pageTitle(view), 'add-scan Active')
      assert.equal(asked().at(-1), 'add-scan')
      assert.equal(linkedChat('aaaaaaaa', false).title, 'Scan the folders')
    }
  )
})

test("follows an agent in another worktree at once while its change's page shows, and draws nothing for what isn't new", async () => {
  let status: ChatStatus | undefined = 'working'
  await withPage(
    {
      lists: { active: [scan], archive: [] },
      linked: () => one(status ? { status } : {}),
      page: 'add-scan',
    },
    async ({ view, draws, asked, beat }) => {
      const elsewhere = (id: string, state: 'working' | 'done' | 'waiting') =>
        view.emit(
          'agent.status.changed',
          agentEvent(id, state, 'workspace-other')
        )
      const now = () => linkedChat('aaaaaaaa', false).status
      asked()
      assert.equal(now(), 'working')
      await elsewhere('aaaaaaaa-1', 'working')
      await elsewhere('bbbbbbbb-2', 'done')
      assert.deepEqual(asked(), [], 'nothing new, and not of this change')
      status = 'idle'
      await elsewhere('aaaaaaaa-1', 'done')
      assert.deepEqual([asked(), now()], [['add-scan'], 'idle'])
      await beat()
      draws()
      await beat(20)
      assert.deepEqual(
        [asked().length, draws()],
        [4, 0],
        'reads that learned nothing'
      )
      // It closed: its title stays.
      status = undefined
      await beat(5)
      assert.deepEqual(linkedChat('aaaaaaaa', false), {
        session: 'aaaaaaaa',
        title: 'Scan the folders',
      })
      // The mark of one that needs the person pulses, though the footer lists no chat.
      status = 'needs-you'
      await elsewhere('aaaaaaaa-1', 'waiting')
      const steps: boolean[] = []
      for (let i = 0; i < 4; i++) {
        await beat()
        steps.push(isMarkFull())
      }
      assert.deepEqual(steps, [false, true, false, true])
      await beat()
      await goBack(view)
      await beat()
      draws()
      for (let i = 0; i < 4; i++) {
        await beat()
        assert.equal(isMarkFull(), true, 'the page was left')
      }
      assert.equal(draws(), 0)
    }
  )
})

test("keeps a page's sessions as it follows its change into the archive and back, and looks them up there at once", async () => {
  const moved = 'archive/2026-12-26-add-scan'
  const lists = { active: [scan], archive: [] as Change[] }
  // The worker finds a log only under the key that the change has.
  const linked = (key: string) =>
    key === (lists.archive.length === 0 ? 'add-scan' : moved)
      ? one({ status: 'working', terminalId: 't1' })
      : []
  await withPage(
    { lists, linked, page: 'add-scan' },
    async ({ view, asked, beat }) => {
      const [known] = linked('add-scan')
      const follow = async (title: string, keys: string[]) => {
        asked()
        for (let i = 0; i < 5; i++) {
          await beat()
          assert.deepEqual(linkedChat('aaaaaaaa', false), known, `beat ${i}`)
        }
        assert.equal(pageTitle(view), title)
        assert.deepEqual(asked(), keys)
      }
      lists.active = []
      lists.archive = [archived('2026-12-26-add-scan')]
      await follow('add-scan Archived', ['add-scan', moved])
      lists.active = [scan]
      lists.archive = []
      await follow('add-scan Active', [moved, 'add-scan'])
    }
  )
})

test("reads once, not with every tool call, for an agent that runs where the worker doesn't find it", async () => {
  await withPage(
    {
      lists: { active: [scan], archive: [] },
      linked: () => one(),
      page: 'add-scan',
    },
    async ({ view, asked }) => {
      asked()
      for (let i = 0; i < 10; i++)
        await view.emit(
          'agent.status.changed',
          agentEvent('aaaaaaaa-1', 'working', 'workspace-other')
        )
      assert.deepEqual(asked(), ['add-scan'])
    }
  )
})
