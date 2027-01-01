import type { MockRequests, TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, mockHost, test } from 'orca/testing'
import { pluginIcon } from '../../entities/release'
import type {
  ChangesAnswer,
  ForProject,
  HookState,
  InstallAnswer,
  Logging,
  VersionsAnswer,
} from '../../shared/openspec'
import {
  aboutRequests,
  boxes,
  change,
  deferred,
  done,
  drawn,
  focus,
  hookAt,
  landed,
  listed,
  loggingRequests,
  mountPanel,
  mountWith,
  nodes,
  openGallery,
  openPage,
  pageTitle,
  pressAbout,
  remount,
  rootKeys,
  showTab,
  tabs,
  tabsOn,
  text,
  versions,
  withHeartbeats,
} from '../../testing'

// about-page: the page that the header's (i) button shows, in the mounted panel.

/** The panel over a worker that runs version `own` of the plugin and answers the page's requests with `requests`. */
const panelOver = (requests: MockRequests, own = '0.5.0') =>
  mountPanel({
    host: mockHost({
      requests: { 'openspec.mode': { dev: true, version: own }, ...requests },
    }),
  })

/** The panel on the About page, once its check found `answer`. */
async function openAbout(answer: VersionsAnswer, own?: string) {
  const view = await panelOver({ 'openspec.versions': answer }, own)
  await pressAbout(view)
  return view
}

/**
 * The panel on the About page over the worktree "workspace-main", in whose project the plugin itself logs as `logging`
 * says until a press changes that, with the hook not installed unless `hook` says. `requests` answer in place of these.
 */
async function openTimes({
  logging,
  hook = { kind: 'missing' },
  requests = {},
}: {
  logging: Logging
  hook?: HookState
  requests?: MockRequests
}) {
  let state = logging
  const host = mockHost({
    requests: {
      'openspec.mode': { dev: true, version: '0.5.0' },
      'openspec.versions': versions('0.5.0', { hook }),
      'openspec.changes': () => changesWith(state),
      'openspec.setLogging': (input) => {
        state = input.logging
        return { logging: state }
      },
      ...requests,
    },
  })
  const view = await mountPanel({
    host,
    persisted: { plugin: { dataSource: 'worktree' } },
  })
  await view.emit('workspace.changed', focus('workspace-main'))
  await pressAbout(view)
  return view
}

/** The worker's answer for a worktree without changes, in a project where the plugin logs as `logging` says. */
const changesWith = (logging: Logging): ChangesAnswer & ForProject => ({
  kind: 'changes',
  changes: [],
  logging,
})

/**
 * The (i) button, as [its name, its look, its warning]: 'filled' or 'plain', and the colour of the frame that warns
 * around it, which then holds the fill.
 */
const aboutButton = (view: TestPanel) => {
  const button = view.find({ testId: 'about-button' })
  const slot = view.find({ testId: 'about-slot' })
  const { border, background } = slot?.props ?? {}
  const filled = button?.props.variant === 'solid' || background === 'warning'
  return [button?.label, filled ? 'filled' : 'plain', border]
}

/**
 * What one of the page's three parts reads, in order: a name, a badge, a line or a command each as it is, a
 * callout's title after its colour, a busy indicator in round brackets, and a button in square ones. An image reads
 * as its `alt`, as a screen reader takes it, so as nothing where that is empty.
 */
function part(view: TestPanel, what: 'plugin' | 'times' | 'hook'): string[] {
  const words = (node: TreeSnapshot | string | null): string =>
    node === null
      ? ''
      : typeof node === 'string'
        ? node
        : (node.children ?? []).map(words).join('')
  const lines = (node: TreeSnapshot): string[] => {
    const { props } = node
    if (node.type === 'Spinner') return [`(${props?.label})`]
    if (node.type === 'Image') return props?.alt ? [`${props.alt}`] : []
    if (node.type === 'CodeView') return [`${props?.code}`]
    if (node.type === 'Button')
      return [
        props?.disabled ? `[${words(node)}, disabled]` : `[${words(node)}]`,
      ]
    if (node.type === 'Callout')
      return [
        `${props?.tone}: ${props?.title}`,
        ...boxes(node.children).flatMap(lines),
      ]
    if (node.type === 'Stack' || node.type === 'Box')
      return boxes(node.children).flatMap(lines)
    return [words(node)]
  }
  return nodes(view)
    .filter((node) => node.key === `about-${what}`)
    .flatMap(lines)
}

