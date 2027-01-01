// Runs src/worker.ts's activate(orca) with the orca object Orca passes, over a mock host whose
// focused workspace and workspace list each test sets, and folders made for the test.
import { realpathSync, statSync } from 'node:fs'
import {
  chmod,
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  symlink,
  utimes,
  writeFile,
} from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { env } from 'node:process'
import { mock } from 'node:test'
import { setImmediate } from 'node:timers/promises'
import type { TestPanel } from 'orca/testing'
import { assert, hostError, mockHost, mountWorker, test } from 'orca/testing'
import type { Entry } from './session-timing'
import type { Bookmark } from './session-timing/bookmark'
import type {
  ArchiveAnswer,
  ChangesAnswer,
  ChatsAnswer,
  ListInput,
  Unchanged,
} from './shared/openspec'
import {
  agentEvent,
  answerTokens,
  bash,
  command,
  ends,
  focus,
  headerEntries,
  logLines,
  minute,
  mountPanel,
  openPage,
  pressAbout,
  pressHeader,
  runs,
  save,
  sent,
  sessionFile,
  sessionStart,
  tasksText,
  typed,
  versions,
  withWorktree,
  writeEntries,
} from './testing'
import * as main from './worker'
import { readMode, readOwnVersion } from './worker'

/** The context `workspace.readContext` answers for a focused workspace with the given id. */
function focused(workspaceId?: string) {
  return {
    ...(workspaceId ? { workspaceId } : {}),
    branch: 'main',
    displayName: 'main',
    terminals: [],
  }
}

/** A `workspace.list` row. */
function row(id: string, path: string, hostId: string | null = 'local') {
  return {
    id,
    kind: 'worktree',
    name: 'main',
    project: 'app',
    path,
    branch: 'main',
    hostId,
  }
}

/** The id of the worktree most tests focus, which every answer about it names. */
const wt = 'identity:app::wt'

/**
 * What `request` answers for a workspace, beside the changes it may hold. For one on this computer, the answer about the
 * active changes says too that the plugin's own logging is off there.
 */
const bare = (
  request: string,
  kind: string,
  workspaceId: string | null = wt
) => ({
  kind,
  workspaceId,
  ...(request === 'openspec.changes'
  && kind !== 'no-worktree'
  && kind !== 'remote'
    ? { logging: 'off' }
    : {}),
})

/** The worker over a host focused on `context`, listing `rows`. */
function mountOver(context: unknown, rows: unknown[] = [], truncated = false) {
  const host = mockHost({
    results: {
      'workspace.readContext': context,
      'workspace.list': { workspaces: rows, truncated },
    },
  })
  return mountWorker(main, { host })
}

/** Both requests: they look the focused worktree up the same way. */
const requests = ['openspec.changes', 'openspec.archive'] as const

type ListAnswer = ChangesAnswer | ArchiveAnswer | Unchanged

/** An answer without the version that names its list, which differs with every run of the worker. */
function unversioned(answer: ListAnswer): ListAnswer {
  if (answer.kind !== 'changes') return answer
  const { version: _, ...rest } = answer
  return rest
}

/** Every file under `folder`, as [its path, its text, when it last changed], to tell whether a request changed any. */
async function filesIn(folder: string): Promise<unknown[]> {
  const entries = await readdir(folder, { withFileTypes: true })
  const found = entries.map(async (entry) => {
    const path = `${folder}/${entry.name}`
    return entry.isDirectory()
      ? filesIn(path)
      : [[path, await readFile(path, 'utf8'), (await stat(path)).mtimeMs]]
  })
  return (await Promise.all(found)).flat()
}

test("answers no-worktree when no workspace is focused, or Orca doesn't give its id", async () => {
  for (const context of [null, focused()]) {
    const worker = await mountOver(context, [
      row('identity:app::/repo', '/repo'),
    ])
    for (const request of requests) {
      assert.deepEqual(await worker.request(request), {
        kind: 'no-worktree',
        workspaceId: null,
      })
    }
    assert.deepEqual(worker.logs, [])
    assert.deepEqual(worker.refusals, [])
    await worker.deactivate()
  }
})

test('answers no-worktree, and logs it, when the workspace list has no row for the focused one', async () => {
  const worker = await mountOver(
    focused('identity:app::/gone'),
    [row('identity:app::/repo', '/repo')],
    true
  )
  for (const request of requests) {
    assert.deepEqual(await worker.request(request), {
      kind: 'no-worktree',
      workspaceId: 'identity:app::/gone',
    })
  }
  assert.deepEqual(
    worker.logs,
    requests.map(
      (request) =>
        `${request}: workspace.list has no workspace identity:app::/gone (the list was cut short)`
    )
  )
  await worker.deactivate()
})

test('answers remote for a worktree on another host, without reading anything', async () => {
  for (const hostId of ['ssh:build-box', 'runtime:container']) {
    const worker = await mountOver(focused('identity:app::/repo'), [
      row('identity:app::/repo', '/nowhere', hostId),
    ])
    for (const request of requests)
      assert.deepEqual(await worker.request(request), {
        kind: 'remote',
        workspaceId: 'identity:app::/repo',
      })
    await worker.deactivate()
  }
})

test('answers no-openspec when the worktree has no `openspec` folder', async () => {
  await withWorktree({ 'README.md': '# App' }, async (path) => {
    const worker = await mountOver(focused('identity:app::wt'), [
      row('identity:app::wt', path),
    ])
    for (const request of requests)
      assert.deepEqual(
        await worker.request(request),
        bare(request, 'no-openspec')
      )
    await worker.deactivate()
  })
  // A file of that name is no folder either.
  await withWorktree({ openspec: 'not a folder' }, async (path) => {
    const worker = await mountOver(focused('identity:app::wt'), [
      row('identity:app::wt', path),
    ])
    for (const request of requests)
      assert.deepEqual(
        await worker.request(request),
        bare(request, 'no-openspec')
      )
    await worker.deactivate()
  })
})

test('[17a4ZmopwYHIMSpkspsWji] answers the changes of a worktree on this machine, and none while `openspec` has no `changes` folder', async () => {
  await withWorktree(
    {
      'openspec/changes/add-scan/proposal.md': '# Proposal',
      'openspec/changes/add-scan/tasks.md':
        '## 1. Scan\n- [x] 1.1 Read\n- [ ] 1.2 Parse\n',
      'openspec/changes/archive/2026-01-01-old/tasks.md':
        '- [ ] 1.1 Archived\n',
    },
    async (path) => {
      // `local`, or no host at all, as for a folder of a project group on this machine.
      for (const hostId of ['local', null]) {
        const worker = await mountOver(focused('identity:app::wt'), [
          row('identity:app::other', '/elsewhere'),
          row('identity:app::wt', path, hostId),
        ])
        const answer = await worker.request('openspec.changes')
        assert.equal(answer.kind, 'changes')
        assert.deepEqual(
          answer.kind === 'changes'
            ? answer.changes.map((change) => [
                change.name,
                change.completedTasks,
                change.totalTasks,
                change.status,
              ])
            : [],
          [['add-scan', 1, 2, 'in-progress']]
        )
        await worker.deactivate()
      }
    }
  )
  await withWorktree(
    { 'openspec/config.yaml': 'schema: spec-driven\n' },
    async (path) => {
      const worker = await mountOver(focused('identity:app::wt'), [
        row('identity:app::wt', path),
      ])
      assert.deepEqual(unversioned(await worker.request('openspec.changes')), {
        ...bare('openspec.changes', 'changes'),
        changes: [],
      })
      await worker.deactivate()
    }
  )
})

test("rejects with the error's message when it can't read a folder", async () => {
  await withWorktree(
    { 'openspec/changes/add-scan/tasks.md': '- [ ] 1.1 Task\n' },
    async (path) => {
      const changes = `${path}/openspec/changes`
      await chmod(changes, 0o000)
      try {
        const worker = await mountOver(focused('identity:app::wt'), [
          row('identity:app::wt', path),
        ])
        // Orca hands the panel this message as an `action_failed` error.
        await assert.rejects(
          worker.request('openspec.changes'),
          /^Error: EACCES: permission denied, scandir '.*\/openspec\/changes'$/
        )
        await worker.deactivate()
      } finally {
        await chmod(changes, 0o755)
      }
    }
  )
})

test("answers a worktree's archived changes, with how many older ones are left out, and none without an `archive` folder", async () => {
  await withWorktree(
    {
      'openspec/changes/add-scan/tasks.md': '- [ ] 1.1 Not archived\n',
      'openspec/changes/archive/2026-01-01-old/tasks.md':
        '- [x] 1.1 Done\n- [ ] 1.2 Left\n',
      'openspec/changes/archive/2026-01-02-newer/proposal.md': '# Proposal',
    },
    async (path) => {
      const worker = await mountOver(focused('identity:app::wt'), [
        row('identity:app::wt', path),
      ])
      const answer = await worker.request('openspec.archive')
      assert.deepEqual(
        answer.kind === 'changes'
          ? [
              answer.changes.map((change) => [
                change.name,
                change.archived,
                change.completedTasks,
                change.totalTasks,
              ]),
              answer.older,
            ]
          : answer,
        [
          [
            ['2026-01-02-newer', true, 0, 0],
            ['2026-01-01-old', true, 1, 2],
          ],
          0,
        ]
      )
      await worker.deactivate()
    }
  )
  // One more than an answer holds (see src/scan.test.ts).
  const many = Array.from({ length: 101 }, (_, i) => [
    `openspec/changes/archive/change-${i}/tasks.md`,
    '- [x] 1.1 Done\n',
  ])
  await withWorktree(Object.fromEntries(many), async (path) => {
    const worker = await mountOver(focused('identity:app::wt'), [
      row('identity:app::wt', path),
    ])
    const answer = await worker.request('openspec.archive')
    assert.deepEqual(
      answer.kind === 'changes'
        ? [answer.changes.length, answer.older]
        : answer,
      [100, 1]
    )
    await worker.deactivate()
  })
  await withWorktree(
    { 'openspec/changes/add-scan/proposal.md': '# Proposal' },
    async (path) => {
      const worker = await mountOver(focused('identity:app::wt'), [
        row('identity:app::wt', path),
      ])
      assert.deepEqual(unversioned(await worker.request('openspec.archive')), {
        kind: 'changes',
        changes: [],
        older: 0,
        workspaceId: wt,
      })
      await worker.deactivate()
    }
  )
})

test("still answers the active changes when it can't read the archive", async () => {
  await withWorktree(
    {
      'openspec/changes/add-scan/tasks.md': '- [ ] 1.1 Task\n',
      'openspec/changes/archive/2026-01-01-old/tasks.md': '- [x] 1.1 Done\n',
    },
    async (path) => {
      const archive = `${path}/openspec/changes/archive`
      await chmod(archive, 0o000)
      try {
        const worker = await mountOver(focused('identity:app::wt'), [
          row('identity:app::wt', path),
        ])
        await assert.rejects(
          worker.request('openspec.archive'),
          /^Error: EACCES: permission denied, scandir '.*\/openspec\/changes\/archive'$/
        )
        const answer = await worker.request('openspec.changes')
        assert.deepEqual(
          answer.kind === 'changes'
            ? answer.changes.map((change) => change.name)
            : answer,
          ['add-scan']
        )
        await worker.deactivate()
      } finally {
        await chmod(archive, 0o755)
      }
    }
  )
})

