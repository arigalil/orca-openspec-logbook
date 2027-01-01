// The panel's states that `orca plugin check` draws, each by its name, against a stand-in for Orca and for the
// plugin's worker; `orca plugin shot . --scenario <name>` takes a picture of one. Orca never loads this file.
//
// Each answers `openspec.versions` itself, so no check starts Claude Code or asks GitHub.

import type { CheckScenario } from 'orca/testing'
import { defineCheck } from 'orca/testing'
import type { ChangeMemory, LogView, RowAmount } from './entities/change'
import { sampleDesigns } from './entities/change'
import type {
  ChangeEvent,
  ChangesAnswer,
  ChatStatus,
  ChatsAnswer,
  DocumentId,
  ForProject,
  HookState,
  Logging,
  PluginOrigin,
  ScenariosAnswer,
  TaskGroup,
  VersionsAnswer,
} from './shared/openspec'
import { parseDesign } from './shared/openspec'
import {
  archived,
  artifacts,
  change,
  chatsAnswer,
  earlierChat,
  focus,
  group,
  hookAt,
  openChat,
  task,
  versions,
  worker,
} from './testing/fixtures'

/** The worker's answer for a worktree without changes, in whose project the plugin itself logs as `logging` says. */
const logs = (logging: Logging): ChangesAnswer & ForProject => ({
  kind: 'changes',
  changes: [],
  logging,
})

/**
 * The About page over a worker that found `answer`, with version 0.5.0 of the plugin running, and that answers for the
 * focused worktree with `changes`, where the plugin itself logs nothing unless given. A check can't press the (i) button,
 * but the page also opens by itself once the plugin was updated under it (see `resumeAbout`).
 */
const about = (
  answer: VersionsAnswer,
  changes: ChangesAnswer & ForProject = logs('off')
): CheckScenario => ({
  persisted: { plugin: { aboutVersion: '0.4.4' } },
  requests: {
    'openspec.mode': { dev: false, version: '0.5.0' },
    'openspec.versions': answer,
    'openspec.changes': changes,
  },
})

/** What a check of the versions finds right after the plugin's installation: the plugin up to date, and no hook. */
const withoutHook = versions('0.5.0', { hook: { kind: 'missing' } })

/** The same after such a check. */
const aboutTimes = (changes: ChangesAnswer & ForProject) =>
  about(withoutHook, changes)

/** The same, with the hook in the state `hook` and the plugin from its Git URL, up to date. */
const aboutHook = (hook: HookState) => about(versions('0.5.0', { hook }))

/** The same, with the hook up to date and a copy of the plugin from elsewhere. */
const aboutCopy = (origin: PluginOrigin) => about(versions('0.5.0', { origin }))

/** The Active tab over changes without a log, where nothing logs times, so that its header leads to where that can change. */
const unlogged: CheckScenario = {
  persisted: {
    plugin: {
      dataSource: 'worktree',
      versions: {
        askedAt: Date.now(),
        latest: '0.5.0',
        failed: false,
        installed: withoutHook,
      },
    },
  },
  requests: {
    'openspec.mode': { dev: false, version: '0.5.0' },
    'openspec.versions': withoutHook,
    'openspec.changes': {
      kind: 'changes',
      changes: [worker(3), { ...worker(6), name: 'a-finished-change' }],
      logging: 'off',
    },
  },
}

/** The Sessions footer over the sample changes and chats, open or collapsed, its earlier chats shown or not. */
const footer = (sessions: {
  open: boolean
  earlier: boolean
}): CheckScenario => ({
  persisted: { plugin: { sessions } },
  requests: {
    'openspec.mode': { dev: true, version: '0.5.0' },
    'openspec.versions': versions('0.5.0'),
  },
})

/** The footer over a worktree without changes, all of it open, once the worker answered `chats`. */
const worktreeFooter = (chats: ChatsAnswer): CheckScenario => ({
  persisted: {
    plugin: { dataSource: 'worktree', sessions: { open: true, earlier: true } },
  },
  requests: {
    'openspec.mode': { dev: true, version: '0.5.0' },
    'openspec.versions': versions('0.5.0'),
    'openspec.changes': { kind: 'changes', changes: [] },
    'openspec.chats': chats,
  },
})