const link = 'github.com/arigalil/orca-openspec-logbook'
const pluginAbout = "Follow OpenSpec work in Orca's right sidebar."
/** What the plugin's part starts with, at version 0.5.0. */
const plugin = ['OpenSpec Logbook', 'v0.5.0', pluginAbout, link]
const hookAbout =
  "Logs the time and tokens that Claude Code spends on each change, and asks Claude to write each change's goal. The panel shows them."
const installCommand =
  'claude plugin install openspec-timing --marketplace arigalil/orca-openspec-logbook'
const hookUpdate = [
  'claude plugin marketplace update openspec-logbook',
  'claude plugin update openspec-timing@openspec-logbook --scope user',
]
const pluginUpdate = 'orca plugin update arigalil.openspec-logbook'
const ready = [
  'success: The hook is ready',
  'In chats that are already open, run /reload-plugins to use it.',
]
/** What the part on times and costs starts with, and what it goes on with for each state of the logging. */
const times = [
  'Times and costs',
  'The plugin itself can log the time and tokens that Claude Code spends on each change, with nothing to install. The panel shows them.',
]
const timesOff = [
  ...times,
  'neutral: Off in this project',
  "Once it is on, the plugin reads the files that Claude Code keeps of its sessions in this project, and writes times, token counts and names, never text, to a timing.jsonl in each change's folder.",
]
const timesOn = [...times, 'On in all worktrees of this project.']

// About button

test('[9NeUJQpfQ4o8MEcYltQOnJ] [cBmGOYC7ZeQdYBtQdiWckJ] shows the About page in place of the tabs and the list, and leaves it for what was there', async () => {
  const view = await openAbout(versions('0.5.0'))
  assert.deepEqual(
    [rootKeys(view), aboutButton(view)],
    [
      ['header', 'about-body'],
      ['About', 'filled', undefined],
    ]
  )
  await pressAbout(view)
  assert.deepEqual(
    [tabs(view), aboutButton(view)],
    [tabsOn('active'), ['About', 'plain', undefined]]
  )
  await showTab(view, 'archived')
  await pressAbout(view)
  assert.deepEqual([listed(view), tabs(view)], [[], []])
  await pressAbout(view)
  assert.deepEqual(tabs(view), tabsOn('archived'))
  await done(view)
})

test("[xxdiiBl1pT9hVxUIbTGPiV] [8V6OxWvFBI3cyjbGU9U4q1] goes back to the change's page it was opened from", async () => {
  const view = await mountWith([change('add-data-worker')])
  await openPage(view, 'add-data-worker')
  await pressAbout(view)
  assert.deepEqual(
    [pageTitle(view), rootKeys(view)],
    [null, ['header', 'about-body']]
  )
  await pressAbout(view)
  assert.equal(pageTitle(view), 'add-data-worker')
  await done(view)
})

test('[YqwOpr1e4Ec0TheDQjwcHM] takes the place of the component gallery, and the gallery its', async () => {
  const view = await panelOver({ 'openspec.versions': versions('0.5.0') })
  await openGallery(view)
  assert.deepEqual(
    [rootKeys(view), aboutButton(view)[1]],
    [['header', 'gallery-body'], 'plain']
  )
  await pressAbout(view)
  assert.deepEqual(
    [rootKeys(view), aboutButton(view)[1]],
    [['header', 'about-body'], 'filled']
  )
  await pressAbout(view)
  assert.deepEqual(
    tabs(view),
    tabsOn('active'),
    'not the gallery, which the page closed'
  )
  await done(view)
})