test('answers openspec.mode with dev while the marker `pnpm run dev` writes is a file', async () => {
  await withWorktree(
    { '.orca/dev-tools': 'marker\n', '.orca/shots/panel.png': '' },
    async (root) => {
      assert.deepEqual(await readMode(`${root}/.orca/dev-tools`), { dev: true })
      assert.deepEqual(
        await readMode(`${root}/.orca/gone`),
        { dev: false },
        'no marker'
      )
      assert.deepEqual(
        await readMode(`${root}/.orca/shots`),
        { dev: false },
        'a folder'
      )
      assert.deepEqual(
        await readMode(`${root}/nowhere/dev-tools`),
        { dev: false },
        'no .orca'
      )
    }
  )
  // The worker looks in its own plugin folder, whose marker a `pnpm run dev` may be holding right now.
  const worker = await mountOver(null)
  const answer = await worker.request('openspec.mode')
  assert.equal(typeof answer.dev, 'boolean')
  assert.match(
    answer.version ?? '',
    /^\d+\.\d+\.\d+/,
    "the version in this repository's manifest"
  )
  await worker.deactivate()
})

test("reads the plugin's version from its manifest, and none from one it can't read", async () => {
  const files = {
    'good/orca-plugin.json': '{"manifestVersion":2,"version":"0.5.0"}',
    'bad/orca-plugin.json': '{',
  }
  await withWorktree(files, async (root) => {
    assert.equal(await readOwnVersion(`${root}/good/`), '0.5.0')
    assert.equal(await readOwnVersion(`${root}/bad/`), undefined)
    assert.equal(await readOwnVersion(`${root}/gone/`), undefined)
  })
})

// The About page's requests, on a `PATH` whose `claude` is a script that answers with the folder it ran in, as
// the version of a hook that is on there. GitHub is never asked: `fetch` is the test's own.

/** Runs `use` with that `claude` alone on the `PATH`, and with GitHub answering release 0.5.0. */
async function withClaude(use: (root: string) => Promise<void>): Promise<void> {
  const row =
    '{"id":"openspec-timing@openspec-logbook","version":"%s","scope":"user","enabled":true}'
  const script = `#!/bin/sh\nprintf '[${row}]' "$(/bin/pwd -P)"\n`
  await withWorktree(
    { 'bin/claude': script, 'app/README.md': '# App' },
    async (root) => {
      await chmod(`${root}/bin/claude`, 0o755)
      const { PATH } = env
      const { fetch } = globalThis
      env.PATH = `${root}/bin`
      globalThis.fetch = (() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ tag_name: 'v0.5.0' }),
        })) as unknown as typeof fetch
      try {
        await use(root)
      } finally {
        env.PATH = PATH
        globalThis.fetch = fetch
      }
    }
  )
}

/** The folder that the worker had Claude Code list its plugins in, over a host focused on the worktree of `rows`. */
async function hookFolder(
  rows: unknown[],
  context: unknown = focused(wt)
): Promise<string> {
  const worker = await mountOver(context, rows)
  const answer = await worker.request('openspec.versions')
  await worker.deactivate()
  assert.deepEqual([answer.origin, answer.latest], ['development', '0.5.0'])
  return answer.hook.kind === 'installed'
    ? answer.hook.version
    : answer.hook.kind
}

test('[EJKPLXjUwhsFlWpE2EmDJI] answers openspec.versions for the focused worktree, changing no file of it, or for the home folder without one here', async () => {
  await withClaude(async (root) => {
    const before = await filesIn(`${root}/app`)
    assert.match(await hookFolder([row(wt, `${root}/app`)]), /\/app$/)
    assert.deepEqual(await filesIn(`${root}/app`), before)
    const home = await hookFolder([], null)
    assert.ok(home.endsWith(homedir()), `${home}, with no worktree focused`)
    assert.equal(
      await hookFolder([row(wt, `${root}/app`, 'ssh:build-box')]),
      home,
      'on another machine'
    )
    assert.equal(
      await hookFolder([row(wt, `${root}/gone`)]),
      home,
      'a folder that is gone'
    )
  })
})

test('refuses openspec.install for anything but the plugin or the hook, and a development copy', async () => {
  await withClaude(async (root) => {
    const worker = await mountOver(focused(wt), [row(wt, `${root}/app`)])
    for (const input of [
      undefined,
      null,
      'other',
      '--approve',
      { what: 'hook' },
    ]) {
      await assert.rejects(
        worker.request('openspec.install', input as 'hook'),
        (error) => (error as { code?: unknown }).code === 'invalid_params'
      )
    }
    assert.deepEqual(await worker.request('openspec.install', 'plugin'), {
      kind: 'failed',
      message: "This copy wasn't installed from its Git URL.",
    })
    await worker.deactivate()
  })
})

// The workspace's note, on a `PATH` whose `orca` is a script that notes its arguments and answers with what the test
// put in a file, by the exit code in another.

/** Runs `use` in a folder with that `orca` alone on the `PATH`, by both names that Orca's CLI has. */
async function withOrca(use: (root: string) => Promise<void>): Promise<void> {
  const script = [
    '#!/bin/sh',
    'root="$(/usr/bin/dirname "$0")/.."',
    'echo "$@" >> "$root/runs"',
    '/bin/cat "$root/answer"',
    'exit "$(/bin/cat "$root/code")"',
    '',
  ].join('\n')
  await withWorktree(
    {
      'bin/orca': script,
      'bin/orca-ide': script,
      'app/README.md': '# App',
      runs: '',
      answer: noteAnswer('Payment retries\n\nUse the mock bank.'),
      code: '0',
    },
    async (root) => {
      await chmod(`${root}/bin/orca`, 0o755)
      await chmod(`${root}/bin/orca-ide`, 0o755)
      const { PATH, ORCA_APP_RESOURCES_PATH } = env
      env.PATH = `${root}/bin`
      // Orca's own terminals have it, and the worker looks there first.
      delete env.ORCA_APP_RESOURCES_PATH
      try {
        await use(root)
      } finally {
        env.PATH = PATH
        if (ORCA_APP_RESOURCES_PATH !== undefined)
          env.ORCA_APP_RESOURCES_PATH = ORCA_APP_RESOURCES_PATH
      }
    }
  )
}

/** As much of what `orca worktree show --json` answers as the worker reads. */
const noteAnswer = (comment: string) =>
  JSON.stringify({ ok: true, result: { worktree: { comment } } })

test("[zXcYcU6O7hQYjo3nCci7JS] answers openspec.note with the first paragraph of the focused workspace's notes, logs none of it and changes no file", async () => {
  await withOrca(async (root) => {
    // The folder has no `openspec`: a workspace has a note with or without one.
    const folder = `${root}/app`
    const before = await filesIn(folder)
    const worker = await mountOver(focused(wt), [row(wt, folder)])
    assert.deepEqual(await worker.request('openspec.note'), {
      note: 'Payment retries',
      workspaceId: wt,
    })
    await writeFile(`${root}/answer`, noteAnswer(''))
    assert.deepEqual(await worker.request('openspec.note'), {
      note: '',
      workspaceId: wt,
    })
    const command = `worktree show --worktree ${wt} --json\n`
    // That command, which only shows a workspace, is all that ran.
    assert.equal(await readFile(`${root}/runs`, 'utf8'), command.repeat(2))
    assert.deepEqual([worker.logs, worker.refusals], [[], []])
    assert.deepEqual(await filesIn(folder), before)
    await worker.deactivate()
  })
})

test('[hjb2B6nwSV6w58ajuQGpAL] asks Orca for no note without a focused workspace on this machine', async () => {
  await withOrca(async (root) => {
    for (const [context, rows, workspaceId] of [
      [null, [], null],
      [focused(), [], null],
      [focused(wt), [], wt],
      [focused(wt), [row(wt, root, 'ssh:build-box')], wt],
    ] as const) {
      const worker = await mountOver(context, [...rows])
      assert.deepEqual(await worker.request('openspec.note'), {
        note: '',
        workspaceId,
      })
      await worker.deactivate()
    }
    assert.equal(await readFile(`${root}/runs`, 'utf8'), '', 'nothing ran')
  })
})

test("rejects openspec.note when Orca's command fails, and logs the reason once while it stays the same", async () => {
  await withOrca(async (root) => {
    const worker = await mountOver(focused(wt), [row(wt, root)])
    const fails = async (reason: string) => {
      await assert.rejects(
        worker.request('openspec.note'),
        (error) => error instanceof Error && error.message === reason
      )
    }
    const [silent, formless] = [
      'It gave no reason.',
      "Orca's command answered without the workspace's notes.",
    ]
    // The answer still holds a note, which goes into no reason.
    await writeFile(`${root}/code`, '1')
    await fails(silent)
    await fails(silent)
    assert.deepEqual(worker.logs, [`openspec.note: ${silent}`])
    await writeFile(`${root}/code`, '0')
    await writeFile(`${root}/answer`, 'Payment retries')
    await fails(formless)
    await fails(formless)
    assert.deepEqual(worker.logs, [
      `openspec.note: ${silent}`,
      `openspec.note: ${formless}`,
    ])
    await worker.deactivate()
  })
})

// What the worker remembers of the lists it answered: a version names a list, and a request that holds
// that list is told that nothing changed.

/** The version of a list the worker answered: any other answer fails the test. */
function versionOf(answer: ListAnswer): string {
  if (answer.kind !== 'changes' || answer.version === undefined)
    assert.fail(`no version in ${JSON.stringify(answer)}`)
  return answer.version
}

/** A worktree with an active change of two tasks and an archived one. */
const twoLists = {
  'openspec/changes/add-scan/tasks.md':
    '## 1. Scan\n- [ ] 1.1 Read\n- [ ] 1.2 Parse\n',
  'openspec/changes/archive/2026-01-01-old/tasks.md': '- [x] 1.1 Done\n',
}

/** The worker over a host focused on the worktree at `path`. */
const mountOn = (path: string) =>
  mountOver(focused('identity:app::wt'), [row('identity:app::wt', path)])

/** The other of the two requests. */
const otherOf = (request: (typeof requests)[number]) =>
  request === 'openspec.changes' ? 'openspec.archive' : 'openspec.changes'

test('names each list it answers with a version, the same one while its folders read the same', async () => {
  await withWorktree(twoLists, async (path) => {
    const worker = await mountOn(path)
    const versions: string[] = []
    for (const request of requests) {
      const first = versionOf(await worker.request(request))
      assert.equal(
        versionOf(await worker.request(request)),
        first,
        `${request}, read again`
      )
      versions.push(first)
    }
    assert.notEqual(versions[0], versions[1], 'each list has its own')
    await worker.deactivate()
  })
  // A worktree without a `changes` folder has two lists too, both empty.
  await withWorktree(
    { 'openspec/config.yaml': 'schema: spec-driven\n' },
    async (path) => {
      const worker = await mountOn(path)
      for (const request of requests) {
        const have = versionOf(await worker.request(request))
        assert.deepEqual(
          await worker.request(request, { have }),
          bare(request, 'unchanged'),
          request
        )
      }
      await worker.deactivate()
    }
  )
})