/** Active changes with a chat on each but one, of each status, one with a name too long for its row, and the footer. */
const marked = (['working', 'needs-you', 'idle'] as const).map((status, n) => {
  const name =
    status === 'working'
      ? 'show-a-dot-on-the-row-of-the-change-a-session-is-on'
      : `change-${status}`
  return {
    chat: openChat(status, { status, changes: [name] }),
    item: { ...worker(n + 1), name },
  }
})
const markedList: CheckScenario = {
  persisted: {
    plugin: {
      dataSource: 'worktree',
      sessions: { open: true, earlier: false },
    },
  },
  requests: {
    'openspec.mode': { dev: true, version: '0.5.0' },
    'openspec.versions': versions('0.5.0'),
    'openspec.changes': {
      kind: 'changes',
      changes: [
        ...marked.map(({ item }) => item),
        { ...worker(0), name: 'change-without-a-session' },
      ],
    },
    'openspec.chats': chatsAnswer(marked.map(({ chat }) => chat)),
  },
}

/**
 * Active changes with their details shown, one for each thing those can say: a goal and a day, a goal of 80
 * characters, as long as agents are told to write one at most, which takes several lines, a day alone, a goal over
 * "No tasks yet.", that line alone, and neither a goal nor a day. The one with the long goal is under way, and the
 * others with tasks are done. With `page`, the page of the one under way.
 */
const expandedRows = ({
  page = false,
}: {
  page?: boolean
} = {}): CheckScenario => {
  const goal =
    'Read the changes of the focused worktree in the worker, and keep them up to date'
  const created = '2026-12-14'
  const noTasks = { completedTasks: 0, totalTasks: 0, taskGroups: [] }
  const changes = [
    { ...worker(3), created, goal },
    {
      ...worker(6),
      name: 'a-short-goal',
      created,
      goal: 'Show the time a change took',
    },
    { ...worker(6), name: 'without-a-goal', created },
    {
      ...worker(0),
      name: 'a-goal-without-tasks',
      goal: 'Try notes',
      ...noTasks,
    },
    { ...worker(0), name: 'without-tasks', ...noTasks },
    { ...worker(6), name: 'nothing-to-say' },
  ]
  const scope = {
    changes: Object.fromEntries(
      changes.map(({ name }) => [name, { details: true }])
    ),
    ...(page ? { page: 'add-data-worker' } : {}),
  }
  const context = {
    workspaceId: 'workspace-main',
    branch: 'main',
    displayName: 'main',
    terminals: [],
  }
  return {
    persisted: {
      plugin: {
        dataSource: 'worktree',
        memory: {
          scopes: { 'worktree:workspace-main': scope },
          recent: ['worktree:workspace-main'],
        },
      },
    },
    events: [{ event: 'workspace.changed', payload: { context } }],
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': { kind: 'changes', changes },
      'openspec.chats': chatsAnswer([]),
    },
  }
}

/**
 * Changes at each step of their progress: just created, with a proposal, a proposal and a design, all of the planning,
 * and then with tasks, none, some, all but one and all of them checked. Rows show busy times, which one change without
 * tasks has too. With `page`, that change's page, and with `archive`, the same changes in the archive, on its tab.
 */
const progressSteps = ({
  page,
  archive = false,
}: {
  page?: string
  archive?: boolean
} = {}): CheckScenario => {
  const planned = (...done: string[]) => {
    const state = (id: string) => (done.includes(id) ? 'done' : 'ready')
    return artifacts({
      proposal: state('proposal'),
      specs: state('specs'),
      design: state('design'),
      tasks: 'blocked',
    })
  }
  const tasks = (checked: number) => [
    group(
      '1. Work',
      ...Array.from({ length: 11 }, (_, n) => task(`1.${n + 1}`, n < checked))
    ),
  ]
  const timed = { busyMs: 6 * 60_000, cost: 2 }
  const changes = [
    change('just-created', [], planned()),
    change('proposed', [], planned('proposal')),
    { ...change('designed', [], planned('proposal', 'design')), ...timed },
    change('planned', [], planned('proposal', 'specs', 'design')),
    change('to-do', tasks(0)),
    { ...change('under-way', tasks(2)), ...timed },
    change('nearly-done', tasks(10)),
    change('all-done', tasks(11)),
  ]
  const scope = {
    changes: Object.fromEntries(
      changes.map(({ name }) => [name, { details: false }])
    ),
    ...(page === undefined ? {} : { page }),
    tab: archive ? 'archived' : 'active',
  }
  const context = {
    workspaceId: 'workspace-main',
    branch: 'main',
    displayName: 'main',
    terminals: [],
  }
  return {
    persisted: {
      plugin: {
        dataSource: 'worktree',
        rowAmount: 'time',
        memory: {
          scopes: { 'worktree:workspace-main': scope },
          recent: ['worktree:workspace-main'],
        },
      },
    },
    events: [{ event: 'workspace.changed', payload: { context } }],
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': { kind: 'changes', changes: archive ? [] : changes },
      'openspec.archive': {
        kind: 'changes',
        changes: changes.map((item) => ({
          ...item,
          name: `2026-12-18-${item.name}`,
          archived: true,
        })),
        older: 0,
      },
      'openspec.chats': chatsAnswer([
        openChat('a', { changes: ['designed', 'under-way'] }),
      ]),
    },
  }
}