test('[xhVpjVIbsrl6zZT60rTMlL] opens on what was under the page once the panel is shown again', async () => {
  const view = await openAbout(versions('0.5.0'))
  const again = await remount(view)
  assert.deepEqual(
    [tabs(again), aboutButton(again)[1]],
    [tabsOn('active'), 'plain']
  )
  // Under it a change's page, which shows again too.
  await openPage(again, 'add-data-worker')
  await pressAbout(again)
  const onPage = await remount(again)
  assert.deepEqual(
    [pageTitle(onPage), aboutButton(onPage)[1]],
    ['add-data-worker', 'plain']
  )
  await done(onPage)
})

// The plugin on the About page

test('[lo2cw486TdE9afydO7nfUi] [GvCDstYtOWixjiiIvNDo3d] [VAy0IZWY0QBTgipppz5uUX] names the plugin, its version and what it does, and links to its repository', async () => {
  const view = await openAbout(versions('0.5.0'))
  assert.equal(
    text(view, 'about-title'),
    'About',
    'in the header, and the name on the line under it'
  )
  await view.press({ type: 'Link' })
  assert.deepEqual(view.host.callsOf('shell.openExternal'), [
    { url: `https://${link}` },
  ])
  const shown = view.find({ type: 'Link' })
  assert.deepEqual([shown?.text, shown?.props.href], [link, `https://${link}`])
  assert.deepEqual(part(view, 'plugin'), [
    'OpenSpec Logbook',
    'v0.5.0',
    pluginAbout,
    link,
    'Up to date.',
  ])
  await done(view)
})

test("[lo2cw486TdE9afydO7nfUi] [YyLf29TPS7hcYnJ5RV6hLo] [VyWjud8RwZ3OgbrJ2QjJMm] [VAy0IZWY0QBTgipppz5uUX] starts with the plugin's icon, in a place of its own above the name, whatever is known of the versions", async () => {
  const firstRows = (view: TestPanel) =>
    nodes(view)
      .filter(({ key }) => key === 'about-plugin')
      .flatMap(({ children }) => boxes(children))
      .slice(0, 2)
      .map(({ key, props, children }) => [
        key,
        props?.width,
        props?.height,
        props?.shrink,
        boxes(children).map((child) => [
          child.type,
          child.props?.src,
          child.props?.alt,
        ])[0],
      ])
  const icon = ['about-plugin-icon', 48, 48, false, ['Image', pluginIcon, '']]
  const gate = deferred<VersionsAnswer>()
  const waiting = await panelOver({ 'openspec.versions': () => gate.promise })
  await start(waiting, 'about-button')
  assert.deepEqual(firstRows(waiting)[0], icon, 'before the first answer')
  gate.resolve(versions('0.5.0'))
  await waiting.settled()
  await done(waiting)
  for (const answer of [
    versions('0.5.0'),
    versions('0.5.1'),
    versions(null, { origin: 'development' }),
  ]) {
    const view = await openAbout(answer)
    const [first, second] = firstRows(view)
    assert.deepEqual([first, second?.[0]], [icon, 'about-plugin-title'])
    await done(view)
  }
})

test("[YyLf29TPS7hcYnJ5RV6hLo] moves a part's version under its name where it doesn't fit beside it, so the name stays whole", async () => {
  const view = await openAbout(versions('0.16.10', { hook: hookAt('0.16.10') }))
  const wraps = ['plugin', 'hook'].map(
    (what) => view.find({ testId: `about-${what}-title` })?.props.wrap
  )
  assert.deepEqual(wraps, [true, true])
  await done(view)
})

test('shows the page at once, without a version nobody knows yet', async () => {
  const gate = deferred<VersionsAnswer>()
  const host = mockHost({
    requests: { 'openspec.versions': () => gate.promise },
  })
  const view = await mountPanel({ host })
  await start(view, 'about-button')
  assert.deepEqual(
    [part(view, 'plugin'), part(view, 'hook')],
    [
      ['OpenSpec Logbook', pluginAbout, link],
      ['Timing hook', hookAbout],
    ]
  )
  assert.equal(
    view.find({ testId: 'about-reading' })?.props.label,
    'Reading versions'
  )
  gate.resolve(versions('0.5.0'))
  await view.settled()
  assert.equal(view.find({ testId: 'about-reading' }), null)
  assert.deepEqual(part(view, 'hook'), [
    'Timing hook',
    'v0.5.0',
    hookAbout,
    'Up to date.',
  ])
  await done(view)
})