test('answers `unchanged` to the version of the list it would send again, and the list to any other', async () => {
  await withWorktree(twoLists, async (path) => {
    const worker = await mountOn(path)
    const held = {
      'openspec.changes': versionOf(await worker.request('openspec.changes')),
      'openspec.archive': versionOf(await worker.request('openspec.archive')),
    }
    for (const request of requests) {
      assert.deepEqual(
        await worker.request(request, { have: held[request] }),
        bare(request, 'unchanged'),
        request
      )
      // The other list's version, and texts that name no list.
      for (const have of [held[otherOf(request)], 'made-up', '']) {
        assert.equal(
          versionOf(await worker.request(request, { have })),
          held[request],
          `${request} with "${have}"`
        )
      }
    }
    await worker.deactivate()
    // Another run of the worker counts its versions from one again, yet gives others: a version the
    // panel kept from the last run names no list in this one.
    const next = await mountOn(path)
    for (const request of requests) {
      const answer = await next.request(request, { have: held[request] })
      assert.notEqual(
        versionOf(answer),
        held[request],
        `${request}, in another run`
      )
    }
    await next.deactivate()
  })
})

test('answers the whole list under a new version once a folder of it reads differently', async () => {
  await withWorktree(twoLists, async (path) => {
    const worker = await mountOn(path)
    const before = versionOf(await worker.request('openspec.changes'))
    const archive = versionOf(await worker.request('openspec.archive'))
    // A tick: the file keeps its size.
    await writeFile(
      `${path}/openspec/changes/add-scan/tasks.md`,
      '## 1. Scan\n- [x] 1.1 Read\n- [ ] 1.2 Parse\n'
    )
    const after = await worker.request('openspec.changes', { have: before })
    assert.deepEqual(
      after.kind === 'changes'
        ? after.changes.map((change) => [change.name, change.completedTasks])
        : after,
      [['add-scan', 1]]
    )
    assert.notEqual(versionOf(after), before)
    assert.deepEqual(
      await worker.request('openspec.changes', { have: versionOf(after) }),
      bare('openspec.changes', 'unchanged')
    )
    assert.deepEqual(
      await worker.request('openspec.archive', { have: archive }),
      { kind: 'unchanged', workspaceId: wt },
      'not the archive'
    )
    // A change archived: the archive's list is another, and the active changes' one too.
    await mkdir(`${path}/openspec/changes/archive/2026-01-02-add-scan`)
    await rm(`${path}/openspec/changes/add-scan`, { recursive: true })
    const archived = await worker.request('openspec.archive', { have: archive })
    assert.deepEqual(
      archived.kind === 'changes'
        ? archived.changes.map((change) => change.name)
        : archived,
      ['2026-01-02-add-scan', '2026-01-01-old']
    )
    assert.notEqual(versionOf(archived), archive)
    const none = await worker.request('openspec.changes', {
      have: versionOf(after),
    })
    assert.deepEqual(unversioned(none), {
      ...bare('openspec.changes', 'changes'),
      changes: [],
    })
    assert.notEqual(versionOf(none), versionOf(after))
    await worker.deactivate()
  })
})

test('[g0xOF13M7EefD5wHpfewYB] answers the list under a new version once an agent writes a goal, and then with the same change', async () => {
  // "A goal written while the panel shows": the panel's next read, which names the list it holds, gets it.
  await withWorktree(twoLists, async (path) => {
    const worker = await mountOn(path)
    const before = versionOf(await worker.request('openspec.changes'))
    await writeFile(
      `${path}/openspec/changes/add-scan/.openspec.yaml`,
      'schema: spec-driven\ngoal: Read the changes\n'
    )
    const after = await worker.request('openspec.changes', { have: before })
    assert.deepEqual(
      after.kind === 'changes'
        ? after.changes.map(({ name, goal }) => [name, goal])
        : after,
      [['add-scan', 'Read the changes']]
    )
    assert.notEqual(versionOf(after), before)
    assert.deepEqual(
      await worker.request('openspec.changes', { have: versionOf(after) }),
      bare('openspec.changes', 'unchanged'),
      'nothing new while the goal stays'
    )
    await worker.deactivate()
  })
})

test("counts the older archived changes left out into the archive's version", async () => {
  // One more than an answer holds, a day apart, then one older than them all.
  const day = (n: number) =>
    new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10)
  const many = Array.from({ length: 101 }, (_, n) => [
    `openspec/changes/archive/${day(n + 1)}-change/tasks.md`,
    '- [x] 1.1 Done\n',
  ])
  await withWorktree(Object.fromEntries(many), async (path) => {
    const worker = await mountOn(path)
    const first = await worker.request('openspec.archive')
    assert.deepEqual(
      first.kind === 'changes' ? [first.changes.length, first.older] : first,
      [100, 1]
    )
    await mkdir(`${path}/openspec/changes/archive/${day(0)}-change`)
    const second = await worker.request('openspec.archive', {
      have: versionOf(first),
    })
    assert.deepEqual(
      second.kind === 'changes'
        ? [second.changes.length, second.older]
        : second,
      [100, 2]
    )
    assert.notEqual(versionOf(second), versionOf(first))
    await worker.deactivate()
  })
})

test('reads a list afresh when asked to, under a new version, and not the other list', async () => {
  await withWorktree(twoLists, async (path) => {
    const worker = await mountOn(path)
    for (const request of requests) {
      const held = versionOf(await worker.request(request))
      const other = versionOf(await worker.request(otherOf(request)))
      const fresh = await worker.request(request, { fresh: true })
      assert.notEqual(
        versionOf(fresh),
        held,
        `${request}: a new version, though nothing changed`
      )
      // Afresh even for the list the panel holds.
      const again = await worker.request(request, {
        have: versionOf(fresh),
        fresh: true,
      })
      assert.notEqual(
        versionOf(again),
        versionOf(fresh),
        `${request}, with the version held`
      )
      assert.deepEqual(
        await worker.request(request, { have: versionOf(again) }),
        bare(request, 'unchanged'),
        request
      )
      assert.deepEqual(
        await worker.request(otherOf(request), { have: other }),
        bare(otherOf(request), 'unchanged'),
        `${otherOf(request)} is as it was remembered`
      )
    }
    await worker.deactivate()
  })
})

test('gives no version where there is nothing to read, and never answers `unchanged` there', async () => {
  await withWorktree({ 'README.md': '# App' }, async (path) => {
    const cases: [
      kind: string,
      context: unknown,
      rows: unknown[],
      workspaceId: string | null,
    ][] = [
      ['no-worktree', null, [], null],
      ['no-openspec', focused(wt), [row(wt, path)], wt],
      ['remote', focused(wt), [row(wt, path, 'ssh:build-box')], wt],
    ]
    for (const [kind, context, rows, workspaceId] of cases) {
      const worker = await mountOver(context, rows)
      for (const request of requests) {
        for (const input of [
          undefined,
          { have: 'made-up' },
          { have: '' },
          { fresh: true as const },
        ]) {
          const answer = await worker.request(request, input)
          assert.deepEqual(
            answer,
            bare(request, kind, workspaceId),
            `${request} ${JSON.stringify(input)}`
          )
        }
      }
      await worker.deactivate()
    }
  })
  // A worker that gave both lists a version, asked with it once there is nothing to read: no focused
  // worktree, a worktree on another host, and one without its openspec folder.
  await withWorktree(twoLists, async (path) => {
    const worker = await mountOn(path)
    const versions = new Map<string, string>()
    for (const request of requests)
      versions.set(request, versionOf(await worker.request(request)))
    /**
     * Asks for both lists, each holding the version the worker gave it, and expects `kind` for both,
     * read for `workspaceId`.
     */
    const expectKind = async (
      kind: string,
      workspaceId: string | null = wt
    ) => {
      for (const request of requests) {
        const answer = await worker.request(request, {
          have: versions.get(request) ?? '',
        })
        assert.deepEqual(answer, bare(request, kind, workspaceId), request)
      }
    }
    await expectKind('unchanged')
    worker.host.respond('workspace.readContext', null)
    await expectKind('no-worktree', null)
    worker.host.respond('workspace.readContext', focused('identity:app::wt'))
    worker.host.respond('workspace.list', {
      workspaces: [row('identity:app::wt', path, 'ssh:build-box')],
      truncated: false,
    })
    await expectKind('remote')
    worker.host.respond('workspace.list', {
      workspaces: [row('identity:app::wt', path)],
      truncated: false,
    })
    await rm(`${path}/openspec`, { recursive: true })
    await expectKind('no-openspec')
    await worker.deactivate()
  })
})

test('reads an input that says nothing it knows as no input', async () => {
  await withWorktree(twoLists, async (path) => {
    const worker = await mountOn(path)
    for (const request of requests) {
      const held = versionOf(await worker.request(request))
      // What `orca plugin dev request --data` may send: not an object, or fields of the wrong kind.
      const inputs: unknown[] = [
        null,
        'text',
        7,
        [held],
        { have: 7 },
        { have: [held] },
        { have: null },
        { fresh: 'yes' },
      ]
      for (const input of inputs) {
        const answer = await worker.request(request, input as ListInput)
        assert.equal(
          versionOf(answer),
          held,
          `${request} ${JSON.stringify(input)}`
        )
      }
    }
    await worker.deactivate()
  })
})

// Which workspace an answer was read for (see `ForWorkspace`): Orca may focus another one while the
// panel's request is on its way, and the panel drops an answer that names one it doesn't follow.

test('names the workspace it read for in every answer, and null when Orca focused none or gave no id', async () => {
  const log = [
    JSON.stringify({
      t: '2026-12-19T10:00:00.000Z',
      s: 'a',
      e: 'prompt',
      ms: 0,
    }),
    JSON.stringify({
      t: '2026-12-19T10:05:00.000Z',
      s: 'a',
      e: 'stop',
      ms: 5 * 60_000,
    }),
  ].join('\n')
  await withWorktree(
    { ...twoLists, 'openspec/changes/add-scan/timing.jsonl': log },
    async (path) => {
      const worker = await mountOn(path)
      /** The kind of each answer, and the workspace it names. */
      const named = async () => {
        const changes = await worker.request('openspec.changes')
        const archive = await worker.request('openspec.archive')
        const answers = [
          changes,
          archive,
          await worker.request('openspec.changes', {
            have: changes.kind === 'changes' ? changes.version : '',
          }),
          await worker.request('openspec.archive', {
            have: archive.kind === 'changes' ? archive.version : '',
          }),
          await worker.request('openspec.timing', { key: 'add-scan' }),
          await worker.request('openspec.timing', { key: 'gone' }),
          await worker.request('openspec.events', { key: 'add-scan' }),
          await worker.request('openspec.events', { key: 'gone' }),
          await worker.request('openspec.scenarios', { key: 'add-scan' }),
          await worker.request('openspec.document', {
            key: 'gone',
            document: 'proposal',
          }),
        ]
        return answers.map((answer) => [answer.kind, answer.workspaceId])
      }
      assert.deepEqual(await named(), [
        ['changes', wt],
        ['changes', wt],
        ['unchanged', wt],
        ['unchanged', wt],
        ['timing', wt],
        ['no-log', wt],
        ['events', wt],
        ['no-log', wt],
        ['scenarios', wt],
        ['no-document', wt],
      ])
      // Nowhere to read from, for each reason: every request names what it found focused.
      const nowhere = async (kind: string, workspaceId: string | null) => {
        for (const request of [
          'openspec.changes',
          'openspec.archive',
        ] as const) {
          const answer = await worker.request(request)
          assert.deepEqual(
            [answer.kind, answer.workspaceId],
            [kind, workspaceId],
            `${request}: ${kind}`
          )
        }
        const ofChange = [
          await worker.request('openspec.timing', { key: 'add-scan' }),
          await worker.request('openspec.events', { key: 'add-scan' }),
          await worker.request('openspec.scenarios', { key: 'add-scan' }),
          await worker.request('openspec.document', {
            key: 'add-scan',
            document: 'design',
          }),
        ]
        for (const answer of ofChange)
          assert.deepEqual(
            [answer.kind, answer.workspaceId],
            [kind, workspaceId],
            kind
          )
        assert.deepEqual(await worker.request('openspec.chats'), {
          kind,
          workspaceId,
        })
      }
      worker.host.respond('workspace.list', {
        workspaces: [row(wt, path, 'ssh:build-box')],
        truncated: false,
      })
      await nowhere('remote', wt)
      worker.host.respond('workspace.list', {
        workspaces: [],
        truncated: false,
      })
      await nowhere('no-worktree', wt)
      worker.host.respond('workspace.readContext', focused())
      await nowhere('no-worktree', null)
      worker.host.respond('workspace.readContext', null)
      await nowhere('no-worktree', null)
      worker.host.respond(
        'workspace.readContext',
        focused('identity:app::other')
      )
      worker.host.respond('workspace.list', {
        workspaces: [row('identity:app::other', `${path}/nowhere`)],
        truncated: false,
      })
      await nowhere('no-openspec', 'identity:app::other')
      await worker.deactivate()
    }
  )
})