/**
 * A workspace on a branch of another name, with a note of 80 characters, which takes several lines, and right after
 * it the facts.
 */
const notedWorkspace: CheckScenario = {
  persisted: { plugin: { dataSource: 'worktree' } },
  events: [
    {
      event: 'workspace.changed',
      payload: {
        context: {
          workspaceId: 'workspace-main',
          branch: 'aleksei/payment-retries',
          displayName: 'payment-retries',
          terminals: [],
        },
      },
    },
  ],
  requests: {
    'openspec.mode': { dev: true, version: '0.5.0' },
    'openspec.versions': versions('0.5.0'),
    'openspec.changes': { kind: 'changes', changes: [worker(3)] },
    'openspec.chats': chatsAnswer([]),
    'openspec.note': {
      note: 'Retry the payments that failed, with a growing delay, and log each retry we make',
    },
  },
}

/**
 * The page of a change under way, in a workspace: both names are too long for their lines in the header, and the goal
 * has 80 characters, which take several. Under the page's tasks, the footer is open, as tall as it gets. With
 * `archive`, the page of the same change in the archive, whose badge comes after its name.
 */
const longNames = ({
  archive = false,
}: {
  archive?: boolean
} = {}): CheckScenario => {
  const name = 'show-the-name-of-the-workspace-over-the-name-of-its-change'
  const folder = `2026-12-18-${name}`
  const page = archive ? `archive/${folder}` : name
  const item = {
    ...worker(3),
    name,
    created: '2026-12-14',
    goal: 'Show which workspace a change is in, on its page, over the name of that change',
  }
  return {
    persisted: {
      plugin: {
        dataSource: 'worktree',
        sessions: { open: true, earlier: true },
        memory: {
          scopes: { 'worktree:workspace-main': { changes: {}, page } },
          recent: ['worktree:workspace-main'],
        },
      },
    },
    events: [
      {
        event: 'workspace.changed',
        payload: {
          context: {
            workspaceId: 'workspace-main',
            branch: 'main',
            displayName: 'a-workspace-named-after-all-that-it-is-meant-for',
            terminals: [],
          },
        },
      },
    ],
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': { kind: 'changes', changes: archive ? [] : [item] },
      'openspec.archive': {
        kind: 'changes',
        changes: [{ ...item, name: folder, archived: true }],
        older: 0,
      },
      'openspec.chats': longest,
    },
  }
}

/**
 * The page of a change with 12 of its 48 tasks done, a time and a cost, with an open chat on it of the given `status`,
 * or, without one, none.
 */
const sessionOnPage = (status?: ChatStatus): CheckScenario => {
  const name = 'add-session-status'
  const groups = Array.from({ length: 4 }, (_, n) =>
    group(
      `${n + 1}. Part ${n + 1}`,
      ...Array.from({ length: 12 }, (_, i) =>
        task(`${n + 1}.${i + 1}`, n === 0)
      )
    )
  )
  const scope = { changes: {}, page: name }
  return {
    persisted: {
      plugin: {
        dataSource: 'worktree',
        sessions: { open: true, earlier: false },
        memory: {
          scopes: { 'worktree:workspace-main': scope },
          recent: ['worktree:workspace-main'],
        },
      },
    },
    events: [{ event: 'workspace.changed', payload: focus('workspace-main') }],
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': {
        kind: 'changes',
        changes: [
          { ...change(name, groups), busyMs: 73 * 60_000, cost: 12.35 },
        ],
      },
      'openspec.chats': chatsAnswer([
        openChat('a', status ? { status, changes: [name] } : {}),
      ]),
    },
  }
}