test('draws nothing that comes and goes above the link, which Orca ignores presses on while it moves', async () => {
  const above = (view: TestPanel) =>
    part(view, 'plugin').slice(0, part(view, 'plugin').indexOf(link))
  for (const answer of [
    versions('0.5.0'),
    versions('0.5.1'),
    versions(null, { origin: 'development' }),
  ]) {
    const view = await openAbout(answer)
    assert.deepEqual(above(view), plugin.slice(0, -1))
    await done(view)
  }
})

// Times and costs on the About page

test("[ATOEtVq25K86WtTGrhgEco] says between the plugin's part and the hook's that times are off in this project, and what the plugin does once they are on, over the button", async () => {
  const view = await openTimes({ logging: 'off' })
  assert.deepEqual(
    nodes(view)
      .map(({ key }) => key)
      .filter((key) => /^about-(plugin|times|hook)$/.test(key ?? '')),
    ['about-plugin', 'about-times', 'about-hook']
  )
  assert.deepEqual(part(view, 'times'), [...timesOff, '[Turn on]'])
  assert.deepEqual(
    loggingRequests(view.host),
    [],
    'nothing is turned on without a press'
  )
  await done(view)
})

test('[bmjdiKCgp7O5oNCZr68M2r] turns them on with a press, in all worktrees of the project, with a busy indicator meanwhile', async () => {
  const gate = deferred<{ logging: Logging }>()
  const view = await openTimes({
    logging: 'off',
    requests: { 'openspec.setLogging': () => gate.promise },
  })
  await start(view, 'about-times-button')
  assert.deepEqual(part(view, 'times'), [...timesOff, '(Turning on)'])
  gate.resolve({ logging: 'on' })
  await view.settled()
  assert.deepEqual(part(view, 'times'), [...timesOn, '[Turn off]'])
  assert.deepEqual(loggingRequests(view.host), [
    { logging: 'on', workspaceId: 'workspace-main' },
  ])
  await done(view)
})

test('[FFlnuXP2sr8xaMhOQlFiVO] turns them off again with a press', async () => {
  const view = await openTimes({ logging: 'on' })
  await view.press({ testId: 'about-times-button' })
  assert.deepEqual(part(view, 'times'), [...timesOff, '[Turn on]'])
  assert.deepEqual(loggingRequests(view.host), [
    { logging: 'off', workspaceId: 'workspace-main' },
  ])
  await done(view)
})

test('[LQW5m7p8KNNjDQqAI1aybQ] says to focus a worktree on this computer where none is, with no button', async () => {
  for (const kind of ['remote', 'no-worktree'] as const) {
    const view = await openTimes({
      logging: 'off',
      requests: { 'openspec.changes': { kind } },
    })
    assert.deepEqual(
      part(view, 'times'),
      [...times, 'Focus a worktree on this computer to turn this on.'],
      kind
    )
    await done(view)
  }
})

test("[m1nhG6hrOd4IyFV5mmYqth] says of a hook that logs here too that the panel shows what it logs, and where the plugin's own lines go", async () => {
  const view = await openTimes({ logging: 'on', hook: hookAt('0.5.0') })
  assert.deepEqual(part(view, 'times'), [
    ...timesOn,
    'The timing hook logs here too. The panel shows what the hook logs, and the plugin writes its own lines to openspec/.local/timing/plugin/, which Git ignores.',
    '[Turn off]',
  ])
  await done(view)
})

test('says nothing of a hook that is turned off, as it logs nothing', async () => {
  const view = await openTimes({
    logging: 'on',
    hook: { kind: 'off', version: '0.5.0' },
  })
  assert.deepEqual(part(view, 'times'), [...timesOn, '[Turn off]'])
  await done(view)
})