test('remembers the four worktrees read last, and reads an earlier one anew', async () => {
  const names = ['first', 'second', 'third', 'fourth', 'fifth']
  const files = Object.fromEntries(
    names.map((name) => [
      `${name}/openspec/changes/add-scan/tasks.md`,
      `- [ ] 1.1 In ${name}\n`,
    ])
  )
  await withWorktree(files, async (root) => {
    const rows = names.map((name) =>
      row(`identity:app::${name}`, `${root}/${name}`)
    )
    const worker = await mountOver(focused('identity:app::first'), rows)
    /** Focuses the worktree `name` and asks for its active changes, holding `have`. */
    const ask = (name: string, have?: string) => {
      worker.host.respond(
        'workspace.readContext',
        focused(`identity:app::${name}`)
      )
      return worker.request(
        'openspec.changes',
        have === undefined ? undefined : { have }
      )
    }
    const first = versionOf(await ask('first'))
    // Three others since: the first is still one of the four.
    for (const name of ['second', 'third', 'fourth']) await ask(name)
    assert.deepEqual(
      await ask('first', first),
      bare('openspec.changes', 'unchanged', 'identity:app::first')
    )
    // Now the second was read longest ago: a fifth pushes it out, and its changes are read anew.
    const second = versionOf(await ask('second'))
    for (const name of ['third', 'fourth', 'first', 'fifth']) await ask(name)
    const anew = await ask('second', second)
    assert.deepEqual(
      anew.kind === 'changes'
        ? anew.changes.map((change) => change.taskGroups[0]?.tasks[0]?.text)
        : anew,
      ['In second']
    )
    assert.notEqual(versionOf(anew), second)
    await worker.deactivate()
  })
})

// The Sessions footer's chats: Orca's two lists of them, joined with the sessions of the changes' logs.

/** An `agents.list` row: an agent in `state` since `since`, in a terminal of its own unless `more` says. */
const agent = (
  sessionId: string | null,
  state = 'done',
  since = 0,
  more: object = {}
) => ({
  terminalId: `terminal of ${sessionId}`,
  title: `Chat ${sessionId}`,
  agent: 'claude',
  state,
  stateStartedAt: since,
  sessionId,
  task: null,
  ...more,
})

/** An `agent.listSessions` row, last active at `updatedAt`. */
const past = (sessionId: string, updatedAt = 0, more: object = {}) => ({
  sessionId,
  agent: 'claude',
  title: `Chat ${sessionId}`,
  workspaceId: wt,
  hostId: 'local',
  branch: 'main',
  createdAt: 0,
  updatedAt,
  messageCount: 2,
  totalTokens: 100,
  running: false,
  ...more,
})

/** A log's lines, one for each session named, a minute apart from `hour` on. */
const logOf = (hour: number, ...sessions: string[]) =>
  sessions
    .map(
      (s, minute) =>
        `${JSON.stringify({ t: new Date(Date.UTC(2026, 11, 24, hour, minute)), s, e: 'prompt', ms: 0 })}\n`
    )
    .join('')

/** The worker over the worktree at `path`, where Orca lists `open` and `closed` chats. */
const mountChats = (path: string, open: unknown[], closed: unknown[] = []) =>
  mountWorker(main, {
    host: mockHost({
      results: {
        'workspace.readContext': focused(wt),
        'workspace.list': { workspaces: [row(wt, path)], truncated: false },
        'agents.list': { agents: open },
        'agent.listSessions': { sessions: closed, truncated: false },
      },
    }),
  })

/** An answer that lists chats, and a failed test for any other. */
function chatsOf(answer: ChatsAnswer): Extract<ChatsAnswer, { kind: 'chats' }> {
  if (answer.kind !== 'chats') throw new Error(`no chats: ${answer.kind}`)
  return answer
}

test('[zn3dbktiAYfFxH4YzD9Bvy] lists the open chats, those that need the person first, then the working ones, then the idle ones', async () => {
  await withWorktree(
    { 'openspec/changes/add-scan/timing.jsonl': logOf(10, 'bbbbbbbb') },
    async (path) => {
      const worker = await mountChats(path, [
        agent('aaaaaaaa-1', 'done', 5),
        agent('bbbbbbbb-2', 'working', 1),
        agent('cccccccc-3', 'waiting', 2),
        agent('dddddddd-4', 'working', 4),
        agent('eeeeeeee-5', 'blocked', 3),
      ])
      const none = { changes: [], moreChanges: 0 }
      const listed = (id: string) => ({
        id,
        title: `Chat ${id}`,
        terminalId: `terminal of ${id}`,
      })
      assert.deepEqual(await worker.request('openspec.chats'), {
        kind: 'chats',
        open: [
          { ...listed('eeeeeeee-5'), status: 'needs-you', ...none },
          { ...listed('cccccccc-3'), status: 'needs-you', ...none },
          { ...listed('dddddddd-4'), status: 'working', ...none },
          {
            ...listed('bbbbbbbb-2'),
            status: 'working',
            changes: ['add-scan'],
            moreChanges: 0,
          },
          { ...listed('aaaaaaaa-1'), status: 'idle', ...none },
        ],
        openCount: 5,
        earlier: [],
        earlierCount: 0,
        workspaceId: wt,
      })
      // Both lists are asked for the worktree the answer names, not for whichever is focused by then.
      assert.deepEqual(worker.host.callsOf('agents.list'), [
        { workspaceId: wt },
      ])
      assert.deepEqual(worker.host.callsOf('agent.listSessions'), [
        { workspaceId: wt, limit: 200 },
      ])
      assert.deepEqual(worker.refusals, [])
      assert.deepEqual(worker.logs, [], 'no title is logged')
      await worker.deactivate()
    }
  )
})

test("[qBDAlpsAlHAHnUqNuLgQgh] [Rmx3dMVbrC5i5k6FWX5S9i] names a chat's changes, the one it logged on last first, and an archived one by its archive key", async () => {
  const files = {
    'openspec/changes/archive/2026-12-24-add-about-page/timing.jsonl': logOf(
      9,
      'aaaaaaaa',
      'bbbbbbbb'
    ),
    'openspec/changes/add-session-footer/timing.jsonl': logOf(10, 'aaaaaaaa'),
  }
  await withWorktree(files, async (path) => {
    const worker = await mountChats(
      path,
      [agent('aaaaaaaa-1'), agent('ffffffff-6', 'done', -1)],
      [past('bbbbbbbb-2')]
    )
    const { open, earlier } = chatsOf(await worker.request('openspec.chats'))
    assert.deepEqual(
      [...open, ...earlier].map(({ id, changes }) => [id, changes]),
      [
        [
          'aaaaaaaa-1',
          ['add-session-footer', 'archive/2026-12-24-add-about-page'],
        ],
        ['ffffffff-6', []],
        ['bbbbbbbb-2', ['archive/2026-12-24-add-about-page']],
      ]
    )
    // A change just created: its log has the chat's lines from the start.
    await mkdir(`${path}/openspec/changes/new-one`)
    await writeFile(
      `${path}/openspec/changes/new-one/timing.jsonl`,
      logOf(11, 'ffffffff')
    )
    const next = chatsOf(await worker.request('openspec.chats'))
    assert.deepEqual(next.open[1]?.changes, ['new-one'])
    await worker.deactivate()
  })
})

test('[fhOuGshv9wLV2EcHrDIVt6] shows a chat without a title by its agent, and one without a session id without changes', async () => {
  await withWorktree(
    { 'openspec/changes/add-scan/timing.jsonl': logOf(10, 'terminal') },
    async (path) => {
      const worker = await mountChats(path, [
        agent(null, 'done', 4, { terminalId: 'terminal-1', title: null }),
        agent(null, 'done', 3, {
          terminalId: null,
          title: '  ',
          agent: 'codex',
        }),
        agent(null, 'done', 2, { terminalId: null, title: null, agent: null }),
      ])
      const { open } = chatsOf(await worker.request('openspec.chats'))
      assert.deepEqual(
        open.map(({ id, title, terminalId, changes }) => [
          id,
          title,
          terminalId,
          changes,
        ]),
        [
          ['terminal-1', 'claude', 'terminal-1', []],
          ['1', 'codex', undefined, []],
          ['2', 'Session', undefined, []],
        ]
      )
      await worker.deactivate()
    }
  )
})

test("[65imeiaAh455Z8QemlqGXv] shows a chat's terminal in Orca when asked to, and asks Orca for nothing else then", async () => {
  await withWorktree(
    { 'openspec/changes/add-scan/timing.jsonl': '' },
    async (path) => {
      const worker = await mountChats(path, [agent('aaaaaaaa-1')])
      worker.host.respond('terminal.focus', { focused: true })
      const calls = () =>
        ['agents.list', 'workspace.readContext'].map(
          (method) => worker.host.callsOf(method as never).length
        )
      const before = calls()
      assert.deepEqual(
        await worker.request('openspec.focusChat', {
          terminalId: 'terminal-1',
        }),
        { focused: true }
      )
      assert.deepEqual(worker.host.callsOf('terminal.focus'), [
        { terminalId: 'terminal-1' },
      ])
      assert.deepEqual(calls(), before)
      // A terminal closed since: Orca's reason reaches the panel.
      worker.host.respond('terminal.focus', () => {
        throw hostError('action_failed', 'no such terminal')
      })
      await assert.rejects(
        worker.request('openspec.focusChat', { terminalId: 'terminal-2' }),
        /no such terminal/
      )
      for (const input of [
        undefined,
        {},
        { terminalId: 7 },
        { terminalId: '' },
      ]) {
        await assert.rejects(
          worker.request('openspec.focusChat', input as never),
          /needs a terminalId/
        )
      }
      assert.equal(worker.host.callsOf('terminal.focus').length, 2)
      assert.deepEqual(
        worker.refusals,
        [],
        'the manifest asks for what it takes'
      )
      await worker.deactivate()
    }
  )
})