/**
 * The page of a change with more tasks than Orca draws, every group open, and two sessions. The group at work, the
 * second, has 500 of them and takes all the room, so the 49 others show the line that counts their ten, the first of
 * them at the top of the page, where a shot shows it.
 */
const longPage = (): CheckScenario => {
  const name = 'rewrite-the-importer'
  const tasksOf = (g: number) =>
    Array.from({ length: g === 2 ? 500 : 10 }, (_, i) =>
      task(
        `${g}.${i + 1}`,
        g === 1 || (g === 2 && i < 3),
        `Move part ${i + 1} over, with its tests, and remove the old one`
      )
    )
  const groups = Array.from({ length: 50 }, (_, i) =>
    group(`${i + 1}. Step ${i + 1} of the plan`, ...tasksOf(i + 1))
  )
  const opened = Object.fromEntries(
    groups.map(({ title }) => [`${title}\n0`, true])
  )
  const scope = { changes: { [name]: { groups: opened } }, page: name }
  const chats = (['working', 'idle'] as const).map((status) =>
    openChat(status, { status, changes: [name] })
  )
  return {
    persisted: {
      plugin: {
        dataSource: 'worktree',
        sessions: { open: true, earlier: false },
        memory: {
          scopes: { 'worktree:workspace-main': scope },
          recent: ['worktree:workspace-main'],
        },
      },
    },
    events: [{ event: 'workspace.changed', payload: focus('workspace-main') }],
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': { kind: 'changes', changes: [change(name, groups)] },
      'openspec.chats': chatsAnswer(chats),
    },
  }
}

/**
 * A list, on the Archived tab or the Active one, once the person had rows show `rowAmount`: finished changes, the longest
 * first, one that stopped part way, one without a timing log and one without tasks; and a session on an active change,
 * whose row in the footer ends as the Active tab's rows do. With `has`, what of times and costs the changes have: with
 * times alone, the list's header has "Cost" disabled, and with neither, it has no entries.
 */
const amountRows = ({
  tab,
  rowAmount,
  has = 'costs',
}: {
  tab: 'active' | 'archived'
  rowAmount: 'time' | 'cost'
  has?: 'costs' | 'times' | 'neither'
}): CheckScenario => {
  const spent = (minutes: number, cost: number) => ({
    ...(has === 'neither' ? {} : { busyMs: minutes * 60_000 }),
    ...(has === 'costs' ? { cost } : {}),
  })
  const work = (checked: number, total: number) => [
    group(
      '1. Work',
      ...Array.from({ length: total }, (_, n) =>
        task(`1.${n + 1}`, n < checked)
      )
    ),
  ]
  const named = (name: string, day: number, groups: TaskGroup[]) =>
    tab === 'archived'
      ? archived(`2026-12-${day}-${name}`, groups)
      : change(name, groups)
  const changes = [
    {
      ...named('track-the-change-of-each-session', 24, work(24, 24)),
      ...spent(379, 96),
    },
    { ...named('show-proposals', 23, work(31, 31)), ...spent(75, 40) },
    { ...named('stopped-part-way', 22, work(3, 8)), ...spent(150, 51) },
    named('without-a-log', 21, work(7, 7)),
    { ...named('without-tasks', 20, []), ...spent(6, 1.35) },
  ]
  const underWay = { ...worker(3), ...spent(31, 10) }
  return {
    persisted: { plugin: { dataSource: 'worktree', shownTab: tab, rowAmount } },
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': {
        kind: 'changes',
        changes: tab === 'active' ? [underWay, ...changes] : [underWay],
      },
      'openspec.archive': {
        kind: 'changes',
        changes: tab === 'active' ? [] : changes,
        older: 0,
      },
      'openspec.chats': chatsAnswer([
        openChat('working', {
          status: 'working',
          changes: ['add-data-worker'],
        }),
      ]),
    },
  }
}

/**
 * The view of `document` of the sample change keyed `key`, on its page, which shows at once, with the rows of a
 * design that `design` opens or collapses (see `ChangeMemory`). A check has no heartbeat, by which a worktree's
 * documents are read (see `refreshDocuments`).
 */