test("says why a press didn't go through, until the next one or until the page opens again, and keeps its button", async () => {
  let gate = deferred<{ logging: Logging }>()
  const view = await openTimes({
    logging: 'on',
    requests: {
      'openspec.setLogging': () => {
        gate = deferred<{ logging: Logging }>()
        return gate.promise
      },
    },
  })
  const fail = async () => {
    await start(view, 'about-times-button')
    assert.deepEqual(part(view, 'times'), [...timesOn, '(Turning off)'])
    gate.reject(new Error('The storage is full'))
    await view.settled()
  }
  const failed = [
    ...timesOn,
    '[Turn off]',
    "danger: Couldn't turn this off",
    'The storage is full',
  ]
  await fail()
  assert.deepEqual(part(view, 'times'), failed)
  await fail()
  assert.deepEqual(part(view, 'times'), failed)
  await pressAbout(view)
  await pressAbout(view)
  assert.deepEqual(part(view, 'times'), [...timesOn, '[Turn off]'])
  await done(view)
})

test("warns where Orca can't read what the plugin stored, with nothing to press", async () => {
  const view = await openTimes({
    logging: 'off',
    requests: { 'openspec.changes': { kind: 'changes', changes: [] } },
  })
  assert.deepEqual(part(view, 'times'), [
    ...times,
    "warning: Couldn't read whether this is on",
    "Orca couldn't read what the plugin has stored. The panel asks again by itself.",
  ])
  await done(view)
})

test("asks for the worktree's changes over the sample ones, which the plugin doesn't log", async () => {
  const view = await openAbout(versions('0.5.0'))
  assert.deepEqual(part(view, 'times'), [
    ...times,
    "Show the worktree's changes to turn this on.",
  ])
  await done(view)
})

test('keeps what a press changed over the answer to a read that began before it', () =>
  withHeartbeats(async (beat) => {
    const older = deferred<ChangesAnswer & ForProject>()
    const answers = [changesWith('off'), older.promise]
    const view = await openTimes({
      logging: 'off',
      requests: {
        'openspec.changes': () => answers.shift() ?? changesWith('on'),
      },
    })
    beat(5)
    await drawn()
    assert.equal(answers.length, 0, 'the older read runs')
    await start(view, 'about-times-button')
    assert.deepEqual(part(view, 'times'), [...timesOn, '[Turn off]'])
    older.resolve(changesWith('off'))
    await view.settled()
    assert.deepEqual(part(view, 'times'), [...timesOn, '[Turn off]'])
    await done(view)
  }))

test('follows what the reads say, as another panel may turn it on', () =>
  withHeartbeats(async (beat) => {
    const answers = [changesWith('off')]
    const view = await openTimes({
      logging: 'off',
      requests: {
        'openspec.changes': () => answers.shift() ?? changesWith('on'),
      },
    })
    assert.deepEqual(part(view, 'times'), [...timesOff, '[Turn on]'])
    beat(5)
    await landed(view)
    assert.deepEqual(part(view, 'times'), [...timesOn, '[Turn off]'])
    await done(view)
  }))

test('drops a press that ends once Orca focuses another worktree, whose own read says how it is there', async () => {
  const gate = deferred<{ logging: Logging }>()
  const view = await openTimes({
    logging: 'off',
    requests: { 'openspec.setLogging': () => gate.promise },
  })
  await start(view, 'about-times-button')
  const moving = view.emit('workspace.changed', focus('workspace-other'))
  await Promise.race([moving, drawn()])
  assert.deepEqual(part(view, 'times'), [...timesOff, '[Turn on]'])
  gate.resolve({ logging: 'on' })
  await view.settled()
  assert.deepEqual(part(view, 'times'), [...timesOff, '[Turn on]'])
  await done(view)
})

// The timing hook on the About page