test('[cvbRPZaHIkaZtnwI4tCPuk] [5UzZRWAFsfYU4Pt3wrGrSw] [iJrfBj21CcgMKG7gr0OI4m] [DhqitsihE6JeJJ3GoQpoZD] [P0GSOMBZ9Txg237j8UbCtN] lists a closed chat that worked on a change as an earlier one, until it is opened again', async () => {
  const log = logOf(10, 'aaaaaaaa', 'bbbbbbbb', 'cccccccc')
  await withWorktree(
    { 'openspec/changes/add-scan/timing.jsonl': log },
    async (path) => {
      // The history has every chat, the open ones as running. That of `cccccccc` isn't in it: it was another
      // worktree's, whose change was merged here.
      const history = (running: string[]) => ({
        sessions: ['aaaaaaaa-1', 'bbbbbbbb-2', 'dddddddd-4'].map((id, i) =>
          past(id, i, { running: running.includes(id) })
        ),
        truncated: false,
      })
      const worker = await mountChats(path, [
        agent('aaaaaaaa-1'),
        agent('dddddddd-4'),
      ])
      worker.host.respond(
        'agent.listSessions',
        history(['aaaaaaaa-1', 'dddddddd-4'])
      )
      const ids = async () => {
        const { open, earlier, openCount, earlierCount } = chatsOf(
          await worker.request('openspec.chats')
        )
        assert.deepEqual(
          [openCount, earlierCount],
          [open.length, earlier.length]
        )
        return [
          open.map(({ id }) => id),
          earlier.map(({ id, activeAt }) => `${id} at ${activeAt}`),
        ]
      }
      assert.deepEqual(await ids(), [
        ['aaaaaaaa-1', 'dddddddd-4'],
        ['bbbbbbbb-2 at 1'],
      ])
      // Both closed: only the one that worked on a change is listed.
      worker.host.respond('agents.list', { agents: [] })
      worker.host.respond('agent.listSessions', history([]))
      assert.deepEqual(await ids(), [
        [],
        ['bbbbbbbb-2 at 1', 'aaaaaaaa-1 at 0'],
      ])
      // One opened again, which a history read a moment ago doesn't know yet.
      worker.host.respond('agents.list', { agents: [agent('bbbbbbbb-2')] })
      assert.deepEqual(await ids(), [['bbbbbbbb-2'], ['aaaaaaaa-1 at 0']])
      // One that runs, but whose agent isn't listed yet, is no closed chat either.
      worker.host.respond('agents.list', { agents: [] })
      worker.host.respond('agent.listSessions', history(['bbbbbbbb-2']))
      assert.deepEqual(await ids(), [[], ['aaaaaaaa-1 at 0']])
      await worker.deactivate()
    }
  )
})

test('lists a chat open in two terminals once, as the one that needs the person', async () => {
  await withWorktree({ 'openspec/config.yaml': '' }, async (path) => {
    const worker = await mountChats(path, [
      agent('aaaaaaaa-1', 'done', 9, { terminalId: 'one' }),
      agent('aaaaaaaa-1', 'waiting', 1, { terminalId: 'two' }),
    ])
    const { open, openCount } = chatsOf(await worker.request('openspec.chats'))
    assert.deepEqual(
      [open.map(({ status }) => status), openCount],
      [['needs-you'], 1]
    )
    await worker.deactivate()
  })
})

test('[mpA7HEuP4yTAYqrqxVNp1o] lists 10 open chats, 10 earlier ones and 3 changes of each at most, and counts the rest', async () => {
  const id = (n: number, kind: string) => `${kind}${`${n}`.padStart(7, '0')}`
  const everyChat = Array.from({ length: 14 }, (_, n) => [
    id(n, 'a'),
    id(n, 'b'),
  ]).flat()
  const files = Object.fromEntries(
    Array.from({ length: 5 }, (_, n) => [
      `openspec/changes/change-${n}/timing.jsonl`,
      logOf(10 + n, ...everyChat),
    ])
  )
  await withWorktree(files, async (path) => {
    const worker = await mountChats(
      path,
      Array.from({ length: 12 }, (_, n) =>
        agent(id(n, 'a'), n < 11 ? 'waiting' : 'done', n)
      ),
      Array.from({ length: 14 }, (_, n) => past(id(n, 'b'), n))
    )
    const { open, openCount, earlier, earlierCount } = chatsOf(
      await worker.request('openspec.chats')
    )
    assert.deepEqual([open.length, openCount], [10, 12])
    assert.deepEqual([earlier.length, earlierCount], [10, 14])
    assert.deepEqual([open[0]?.id, open[9]?.id], [id(10, 'a'), id(1, 'a')])
    assert.deepEqual(
      [earlier[0]?.id, earlier[9]?.id],
      [id(13, 'b'), id(4, 'b')]
    )
    for (const chat of [...open, ...earlier]) {
      assert.deepEqual(
        [chat.changes, chat.moreChanges],
        [['change-4', 'change-3', 'change-2'], 2]
      )
    }
    await worker.deactivate()
  })
})

test("rejects the chats alone when Orca doesn't list them", async () => {
  await withWorktree(
    { 'openspec/changes/add-scan/tasks.md': '- [ ] 1.1 Task\n' },
    async (path) => {
      for (const method of ['agents.list', 'agent.listSessions']) {
        const worker = await mountChats(path, [agent('aaaaaaaa-1')])
        worker.host.respond(method, () => {
          throw hostError('action_failed', 'the list is not available')
        })
        await assert.rejects(
          worker.request('openspec.chats'),
          /the list is not available/
        )
        assert.equal((await worker.request('openspec.changes')).kind, 'changes')
        await worker.deactivate()
      }
    }
  )
})

// sessions, "What is read of a session"
test("[ocLUvdQdA1ZfWbTIKCXNXM] [iJrfBj21CcgMKG7gr0OI4m] [6nV610qh6E2ffVxqYbrp55] asks Orca for the focused worktree's chats alone, also where a change's log names one that isn't among them", async () => {
  await withWorktree(
    {
      'openspec/changes/add-scan/timing.jsonl': logOf(
        10,
        'aaaaaaaa',
        'bbbbbbbb'
      ),
    },
    async (path) => {
      // Of the two sessions, Orca lists that of `bbbbbbbb` in no list of this worktree: it ran in another.
      const worker = await mountChats(
        path,
        [agent('aaaaaaaa-1')],
        [past('aaaaaaaa-1', 0, { running: true })]
      )
      const { open, earlierCount } = chatsOf(
        await worker.request('openspec.chats')
      )
      assert.deepEqual(
        [open.map(({ id, changes }) => [id, changes]), earlierCount],
        [[['aaaaaaaa-1', ['add-scan']]], 0]
      )
      const lists = worker.host.calls
        .filter(({ method }) => method.startsWith('agent'))
        .map(({ method, params }) => [method, params])
      assert.deepEqual(lists, [
        ['agents.list', { workspaceId: wt }],
        ['agent.listSessions', { workspaceId: wt, limit: 200 }],
      ])
      assert.deepEqual(worker.logs, [], 'nothing of them is logged')
      await worker.deactivate()
    }
  )
})

// A change's documents (panel-data, "Reading one change's proposal", "Reading one change's design" and "Files of a change
// that the panel can ask for"; change-page, "Opening a proposal's file" and "Opening a design's file").

/** The two documents, each with its file's name. */
const documents = [
  ['proposal', 'proposal.md'],
  ['design', 'design.md'],
] as const

/** A worktree with an active and an archived change, each with both documents, and files outside the changes. */
const withDocuments = {
  'openspec/changes/add-scan/proposal.md': '# proposal\n\n## Why\n\nTo scan.\n',
  'openspec/changes/add-scan/design.md': '# design\n\n## Why\n\nTo scan.\n',
  'openspec/changes/add-scan/tasks.md': '- [ ] 1.1 Scan\n',
  'openspec/changes/archive/2026-12-20-done/proposal.md': '# Done',
  'openspec/changes/archive/2026-12-20-done/design.md': '# Done',
  'openspec/changes/bare/tasks.md': '- [ ] 1.1 Scan\n',
  'openspec/config.yaml': 'schema: spec-driven\n',
  'openspec/specs/proposal.md': '# Secret',
  'openspec/specs/design.md': '# Secret',
}

test("[XcYqNTjCwDQIN7D3Q76h0C] [ben8DiWGYZfd3HZ0jpMarn] [2eAMdnjEXI4GOIbEGuaWow] [WYIVwnfw58TJ0qOvcwulvU] [rwSahhOPbT2LlmpGnd87JP] [aCFRUbhcuQF4fud8HPEwOa] [FqeuinjJUag5HrVUUdkmb9] [1fG6OPuYIfQACOxfUT4zKa] [vI1ubJxFZw31wank9cNHvz] reads a change's document, and has Orca open its file, by the change's key", async () => {
  await withWorktree(withDocuments, async (path) => {
    for (const [document, file] of documents) {
      const worker = await mountOn(path)
      assert.deepEqual(
        await worker.request('openspec.document', {
          key: 'add-scan',
          document,
        }),
        {
          kind: 'document',
          text: `# ${document}\n\n## Why\n\nTo scan.\n`,
          workspaceId: wt,
        }
      )
      assert.deepEqual(
        worker.host.callsOf('editor.open'),
        [],
        'reading opens nothing'
      )
      worker.host.respond('editor.open', { opened: true })
      for (const key of ['add-scan', 'archive/2026-12-20-done'])
        assert.deepEqual(
          await worker.request('openspec.openDocument', { key, document }),
          { opened: true }
        )
      assert.deepEqual(worker.host.callsOf('editor.open'), [
        { workspaceId: wt, path: `openspec/changes/add-scan/${file}` },
        {
          workspaceId: wt,
          path: `openspec/changes/archive/2026-12-20-done/${file}`,
        },
      ])
      // "Another worktree focused meanwhile": the panel names the one it shows, and Orca has to show it still.
      const shown = { key: 'add-scan', document, workspaceId: wt }
      assert.deepEqual(await worker.request('openspec.openDocument', shown), {
        opened: true,
      })
      assert.equal(worker.host.callsOf('editor.open').length, 3)
      for (const workspaceId of ['another', '', null, 7])
        await assert.rejects(
          worker.request('openspec.openDocument', {
            key: 'add-scan',
            document,
            workspaceId,
          } as never),
          /Orca no longer shows this worktree/
        )
      assert.equal(worker.host.callsOf('editor.open').length, 3)
      // Orca's own reason reaches the panel.
      worker.host.respond('editor.open', () => {
        throw hostError('action_failed', 'no window to open it in')
      })
      const again = { key: 'add-scan', document }
      await assert.rejects(
        worker.request('openspec.openDocument', again),
        /no window to open it in/
      )
      assert.deepEqual(
        worker.refusals,
        [],
        'the manifest asks for what it takes'
      )
      await worker.deactivate()
    }
  })
})