const sampleDocument = (
  key: string,
  document: DocumentId,
  design?: Readonly<Record<string, boolean>>
): CheckScenario => {
  const changes = {
    [key]: {
      view: 'artifacts',
      artifact: document,
      ...(design === undefined ? {} : { design }),
    },
  }
  const tab = key.startsWith('archive/') ? 'archived' : 'active'
  const scope = { changes, tab, page: key }
  return {
    persisted: {
      plugin: { memory: { scopes: { sample: scope }, recent: ['sample'] } },
    },
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
    },
  }
}

/** A design with every decision open, by the ids of its rows (see `chooseDesignRows`), its sections open already. */
const openDecisions = (key: string) => {
  const { sections } = parseDesign(sampleDesigns[key] ?? '')
  const ids = sections.flatMap(({ title, decisions = [] }) =>
    decisions.map((it) => `${title}\n0\n${it.title}\n0`)
  )
  return Object.fromEntries(ids.map((id) => [id, true]))
}

/** The same view of a worktree's change, with the line that shows in the place of a document, here until it is read. */
const unreadDocument = (document: DocumentId): CheckScenario => ({
  persisted: {
    plugin: {
      dataSource: 'worktree',
      memory: {
        scopes: {
          'worktree:workspace-main': {
            changes: {
              'add-data-worker': { view: 'artifacts', artifact: document },
            },
            page: 'add-data-worker',
          },
        },
        recent: ['worktree:workspace-main'],
      },
    },
  },
  events: [
    {
      event: 'workspace.changed',
      payload: {
        context: {
          workspaceId: 'workspace-main',
          branch: 'main',
          displayName: 'main',
          terminals: [],
        },
      },
    },
  ],
  requests: {
    'openspec.mode': { dev: true, version: '0.5.0' },
    'openspec.versions': versions('0.5.0'),
    'openspec.changes': { kind: 'changes', changes: [worker(3)] },
    'openspec.chats': chatsAnswer([]),
  },
})

/**
 * A view of the sample change keyed `key`, on its page, which shows at once (see `sampleDocument`): its `log` view, or,
 * without one, its tasks, with the details of `tasks` shown and `scenarios` open under them (see `ChangeMemory`). With
 * `rowAmount`, once the person had rows show that.
 */
const samplePage = (
  key: string,
  {
    log,
    rowAmount,
    ...opened
  }: {
    log?: LogView
    rowAmount?: RowAmount
  } & Pick<ChangeMemory, 'tasks' | 'scenarios'>
): CheckScenario => {
  const changes = { [key]: { ...(log ? { view: 'log', log } : {}), ...opened } }
  const tab = key.startsWith('archive/') ? 'archived' : 'active'
  const scope = { changes, tab, page: key }
  const memory = { scopes: { sample: scope }, recent: ['sample'] }
  return {
    persisted: { plugin: { memory, ...(rowAmount ? { rowAmount } : {}) } },
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
    },
  }
}

/**
 * The event that focuses the workspace "main" on `branch`. Another one, for a page that shows already, has the panel
 * read the worktree again, and with it what that page shows, as a check has no heartbeat.
 */
const onBranch = (branch: string) => {
  const payload = focus('workspace-main')
  return {
    event: 'workspace.changed' as const,
    payload: { context: payload.context && { ...payload.context, branch } },
  }
}

/**
 * The Events view of a worktree's change with a log of 1,000 lines, over the longest footer: the worker sends the 500
 * latest, and the page shows as many of them as a layout takes, once they are read (see `onBranch`).
 */
const longEvents = (): CheckScenario => {
  const name = 'rewrite-the-importer'
  const minute = 60_000
  const tasks = Array.from({ length: 1000 }, (_, i) =>
    task(
      `1.${i + 1}`,
      true,
      `Move part ${i + 1} over, with its tests, and remove the old one`
    )
  )
  const events = tasks.slice(500).map(
    ({ id }, i): ChangeEvent => ({
      at: (500 + i) * minute,
      kind: 'task',
      id,
      done: true,
    })
  )
  const scope = {
    changes: { [name]: { view: 'log', log: 'events' } },
    page: name,
  }
  return {
    persisted: {
      plugin: {
        dataSource: 'worktree',
        sessions: { open: true, earlier: true },
        memory: {
          scopes: { 'worktree:workspace-main': scope },
          recent: ['worktree:workspace-main'],
        },
      },
    },
    events: [onBranch('main'), onBranch('importer')],
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': {
        kind: 'changes',
        changes: [
          {
            ...change(name, [group('1. Every part', ...tasks)]),
            busyMs: 999 * minute,
          },
        ],
      },
      'openspec.events': {
        kind: 'events',
        start: 0,
        events: events.reverse(),
        older: 500,
      },
      'openspec.chats': longest,
    },
  }
}