test("[DZNotTRIIXy0GXW5WfWb4X] [s5IbXY90gRyqFegTe3jLlq] [aPsxwkV7q5RSuF4coffVYS] [S9T9rjhX1pIR5sub2zLStv] [IAt1hNLczoSZiv0CP1CAOk] says of a hook that isn't installed there that times and costs don't need it, and what it adds, over the command that installs it", async () => {
  const view = await openAbout(versions('0.5.0', { hook: { kind: 'missing' } }))
  assert.deepEqual(part(view, 'hook'), [
    'Timing hook',
    hookAbout,
    'neutral: Not installed',
    "Times and costs don't need it, as the plugin can log them by itself. The hook also asks Claude to write each change's goal.",
    installCommand,
    '[Install]',
  ])
  assert.deepEqual(
    aboutButton(view),
    ['About', 'filled', undefined],
    'no warning'
  )
  await done(view)
})

test("[iej6fLw2oomO6sJmfuf2hY] [tT9OBBnoxIByLUCdrMBYBw] [7vt0k9iuKHrZjqFCIDbDkF] [lQvZ1FOKeIZCBgGiayeAN8] shows the hook's state: its version, or why there is none to show", async () => {
  const states: [HookState, string[]][] = [
    [hookAt('0.5.0'), ['v0.5.0', hookAbout, 'Up to date.']],
    [
      { kind: 'off', version: '0.4.4' },
      ['v0.4.4', hookAbout, 'Turned off in Claude Code.'],
    ],
    [
      { kind: 'no-claude' },
      [
        hookAbout,
        "neutral: Claude Code wasn't found",
        "It isn't on this machine's PATH. Where it is installed, this installs the hook:",
        installCommand,
      ],
    ],
    [
      { kind: 'unknown', message: 'Not logged in' },
      [hookAbout, "warning: Couldn't read the hook's version", 'Not logged in'],
    ],
    [hookAt('unknown'), ['unknown', hookAbout]],
  ]
  for (const [hook, shown] of states) {
    const view = await openAbout(versions('0.5.0', { hook }))
    assert.deepEqual(part(view, 'hook'), ['Timing hook', ...shown], hook.kind)
    assert.deepEqual(
      aboutButton(view),
      ['About', 'filled', undefined],
      'no warning'
    )
    await done(view)
  }
})

// Copies that Orca doesn't update from Git

test("[Y5DQw9dGxLVSq0oxDoKEw4] [meQH9yXPYd5KwKAsQSVqmT] offers no update for a copy that wasn't installed from its Git URL, and says where it comes from", async () => {
  const origins = [
    ['catalog', 'Installed from a catalog. Orca keeps this copy up to date.'],
    ['folder', 'Installed from a folder, so it has no updates here.'],
    ['development', 'This is a development copy, so it has no updates here.'],
    [
      'unknown',
      "Orca didn't say where this copy comes from, so it has no updates here.",
    ],
  ] as const
  for (const [origin, says] of origins) {
    const view = await openAbout(
      versions('0.5.1', { origin, hook: hookAt('0.5.1') })
    )
    assert.deepEqual(
      [part(view, 'plugin'), aboutButton(view)[0]],
      [[...plugin, says], 'About'],
      origin
    )
    await done(view)
  }
})

// Installing and updating

/** Mounts the page over a worker whose first check finds `before` and each later one `after`, and whose install waits. */
async function mountInstalling(
  before: VersionsAnswer,
  after: VersionsAnswer = before
) {
  const answers = [before]
  let gate = deferred<InstallAnswer>()
  const view = await panelOver({
    'openspec.versions': () => answers.shift() ?? after,
    'openspec.install': () => {
      gate = deferred<InstallAnswer>()
      return gate.promise
    },
  })
  await pressAbout(view)
  const end = async (answer: InstallAnswer) => {
    gate.resolve(answer)
    await view.settled()
  }
  return { view, end }
}

/**
 * Presses a button whose request waits, without waiting for its end, only until the panel has drawn the press. Not for
 * a number of milliseconds: on a busy machine they can pass before the panel had its turn to draw.
 */