test('[X7PtLPQra7udZk05hjhyMq] [e1dOzb1MLHMzOHFYAVC4Zl] [FfpsHb7AaKAKBabgAXxP4x] [TeDDn3QKhOICv8TE1hJyIz] [PpurprM6JpkFuXEnFKKrzu] [I2EqtrxUddWG4E3kyZXhpI] opens no file for a key that names no change with that document', async () => {
  await withWorktree(withDocuments, async (path) => {
    for (const [document, file] of documents) {
      await symlink(
        `${path}/openspec/specs/${file}`,
        `${path}/openspec/changes/bare/${file}`
      )
      const worker = await mountOn(path)
      worker.host.respond('editor.open', { opened: true })
      const missing = new RegExp(`the change has no ${document}\\.md`)
      // "A name outside the changes", "A linked proposal" and "A linked design"
      for (const key of [
        '../specs',
        'archive',
        'archive/../../specs',
        'gone',
        '',
        'bare',
      ]) {
        assert.deepEqual(
          await worker.request('openspec.document', { key, document }),
          { kind: 'no-document', workspaceId: wt },
          key
        )
        await assert.rejects(
          worker.request('openspec.openDocument', { key, document }),
          missing
        )
      }
      for (const request of [
        'openspec.timing',
        'openspec.events',
        'openspec.scenarios',
        'openspec.document',
        'openspec.openDocument',
      ] as const)
        for (const input of [
          undefined,
          null,
          {},
          { key: 7, document },
          'add-scan',
        ])
          await assert.rejects(
            worker.request(request, input as never),
            /needs a change key/
          )
      // No worktree on this machine: there is no file to open either.
      worker.host.respond('workspace.list', {
        workspaces: [row(wt, path, 'ssh:build-box')],
        truncated: false,
      })
      await assert.rejects(
        worker.request('openspec.openDocument', { key: 'add-scan', document }),
        missing
      )
      assert.deepEqual(worker.host.callsOf('editor.open'), [])
      await worker.deactivate()
    }
  })
})

test('[GbzjA8qo6VglxJGIVNSh0A] reads and opens no other file of a change', async () => {
  await withWorktree(withDocuments, async (path) => {
    const worker = await mountOn(path)
    worker.host.respond('editor.open', { opened: true })
    const others = [
      'tasks',
      'tasks.md',
      'proposal.md',
      'constructor',
      '__proto__',
      '../../config.yaml',
      '',
      7,
      ['design'],
    ]
    for (const document of [...others, null, undefined])
      for (const request of [
        'openspec.document',
        'openspec.openDocument',
      ] as const)
        await assert.rejects(
          worker.request(request, { key: 'add-scan', document } as never),
          /needs a document: proposal or design/
        )
    assert.deepEqual(worker.host.callsOf('editor.open'), [])
    // The request fails before the worker asks Orca which worktree is focused, so nothing on disk is looked at.
    assert.deepEqual(worker.host.callsOf('workspace.readContext'), [])
    await worker.deactivate()
  })
})

/** The path that each of Node's file calls was given while `use` ran, also where it found nothing. */
async function pathsUsed(use: () => Promise<void>): Promise<string[]> {
  // `as string`, since src/node.d.ts types no default export of the first, and nothing of the second.
  const { default: fs } = await import('node:fs' as string)
  const { syncBuiltinESMExports } = await import('node:module' as string)
  const paths: string[] = []
  const undo: (() => void)[] = []
  for (const calls of [fs, fs.promises])
    for (const [name, call] of Object.entries(calls)) {
      // The names with a capital are classes.
      if (typeof call !== 'function' || !/^[a-z]/.test(name)) continue
      calls[name] = (...args: unknown[]) => {
        if (typeof args[0] === 'string') paths.push(join(args[0]))
        return call(...args)
      }
      undo.push(() => {
        calls[name] = call
      })
    }
  // The worker's own imports of them follow.
  syncBuiltinESMExports()
  try {
    await use()
  } finally {
    for (const putBack of undo) putBack()
    syncBuiltinESMExports()
  }
  return paths
}

// panel-data, "Reading one change's scenarios"

test('[5BdjDmx6rvUhl9OCT9cyB0] answers openspec.scenarios for a name outside the changes with none, and reads no file', async () => {
  const spec =
    '## Requirements\n### Requirement: Scan\n#### Scenario: [SCAN-1] One\n- **WHEN** a'
  const tasks = '- [ ] 1.1 Test it ([SCAN-1]).'
  await withWorktree(
    {
      'openspec/changes/add-scan/tasks.md': tasks,
      // What a key could reach if it were joined into a path.
      'openspec/changes/archive/tasks.md': tasks,
      'openspec/specs/tasks.md': tasks,
      'openspec/specs/scan/spec.md': spec,
    },
    async (path) => {
      const worker = await mountOn(path)
      const read = async (key: string) => {
        let answer: unknown
        const used = await pathsUsed(async () => {
          answer = await worker.request('openspec.scenarios', { key })
        })
        return { answer, files: used.filter((file) => file.endsWith('.md')) }
      }
      const found = await read('add-scan')
      assert.deepEqual(found.answer, {
        kind: 'scenarios',
        scenarios: [
          {
            id: 'SCAN-1',
            capability: 'scan',
            requirement: 'Scan',
            title: 'One',
            text: '- **WHEN** a',
          },
        ],
        workspaceId: wt,
      })
      assert.ok(found.files.length > 0, 'the calls are seen')
      for (const key of ['../specs', 'archive', 'archive/..', '.', ''])
        assert.deepEqual(
          await read(key),
          {
            answer: { kind: 'scenarios', scenarios: [], workspaceId: wt },
            files: [],
          },
          key
        )
      await worker.deactivate()
    }
  )
})

// The plugin's own logging (see src/session-timing/): a session writes its file as Claude Code does, and Orca tells of its
// agent. The clock stands still but for what a test has it go on.

/** The whole ids of two sessions. */
const a1 = 'a1a1a1a1-0000-4000-8000-000000000001'
const b2 = 'b2b2b2b2-0000-4000-8000-000000000002'

/** The time now, in the minutes of the made-up sessions. */
const clock = (): number => (Date.now() - sessionStart) / 60_000

/**
 * Runs `use` in a home folder of its own, where the worker looks for Claude Code's files. The clock starts a minute ahead, as
 * the disk dates a new file by the real one: what is in a session's file is never older than the file, unless copied.
 */
const atHome = (use: (home: string) => Promise<void>): Promise<void> =>
  withWorktree({}, async (folder) => {
    const { HOME } = env
    const home = realpathSync(folder)
    env.HOME = home
    mock.timers.enable({
      apis: ['Date', 'setTimeout'],
      now: Date.now() + 60_000,
    })
    try {
      await use(home)
    } finally {
      mock.timers.reset()
      env.HOME = HOME
    }
  })

/** A worktree of a project in Orca, with the change "add-notes", where a session works. */
type Desk = {
  id: string
  root: string
  /** Its row in Orca's list. */
  row: ReturnType<typeof row>
  writes: (...entries: Entry[][]) => Promise<void>
  /** Has the tasks with these numbers ticked, by a save at that minute. */
  tick: (at: number, ...ids: string[]) => Promise<void>
  /** The lines of the change's log (see `logLines`). */
  log: () => Promise<string[]>
}

async function deskIn(
  home: string,
  name: string,
  { projectId = 'app-1', session = a1 } = {}
): Promise<Desk> {
  const id = `identity:app::${name}`
  const root = `${home}/${name}`
  const change = `${root}/openspec/changes/add-notes`
  const file = sessionFile(`${home}/.claude/projects`, root, session)
  const tick: Desk['tick'] = (at, ...ids) =>
    save(`${change}/tasks.md`, tasksText(...ids), minute(at))
  await tick(0)
  return {
    id,
    root,
    row: { ...row(id, root), ...{ projectId } },
    writes: async (...entries) => {
      await writeEntries(file, ...entries)
      await utimes(file, new Date(), new Date())
    },
    tick,
    log: () => logLines(`${change}/timing.jsonl`),
  }
}

/**
 * The worker where Orca has these worktrees and focuses the first, with what the plugin stored in an earlier run. A panel
 * on its host asks this very worker, but for what the worker would start programs to find out: the host answers that
 * itself, with a workspace without a note and no timing hook.
 */
const mountDesks = (desks: Desk[], storage = {}) =>
  mountWorker(main, {
    host: mockHost({
      requests: {
        'openspec.note': { note: '' },
        'openspec.versions': withoutHook,
      },
      results: {
        'workspace.readContext': focused(desks[0]?.id),
        'workspace.list': {
          workspaces: desks.map((desk) => desk.row),
          truncated: false,
        },
      },
      storage,
    }),
  })

type Worker = Awaited<ReturnType<typeof mountDesks>>

const withoutHook = versions('0.5.0', { hook: { kind: 'missing' } })

/** The panel over the worktree of `desk`, with that worker behind it, once a check found no hook. */
async function mountPanelAt({ host }: Worker, desk: Desk): Promise<TestPanel> {
  const found = { askedAt: Date.now(), latest: '0.5.0', failed: false }
  const view = await mountPanel({
    host,
    persisted: {
      plugin: {
        dataSource: 'worktree',
        versions: { ...found, installed: withoutHook },
      },
    },
  })
  await view.emit('workspace.changed', focus(desk.id))
  return view
}

/** Lets time pass, in milliseconds, with the passes that are due by then. */
async function goOn(milliseconds: number): Promise<void> {
  mock.timers.tick(milliseconds)
  await setImmediate()
}

/** Turns logging on or off, as a press on the About page does, a second before anything else happens. */
async function turn(worker: Worker, logging: 'on' | 'off') {
  const answer = await worker.request('openspec.setLogging', { logging })
  await goOn(1000)
  return answer
}

/** Orca tells of the agent in a workspace, and of nothing more until a second after the last pass. */
async function agentWorks(worker: Worker, { id }: Desk): Promise<void> {
  await worker.emit('agent.status.changed', agentEvent(a1, 'working', id))
  await goOn(3000)
  await goOn(1000)
}

/** Has Orca list these chats as open, and none as closed. */
function opens({ host }: Worker, ...agents: unknown[]): void {
  host.respond('agents.list', { agents })
  host.respond('agent.listSessions', { sessions: [], truncated: false })
}

/** What the footer is told of each open chat: its title, how it is doing and the changes under it. */
async function openIn(worker: Worker): Promise<unknown[]> {
  const { open } = chatsOf(await worker.request('openspec.chats'))
  return open.map(({ title, status, changes }) => [title, status, changes])
}

/** The start of a turn that applies "add-notes" and has a script tick task 1.1 in it, 4 minutes of work. */
async function appliesIn({ writes, tick }: Desk): Promise<void> {
  const start = clock()
  await writes(
    command(start, 'openspec-apply-change', 'add-notes'),
    bash(start + 1, start + 4, 'node finish.mjs')
  )
  await tick(start + 3, '1.1')
}

/** What the log has of that. */
const applied = ['a1 prompt +0', 'a1 phase apply +0', 'a1 task 1.1 +4']

/** What the lines of the change's log used, line by line. */
async function usedIn({ root }: Desk): Promise<unknown[]> {
  const log = `${root}/openspec/changes/add-notes/timing.jsonl`
  const lines = (await readFile(log, 'utf8')).trim().split('\n')
  return lines.map((line) => JSON.parse(line).use)
}