/**
 * The Tasks view of a worktree's change, the details of its first task shown, whose `text` names scenarios, those with
 * the IDs `open` open. The panel asks for them as the page opens: with an `answer`, it was given or thrown, and without
 * one, they are still being read.
 */
const scenariosPage = ({
  text,
  answer,
  open = [],
  chats = chatsAnswer([]),
}: {
  text: string
  answer?: () => ScenariosAnswer
  open?: readonly string[]
  chats?: ChatsAnswer
}): CheckScenario => {
  const name = 'read-the-specs'
  const left = { tasks: ['1:1'], scenarios: open.map((id) => `1:1:${id}`) }
  const tasks = [task('1.1', false, text), task('1.2', false)]
  return {
    persisted: {
      plugin: {
        dataSource: 'worktree',
        sessions: { open: true, earlier: true },
        memory: {
          scopes: {
            'worktree:workspace-main': {
              changes: { [name]: left },
              page: name,
            },
          },
          recent: ['worktree:workspace-main'],
        },
      },
    },
    events: [onBranch('main')],
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
      'openspec.changes': {
        kind: 'changes',
        changes: [change(name, [group('1. Specs', ...tasks)])],
      },
      'openspec.chats': chats,
      // The panel drops an answer for another worktree and goes on waiting for its own, which the check would wait for.
      'openspec.scenarios': answer ?? {
        kind: 'scenarios',
        scenarios: [],
        workspaceId: 'workspace-other',
      },
    },
  }
}

/** That page for a task that names two scenarios: until they are read, or, with `error`, once they couldn't be for that. */
const unreadScenarios = (error?: string): CheckScenario =>
  scenariosPage({
    text: 'Parse a spec into its requirements and their scenarios.\nVerify with tests on [SPEC-1] and [SPEC-2].',
    ...(error
      ? {
          answer: () => {
            throw new Error(error)
          },
        }
      : {}),
  })

/**
 * That page for a task that names 1,000 scenarios, two of them open, over the longest footer: as many show as a layout
 * takes under one task, and a line counts the others.
 */
const manyScenarios = (): CheckScenario => {
  const scenarios = Array.from({ length: 1000 }, (_, i) => ({
    id: `SPEC-${i + 1}`,
    capability: 'specs',
    requirement: `Step ${Math.floor(i / 20) + 1} of the plan`,
    title: `Part ${i + 1} of a spec`,
    text: '- **GIVEN** a spec with that part\n- **WHEN** the panel reads it\n- **THEN** the part shows',
  }))
  const ids = scenarios.map(({ id }) => id)
  return scenariosPage({
    text: `Read every part of a spec (${ids.map((id) => `[${id}]`).join(', ')}).`,
    answer: () => ({ kind: 'scenarios', scenarios }),
    open: ids.slice(0, 2),
    chats: longest,
  })
}

/**
 * A state for a picture of the README's manual or of the plugin's page in Orca's directory, which
 * `scripts/pictures.mjs` takes: the sample changes on `tab`, or the page of the change keyed `page`, with what the
 * person chose for `changes`, rows that show `rowAmount`, and the footer collapsed (`open: false`) or with its
 * earlier chats shown.
 */
const picture = ({
  tab = 'active',
  page,
  changes = {},
  rowAmount,
  open = true,
  earlier = false,
}: {
  tab?: 'active' | 'archived'
  page?: string
  changes?: Record<string, ChangeMemory>
  rowAmount?: RowAmount
  open?: boolean
  earlier?: boolean
}): CheckScenario => {
  const scope = { changes, tab, ...(page ? { page } : {}) }
  return {
    persisted: {
      plugin: {
        memory: { scopes: { sample: scope }, recent: ['sample'] },
        sessions: { open, earlier },
        ...(rowAmount
          ? { rowAmounts: { active: rowAmount, archive: rowAmount } }
          : {}),
      },
    },
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
    },
  }
}

/** As many chats as the footer lists at most, each with a title too long for its row and as many changes as fit. */
const tenOf = <T>(make: (n: number) => T): T[] =>
  Array.from({ length: 10 }, (_, n) => make(n))