async function start(
  view: TestPanel,
  button: string | { role: 'button'; label: string }
) {
  const pressing = view.press(
    typeof button === 'string' ? { testId: button } : button
  )
  await Promise.race([pressing, drawn()])
}

test('[f652ueCC7tEUkOJLW8CJTk] [Iz0vCrBNErh0WGR3CPw1wh] installs the hook on a press, with a busy indicator meanwhile, and then says what open chats need', async () => {
  const { view, end } = await mountInstalling(
    versions('0.5.0', { hook: { kind: 'missing' } }),
    versions('0.5.0')
  )
  assert.deepEqual(
    aboutRequests(view.host),
    ['versions'],
    'nothing is installed without a press'
  )
  await start(view, 'about-hook-button')
  assert.deepEqual(part(view, 'hook').slice(-2), [
    installCommand,
    '(Installing)',
  ])
  await end({ kind: 'done' })
  assert.deepEqual(part(view, 'hook'), [
    'Timing hook',
    'v0.5.0',
    hookAbout,
    'Up to date.',
    ...ready,
  ])
  assert.deepEqual(aboutRequests(view.host), [
    'versions',
    'install hook',
    'versions',
  ])
  // The hint is for the visit it was installed on.
  await pressAbout(view)
  await pressAbout(view)
  assert.deepEqual(part(view, 'hook'), [
    'Timing hook',
    'v0.5.0',
    hookAbout,
    'Up to date.',
  ])
  await done(view)
})

test('[Ji3OrRqoCGf5z79IpK1xxX] [6jy7i8Ws3ysG0NnpB23IA9] [xFRDbnjKrbIKwP096X96KM] updates an outdated hook, and takes the warning away with it', async () => {
  const { view, end } = await mountInstalling(
    versions('0.5.0', { hook: hookAt('0.4.4') }),
    versions('0.5.0', { hook: hookAt('0.5.0') })
  )
  assert.deepEqual(aboutButton(view), [
    'Update available: 0.5.0',
    'filled',
    'warning',
  ])
  const outdated = [
    'Timing hook',
    'v0.4.4',
    hookAbout,
    'warning: Version 0.5.0 is available',
    ...hookUpdate,
  ]
  assert.deepEqual(part(view, 'hook'), [...outdated, '[Update to 0.5.0]'])
  await start(view, 'about-hook-button')
  assert.deepEqual(part(view, 'hook'), [...outdated, '(Updating)'])
  await end({ kind: 'done' })
  assert.deepEqual(part(view, 'hook'), [
    'Timing hook',
    'v0.5.0',
    hookAbout,
    'Up to date.',
    ...ready,
  ])
  assert.deepEqual(aboutButton(view), ['About', 'filled', undefined])
  await done(view)
})

test("[cWlfyU7r1m7arjVLtE9Bry] [8jec1OCsizZRZSJeCNidpa] holds the other button while one of the two updates, and offers a failed one again with the command's reason", async () => {
  const { view, end } = await mountInstalling(versions('0.5.1'))
  const outdated = [
    ...plugin,
    'warning: Version 0.5.1 is available',
    pluginUpdate,
  ]
  assert.deepEqual(part(view, 'plugin'), [...outdated, '[Update to 0.5.1]'])
  await start(view, 'about-hook-button')
  assert.deepEqual(part(view, 'plugin'), [
    ...outdated,
    '[Update to 0.5.1, disabled]',
  ])
  await end({ kind: 'failed', message: 'Could not reach github.com' })
  assert.deepEqual(part(view, 'plugin'), [...outdated, '[Update to 0.5.1]'])
  assert.deepEqual(part(view, 'hook').slice(-3), [
    '[Update to 0.5.1]',
    "danger: Couldn't install or update the hook",
    'Could not reach github.com',
  ])
  // Both buttons read the same, so their tooltips say what each is for.
  const hint = (what: string) =>
    view.find({ testId: `about-${what}-button` })?.props.tooltip
  assert.deepEqual(
    [hint('plugin'), hint('hook')],
    ['Update OpenSpec Logbook', 'Update the timing hook']
  )
  // Pressed again, the reason goes until there is a new one.
  await start(view, 'about-hook-button')
  assert.deepEqual(part(view, 'hook').at(-1), '(Updating)')
  await end({ kind: 'done' })
  await done(view)
})