/** What one made-up answer used, as a line of a log has it. */
const oneAnswer = {
  model: 'claude-opus-5-6',
  effort: 'high',
  req: 1,
  ...answerTokens,
}

test("[bwFDPwKDsjzlaLhACFVTB1] logs a tick with its turn's prompt and phase once Orca tells of the agent, with the time and tokens up to there", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    assert.deepEqual(await turn(worker, 'on'), { logging: 'on' })
    await appliesIn(desk)
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), applied)
    assert.deepEqual(await usedIn(desk), [undefined, undefined, [oneAnswer]])
    assert.deepEqual(worker.logs, [])
    await worker.deactivate()
  }))

test("[bwFDPwKDsjzlaLhACFVTB1] shows the time that the plugin logged, and its cost, on the change's page", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    await appliesIn(desk)
    await agentWorks(worker, desk)
    const view = await mountPanelAt(worker, desk)
    await openPage(view, 'add-notes')
    const texts = view
      .findAll({ type: 'Text' })
      .filter(({ path }) => path.includes('/change-page-progress-add-notes/'))
    assert.ok(texts.some(({ text }) => text === '4m · $0.01'))
    assert.deepEqual(worker.logs, [])
    await view.unmount()
    await worker.deactivate()
  }))

// The README's "Time and cost", step by step, with the panel and the worker together and no hook
test('[rJ4NIMjR3O0h1PFC5vIoTy] goes from a list without times to one with them by the two presses that the README names', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    const view = await mountPanelAt(worker, desk)
    const button = (text: string) => ({ type: 'Button', text }) as const
    await view.press(button('Turn on times'))
    await view.press(button('Turn on'))
    await goOn(1000)
    await pressAbout(view)
    assert.deepEqual(headerEntries(view), [], 'no time yet')
    assert.equal(view.find(button('Turn on times')), null)
    await appliesIn(desk)
    await agentWorks(worker, desk)
    await view.press({ role: 'button', label: 'Refresh' })
    assert.deepEqual(headerEntries(view), [
      ['Tasks', 'current'],
      ['Busy'],
      ['Cost'],
    ])
    await pressHeader(view, 'busy')
    assert.ok(
      view.findAll({ type: 'Text' }).some(({ text }) => text === '4m'),
      'the time of the change, in its row'
    )
    assert.deepEqual(await desk.log(), applied)
    assert.deepEqual(worker.logs, [])
    await view.unmount()
    await worker.deactivate()
  }))

test("[1hefZKQVCeKKwV2c050JDw] logs a document and the turn's end for a session in Orca's own chat, the whole turn in all", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    const start = clock()
    const path = `${desk.root}/openspec/changes/add-notes/design.md`
    await desk.writes(
      sent(start, '/openspec-continue-change add-notes'),
      ends(start + 1),
      sent(start + 3, 'Go on with the design'),
      runs(start + 4, start + 6, { name: 'Write', input: { file_path: path } })
    )
    await save(path, '# Design', minute(start + 5))
    await agentWorks(worker, desk)
    await desk.writes(ends(start + 8))
    await agentWorks(worker, desk)
    const [, , , ...lines] = await desk.log()
    assert.deepEqual(lines, [
      'a1 prompt +0',
      'a1 artifact design.md +3',
      'a1 stop +2',
    ])
    const [, , , ...used] = await usedIn(desk)
    assert.deepEqual(used, [undefined, [oneAnswer], [oneAnswer]])
    await worker.deactivate()
  }))

test('[GQMMDNcOT3DhPoSr3j6Lvo] logs a tick in a project that Orca does not show, with no request of the panel', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const shown = await deskIn(home, 'site', { projectId: 'site-1' })
    const worker = await mountDesks([desk, shown])
    await turn(worker, 'on')
    worker.host.respond('workspace.readContext', focused(shown.id))
    await appliesIn(desk)
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), applied)
    await worker.deactivate()
  }))

test('[dh4rEkv7lsU3QNdM1ooCef] logs the start of a phase before a file changes, so the footer lists the session under its change', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    opens(worker, agent(a1, 'working'))
    await turn(worker, 'on')
    await desk.writes(command(clock(), 'openspec-apply-change', 'add-notes'))
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), ['a1 prompt +0', 'a1 phase apply +0'])
    assert.deepEqual(await openIn(worker), [
      [`Chat ${a1}`, 'working', ['add-notes']],
    ])
    await worker.deactivate()
  }))

test('[fhOuGshv9wLV2EcHrDIVt6] lists a session without its change in a project where nothing logs times', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    opens(worker, agent(a1, 'working'))
    // Were it on after all, it would count from its first look.
    await agentWorks(worker, desk)
    await appliesIn(desk)
    await agentWorks(worker, desk)
    assert.deepEqual(await openIn(worker), [[`Chat ${a1}`, 'working', []]])
    await worker.deactivate()
  }))

test('[fhOuGshv9wLV2EcHrDIVt6] lists a session with another agent than Claude Code without the change it works on, also where the plugin logs', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    opens(worker, agent(a1), agent(b2, 'working', 0, { agent: 'codex' }))
    await turn(worker, 'on')
    await appliesIn(desk)
    await desk.writes(ends(clock() + 5))
    await agentWorks(worker, desk)
    // Claude Code is done. A minute later, the other agent ticks the next task of the same change.
    await goOn(6 * 60_000)
    await desk.tick(clock(), '1.1', '1.2')
    await agentWorks(worker, desk)
    assert.deepEqual(await openIn(worker), [
      [`Chat ${b2}`, 'working', []],
      [`Chat ${a1}`, 'idle', ['add-notes']],
    ])
    await worker.deactivate()
  }))

test('[2CZAsznAuhslFnOPf2r3RM] logs in a worktree made after the press and a restart of Orca', () =>
  atHome(async (home) => {
    const first = await deskIn(home, 'first')
    const worker = await mountDesks([first])
    await turn(worker, 'on')
    await worker.deactivate()
    const second = await deskIn(home, 'second')
    const next = await mountDesks([first, second], worker.host.data().storage)
    const start = clock()
    await second.writes(command(start, 'openspec-apply-change', 'add-notes'))
    await agentWorks(next, second)
    await second.writes(bash(start + 1, start + 4, 'node finish.mjs'))
    await second.tick(start + 3, '1.1')
    await agentWorks(next, second)
    assert.deepEqual(await second.log(), applied)
    await next.deactivate()
  }))

test('[rcrRx7FxdJaevrGuHf0rSY] writes no log in a project where logging is off, while it is on in another', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const other = await deskIn(home, 'site', { projectId: 'site-1' })
    const worker = await mountDesks([desk, other])
    await turn(worker, 'on')
    for (const each of [desk, other]) {
      // Were it on there after all, it would count from its first look.
      await agentWorks(worker, each)
      await appliesIn(each)
      await agentWorks(worker, each)
    }
    assert.deepEqual([await desk.log(), await other.log()], [applied, []])
    await worker.deactivate()
  }))

test("[ABSIIDuUBKH7fFMGR8opAx] opens none of Claude Code's files, and changes none of the project's, before the first press", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await appliesIn(desk)
    const before = await filesIn(desk.root)
    const used = await pathsUsed(async () => {
      await agentWorks(worker, desk)
      await worker.request('openspec.changes')
      await goOn(3000)
    })
    assert.ok(used.length > 0, 'the calls are seen')
    assert.deepEqual(
      used.filter((path) => !path.startsWith(desk.root)),
      []
    )
    assert.deepEqual(await filesIn(desk.root), before)
    await worker.deactivate()
  }))

// sessions, "A session's messages", and sidebar-panel, "Reading the worktree"
test("[VSG8baAn62mlPmpMvEfiI8] [DPtXGm13lIPjNSHsdmJHB1] reads nothing outside the worktree's `openspec` folder where logging is off, such as a chat's saved messages, and changes no file", () =>
  atHome(async (home) => {
    const on = await deskIn(home, 'site', { projectId: 'site-1', session: b2 })
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([on, desk])
    // So the worker logs, but in another project.
    await turn(worker, 'on')
    worker.host.respond('workspace.readContext', focused(desk.id))
    const log = 'openspec/changes/add-scan/timing.jsonl'
    const files = {
      ...withDocuments,
      [log]: logOf(10, 'a1a1a1a1'),
      'openspec/changes/add-scan/tasks.md': '- [ ] 1.1 Test it ([SCAN-1]).',
      'README.md': '# App',
    }
    for (const [path, text] of Object.entries(files))
      await save(`${desk.root}/${path}`, text, minute(0))
    await appliesIn(desk)
    opens(worker, agent(a1, 'working'))
    const long = { running: true, messageCount: 4000, workspaceId: desk.id }
    worker.host.respond('agent.listSessions', {
      sessions: [past(a1, 0, long)],
      truncated: false,
    })
    const before = await filesIn(desk.root)
    const key = 'add-scan'
    const used = await pathsUsed(async () => {
      await worker.request('openspec.changes')
      await worker.request('openspec.archive')
      const chats = await openIn(worker)
      assert.deepEqual(chats, [[`Chat ${a1}`, 'working', [key]]])
      await worker.request('openspec.timing', { key })
      await worker.request('openspec.events', { key })
      await worker.request('openspec.scenarios', { key })
      for (const [document] of documents)
        await worker.request('openspec.document', { key, document })
      // By then, a pass over this worktree would have come.
      await goOn(3000)
      await goOn(1000)
    })
    assert.ok(used.includes(join(desk.root, log)), 'the calls are seen')
    const openspec = join(desk.root, 'openspec/')
    assert.deepEqual(
      used.filter((file) => !`${file}/`.startsWith(openspec)),
      []
    )
    assert.deepEqual(await filesIn(desk.root), before)
    await worker.deactivate()
  }))

test('[SwrmzkSLKeaHxk4gTMTO9P] starts with the next prompt when it is turned on in the middle of a turn', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    const start = clock()
    await desk.writes(
      command(start, 'openspec-apply-change', 'add-notes'),
      bash(start + 1, start + 9, 'pnpm test')
    )
    await goOn(10 * 60_000)
    await turn(worker, 'on')
    await desk.writes(ends(start + 12))
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), [])
    await desk.writes(typed(start + 15, 'Go on'), ends(start + 18))
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), ['a1 prompt +0', 'a1 stop +3'])
    await worker.deactivate()
  }))

test('[kfN6cb9OiC5Ra2t1ybIrT1] [FFlnuXP2sr8xaMhOQlFiVO] leaves a log as it is once logging is off, with its time and cost', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    await appliesIn(desk)
    await agentWorks(worker, desk)
    assert.deepEqual(await turn(worker, 'off'), { logging: 'off' })
    const end = clock() + 10
    await desk.writes(bash(end - 5, end, 'node finish.mjs'), ends(end))
    await desk.tick(end - 1, '1.1', '1.2')
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), applied)
    const answer = await worker.request('openspec.changes')
    assert.deepEqual(
      answer.kind === 'changes'
        ? answer.changes.map(({ busyMs, cost }) => [busyMs, cost?.toFixed(5)])
        : answer,
      [[4 * 60_000, '0.00744']]
    )
    await worker.deactivate()
  }))