const changesOf = (n: number) =>
  ['a', 'b', 'c'].map((part) => `archive/2026-12-01-change-${n}-${part}`)
const longest = chatsAnswer(
  tenOf((n) => ({
    ...openChat(`open-${n}`, {
      status: n < 3 ? 'needs-you' : n < 6 ? 'working' : 'idle',
      changes: changesOf(n),
    }),
    title: `${n + 1}. A chat whose title is far too long for its row, as its first message often is`,
    moreChanges: 2,
  })),
  tenOf((n) => ({
    ...earlierChat(`earlier-${n}`, n + 1, ...changesOf(n)),
    moreChanges: 2,
  })),
  { openCount: 12, earlierCount: 14 }
)

export default defineCheck({
  changes: {
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0'),
    },
  },
  'changes, sessions on them': markedList,
  'changes, expanded': expandedRows(),
  'changes, costs': amountRows({ tab: 'active', rowAmount: 'cost' }),
  'changes, no cost to show': amountRows({
    tab: 'active',
    rowAmount: 'cost',
    has: 'times',
  }),
  'changes, no log': amountRows({
    tab: 'active',
    rowAmount: 'time',
    has: 'neither',
  }),
  'archive, busy times': amountRows({ tab: 'archived', rowAmount: 'time' }),
  'changes, each step of progress': progressSteps(),
  'archive, each step of progress': progressSteps({ archive: true }),
  'workspace with a note': notedWorkspace,
  'change page, goal': expandedRows({ page: true }),
  'change page, long names': longNames(),
  'change page, archived with long names': longNames({ archive: true }),
  'change page, just created': progressSteps({ page: 'just-created' }),
  'change page, still planned': progressSteps({ page: 'designed' }),
  'change page, under way': progressSteps({ page: 'under-way' }),
  'change page, all done': progressSteps({ page: 'all-done' }),
  'change page, archived without tasks': progressSteps({
    page: 'archive/2026-12-18-designed',
    archive: true,
  }),
  'change page, archived with tasks left': progressSteps({
    page: 'archive/2026-12-18-under-way',
    archive: true,
  }),
  'change page, no session on it': sessionOnPage(),
  'change page, session working': sessionOnPage('working'),
  'change page, session needs you': sessionOnPage('needs-you'),
  'change page, session idle': sessionOnPage('idle'),
  'change page, more tasks than fit': longPage(),
  'tasks on a page, busy times': samplePage('show-change-time', {
    rowAmount: 'time',
  }),
  'tasks on a page, costs': samplePage('show-change-time', {
    rowAmount: 'cost',
  }),
  'tasks on a page, no log': samplePage('add-data-worker', {
    rowAmount: 'time',
  }),
  // Two requirements, and among their scenarios one whose title takes two lines at 280px.
  'scenarios of a task': samplePage('add-data-worker', { tasks: ['2:4'] }),
  // The one open has a code block among its steps.
  'scenarios of a task, one open': samplePage('add-data-worker', {
    tasks: ['2:4'],
    scenarios: ['2:4:FAIL-1'],
  }),
  // Its text has the title of its scenario in place of an ID, in yellow.
  'scenarios of a task, named in its text': samplePage('add-data-worker', {
    tasks: ['3:5'],
  }),
  'scenarios of a task, not read yet': unreadScenarios(),
  'scenarios of a task, read failed': unreadScenarios(
    "EACCES: permission denied, open 'openspec/specs/change-page/spec.md'"
  ),
  'scenarios of a task, more than fit': manyScenarios(),
  'time on a page, busy times': samplePage('show-change-time', {
    log: 'spent',
    rowAmount: 'time',
  }),
  'time on a page, costs': samplePage('show-change-time', {
    log: 'spent',
    rowAmount: 'cost',
  }),
  'proposal on a page': sampleDocument('add-data-worker', 'proposal'),
  'proposal with a table': sampleDocument(
    'archive/2026-12-08-note-panel-limits',
    'proposal'
  ),
  'proposal not read yet': unreadDocument('proposal'),
  'design on a page': sampleDocument('add-data-worker', 'design'),
  'design, everything open': sampleDocument(
    'add-data-worker',
    'design',
    openDecisions('add-data-worker')
  ),
  'design, numbered decisions open': sampleDocument(
    'add-openspec-panel',
    'design',
    openDecisions('add-openspec-panel')
  ),
  'design not read yet': unreadDocument('design'),
  'events on a page': samplePage('add-openspec-panel', { log: 'events' }),
  'events of an archived change': samplePage(
    'archive/2026-12-08-note-panel-limits',
    { log: 'events' }
  ),
  'events, more than fit': longEvents(),
  'list, nothing logs times': unlogged,
  'sessions, earlier chats shown': footer({ open: true, earlier: true }),
  'sessions, collapsed': footer({ open: false, earlier: false }),
  'sessions, longest': worktreeFooter(longest),
  'sessions, no chat': worktreeFooter(chatsAnswer([])),
  'about, up to date': aboutHook(hookAt('0.5.0')),
  'about, both outdated': about(versions('0.5.1', { hook: hookAt('0.4.4') })),
  'about, times off': aboutTimes(logs('off')),
  'about, times on': aboutTimes(logs('on')),
  'about, times next to the hook': about(versions('0.5.0'), logs('on')),
  'about, times without a worktree': aboutTimes({ kind: 'remote' }),
  'about, hook turned off': aboutHook({ kind: 'off', version: '0.4.4' }),
  'about, no Claude Code': aboutHook({ kind: 'no-claude' }),
  'about, hook unknown': aboutHook({
    kind: 'unknown',
    message: 'Not logged in',
  }),
  'about, development copy': aboutCopy('development'),
  'about, check failed': about(versions(null)),
  'readme, active': picture({
    changes: {
      'add-data-worker': { details: false },
      'show-change-time': { details: true },
    },
    rowAmount: 'cost',
  }),
  'readme, archive': picture({
    tab: 'archived',
    changes: { 'archive/2026-12-09-try-html-panel': { details: true } },
    rowAmount: 'time',
  }),
  'readme, change': picture({
    page: 'show-change-time',
    rowAmount: 'time',
  }),
  'readme, scenarios': picture({
    page: 'add-data-worker',
    changes: {
      'add-data-worker': { tasks: ['2:1'], scenarios: ['2:1:READ-1'] },
    },
    open: false,
  }),
  'readme, spent': picture({
    page: 'show-change-time',
    changes: { 'show-change-time': { view: 'log', log: 'spent' } },
    rowAmount: 'cost',
  }),
  'readme, events': picture({
    page: 'show-change-time',
    changes: { 'show-change-time': { view: 'log', log: 'events' } },
  }),
  'readme, documents': picture({
    page: 'add-data-worker',
    changes: {
      'add-data-worker': {
        view: 'artifacts',
        artifact: 'proposal',
        sections: { 'What Changes\n0': false },
      },
    },
  }),
  'readme, sessions': picture({ earlier: true }),
  'readme, about': about(versions('0.5.1', { hook: hookAt('0.4.4') })),
  'listing, progress': picture({ open: false }),
  'listing, costs': picture({
    changes: {
      'add-data-worker': { details: false },
      'show-change-time': { details: true },
    },
    rowAmount: 'cost',
    open: false,
  }),
  'listing, change': picture({
    page: 'show-change-time',
    rowAmount: 'time',
    open: false,
  }),
  'listing, spent': picture({
    page: 'show-change-time',
    changes: { 'show-change-time': { view: 'log', log: 'spent' } },
    rowAmount: 'cost',
    open: false,
  }),
  'listing, events': picture({
    page: 'show-change-time',
    changes: { 'show-change-time': { view: 'log', log: 'events' } },
    open: false,
  }),
  'listing, proposal': picture({
    page: 'add-data-worker',
    changes: {
      'add-data-worker': {
        view: 'artifacts',
        artifact: 'proposal',
        sections: { 'What Changes\n0': false },
      },
    },
    open: false,
  }),
  'listing, design': picture({
    page: 'add-data-worker',
    changes: { 'add-data-worker': { view: 'artifacts', artifact: 'design' } },
    open: false,
  }),
  'listing, requirements': picture({
    page: 'add-data-worker',
    changes: { 'add-data-worker': { tasks: ['2:4'] } },
    open: false,
  }),
  'listing, scenarios': picture({
    page: 'add-data-worker',
    changes: {
      'add-data-worker': { tasks: ['2:1'], scenarios: ['2:1:READ-1'] },
    },
    open: false,
  }),
  'listing, sessions': picture({ earlier: true }),
  'listing, session': picture({ page: 'add-data-worker', open: false }),
})