test('[vnKm2vM7ZdWzzDRmp4BF5E] leaves an update of the plugin that asks for more access to the person', async () => {
  const { view, end } = await mountInstalling(
    versions('0.5.1', { hook: hookAt('0.5.1') })
  )
  await start(view, 'about-plugin-button')
  assert.equal(part(view, 'plugin').at(-1), '(Updating)')
  await end({ kind: 'needs-approval' })
  assert.deepEqual(part(view, 'plugin').slice(-2), [
    'warning: Waiting for your review',
    'This update asks Orca for more access. Until you review it in Settings → Plugins, this version stays.',
  ])
  assert.equal(part(view, 'plugin')[1], 'v0.5.0')
  assert.deepEqual(aboutRequests(view.host), ['versions', 'install plugin'])
  await done(view)
})

// Checking for a new release

test('[8SJOWC1cm70kNM7ErYFka7] [vbQF3HuOCbJObZU3ZN9dhN] checks each time the page opens and on Refresh there, showing what is known until the answer', async () => {
  let gate = deferred<VersionsAnswer>()
  const view = await panelOver({
    'openspec.versions': () => {
      gate = deferred<VersionsAnswer>()
      return gate.promise
    },
  })
  const answer = async (found: VersionsAnswer) => {
    gate.resolve(found)
    await view.settled()
  }
  await start(view, 'about-button')
  await answer(versions('0.5.1', { hook: hookAt('0.5.1') }))
  await pressAbout(view)
  assert.equal(aboutRequests(view.host).length, 1, 'not as it closes')
  await start(view, 'about-button')
  assert.equal(aboutRequests(view.host).length, 2)
  // The button waits for the check, which may change what it runs.
  assert.equal(part(view, 'plugin').at(-1), '[Update to 0.5.1, disabled]')
  await answer(versions('0.5.2', { hook: hookAt('0.5.1') }))
  assert.equal(part(view, 'plugin').at(-1), '[Update to 0.5.2]')
  await start(view, { role: 'button', label: 'Refresh' })
  assert.equal(aboutRequests(view.host).length, 3)
  assert.ok(view.find({ type: 'Spinner', label: 'Refreshing' }))
  await answer(versions('0.5.2', { hook: { kind: 'missing' } }))
  assert.equal(
    part(view, 'hook').at(-1),
    '[Install]',
    'what is installed is read again too'
  )
  await done(view)
})

test("[4MNTJjPiHuiwX3Frqm0VS8] says that it couldn't check, and keeps the release found before", async () => {
  const answers = [versions('0.5.1'), versions(null)]
  const view = await panelOver({
    'openspec.versions': () => answers.shift() ?? versions('0.5.1'),
  })
  const failed = () => view.find({ testId: 'about-check-failed' })?.props.title
  await pressAbout(view)
  assert.equal(failed(), undefined)
  await view.press({ role: 'button', label: 'Refresh' })
  assert.deepEqual(
    [failed(), aboutButton(view)[0]],
    ["Couldn't check for a new version", 'Update available: 0.5.1']
  )
  await view.press({ role: 'button', label: 'Refresh' })
  assert.equal(failed(), undefined)
  await done(view)
})

test('[PpZgIrGLlfIthgsZjCUKYL] shows a warning found before from the first draw, on every page', async () => {
  const view = await openAbout(versions('0.5.1'))
  await pressAbout(view)
  const again = await remount(view)
  const warning = ['Update available: 0.5.1', 'plain', 'warning']
  for (const tab of ['active', 'archived', 'specs'] as const) {
    if (tab !== 'active') await showTab(again, tab)
    assert.deepEqual(aboutButton(again), warning, tab)
  }
  await openGallery(again)
  assert.deepEqual(aboutButton(again), warning, 'gallery')
  await done(again)
})