test('[KJ9c1yffpSVPncGvDAKMVL] stores the project, the time of the press and how far it read, and neither text nor what it logged', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    const press = Date.now()
    await turn(worker, 'on')
    await appliesIn(desk)
    await desk.writes(ends(clock() + 5, 'All of it is done.'))
    await agentWorks(worker, desk)
    const { storage } = worker.host.data()
    assert.deepEqual(Object.keys(storage), ['app-1'])
    const { since, sessions, worktrees } = storage['app-1'] as Bookmark
    assert.equal(since, press)
    const file = sessionFile(`${home}/.claude/projects`, desk.root, a1)
    assert.equal(sessions[a1]?.offset, statSync(file).size)
    const { changes } = worktrees[desk.root]?.seen ?? {}
    assert.deepEqual(changes?.['add-notes']?.documents['tasks.md']?.ticks, [
      '1.1',
    ])
    // What the log has isn't here: neither the time and the tokens nor a line.
    const { ms, use, waiting } = sessions[a1]?.state ?? {}
    assert.deepEqual([ms, use, waiting], [0, [], []])
    const text = JSON.stringify(storage)
    for (const said of ['finish.mjs', 'All of it', 'Do a part'])
      assert.equal(text.includes(said), false, said)
    await worker.deactivate()
  }))

test('[OHMYjZn6W79KPXiRFywySR] keeps no word of an idea in the log, in the storage or in what it prints', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    const start = clock()
    const kept: string[] = []
    const keep = async () => {
      const files = await filesIn(desk.root)
      kept.push(
        JSON.stringify([files, worker.host.data().storage, worker.logs])
      )
    }
    await desk.writes(
      command(start, 'openspec-explore', 'Count the giraffes'),
      bash(start + 1, start + 2, 'grep -r giraffes src')
    )
    await agentWorks(worker, desk)
    await keep()
    await desk.writes(
      bash(start + 3, start + 4, 'openspec status --change add-notes'),
      runs(start + 5, start + 6, {
        name: 'Skill',
        input: {
          skill: 'openspec-propose',
          args: 'add-notes: count the giraffes',
        },
      }),
      ends(start + 7, 'It counts the giraffes.')
    )
    await agentWorks(worker, desk)
    await keep()
    assert.equal((await desk.log())[1], 'a1 phase explore +0')
    assert.deepEqual(
      kept.map((text) => text.includes('giraffe')),
      [false, false]
    )
    await worker.deactivate()
  }))

test("[uHWAtpeUQbtJaZYYYKs0Jf] shows the changes as ever while Claude Code's folder can't be opened, and prints the reason once", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await appliesIn(desk)
    const projects = `${home}/.claude/projects`
    await chmod(projects, 0o000)
    try {
      await turn(worker, 'on')
      await agentWorks(worker, desk)
      await agentWorks(worker, desk)
      assert.deepEqual(await desk.log(), [])
      assert.equal(worker.logs.length, 1)
      assert.match(worker.logs[0] ?? '', /^logging times: EACCES: .*projects/)
      const answer = await worker.request('openspec.changes')
      assert.deepEqual(
        answer.kind === 'changes'
          ? [answer.changes.map(({ name }) => name), answer.logging]
          : answer,
        [['add-notes'], 'on']
      )
    } finally {
      await chmod(projects, 0o755)
    }
    await worker.deactivate()
  }))

test('looks a second after Orca first told of an agent, with all that came since, and once more three seconds after the last time', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    // Each pass asks Orca for its workspaces once.
    const passes = () => worker.host.callsOf('workspace.list').length
    const before = passes()
    const tell = () =>
      worker.emit('agent.status.changed', agentEvent(a1, 'working', desk.id))
    const counts: number[] = []
    const wait = async (milliseconds: number) => {
      await goOn(milliseconds)
      counts.push(passes() - before)
    }
    await tell()
    await wait(600)
    await tell()
    await wait(399)
    await wait(1)
    // The second event was 400 ms ago.
    await wait(2599)
    await wait(1)
    await wait(60_000)
    assert.deepEqual(counts, [0, 0, 1, 1, 2, 2])
    await worker.deactivate()
  }))

test('logs what no event told of a second after the panel reads the changes', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    await appliesIn(desk)
    await worker.request('openspec.changes')
    await goOn(999)
    assert.deepEqual(await desk.log(), [])
    await goOn(1)
    assert.deepEqual(await desk.log(), applied)
    await worker.deactivate()
  }))

test('says with the changes whether it logs, but not where no worktree on this computer is focused', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    const asked = async (have?: string) => {
      const { kind, logging } = await worker.request(
        'openspec.changes',
        have === undefined ? undefined : { have }
      )
      return `${kind}: ${logging}`
    }
    const have = versionOf(await worker.request('openspec.changes'))
    assert.deepEqual(
      [await asked(), await asked(have)],
      ['changes: off', 'unchanged: off']
    )
    await turn(worker, 'on')
    assert.deepEqual(
      [await asked(), await asked(have)],
      ['changes: on', 'unchanged: on']
    )
    worker.host.respond('workspace.list', {
      workspaces: [{ ...desk.row, path: home }],
      truncated: false,
    })
    assert.equal(await asked(), 'no-openspec: on')
    worker.host.respond('workspace.list', {
      workspaces: [{ ...desk.row, hostId: 'ssh:build-box' }],
      truncated: false,
    })
    assert.equal(await asked(), 'remote: undefined')
    worker.host.respond('workspace.readContext', null)
    assert.equal(await asked(), 'no-worktree: undefined')
    await worker.deactivate()
  }))

test('looks at no workspace on another computer, whose folder may be here too', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const far = await deskIn(home, 'far', { session: b2 })
    far.row.hostId = 'ssh:build-box'
    const worker = await mountDesks([desk, far])
    await turn(worker, 'on')
    for (const each of [desk, far]) {
      await appliesIn(each)
      await agentWorks(worker, each)
    }
    assert.deepEqual([await desk.log(), await far.log()], [applied, []])
    await worker.deactivate()
  }))

test('knows a folder without a project in Orca by its path', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const other = await deskIn(home, 'site', { session: b2 })
    for (const each of [desk, other])
      each.row = { ...each.row, ...{ projectId: null } }
    const worker = await mountDesks([desk, other])
    await turn(worker, 'on')
    for (const each of [desk, other]) {
      await appliesIn(each)
      await agentWorks(worker, each)
    }
    assert.deepEqual([await desk.log(), await other.log()], [applied, []])
    assert.deepEqual(Object.keys(worker.host.data().storage), [desk.root])
    await worker.deactivate()
  }))

test('keeps what it read when it is turned on once more', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    await appliesIn(desk)
    await goOn(60_000)
    assert.deepEqual(await turn(worker, 'on'), { logging: 'on' })
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), applied)
    await worker.deactivate()
  }))

test('refuses to turn logging on or off for anything but a press in the worktree that shows', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    const refusal = async (input: unknown) => {
      try {
        await worker.request('openspec.setLogging', input as { logging: 'on' })
        return 'none'
      } catch (error) {
        const { code, message } = error as { code?: string; message?: string }
        return `${code}: ${message}`
      }
    }
    const badInput =
      'invalid_params: openspec.setLogging needs logging: "on" or "off"'
    for (const input of [undefined, null, 'on', {}, { logging: true }])
      assert.equal(await refusal(input), badInput, `${JSON.stringify(input)}`)
    assert.equal(
      await refusal({ logging: 'on', workspaceId: 'identity:app::gone' }),
      'not_found: Orca no longer shows this worktree'
    )
    worker.host.respond('workspace.readContext', null)
    assert.equal(
      await refusal({ logging: 'on' }),
      'not_found: Orca shows no worktree on this computer'
    )
    assert.deepEqual(worker.host.data().storage, {})
    worker.host.respond('workspace.readContext', focused(desk.id))
    assert.equal(await refusal({ logging: 'on', workspaceId: desk.id }), 'none')
    await worker.deactivate()
  }))

/** Has Orca refuse to store anything, until the function that it returns is called. */
function refuseToStore(worker: Worker): () => void {
  let isFull = true
  worker.host.respond('storage.set', () => {
    if (isFull) throw hostError('action_failed', 'the disk is full')
    return { ok: true }
  })
  return () => {
    isFull = false
  }
}

test("stays off when Orca can't store that it was turned on", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    refuseToStore(worker)
    await assert.rejects(turn(worker, 'on'), /the disk is full/)
    const { logging } = await worker.request('openspec.changes')
    assert.equal(logging, 'off')
    await appliesIn(desk)
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), [])
    await worker.deactivate()
  }))

test('asks Orca for what it stored only once in a run, as Orca reads the whole file each time', () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const first = await mountDesks([desk])
    await turn(first, 'on')
    await first.deactivate()
    const worker = await mountDesks([desk], first.host.data().storage)
    await appliesIn(desk)
    for (let n = 0; n < 3; n += 1) {
      await worker.request('openspec.changes')
      await agentWorks(worker, desk)
    }
    assert.deepEqual(await desk.log(), applied)
    assert.deepEqual(
      ['storage.keys', 'storage.get'].map(
        (call) => worker.host.callsOf(call).length
      ),
      [1, 1]
    )
    await worker.deactivate()
  }))

test("writes nothing while Orca can't store how far it read, prints the reason once, and goes on when it can", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    await turn(worker, 'on')
    const letStore = refuseToStore(worker)
    await appliesIn(desk)
    await agentWorks(worker, desk)
    await desk.writes(ends(clock() + 5))
    await agentWorks(worker, desk)
    assert.deepEqual(await desk.log(), [])
    assert.deepEqual(worker.logs, ['logging times: the disk is full'])
    letStore()
    await agentWorks(worker, desk)
    const lines = await desk.log()
    assert.deepEqual(lines.slice(0, 3), applied)
    assert.equal(lines.length, 4)
    assert.equal(worker.logs.length, 1)
    await worker.deactivate()
  }))

test("logs nothing twice where Orca couldn't store how far it read before it stopped", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const first = await mountDesks([desk])
    await turn(first, 'on')
    const { storage } = first.host.data()
    refuseToStore(first)
    await appliesIn(desk)
    await agentWorks(first, desk)
    await first.deactivate()
    await goOn(6 * 60_000)
    const worker = await mountDesks([desk], storage)
    const start = clock()
    await desk.writes(bash(start, start + 2, 'node finish.mjs'))
    await desk.tick(start + 1, '1.1', '1.2')
    await agentWorks(worker, desk)
    const ticks = (await desk.log()).filter((line) => line.includes('task'))
    assert.deepEqual(
      ticks.map((line) => line.replace(/ \+.*/, '')),
      ['a1 task 1.1', 'a1 task 1.2']
    )
    await worker.deactivate()
  }))

test("says nothing of logging while Orca can't read the storage, and asks again", () =>
  atHome(async (home) => {
    const desk = await deskIn(home, 'main')
    const worker = await mountDesks([desk])
    let isBroken = true
    worker.host.respond('storage.keys', () => {
      if (isBroken) throw hostError('action_failed', 'the file is broken')
      return { keys: ['app-1'] }
    })
    const logging = async () =>
      (await worker.request('openspec.changes')).logging
    assert.deepEqual([await logging(), await logging()], [undefined, undefined])
    assert.deepEqual(worker.logs, ['logging times: the file is broken'])
    isBroken = false
    assert.equal(await logging(), 'on')
    await worker.deactivate()
  }))
