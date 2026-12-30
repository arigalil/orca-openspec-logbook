// The Changes view's list (src/widgets/changes/list.tsx), mounted in the panel with chosen changes.

import type { TestPanel, TreeSnapshot } from 'orca/testing'
import { assert, mockHost, mount, test } from 'orca/testing'
import { readChanges } from '../../openspec-reader'
import type { Change, ChatsAnswer, OpenChat } from '../../shared/openspec'
import { openBranchNodes } from '../../shared/ui'
import {
  agentEvent,
  archived,
  around,
  artifacts,
  bar,
  boxes,
  change,
  changeRequests,
  changeRow,
  chatsAnswer,
  count,
  countLine,
  deferred,
  detailsShown,
  documentRequests,
  done,
  drawn,
  earlierChat,
  emptyState,
  focus,
  goBack,
  group,
  guide,
  guideKeys,
  layoutSize,
  listed,
  localTime,
  look,
  markIn,
  mostChats,
  mountChats,
  mountPanel,
  mountWith,
  nodes,
  onPages,
  openChat,
  openGroups,
  openPage,
  pageTitle,
  pinTimeZone,
  pressChevron,
  pressDetails,
  pressEntry,
  pressHeader,
  progress,
  reload,
  remount,
  rootKeys,
  rowKeys,
  showDetails,
  showTab,
  sixArchived,
  sizeOf,
  startOf,
  tabs,
  task,
  text,
  treeRows,
  withHeartbeats,
  withWorktree,
  worker,
} from '../../testing'
import { changeList } from './list'
import { changeListState } from './state'

// Archive times are read in a known zone (see `pinTimeZone`).
pinTimeZone()

/** Hides a change's details, pressing its details button only while they show. */
async function hideDetails(view: TestPanel, name: string) {
  if (detailsShown(view, name)) await pressDetails(view, name)
}

/** The changes showing their details, by key, in the list's order. */
const shownDetails = (view: TestPanel) =>
  // One pass over the panel, as some of these lists hold hundreds of changes.
  nodes(view)
    .filter(
      ({ type, key, props }) =>
        type === 'IconButton'
        && key?.startsWith('changes-details-')
        && String(props?.label).startsWith('Hide details for ')
    )
    .map(({ key }) => key?.slice('changes-details-'.length))

/** The rows of the details of the change keyed `key`, with the divider that ends them, by key: 'about' for its goal and days. */
const detailRows = (view: TestPanel, key: string) =>
  treeRows(view, `changes-children-${key}`).map(
    (row) => row.key?.replace(/^changes-/, '').split(`-${key}`)[0]
  )

// Change rows, their done marks and expanding a change.

test("opens on the sample changes, one row each, alone in the scrolling body, with the first incomplete one's details", async () => {
  const view = await mountPanel()
  const drawn = nodes(view)
  const list = drawn.find((node) => node.key === 'changes-list')
  const body = drawn.find((node) => node.key === 'active-body')
  assert.ok(list && body?.children?.includes(list), 'the list is in the body')
  assert.equal(
    body?.children?.filter((child) => child !== null).length,
    1,
    'alone in the body'
  )
  assert.deepEqual(
    rowKeys(view).filter((key) => key.startsWith('changes-row-')),
    [
      'changes-row-add-view-switcher',
      'changes-row-add-openspec-panel',
      'changes-row-add-data-worker',
      'changes-row-show-change-time',
      'changes-row-update-readme',
    ],
    'also the one whose tasks are all checked, and the one without any'
  )
  // The first with an unchecked task shows its details.
  assert.deepEqual(shownDetails(view), ['add-data-worker'])
  await done(view)
})

test('[i6AGcecAdfO8UVtRmkWezu] [e4DeRhYDXYQAaRlvSmOaZR] [wcpYYp6pDRBJpG5dUVI0HG] [gGyOsK2WjW0BATd2zPS0U2] [btQ12mffWTw2omPgToYVPl] [ktOVFk4vlhaLU0XxQ6hV70] [cdCEkhBgxvcVlwRHGbasz3] [8OEia13Vkwg7HF4wz4xRWn] [Ol6J6AiV1CvLg0YOXSsW8t] [GMMsY7ms09lnwP0G6UvZLS] [oFTE8EIxAfyksmDH2i5f8X] [oone2QQrJRHRjCcSVBepAo] [mhZ7kaBqSxXXzwQbItBpkm] shows each change as a row with its details button, name and task count, and an open button at its end', async () => {
  // No sample chat is on one of these, so no row has a chat's mark either.
  const view = await mountWith([
    change('write-notes', [
      group(
        '1. Work',
        task('1.1', true),
        task('1.2', true),
        ...'3456789'.split('').map((n) => task(`1.${n}`, false)),
        task('1.10', false),
        task('1.11', false)
      ),
    ]),
    change('add-openspec-panel', [
      group(
        '1. Work',
        ...Array.from({ length: 16 }, (_, n) => task(`1.${n + 1}`, true))
      ),
    ]),
    change('plan-notes'),
  ])
  // With the current change's details hidden, as the person can leave them: the rows alone.
  await hideDetails(view, 'write-notes')
  assert.deepEqual(
    rowKeys(view),
    [
      'changes-row-write-notes',
      'changes-row-add-openspec-panel',
      'changes-row-plan-notes',
    ],
    'a row per change'
  )
  assert.equal(
    text(view, 'changes-row-write-notes'),
    'write-notes 2/11',
    'the count after the name'
  )
  assert.equal(
    text(view, 'changes-row-add-openspec-panel'),
    'add-openspec-panel 16',
    'one number when every task is checked'
  )
  assert.equal(
    text(view, 'changes-row-plan-notes'),
    'plan-notes',
    'no count without tasks'
  )

  // No mark anywhere in the row: the count's progress line shows how far the change is.
  const marks = [
    ...view
      .findAll({ type: 'Text' })
      .filter((item) => ['●', '○'].includes(item.text)),
    ...view.findAll({ type: 'Image' }),
  ].filter((item) => item.path.includes('/changes-row-'))
  assert.deepEqual(marks, [], 'no mark')
  // Each count is 12px text with no border or fill, keeping its width, yellow, Orca's warning tone,
  // while some tasks are checked and some left, and then green, then a 24px progress line, 8px tall. A
  // change without tasks has no count.
  const plain = ['Box', undefined, undefined, false]
  assert.deepEqual(
    ['write-notes', 'add-openspec-panel'].map((name) =>
      count(view, `changes-count-${name}`)
    ),
    [
      [plain, ['2/11', 'xs', 'warning']],
      [plain, ['16', 'xs', 'success']],
    ]
  )
  assert.deepEqual(countLine(view, 'changes-count-write-notes'), [
    24,
    bar(55, 2, 11),
  ])
  assert.deepEqual(
    countLine(view, 'changes-count-add-openspec-panel'),
    [24, bar(100, 16, 16)],
    'full, and white'
  )
  // A change without tasks has its line alone.
  assert.deepEqual(count(view, 'changes-count-plan-notes'), [plain])
  // Every line is as wide as a task's expander, keeps its width and comes last in its box, 8px after
  // the count, so the counts end at the same place.
  const badges = nodes(view).filter((node) =>
    node.key?.startsWith('changes-count-')
  )
  assert.deepEqual(
    badges.map((node) => {
      const line = boxes(node.children).at(-1)
      return [node.props?.gap, line?.props?.width, line?.props?.shrink]
    }),
    Array(3).fill(['sm', 24, false])
  )
  // Each name is plain 12px text that ends in an ellipsis when its room runs out, a change without
  // tasks' too; the count keeps its width (see above).
  const names = view
    .findAll({ type: 'Text' })
    .filter(
      (item) =>
        item.path.includes('/changes-row-')
        && !item.path.includes('/changes-count-')
    )
  assert.deepEqual(
    names.map((name) => [
      name.text,
      name.props.size,
      name.props.truncate,
      name.props.muted,
    ]),
    ['write-notes', 'add-openspec-panel', 'plan-notes'].map((name) => [
      name,
      'xs',
      true,
      undefined,
    ]),
    'none muted'
  )
  assert.deepEqual(view.findAll({ type: 'Link' }), [], 'and none a link')
  // The details button comes first, at the row's left edge.
  const rows = listed(view).map((key) => changeRow(view, key))
  assert.deepEqual(
    rows.map((row) => boxes(row?.children)[0]?.key),
    ['write-notes', 'add-openspec-panel', 'plan-notes'].map(
      (name) => `changes-details-${name}`
    ),
    'the details button at the left edge'
  )
  // Then the name and the count, in a box that takes the room up to the open button, which ends each row at the
  // right edge, with or without tasks: so the counts' lines sit in one column, and the buttons in the next.
  assert.deepEqual(
    rows.map((row) =>
      boxes(row?.children).map((child) => [
        child.type,
        child.props?.grow,
        child.props?.width,
      ])
    ),
    Array(3).fill([
      ['IconButton', undefined, undefined],
      ['Box', true, 0],
      ['IconButton', undefined, undefined],
    ]),
    'the name and the count up to the open button'
  )
  // The only controls, with every change's details hidden, are the details and the open buttons.
  const buttons = view
    .findAll({ type: 'IconButton' })
    .filter((button) => button.path.includes('/changes-list/'))
  assert.deepEqual(
    buttons.map((button) => [
      button.props.icon,
      button.label,
      button.props.size,
    ]),
    ['write-notes', 'add-openspec-panel', 'plan-notes'].flatMap((name) => [
      ['next', `Show details for ${name}`, 'xs'],
      ['open-external', `Open ${name}`, 'xs'],
    ])
  )
  // Nothing around a name takes a press, so one on it does nothing, with or without tasks.
  const pressable = nodes(view)
    .filter(({ props }) => props?.onPress)
    .map(({ children }) => JSON.stringify(children ?? []))
  assert.deepEqual(
    listed(view).filter((name) => pressable.some((it) => it.includes(name))),
    [],
    'no name takes a press'
  )
  await done(view)
})

/** The end of a change's row in the list: its words, its line's or bar's name and percent or `empty`, and what fills it. */
function endOf(view: TestPanel, name: string) {
  const badge = nodes(view).find(
    ({ key }) =>
      key === `changes-count-${name}` || key === `changes-amount-${name}`
  )
  const line = boxes(badge?.children).at(-1)
  const [progress, ...strips] = boxes(line?.children)
  return {
    words: text(view, `changes-row-${name}`)?.slice(name.length).trim(),
    line: progress
      ? [progress.props?.label, progress.props?.value]
      : line && 'empty',
    fill: strips.at(-1)?.props?.border,
  }
}

/** Artifacts with a file for each of `done`, and the others still to write, but for `skipped` specs. */
const planned = (done: readonly string[], skipped = false) =>
  artifacts({
    proposal: done.includes('proposal') ? 'done' : 'ready',
    specs: done.includes('specs') ? 'done' : skipped ? 'skipped' : 'ready',
    design: done.includes('design') ? 'done' : 'ready',
    tasks: done.includes('tasks') ? 'done' : 'blocked',
  })

// "Progress line of a change without tasks", "Count progress line", "Change rows" and "Progress line colors"
test("[qQWyXcSbjNCCwZ4ctJozPI] [btQ12mffWTw2omPgToYVPl] [VGIFTbPcUbh3DMp0kfkXm7] [UN4NiBlvwdOIWpZ4WfTQBr] [7Y1cSyV6FuxZdhgARLSfbw] [FxBcxC9NFGfbGPFwvAxlhA] [J746iV20pVlMYIqzHpRAJp] [USJ3z4Y793x60uB4hjTPx8] [pLCQs6N7SihNTh8Z7Eagqa] [3oitW2nDJZXeHTXPDJCq1C] [rU8BVHoNQbAa82QBmdlPql] [7YTp3UEDcbd332s0EnGQpM] [Q7saKaQYJvFMEzy2w5b3Xq] fills a change's line to all of its progress, its planning too, with no count without tasks", async () => {
  const todo = [group('1. Work', ...Array(11).fill(task('1.1', false)))]
  const view = await mountWith([
    change('created', [], planned([])),
    change('proposed', [], planned(['proposal'])),
    change('designed', [], planned(['proposal', 'design'])),
    change('no-specs', [], planned(['proposal', 'design'], true)),
    change('to-do', todo),
    // Its artifacts aren't known, so there is nothing to say of it.
    change('other-schema', [], []),
    change('other-schema-to-do', todo, []),
  ])
  const planning = (done: number, value: number) => ({
    words: '',
    line: [`${done} of 3 planning artifacts done`, value],
    fill: 'warning',
  })
  assert.deepEqual(endOf(view, 'created'), {
    words: '',
    line: 'empty',
    fill: undefined,
  })
  assert.deepEqual(endOf(view, 'proposed'), planning(1, 15))
  assert.deepEqual(endOf(view, 'designed'), planning(2, 30))
  assert.deepEqual(endOf(view, 'no-specs'), planning(3, 45))
  assert.deepEqual(endOf(view, 'to-do'), {
    words: '11',
    line: ['0 of 11 tasks done', 45],
    fill: 'warning',
  })
  assert.deepEqual(count(view, 'changes-count-to-do').at(-1), [
    '11',
    'xs',
    'muted',
  ])
  assert.deepEqual(endOf(view, 'other-schema'), {
    words: '',
    line: undefined,
    fill: undefined,
  })
  assert.deepEqual(endOf(view, 'other-schema-to-do').line, 'empty')
  // Every row still ends with its open button.
  for (const key of listed(view))
    assert.equal(
      boxes(changeRow(view, key)?.children).at(-1)?.key,
      `changes-open-${key}`
    )
  await done(view)
})

// "Times at the end of rows": "A change without tasks"
test("[cri9l7QriwGtbsNe5yrEAH] [l0ioOzcRQfpz7YGPxAqfDt] shows the time or cost of a change without tasks before its bar, with no dot, where the others' counts end", async () => {
  const spent = { busyMs: 6 * 60_000, cost: 2 }
  const view = await mountWith([
    { ...change('proposed', [], planned(['proposal'])), ...spent },
    { ...change('other-schema', [], []), ...spent },
  ])
  for (const [entry, words, line] of [
    ['busy', '6m', '100% of the longest time'],
    ['cost', '$2', '100% of the highest cost'],
  ] as const) {
    await pressHeader(view, entry)
    for (const key of ['proposed', 'other-schema'])
      assert.deepEqual(
        endOf(view, key),
        { words, line: [line, 100], fill: 'warning' },
        `${key}, ${entry}`
      )
    // 8px before the bar, as a count is before its line.
    assert.equal(
      nodes(view).find(({ key }) => key === 'changes-amount-proposed')?.props
        ?.gap,
      'sm'
    )
  }
  await done(view)
})

// The mark of the chat on a change (see `statusOn`).

/** The marks on the rows of the changes keyed `keys`, as `markIn` has them. */
const marksOn = (view: TestPanel, ...keys: string[]) =>
  keys.map((key) => markIn(view, `changes-dot-${key}`))

/** A change named `name` with one task to do. */
const todo = (name: string) =>
  change(name, [group('1. Work', task('1.1', false))])

test("[pNBUQhBvaWkzOSGHctaAc2] [onZcWaVP0pLwU74iqqQu8E] [AZuBZDIUlKU4NcMYoiIijY] [DywVz6Nuop4wsX5KiawDm6] [m3vrjjTkjKRIfY7kd6oIs2] [QJOqWG0MuFSk3r99IVQ9T2] [bgY3Bb3MDZDNL6JzAWTYLF] marks the change that an open chat is on with the footer's mark, in step with it, until the chat is closed", async () => {
  let open = [
    openChat('a', { status: 'working', changes: ['add-session-footer'] }),
  ]
  await withHeartbeats(async (step) => {
    const { view, draws } = await mountChats(() => chatsAnswer(open), {
      changes: [todo('add-session-footer'), todo('tidy-up')],
    })
    // One at a time, so a read that a beat starts lands before the next.
    const beat = async (seconds = 1) => {
      for (let i = 0; i < seconds; i++) {
        step()
        await view.settled()
      }
    }
    /** The marks on both rows, and how often the panel was drawn since. The first is always the footer's own. */
    const marks = () => {
      const [first, second] = marksOn(view, 'add-session-footer', 'tidy-up')
      assert.equal(first, markIn(view, 'sessions-mark-a'), "the footer's")
      return [first, second, draws()]
    }
    const become = async (
      status: 'working' | 'needs-you' | 'idle',
      state: 'working' | 'waiting' | 'done'
    ) => {
      open = [openChat('a', { status, changes: ['add-session-footer'] })]
      await view.emit('agent.status.changed', agentEvent('a', state))
      draws()
    }
    marks()
    const pulsing = ['pulse 6', 'pulse 9', 'pulse 6', 'pulse 9']
    for (const look of pulsing) {
      await beat()
      assert.deepEqual(
        marks(),
        [look, null, 1],
        'one draw a second, as for the footer alone'
      )
    }
    await become('needs-you', 'waiting')
    for (const look of ['none', 'yellow', 'none', 'yellow']) {
      await beat()
      assert.deepEqual(
        marks(),
        [look, null, 1],
        'one draw a second, as for the footer alone'
      )
    }
    // Answered, as the dot is out.
    await beat()
    await become('working', 'working')
    await beat()
    assert.deepEqual(marks(), ['pulse 9', null, 1])
    for (const look of pulsing) {
      await beat()
      assert.deepEqual(marks().slice(0, 2), [look, null])
    }
    await become('needs-you', 'waiting')
    // Collapsed, the footer still says how its chats are doing, and so does the list.
    await view.press({ testId: 'sessions-toggle' })
    assert.deepEqual(marks().slice(0, 2), ['yellow', null])
    await become('idle', 'done')
    assert.deepEqual(marks(), ['gray', null, 0])
    await beat(10)
    assert.deepEqual(
      marks(),
      ['gray', null, 0],
      'nothing moves, and the reads found nothing new'
    )
    open = []
    await beat(5)
    assert.deepEqual(marks().slice(0, 2), [null, null], 'closed')
    await done(view)
  })
})

test('[TeqU5rwKxtWdEIaYWSd633] drops the marks as Orca focuses another worktree, until the chats there are read', async () => {
  const next = deferred<ChatsAnswer>()
  const mine = chatsAnswer([
    openChat('mine', { status: 'needs-you', changes: ['tidy-up'] }),
  ])
  let reads = 0
  const { view } = await mountChats(
    () => (reads++ === 0 ? mine : next.promise),
    { changes: [todo('tidy-up')] }
  )
  assert.deepEqual(marksOn(view, 'tidy-up'), ['yellow'])
  const focusing = view.emit('workspace.changed', focus('workspace-other'))
  await drawn()
  // The other worktree has a change of that name too.
  assert.deepEqual(
    [listed(view), marksOn(view, 'tidy-up')],
    [['tidy-up'], [null]]
  )
  next.resolve(chatsAnswer([openChat('theirs', { changes: ['tidy-up'] })]))
  await focusing
  assert.deepEqual(marksOn(view, 'tidy-up'), ['gray'])
  await done(view)
})

test('[t5PZhGwNsIQo2WX7gdhLNO] [KhwsbEvw8rcGEcUWFIoQFt] [LOCZ3bw3H8x8H4rQOah9sm] [E6s92veEFcETg7wPwDkmgv] marks for a chat only the change it logged on last, and none once that one is archived', async () => {
  const changes = ['add-session-footer', 'add-about-page', 'tidy-up'].map(todo)
  const archive = [
    archived('2026-12-24-add-notes', [group('1. Work', task('1.1', true))]),
  ]
  const chats = chatsAnswer(
    [
      openChat('moved-on', {
        status: 'working',
        changes: ['add-session-footer', 'add-about-page'],
      }),
      openChat('archived-it', {
        changes: ['archive/2026-12-24-add-notes', 'tidy-up'],
      }),
      openChat('explores'),
    ],
    [earlierChat('closed', 1, 'tidy-up')]
  )
  const { view } = await mountChats(() => chats, { changes, archive })
  assert.deepEqual(
    marksOn(view, 'add-session-footer', 'add-about-page', 'tidy-up'),
    ['pulse 9', null, null]
  )
  await showTab(view, 'archived')
  assert.deepEqual(listed(view), ['archive/2026-12-24-add-notes'])
  const marked = () =>
    nodes(view).filter(({ key }) => key?.startsWith('changes-dot-'))
  assert.deepEqual(marked(), [], 'no archived row has one')
  await done(view)
})

test('[jXailZTqV8PXbB6loEEkpj] marks a change with several chats on it once, by the most urgent one', async () => {
  const [asks, works, rests] = (['needs-you', 'working', 'idle'] as const).map(
    (status) => openChat(status, { status, changes: ['tidy-up'] })
  ) as [OpenChat, OpenChat, OpenChat]
  // As the worker sorts them: those that need the person, then the working ones, then the idle ones.
  for (const [open, look] of [
    [[asks, works, rests], 'yellow'],
    [[works, rests], 'pulse 9'],
    [[rests, { ...rests, id: 'another' }], 'gray'],
  ] as const) {
    const { view } = await mountChats(() => chatsAnswer([...open]), {
      changes: [todo('tidy-up')],
    })
    assert.deepEqual(marksOn(view, 'tidy-up'), [look])
    assert.equal(
      nodes(view).filter(({ key }) => key?.startsWith('changes-dot-')).length,
      1
    )
    await done(view)
  }
  // The one dot blinks for the chat that asks, though another works.
  await withHeartbeats(async (step) => {
    const { view } = await mountChats(() => chatsAnswer([asks, works]), {
      changes: [todo('tidy-up')],
    })
    const seen = marksOn(view, 'tidy-up')
    for (let i = 0; i < 2; i++) {
      step()
      await view.settled()
      seen.push(...marksOn(view, 'tidy-up'))
    }
    assert.deepEqual(seen, ['yellow', 'none', 'yellow'])
    await done(view)
  })
})

test('[8BHhgPhTz4lTA3ifzmzGEX] marks the sample changes that the sample chats are on, and no archived one', async () => {
  const view = await mountPanel()
  const keys = listed(view)
  assert.deepEqual(
    Object.fromEntries(
      keys
        .map((key) => [key, marksOn(view, key)[0]])
        .filter(([, mark]) => mark !== null)
    ),
    { 'add-view-switcher': 'yellow', 'add-data-worker': 'pulse 9' }
  )
  await showTab(view, 'archived')
  const archivedKeys = listed(view)
  assert.ok(archivedKeys.length > 0)
  assert.deepEqual(
    marksOn(view, ...archivedKeys),
    archivedKeys.map(() => null)
  )
  await done(view)
})

test("[1EXgpe08Q006QoGts8Cxi7] [su62VakhoUNyh7vDJ4Iv0u] [7P11FKeds7xqKYiQaG7bOt] keeps every row's name and count in place whatever the mark after the name does", async () => {
  const name =
    'a-change-whose-name-is-far-too-long-for-its-row-in-a-narrow-panel'
  let open: OpenChat[] = []
  await withHeartbeats(async (step) => {
    const { view } = await mountChats(() => chatsAnswer(open), {
      changes: [todo(name), todo('tidy-up')],
    })
    const row = (key: string) => changeRow(view, key)
    /** The row's button and its rest, and in the rest the name's room and the count. */
    const partsOf = (key: string) => {
      const [button, rest] = boxes(row(key)?.children)
      const [label, end] = boxes(boxes(rest?.children)[0]?.children)
      return { button, rest, label, end }
    }
    const places = (key: string) => {
      const { button, rest, label, end } = partsOf(key)
      return [
        button?.type,
        rest?.props,
        label?.props?.grow,
        label?.props?.width,
        end && look(end),
      ]
    }
    const bare = places(name)
    assert.deepEqual(bare, places('tidy-up'), 'two rows alike')
    const looks: unknown[] = []
    for (const status of ['working', 'needs-you', 'idle'] as const) {
      open = [openChat('a', { status, changes: [name] })]
      await view.emit(
        'agent.status.changed',
        agentEvent(
          'a',
          status === 'idle'
            ? 'done'
            : status === 'working'
              ? 'working'
              : 'waiting'
        )
      )
      for (let beats = 0; beats < 2; beats++) {
        const { label } = partsOf(name)
        const [text, mark, ...rest] = boxes(label?.children)
        assert.deepEqual(
          [mark?.key, rest],
          [`changes-dot-${name}`, []],
          'the mark right after the name, and nothing else'
        )
        // All of the row but what is in the mark's box.
        looks.push([
          places(name),
          label?.props,
          text && look(text),
          mark?.props,
        ])
        step()
        await view.settled()
      }
    }
    for (const now of looks) assert.deepEqual(now, looks[0])
    assert.deepEqual(
      places(name),
      bare,
      'the name starts, and the count ends, where they do without a mark'
    )
    assert.deepEqual(
      boxes(partsOf('tidy-up').label?.children).map(({ type }) => type),
      ['Text'],
      'no room kept for one'
    )
    await done(view)
  })
})

test("[iEu1dbodfqZRh9JzdNymHo] [Awn89O49vZ4ZRTlY5Fe5DB] [M8G2EN5U4yt5FLOgodnWtS] shows and hides a change's details under its row, for several changes at once", async () => {
  const view = await mountWith([worker(), change('add-view-switcher')])
  const details = (name: string) =>
    view.find({ testId: `changes-details-${name}` })

  // The first incomplete change's details show from the start (see the next test).
  assert.equal(
    details('add-data-worker')?.label,
    'Hide details for add-data-worker'
  )
  assert.equal(
    details('add-data-worker')?.props.icon,
    'expand',
    'points down while open, like a group'
  )
  const keys = rowKeys(view)
  assert.equal(keys[0], 'changes-row-add-data-worker')
  assert.equal(
    keys[1],
    'changes-no-goal-add-data-worker',
    'the details come directly under the row'
  )
  assert.equal(
    keys.at(-1),
    'changes-row-add-view-switcher',
    'and before the next change'
  )

  // A second change opens too, without closing the first.
  await pressDetails(view, 'add-view-switcher')
  assert.ok(rowKeys(view).includes('changes-no-goal-add-data-worker'))
  assert.ok(rowKeys(view).includes('changes-no-tasks-add-view-switcher'))

  await pressDetails(view, 'add-data-worker')
  assert.equal(
    details('add-data-worker')?.label,
    'Show details for add-data-worker'
  )
  assert.equal(
    details('add-data-worker')?.props.icon,
    'next',
    'points right while closed'
  )
  assert.ok(
    !rowKeys(view).some(
      (key) =>
        key.includes('-add-data-worker') && !key.startsWith('changes-row-')
    ),
    'its details are gone'
  )
  assert.ok(
    rowKeys(view).includes('changes-no-tasks-add-view-switcher'),
    'the other change stays open'
  )
  await done(view)
})

test("opens on the first incomplete change's details, and follows the work until the person chooses", async () => {
  const others = [
    change('add-view-switcher'),
    change('all-done', [group('1. One', task('1.1', true))]),
  ]
  const readme = change('update-readme', [group('1. Docs', task('1.1', false))])
  const finished = change('add-data-worker', [
    group('1. Worker entry', task('1.1', true), task('1.2', true)),
  ])
  const view = await mountWith([...others, worker(), readme])

  // Passing over a change without tasks and a finished one, the first with an unchecked task shows
  // its details: the work to do next.
  assert.deepEqual(shownDetails(view), ['add-data-worker'])
  assert.equal(
    view.find({ testId: 'changes-details-add-data-worker' })?.label,
    'Hide details for add-data-worker'
  )

  // Untouched, they follow the work across reloads: the next incomplete change's show once a change is done.
  await reload(view, [...others, worker(4), readme])
  assert.deepEqual(shownDetails(view), ['add-data-worker'])
  await reload(view, [...others, finished, readme])
  assert.deepEqual(shownDetails(view), ['update-readme'])

  // Details the person shows or hides stay that way across reloads, the current change's too.
  await pressDetails(view, 'all-done')
  await pressDetails(view, 'update-readme')
  assert.deepEqual(shownDetails(view), ['all-done'])
  await reload(view, [...others, finished, readme])
  assert.deepEqual(shownDetails(view), ['all-done'])
  await done(view)
})

test('asks for no time and no proposal while changes left on those views are expanded in the list, until a page opens', async () => {
  await withHeartbeats(async (beat) => {
    const work = [group('1. Work', task('1.1', false))]
    // One was left on its page's Spent view and one on its Proposal view, and the list shows both changes' details.
    const left = {
      'on-spent': { details: true, view: 'spent' },
      'on-proposal': { details: true, view: 'artifacts', artifact: 'proposal' },
    }
    const host = mockHost({
      requests: {
        'openspec.changes': {
          kind: 'changes',
          changes: [
            { ...change('on-spent', work), busyMs: 60_000 },
            change('on-proposal', work),
          ],
        },
        'openspec.timing': { kind: 'no-log' },
        'openspec.document': { kind: 'no-document' },
      },
    })
    const scopes = { 'worktree:workspace-main': { changes: left } }
    const view = await mountPanel({
      host,
      persisted: {
        plugin: {
          dataSource: 'worktree',
          memory: { scopes, recent: ['worktree:workspace-main'] },
        },
      },
    })
    await view.emit('workspace.changed', focus('workspace-main'))
    /** What the panel asked for but the lists: the times and the proposals, by their changes' keys. */
    const asked = () => [
      changeRequests(host).flatMap(({ name, input }) =>
        name === 'openspec.timing' ? [(input as { key: string }).key] : []
      ),
      documentRequests(host),
    ]
    // Past two reads of the changes, one every 5 beats.
    for (let second = 0; second < 12; second++) {
      beat()
      await view.settled()
    }
    assert.deepEqual(
      [shownDetails(view), asked()],
      [
        ['on-spent', 'on-proposal'],
        [[], []],
      ]
    )
    for (const [key, requests] of [
      ['on-spent', [['on-spent'], []]],
      ['on-proposal', [['on-spent'], ['on-proposal']]],
    ] as const) {
      await openPage(view, key)
      beat()
      await view.settled()
      assert.deepEqual(asked(), requests, `once the page of ${key} shows`)
      await goBack(view)
    }
    await done(view)
  })
})

test("[uMQSiRAr3pgkW7p20qJQIt] [c6pPs5B3LYuyg7IZ8VYfSI] [QYzFzxxeFdzVaTpMruAMbH] [2BYDTYl1DCYEcn87zXTMlV] [gBu0NFmKFw2RqMDBh9uvHF] [X8bntfq2KpCdM7JYV2tq8D] [nfQReCflK0DFmZInvHkzfl] [DLAfs47Zu7OMD3ebPRh8YY] [FcirWBMj94cN9YvjEY1yXP] [oRovrIP9mBoKhyc4JQyxNw] [VMkQcI4n7Sptq4pEUG0kw9] shows a change's goal and days alone in its details, as its page's header starts", async () => {
  const year = new Date().getFullYear()
  const goal = 'Read changes in the worker'
  const { taskGroups } = worker(6)
  const view = await mountWith(
    [
      {
        ...worker(),
        busyMs: 73 * 60_000,
        cost: 12.345,
        created: `${year}-12-14`,
        goal,
      },
      {
        ...change('no-goal', [...worker().taskGroups]),
        created: `${year}-12-14`,
      },
    ],
    [
      {
        ...archived(`${year}-12-17-tidy-up`, [...taskGroups]),
        created: `${year}-12-14`,
        busyMs: 60_000,
        goal: 'Tidy up',
      },
    ]
  )
  /** What shows under the change keyed `key`: its details' rows, their texts, and how many buttons and lines of progress. */
  const under = (key: string) => {
    const inside = (type: 'Text' | 'IconButton' | 'Progress') =>
      view
        .findAll({ type })
        .filter(({ path }) => path.includes(`/changes-children-${key}/`))
    return [
      detailRows(view, key),
      inside('Text').map(({ text }) => text),
      inside('IconButton').length,
      inside('Progress').length,
    ]
  }
  const alone = (words: string) => [['about', 'end'], [words], 0, 0]
  // "A change under way": no progress, time, strip, group or task, and nothing to press.
  const details = alone(`${goal} · created Dec 14`)
  assert.deepEqual(under('add-data-worker'), details)
  // "A change without a goal": its days alone, starting with a capital.
  await showDetails(view, 'no-goal')
  assert.deepEqual(under('no-goal'), alone('Created Dec 14'))

  // "Not when it was synced": the page's header goes on with its artifacts and when the changes were loaded.
  await openPage(view, 'add-data-worker')
  const inHeader = text(view, 'change-page-under') ?? ''
  assert.match(
    inHeader,
    new RegExp(
      `^${goal} · created Dec 14 · 4/4 artifacts · loaded \\d{2}:\\d{2}$`
    )
  )
  // "A view chosen on the page": the details stay as they were.
  await pressChevron(view, 'add-data-worker', 1)
  await pressEntry(view, 'add-data-worker', 'log')
  await goBack(view)
  assert.deepEqual(under('add-data-worker'), details)

  // "An archived change".
  await showTab(view, 'archived')
  const key = `archive/${year}-12-17-tidy-up`
  await pressDetails(view, key)
  assert.deepEqual(
    under(key),
    alone('Tidy up · created Dec 14 · archived after 3 days')
  )
  await done(view)
})

test('[vhWqtPHC6Ssz8lv16Qa4FV] [a1KjFcpna15iqzVbxm9AWI] says in the details of a change without tasks, or with nothing else to say, what it lacks', async () => {
  const oneTask = [group('1. Work', task('1.1', false))]
  const view = await mountWith(
    [
      { ...change('try-notes'), goal: 'Look into it' },
      change('no-tasks-yet'),
      change('nothing', oneTask),
    ],
    [archived('2026-12-17-nothing', oneTask)]
  )
  for (const name of ['try-notes', 'no-tasks-yet', 'nothing'])
    await showDetails(view, name)
  /** The rows in the details of `key`, and their texts, as [their words, their size, whether they are muted]. */
  const under = (key: string) => [
    detailRows(view, key),
    view
      .findAll({ type: 'Text' })
      .filter(({ path }) => path.includes(`/changes-children-${key}/`))
      .map((item) => [item.text, item.props.size, item.props.muted]),
  ]
  // "A change with only a proposal": after its goal and days, if it has any.
  const noTasks = ['No tasks yet.', 'xs', true]
  assert.deepEqual(under('no-tasks-yet'), [['no-tasks', 'end'], [noTasks]])
  assert.deepEqual(under('try-notes'), [
    ['about', 'no-tasks', 'end'],
    [['Look into it', 'xs', true], noTasks],
  ])
  // "Nothing to say", active or archived.
  const nothing = [['no-goal', 'end'], [['No goal recorded.', 'xs', true]]]
  assert.deepEqual(under('nothing'), nothing)
  assert.deepEqual(
    ['no-tasks-no-tasks-yet', 'no-goal-nothing', 'about-try-notes-under'].map(
      (key) => startOf(view, `changes-${key}`)
    ),
    [24, 24, 24],
    "where the changes' names start"
  )
  await showTab(view, 'archived')
  await pressDetails(view, 'archive/2026-12-17-nothing')
  assert.deepEqual(under('archive/2026-12-17-nothing'), nothing)
  await done(view)
})

test("[uMQSiRAr3pgkW7p20qJQIt] [tYKzi4XhKIHLXn2PgFv5Yw] [jcHSwFlTQUMgAKlNHezjfI] [QYzFzxxeFdzVaTpMruAMbH] [2BYDTYl1DCYEcn87zXTMlV] [gBu0NFmKFw2RqMDBh9uvHF] starts a change's details with its goal, whole and muted, where its name starts, whatever view its page shows", async () => {
  // "Showing a change's details" and "A goal longer than a line": 80 characters.
  const goal =
    'Read the changes of the focused worktree in the worker, and keep them up to date'
  assert.equal(goal.length, 80)
  const view = await mountWith(
    [
      { ...worker(), busyMs: 60_000, goal },
      change('no-goal', [group('1. Work', task('1.1', false))]),
    ],
    [
      {
        ...archived('2026-12-17-tidy-up', [
          group('1. Work', task('1.1', true)),
        ]),
        goal: 'Tidy up',
      },
    ]
  )
  const under = (key: string) => {
    const keys = treeRows(view, 'changes-rows').map((item) => item.key)
    return keys.slice(keys.indexOf(`changes-row-${key}`) + 1)
  }
  const line = () =>
    view
      .findAll({ type: 'Text' })
      .filter((item) => item.path.includes('/changes-about-'))
  assert.deepEqual(under('add-data-worker').slice(0, 2), [
    'changes-about-add-data-worker-under',
    'changes-end-add-data-worker',
  ])
  assert.deepEqual(
    line().map((item) => [
      item.text,
      item.props.size,
      item.props.muted,
      item.props.truncate ?? false,
    ]),
    [[goal, 'xs', true, false]]
  )
  // It starts where the change's name does, and its row has no padding.
  const row = (key: string) => nodes(view).find((node) => node.key === key)
  assert.equal(startOf(view, 'changes-about-add-data-worker-under'), 24)
  const goalProps = row('changes-about-add-data-worker-under')?.props
  assert.deepEqual(
    [goalProps?.paddingY, goalProps?.padding, goalProps?.height],
    [undefined, undefined, undefined]
  )
  // It ends under the middle of the row's open button, as in the header.
  const endSpace = boxes(
    row('changes-about-add-data-worker-under')?.children
  ).at(-1)?.props
  assert.deepEqual([endSpace?.width, endSpace?.shrink], [12, false])
  // The row over it is 20px high, not the 24px of its button, so the goal starts right under the name's 16px line.
  const nameRow = (key: string) => {
    const box = row(`changes-row-${key}`)
    const [inner, ...others] = boxes(box?.children)
    return [
      box?.props?.height,
      box?.props?.shrink,
      inner?.props?.align,
      inner?.props?.shrink,
      others.length,
    ]
  }
  assert.deepEqual(nameRow('add-data-worker'), [20, false, 'center', false, 0])
  assert.equal(
    row('changes-row-no-goal')?.props?.height,
    undefined,
    'a row without a goal or its days under it keeps its height'
  )

  // "Whichever view shows".
  for (const entry of ['log', 'artifacts', 'tasks'] as const) {
    await openPage(view, 'add-data-worker')
    await pressEntry(view, 'add-data-worker', entry)
    await goBack(view)
    assert.equal(
      under('add-data-worker')[0],
      'changes-about-add-data-worker-under',
      entry
    )
  }

  // "Details hidden": the row alone, 24px high as any other. Its button is where it was, so Orca keeps the element,
  // and with it the keyboard's focus.
  const button = () =>
    view.find({ testId: 'changes-details-add-data-worker' })?.path
  const shownAt = button()
  await hideDetails(view, 'add-data-worker')
  assert.deepEqual(nameRow('add-data-worker'), [24, false, 'center', false, 0])
  assert.ok(shownAt)
  assert.equal(button(), shownAt)
  assert.deepEqual(line(), [])
  assert.equal(under('add-data-worker')[0], 'changes-row-no-goal')

  // With neither a goal nor its days, a line that says so comes under its row.
  await showDetails(view, 'no-goal')
  assert.deepEqual(line(), [])
  assert.deepEqual(detailRows(view, 'no-goal'), ['no-goal', 'end'])

  // "An archived change".
  await showTab(view, 'archived')
  assert.deepEqual(line(), [], 'its details start hidden')
  await pressDetails(view, 'archive/2026-12-17-tidy-up')
  assert.equal(
    under('archive/2026-12-17-tidy-up')[0],
    'changes-about-archive/2026-12-17-tidy-up-under'
  )
  assert.deepEqual(
    line().map((item) => item.text),
    ['Tidy up']
  )
  await done(view)
})

test('[JMCFlk0N5V4L69AwGKShLr] goes on updating with a goal of 20,000 characters, cut in the details and on the page', async () => {
  const brief = 'word '.repeat(4000)
  const files = { 'add-scan/.openspec.yaml': `goal: ${brief}\n` }
  await withWorktree(files, async (root) => {
    // The goal as the worker reads it from the change's file, and the first `checked` of 3 tasks done.
    const [{ goal }] = readChanges(root)
    const scan = (checked: number): Change => ({
      ...change('add-scan', [
        group('1. Work', ...[1, 2, 3].map((n) => task(`1.${n}`, n <= checked))),
      ]),
      goal,
    })
    const cut = `${brief.slice(0, 299)}…`
    const view = await mountWith([scan(1)])
    assert.equal(text(view, 'changes-about-add-scan-description'), cut)
    // Orca keeps the last layout it took, so a reload shows only while it goes on taking them.
    await reload(view, [scan(2)])
    assert.equal(text(view, 'changes-count-add-scan'), '2/3')
    await openPage(view, 'add-scan')
    assert.ok(text(view, 'change-page-description')?.startsWith(cut))
    await reload(view, [scan(3)])
    assert.equal(progress(view, 'add-scan')?.[1], '3 · 100%')
    await done(view)
  })
})

test("[ZM2lcsq5pWCu7zZTVYiOV3] [mzOvZYSpHjAbTCPOlXyOlj] [XT2Ja4yXkT2ENY29eMp4Sd] ends an open change's details with a divider, 4px from either side, that meets their guide", async () => {
  const view = await mountWith([worker(), change('add-view-switcher')])
  const node = (key: string) => nodes(view).find((item) => item.key === key)
  // The divider's box, the last row beside the guide, as [its height, how it places the line, whether
  // it keeps its size, what it holds]: 4px of space, then the 1px line at its bottom.
  const divider = (name: string) => {
    const box = node(`changes-end-${name}`)
    return [
      box?.props?.height,
      box?.props?.justify,
      box?.props?.shrink,
      boxes(box?.children).map((item) => [item.type, item.props?.orientation]),
    ]
  }
  const line = [5, 'end', false, [['Separator', undefined]]]
  // The space after the divider, out of the guide's box: 4px, empty.
  const space = (name: string) => {
    const box = node(`changes-end-space-${name}`)
    return [box?.props?.height, box?.props?.shrink, boxes(box?.children).length]
  }
  const ends = () =>
    nodes(view).filter((item) => item.key?.startsWith('changes-end-'))

  // The first incomplete change's details, shown from the start, end with one, after its last line.
  // It starts right after the guide's line, at the guide's foot, and runs to the right edge.
  assert.deepEqual(guide(view, 'changes', 'add-data-worker')?.[1].slice(-2), [
    'changes-no-goal-add-data-worker',
    'changes-end-add-data-worker',
  ])
  assert.deepEqual(
    [divider('add-data-worker'), space('add-data-worker')],
    [line, [4, false, 0]]
  )
  assert.equal(
    startOf(view, 'changes-end-add-data-worker'),
    (guide(view, 'changes', 'add-data-worker')?.[0] ?? 0) + 1
  )
  assert.deepEqual(around(view, 'changes-end-space-add-data-worker'), [
    'changes-children-add-data-worker',
    'changes-row-add-view-switcher',
  ])
  // A change without tasks ends with "No tasks yet.", and the last change's details end with it too.
  await pressDetails(view, 'add-view-switcher')
  assert.deepEqual(guide(view, 'changes', 'add-view-switcher')?.[1].slice(-2), [
    'changes-no-tasks-add-view-switcher',
    'changes-end-add-view-switcher',
  ])
  assert.deepEqual(
    [divider('add-view-switcher'), space('add-view-switcher')],
    [line, [4, false, 0]]
  )
  assert.deepEqual(around(view, 'changes-end-space-add-view-switcher'), [
    'changes-children-add-view-switcher',
    null,
  ])

  await pressDetails(view, 'add-data-worker')
  assert.deepEqual(
    ends().map((item) => item.key),
    ['changes-end-add-view-switcher', 'changes-end-space-add-view-switcher'],
    'gone with the details'
  )
  await pressDetails(view, 'add-view-switcher')
  assert.deepEqual(ends(), [], 'none while every change is closed')
  await done(view)
})

test("[O2VMhdRZerhdmta3PmvmeY] starts the list right under its header, and a page's groups right under theirs", async () => {
  const view = await mountWith([worker()])
  const node = (key: string) => nodes(view).find((item) => item.key === key)
  const childKeys = (key: string) =>
    boxes(node(key)?.children).map((child) => child.key)
  /** The panel root's children, by key, and its gap. */
  const root = () => [rootKeys(view), nodes(view)[0]?.props?.gap]

  // The main layout: the panel's 8px gap between the header, the tabs, the dashboard, the list's
  // header and the body, which the first change's row starts, with no padding or row above it.
  assert.deepEqual(root(), [
    [
      'header',
      'tabs-space',
      'tabs',
      'changes-dashboard',
      'changes-header-space',
      'changes-header',
      'changes-header-divider',
      'active-body',
    ],
    'sm',
  ])
  assert.deepEqual(
    [
      childKeys('active-body'),
      childKeys('changes-list')[0],
      node('active-body')?.props?.paddingY,
    ],
    [['changes-list'], 'changes-rows', undefined]
  )
  assert.deepEqual(
    [
      node('changes-rows')?.props?.gap,
      node('changes-rows')?.props?.paddingY,
      childKeys('changes-rows')[0],
    ],
    ['none', undefined, 'changes-row-add-data-worker']
  )

  // A change's page: the same gap, between the header of its groups, the line under that and its body, which the first
  // group starts, with no padding or row above it.
  await openPage(view, 'add-data-worker')
  assert.deepEqual(root(), [
    [
      'header',
      'change-page-dashboard',
      'change-page-artifacts-add-data-worker',
      'change-page-tasks-header',
      'change-page-tasks-header-divider',
      'change-page-body-add-data-worker:tasks',
    ],
    'sm',
  ])
  const details = boxes(node('change-page-content')?.children)[0]
  assert.deepEqual(
    [
      childKeys('change-page-body-add-data-worker:tasks'),
      node('change-page-body-add-data-worker:tasks')?.props?.paddingY,
    ],
    [['change-page-content'], undefined]
  )
  assert.deepEqual(
    [
      details?.props?.gap,
      details?.props?.paddingY,
      boxes(details?.children)[0]?.key,
    ],
    ['none', undefined, 'change-page-group-add-data-worker:1']
  )
  await done(view)
})

test("[k303wZ5Y1bVIeBdgXktBGr] [7bufdeajBENiuP2CcqVE8A] [FxzQgPjiZ0J86VIuYY6rwQ] [kNH6h6ZiQ3LcOLHgwmSs5t] [wCR07jUiJbxNliUdDnmtPr] [SiMXWdmb8BCWp2iaPPDY4P] shows every change's details from the start of the list's header, then hides them all, and leaves the page's groups alone", async () => {
  const view = await mountWith([
    change('add-view-switcher'),
    change('all-done', [group('1. One', task('1.1', true))]),
    worker(),
    change('update-readme', [group('1. Docs', task('1.1', false))]),
  ])
  await view.emit('workspace.changed', {
    context: {
      workspaceId: 'workspace-1',
      branch: 'aleksei/main',
      displayName: 'main',
      terminals: [],
    },
  })
  const toggle = () => view.find({ testId: 'changes-toggle' })
  /** The button as [its icon, its name, its tooltip]. */
  const describe = () => [
    toggle()?.props.icon,
    toggle()?.label,
    toggle()?.props.tooltip,
  ]
  const press = () => view.press({ testId: 'changes-toggle' })
  const shown = () => shownDetails(view)
  const expandAll = ['expand', 'Expand all changes', 'Expand all']
  const collapseAll = ['collapse', 'Collapse all changes', 'Collapse all']

  // At the left edge of the list's header, over the rows' details buttons, with its text right after it: an `xs` ghost
  // icon button, 24px, as they are, and as the page's groups button is at the end of the artifacts.
  const [start] = boxes(
    nodes(view).find(({ key }) => key === 'changes-header')?.children
  )
  assert.deepEqual(
    boxes(start?.children).map(({ key, type }) => key ?? type),
    ['changes-toggle', 'changes-header-caption']
  )
  assert.deepEqual(
    [toggle()?.type, toggle()?.props.size, toggle()?.props.variant],
    ['IconButton', 'xs', 'ghost']
  )

  // The list opens with the first incomplete change's details alone, passing over a change without tasks and a
  // finished one. "Stepping through the changes": the next press shows every one's, and the one after hides them all.
  assert.deepEqual([shown(), describe()], [['add-data-worker'], expandAll])
  // (On its page, the person collapses its first incomplete group and opens another.)
  const all = [
    'add-view-switcher',
    'all-done',
    'add-data-worker',
    'update-readme',
  ]
  await openPage(view, 'add-data-worker')
  await pressChevron(view, 'add-data-worker', 2)
  await pressChevron(view, 'add-data-worker', 1)
  await goBack(view)
  for (const step of ['first', 'second']) {
    await press()
    assert.deepEqual([shown(), describe()], [all, collapseAll], `${step} time`)
    await press()
    assert.deepEqual([shown(), describe()], [[], expandAll], `${step} time`)
  }
  await openPage(view, 'add-data-worker')
  assert.deepEqual(
    openGroups(view, 'add-data-worker'),
    [1],
    'the groups stay as they were'
  )
  await goBack(view)

  // "Following the changes' own buttons": as long as any change's details are hidden, it shows them all.
  for (const item of all) {
    assert.deepEqual(describe(), expandAll, `before ${item}`)
    await pressDetails(view, item)
  }
  assert.deepEqual(
    [shown(), describe()],
    [all, collapseAll],
    "every change's shown by hand"
  )
  await press()

  // "Every task checked": the same without an incomplete change.
  await reload(view, [
    change('all-done', [group('1. One', task('1.1', true))]),
    change('add-view-switcher'),
  ])
  assert.deepEqual([shown(), describe()], [[], expandAll])
  await press()
  assert.deepEqual(
    [shown(), describe()],
    [['all-done', 'add-view-switcher'], collapseAll]
  )
  await press()
  assert.deepEqual(shown(), [])

  // "A single change": the same names. Its details stay hidden, as the last press left them.
  await reload(view, [worker()])
  assert.deepEqual([shown(), describe()], [[], expandAll])
  await press()
  assert.deepEqual([shown(), describe()], [['add-data-worker'], collapseAll])

  // Only with changes to show.
  await reload(view, [])
  assert.equal(toggle(), null)
  await done(view)
})

/** A row's texts, the count's left out, as [text, size, muted, whether it shortens to fit]. */
const rowTexts = (view: TestPanel, key: string) =>
  view
    .findAll({ type: 'Text' })
    .filter(
      (item) =>
        item.path.includes(`/changes-row-${key}/`)
        && !item.path.includes('/changes-count-')
    )
    .map((item) => [
      item.text,
      item.props.size,
      item.props.muted ?? false,
      item.props.truncate ?? false,
    ])

// The archived changes, which Archived lists.

test("[vtQxGKDPxzBZOThSaHLOL5] [8BWSRocyWP784b5nInThh2] [zPlka1Tthwxfr0vmbri0Vz] [2zQHSL6lSxGxrF8Jr44qxY] draws an archived change's row as an active one's, with its name alone, without its date", async () => {
  const fifteen = group(
    '1. Work',
    ...Array.from({ length: 15 }, (_, n) => task(`1.${n + 1}`, true))
  )
  const view = await mountWith(
    [change('tidy-up', [fifteen])],
    [
      archived('2026-12-17-show-actual-changes', [fifteen]),
      archived('old-experiment'),
    ]
  )
  /**
   * Checks what is the same in either list: a row's count and its line, then the details button that starts it,
   * the name and count's box after it, growing from zero width, and the open button at the right edge.
   */
  const checkForm = (item: string) => {
    assert.deepEqual(count(view, `changes-count-${item}`), [
      ['Box', undefined, undefined, false],
      ['15', 'xs', 'success'],
    ])
    assert.deepEqual(countLine(view, `changes-count-${item}`), [
      24,
      bar(100, 15, 15),
    ])
    const row = changeRow(view, item)
    assert.deepEqual(
      boxes(row?.children).map(
        (child) => child.key ?? [child.type, child.props?.width]
      ),
      [`changes-details-${item}`, ['Box', 0], `changes-open-${item}`]
    )
  }
  assert.deepEqual(rowTexts(view, 'tidy-up'), [['tidy-up', 'xs', false, true]])
  checkForm('tidy-up')

  await showTab(view, 'archived')
  const key = 'archive/2026-12-17-show-actual-changes'
  assert.equal(text(view, `changes-row-${key}`), 'show-actual-changes 15')
  assert.deepEqual(rowTexts(view, key), [
    ['show-actual-changes', 'xs', false, true],
  ])
  checkForm(key)
  // "The details button's name": the whole folder name, so it tells two dates of one name apart.
  const details = view.find({ testId: `changes-details-${key}` })
  assert.deepEqual(
    [details?.label, details?.props.tooltip],
    ['Show details for 2026-12-17-show-actual-changes', 'Expand']
  )
  // "A folder without a date": its name alone.
  assert.equal(
    text(view, 'changes-row-archive/old-experiment'),
    'old-experiment'
  )
  assert.deepEqual(rowTexts(view, 'archive/old-experiment'), [
    ['old-experiment', 'xs', false, true],
  ])
  await done(view)
})

test("[57hdoMn75m4JIgMsexmvIx] [MyRaeGi4QwwwGRMOHRxPZG] [sVT0ZuG52AwImC4hcCcS7S] [qnCseqInnOn9GFgurqBjxy] opens a change's page from the button at the end of its row, active or archived, and leaves its details as they were", async () => {
  const view = await mountWith(
    [worker(), change('add-view-switcher')],
    [
      archived('2026-12-17-tidy-up', [group('1. Work', task('1.1', true))]),
      archived('old-experiment'),
    ]
  )
  /**
   * Checks the open button of the change keyed `key`, opens its page, titled `title` (see `pageTitle`), with it
   * alone, and goes back to the details as they were: once as its details are, and once with them shown or hidden.
   */
  const checkOpen = async (key: string, title: string) => {
    await checkOnce(key, title)
    await pressDetails(view, key)
    await checkOnce(key, title)
    await pressDetails(view, key)
  }
  const checkOnce = async (key: string, title: string) => {
    const before = [tabs(view), shownDetails(view)]
    const button = view.find({ testId: `changes-open-${key}` })
    // It is named after the change's whole folder, as the details button is.
    assert.deepEqual(
      [
        button?.type,
        button?.label,
        button?.props.tooltip,
        button?.props.icon,
        button?.props.size,
        button?.props.variant,
      ],
      [
        'IconButton',
        `Open ${key.replace('archive/', '')}`,
        'Open',
        'open-external',
        'xs',
        'ghost',
      ]
    )
    assert.ok(button?.path.includes(`/changes-row-${key}/`), 'in the row')
    await openPage(view, key)
    assert.equal(pageTitle(view), title)
    await goBack(view)
    assert.deepEqual([tabs(view), shownDetails(view)], before)
  }
  // With or without tasks, and whether a change's details show or not.
  assert.deepEqual(shownDetails(view), ['add-data-worker'])
  await checkOpen('add-data-worker', 'add-data-worker')
  await checkOpen('add-view-switcher', 'add-view-switcher')
  await showTab(view, 'archived')
  await checkOpen('archive/2026-12-17-tidy-up', 'tidy-up Archived')
  await checkOpen('archive/old-experiment', 'old-experiment Archived')
  await done(view)
})

test("[mhZ7kaBqSxXXzwQbItBpkm] [7BliotXx2QUZa3cS30sz6V] [NE8CZVBXnHmpuQKcfcNJIK] lines up the changes' counts before their open buttons, and a page's groups' at the right edge, over the expanders", async () => {
  const { taskGroups } = worker()
  const view = await mountWith(
    [worker()],
    [archived('2026-12-17-load-changes', [...taskGroups])]
  )
  /** What follows the count in a row, up to the right edge: a button by its key, and an empty box by its width. */
  const afterCount = (box: TreeSnapshot | undefined) => {
    const row = boxes(box?.children)
    const holdsCount = (node: TreeSnapshot): boolean =>
      (node.key ?? '').includes('-count-')
      || boxes(node.children).some(holdsCount)
    return row
      .slice(row.findIndex(holdsCount) + 1)
      .map(
        (node) =>
          node.key ?? [
            node.props?.width,
            node.props?.shrink,
            boxes(node.children).length,
          ]
      )
  }
  const checkCounts = async (key: string) => {
    // In the list, the open button alone, whether the change's details show or not.
    for (let presses = 0; presses < 2; presses++) {
      assert.deepEqual(afterCount(changeRow(view, key)), [
        `changes-open-${key}`,
      ])
      await pressDetails(view, key)
    }
    // On its page, nothing after a group's: its line ends at the edge, in the column of the expanders that end the
    // tasks' rows, 24px wide as it is.
    await openPage(view, key)
    if (!openGroups(view, key).includes(2)) await pressChevron(view, key, 2)
    for (const n of [1, 2, 3])
      assert.deepEqual(
        afterCount(
          nodes(view).find(
            (node) => node.key === `change-page-group-${key}:${n}`
          )
        ),
        []
      )
    assert.equal(countLine(view, `change-page-count-${key}:2`)?.[0], 24)
    const row = nodes(view).find(
      (node) => node.key === `change-page-task-${key}:2:1`
    )
    assert.equal(
      boxes(row?.children).at(-1)?.key,
      `change-page-expander-${key}:2:1`
    )
    await goBack(view)
  }
  await checkCounts('add-data-worker')
  await showTab(view, 'archived')
  await checkCounts('archive/2026-12-17-load-changes')
  await done(view)
})

test('[WYzkGAKCOeHzw93UQI2wSg] shortens a long archived name with an ellipsis, while its count and its open button keep their width', async () => {
  const name =
    '2026-12-17-add-a-change-whose-name-is-far-too-long-for-the-sidebar-to-show-in-full'
  const view = await mountWith(
    [],
    [archived(name, [group('1. Work', task('1.1', true), task('1.2', false))])]
  )
  await showTab(view, 'archived')
  const row = changeRow(view, `archive/${name}`)
  const [beforeCount, count] = boxes(
    boxes(boxes(row?.children)[1]?.children)[0]?.children
  )
  // Orca ends a Text's own words in an ellipsis, but only cuts a Link in it off.
  const words = boxes(beforeCount?.children)[0]
  assert.deepEqual(
    [
      beforeCount?.props?.grow,
      beforeCount?.props?.width,
      words?.type,
      words?.props?.truncate,
    ],
    [true, 0, 'Text', true],
    'the name gives way, in the room the count leaves'
  )
  assert.deepEqual(words?.children, [name.slice('2026-12-17-'.length)])
  assert.deepEqual(
    [count?.key, count?.props?.shrink],
    [`changes-count-archive/${name}`, false]
  )
  // The open button after it is no wider for a long name: Orca draws an icon button at its size.
  assert.deepEqual(
    boxes(row?.children).map((node) => node.key ?? node.type),
    [`changes-details-archive/${name}`, 'Box', `changes-open-archive/${name}`]
  )
  await done(view)
})

test("[qQWyXcSbjNCCwZ4ctJozPI] [oone2QQrJRHRjCcSVBepAo] [6crcvD5b5EZJWuEU7EcdK0] [ChppMPKYl17uMDhpsciEWC] colours every count yellow, a change's in the list and a group's on its page, while it has tasks both checked and left", async () => {
  const tasks = () => [
    group('1. Work', task('1.1', true), task('1.2', true), task('1.3', false)),
  ]
  const view = await mountWith(
    [
      change('add-notes', tasks()),
      change('not-started', [
        group('1. Work', task('1.1', false), task('1.2', false)),
      ]),
    ],
    [
      archived('2026-12-09-try-html-panel', tasks()),
      archived('2026-12-08-finished', [group('1. Work', task('1.1', true))]),
    ]
  )
  // Under way: yellow.
  assert.deepEqual(count(view, 'changes-count-add-notes')[1], [
    '2/3',
    'xs',
    'warning',
  ])
  // None checked: the total alone, muted.
  assert.deepEqual(count(view, 'changes-count-not-started')[1], [
    '2',
    'xs',
    'muted',
  ])
  await showTab(view, 'archived')
  // Orca's warning tone: the work stopped part way.
  assert.deepEqual(
    count(view, 'changes-count-archive/2026-12-09-try-html-panel')[1],
    ['2/3', 'xs', 'warning']
  )
  // Finished: the total alone, green, its group's too.
  assert.deepEqual(
    count(view, 'changes-count-archive/2026-12-08-finished')[1],
    ['1', 'xs', 'success']
  )
  const groupCount = (key: string) =>
    count(view, `change-page-count-${key}:1`)[1]
  await onPages(view, ['archive/2026-12-08-finished'], (key) =>
    assert.deepEqual(groupCount(key), ['1', 'xs', 'success'])
  )
  await onPages(view, ['archive/2026-12-09-try-html-panel'], (key) =>
    assert.deepEqual(groupCount(key), ['2/3', 'xs', 'warning'])
  )
  // An active change's groups too.
  await showTab(view, 'active')
  await onPages(view, ['add-notes'], (key) =>
    assert.deepEqual(groupCount(key), ['2/3', 'xs', 'warning'])
  )
  // A group not started, as a change's row: the total alone, muted.
  await onPages(view, ['not-started'], (key) =>
    assert.deepEqual(groupCount(key), ['2', 'xs', 'muted'])
  )
  await done(view)
})

test("[iEu1dbodfqZRh9JzdNymHo] shows an archived change's details under its row, as an active change's", async () => {
  const { taskGroups } = worker()
  const view = await mountWith(
    [worker()],
    [archived('2026-12-17-load-changes', [...taskGroups])]
  )
  const key = 'archive/2026-12-17-load-changes'
  assert.deepEqual(detailRows(view, 'add-data-worker'), ['no-goal', 'end'])
  await showTab(view, 'archived')
  assert.deepEqual([listed(view), shownDetails(view)], [[key], []])
  await pressDetails(view, key)
  assert.deepEqual(detailRows(view, key), ['no-goal', 'end'])
  assert.deepEqual(around(view, `changes-children-${key}`), [
    `changes-row-${key}`,
    `changes-end-space-${key}`,
  ])

  // Nothing of the active change's moved. Back among the archived ones, its details are as the person left them.
  await showTab(view, 'active')
  assert.deepEqual(detailRows(view, 'add-data-worker'), ['no-goal', 'end'])
  await showTab(view, 'archived')
  assert.deepEqual(shownDetails(view), [key])
  await pressDetails(view, key)
  assert.deepEqual(
    [shownDetails(view), rowKeys(view)],
    [[], [`changes-row-${key}`]],
    'hidden again'
  )
  await done(view)
})

test('[OSCpqh0Wh7WNObDdnwTR4C] keeps an active and an archived change in folders of the same name apart', async () => {
  const name = '2026-12-17-tidy-up'
  const twoGroups = () => [
    group('1. One', task('1.1', false)),
    group('2. Two', task('2.1', false)),
  ]
  const view = await mountWith(
    [change(name, twoGroups())],
    [archived(name, twoGroups())]
  )
  await hideDetails(view, name)
  await showTab(view, 'archived')
  assert.deepEqual(
    [listed(view), shownDetails(view)],
    [[`archive/${name}`], []]
  )
  await pressDetails(view, `archive/${name}`)
  assert.deepEqual(shownDetails(view), [`archive/${name}`])
  await openPage(view, `archive/${name}`)
  await pressChevron(view, `archive/${name}`, 1)
  assert.deepEqual(openGroups(view, `archive/${name}`), [])
  await goBack(view)
  await showTab(view, 'active')
  assert.deepEqual(
    [listed(view), shownDetails(view)],
    [[name], []],
    "the active one's stay hidden"
  )
  // Nor do they share their groups.
  await openPage(view, name)
  assert.deepEqual(openGroups(view, name), [1])
  await done(view)
})

test("[JovTg9M8XUCQ40rf66k5Vm] keeps archived changes' details hidden until the person shows them, unchecked tasks or not", async () => {
  const tried = () =>
    archived('2026-12-09-try-html-panel', [
      group(
        '1. Trial',
        task('1.1', true),
        task('1.2', true),
        task('1.3', false)
      ),
    ])
  const finished = change('all-done', [group('1. One', task('1.1', true))])
  const view = await mountWith([finished], [tried()])
  await showTab(view, 'archived')
  assert.equal(
    text(view, 'changes-row-archive/2026-12-09-try-html-panel'),
    'try-html-panel 2/3'
  )
  assert.deepEqual(
    shownDetails(view),
    [],
    'no active change has an unchecked task, and the archived one stays closed'
  )
  await reload(view, [], [tried()])
  assert.deepEqual(shownDetails(view), [], 'nor as the only change listed')
  await pressDetails(view, 'archive/2026-12-09-try-html-panel')
  await reload(view, [finished], [tried()])
  assert.deepEqual(
    shownDetails(view),
    ['archive/2026-12-09-try-html-panel'],
    'shown, they stay shown across a reload'
  )
  await done(view)
})

/** Mounts a list of archived changes by itself, as the panel draws it once it reads a worktree's archive. */
function mountArchive(changes: Change[], older: number): Promise<TestPanel> {
  const state = changeListState()
  return mount(() =>
    changeList({
      id: 'changes',
      changes,
      older,
      state,
      onOpen: () => {},
      empty: {
        icon: 'package',
        title: 'No archived changes',
        description: 'Changes you archive will show up here.',
        button: 'Active changes',
        onPress: () => {},
      },
    })
  )
}

const listRows = (view: TestPanel) =>
  boxes(nodes(view).find((node) => node.key === 'changes-rows')?.children).map(
    (row) => row.key
  )

test("[tHp8Dk2N6TNxDd0xEccqrP] puts an archived change under its folder's month, whatever month its archive time falls in", async () => {
  // "Archived in the next month".
  const view = await mountArchive(
    [
      archived('2026-12-02-next'),
      {
        ...archived('2026-11-30-tidy-up'),
        archivedAt: localTime('2026-12-01T00:03'),
      },
      archived('2026-11-29-before'),
    ],
    0
  )
  assert.deepEqual(listRows(view), [
    'changes-month-2026-12',
    'changes-row-archive/2026-12-02-next',
    'changes-month-2026-11',
    'changes-row-archive/2026-11-30-tidy-up',
    'changes-row-archive/2026-11-29-before',
  ])
  await done(view)
})

test('[2cc4hJpiTzpjIPmyaD8sXw] [ktFhJoFtolqCgQTZSRqBIp] [BymZH1SApA0bEHyoOr4dkg] [Cc09kSybNWI411rn6o2Sgm] groups archived changes by month, each run under a divider with its month and year', async () => {
  const view = await mountArchive(
    [
      {
        ...archived('2026-12-17-f', [
          group('1. Work', task('1.1', true), task('1.2', true)),
        ]),
        busyMs: 125_000,
        cost: 0.5,
      },
      {
        ...archived('2026-12-01-e', [group('1. Work', task('1.1', true))]),
        busyMs: 60 * 60_000,
        cost: 12.25,
      },
      // A logged change without a cost, as when the rates can't price a request: its time alone.
      {
        ...archived('2026-01-31-d', [
          group('1. Work', task('1.1', true), task('1.2', false)),
        ]),
        busyMs: 60_000,
      },
      archived('2025-12-31-c'),
      archived('2025-13-01-b'),
      archived('old-experiment'),
    ],
    0
  )
  assert.deepEqual(listRows(view), [
    'changes-month-2026-12',
    'changes-row-archive/2026-12-17-f',
    'changes-row-archive/2026-12-01-e',
    'changes-month-2026-01',
    'changes-row-archive/2026-01-31-d',
    'changes-month-2025-12',
    'changes-row-archive/2025-12-31-c',
    // A date that isn't a real one: its year and month as they are.
    'changes-month-2025-13',
    'changes-row-archive/2025-13-01-b',
    // Names without a date come last, under their own divider.
    'changes-month-none',
    'changes-row-archive/old-experiment',
  ])
  // Each month, then the busy times of its changes with a log added up, after a dot, and their costs added
  // up after another; the month alone without a logged change.
  assert.deepEqual(
    ['2026-12', '2026-01', '2025-12', '2025-13', 'none'].map((month) =>
      text(view, `changes-month-${month}`)
    ),
    [
      'Dec 2026 · 1h 02m · $13',
      'Jan 2026 · 1m',
      'Dec 2025',
      '2025-13',
      'No date',
    ]
  )
  // A row's height: muted 12px words between two lines that grow to fill the rest of it.
  const divider = nodes(view).find(
    (node) => node.key === 'changes-month-2026-12'
  )
  assert.deepEqual(
    [
      divider?.props?.direction,
      divider?.props?.align,
      divider?.props?.height,
      divider?.props?.shrink,
    ],
    ['row', 'center', 24, false]
  )
  assert.deepEqual(
    boxes(divider?.children).map((child) =>
      child.type === 'Text'
        ? [child.props?.size, child.props?.muted, child.props?.truncate]
        : [
            child.props?.grow,
            child.props?.width,
            boxes(child.children)[0]?.type,
          ]
    ),
    [
      [true, 0, 'Separator'],
      ['xs', true, true],
      [true, 0, 'Separator'],
    ],
    'the lines give way first, then the words end in an ellipsis'
  )
  await done(view)
  // Active changes have no months.
  const active = await mountWith([change('tidy-up'), change('add-data-worker')])
  assert.deepEqual(
    nodes(active).filter((node) => node.key?.startsWith('changes-month-')),
    []
  )
  await done(active)
})

test('[QZ5pPTGigarM6jJinAENJr] [jAhSYL7HDBYqnOHh3YRCKu] [gPl1qUFu4RRFxrscxuTBSC] [Ia9CRHScGgVcBapQI49YYw] counts the older archived changes it leaves out in a line under the others', async () => {
  const two = sixArchived().slice(0, 2)
  const rows = [
    'changes-month-2026-12',
    ...two.map((item) => `changes-row-archive/${item.name}`),
  ]
  const many = await mountArchive(two, 12)
  assert.deepEqual(listRows(many), [...rows, 'changes-older'])
  assert.equal(
    text(many, 'changes-older'),
    "12 older archived changes aren't shown."
  )
  const words = many
    .findAll({ type: 'Text' })
    .find((item) => item.path.includes('/changes-older/'))
  assert.deepEqual([words?.props.size, words?.props.muted], ['xs', true])
  await done(many)
  const one = await mountArchive(two, 1)
  assert.equal(
    text(one, 'changes-older'),
    "1 older archived change isn't shown."
  )
  await done(one)
  const none = await mountArchive(two, 0)
  assert.deepEqual(listRows(none), rows)
  await done(none)
  // Even the newest may be too large to read: there are archived changes, only none to show.
  const tooLarge = await mountArchive([], 3)
  assert.deepEqual(
    [listRows(tooLarge), emptyState(tooLarge)],
    [['changes-older'], null]
  )
  await done(tooLarge)
})

test("expands 100 archived changes the size of this repository's at once, without Orca refusing the layout", async () => {
  const groups = ['1. One', '2. Two', '3. Three', '4. Four'].map((title, n) =>
    group(title, ...[1, 2, 3].map((i) => task(`${n + 1}.${i}`, true)))
  )
  // As many as the worker answers with, each with all that a row and its details can draw.
  const full = {
    goal: 'Read changes in the worker',
    created: '2026-12-14',
    busyMs: 60_000,
    cost: 1,
  }
  const view = await mountArchived(alike(100, full, groups))
  assert.equal(
    view.find({ testId: 'changes-toggle' })?.props.tooltip,
    'Expand all'
  )
  await view.press({ testId: 'changes-toggle' })
  // Over their tasks, then over the times and the costs, each with a bar in place of the count's line.
  for (const entry of ['tasks', 'busy', 'cost'] as const) {
    await pressHeader(view, entry)
    // Orca refuses a layout past 5,000 elements, which `view.errors` would report, and keeps the last.
    assert.deepEqual(
      [listed(view).length, shownDetails(view).length, view.errors],
      [100, 100, []]
    )
    assert.equal(
      nodes(view).filter(({ key }) => key?.startsWith('changes-amount-'))
        .length,
      entry === 'tasks' ? 0 : 100,
      'the bars'
    )
    assert.ok(
      layoutSize(view) <= 4500,
      `${layoutSize(view)} for 100 changes, ${entry}`
    )
  }
  await done(view)
})

/** How many changes the changes button says it expands next, of `all` listed. */
const fitting = (view: TestPanel, all: number) => {
  const tooltip = String(view.find({ testId: 'changes-toggle' })?.props.tooltip)
  return tooltip === 'Expand all'
    ? all
    : Number(/^Expand first (\d+)$/.exec(tooltip)?.[1])
}

/** `count` archived changes as `item` has them, all archived on one day, whose list fits only in part once there are many. */
const alike = (
  count: number,
  item: Partial<Change> = {},
  groups = [group('1. Work', task('1.1', true))]
) =>
  Array.from({ length: count }, (_, i) => ({
    ...archived(`2026-12-17-change-${String(i).padStart(3, '0')}`, groups),
    ...item,
  }))

/** Mounts `changes` on the Archived tab. */
async function mountArchived(
  changes: Change[],
  options?: Parameters<typeof mountWith>[2]
) {
  const view = await mountWith([], changes, options)
  await showTab(view, 'archived')
  return view
}

test('[0Hf4l4olidXRxRmH4PDtJs] [vZYD5kaAzvgHwdPn626pv2] expands only the first changes that fit in what Orca accepts, and says how many', async () => {
  const button = (view: TestPanel) => view.find({ testId: 'changes-toggle' })
  const press = (view: TestPanel) => view.press({ testId: 'changes-toggle' })
  const goal = 'Read changes in the worker'
  // More changes than the worker answers with, archived or active: with a goal and days, with neither, and without tasks.
  for (const changes of [
    alike(160, { goal, created: '2026-12-14' }),
    alike(160),
    alike(180, { goal }, []),
    alike(160, { goal, archived: undefined }),
  ]) {
    const view = await mountWith(
      changes[0].archived ? [] : changes,
      changes[0].archived ? changes : []
    )
    if (changes[0].archived) await showTab(view, 'archived')
    const count = fitting(view, changes.length)
    assert.ok(
      count > 0 && count < changes.length,
      `${count} of ${changes.length}`
    )
    assert.equal(button(view)?.label, `Expand the first ${count} changes`)
    await press(view)
    assert.deepEqual(
      [shownDetails(view), view.errors],
      [listed(view).slice(0, count), []]
    )
    assert.equal(button(view)?.props.tooltip, 'Collapse all')
    // Orca accepts 5,000: 500 are left for what comes next, and few of the others go unused, save the room for the
    // counts that changes without tasks don't show.
    const least = changes[0].totalTasks > 0 ? 4000 : 3000
    assert.ok(
      layoutSize(view) <= 4500 && layoutSize(view) > least,
      `${layoutSize(view)} for ${count} changes`
    )
    await press(view)
    assert.deepEqual(shownDetails(view), [], 'then none')
    await done(view)
  }

  // While rows show times or costs, changes with no task checked draw a filled bar that no count would have. As many fit
  // whatever rows show, since one press changes that.
  const unchecked = [group('1. Work', task('1.1', false))]
  const counts: number[] = []
  for (const rowAmount of ['none', 'time', 'cost']) {
    const view = await mountArchived(
      alike(
        160,
        { goal, created: '2026-12-14', busyMs: 60_000, cost: 1 },
        unchecked
      ),
      { persisted: { plugin: { rowAmount } } }
    )
    counts.push(fitting(view, 160))
    await press(view)
    assert.deepEqual([shownDetails(view).length, view.errors], [counts[0], []])
    assert.ok(
      layoutSize(view) <= 4500,
      `${layoutSize(view)} for ${counts[0]} changes, ${rowAmount}`
    )
    if (rowAmount !== 'none')
      assert.ok(
        layoutSize(view) > 4000,
        `${layoutSize(view)} leaves little unused`
      )
    await done(view)
  }
  assert.deepEqual(counts, Array(3).fill(counts[0]))

  // What a change's page has open costs nothing in the list: as many fit.
  const many = alike(160, { goal, busyMs: 60_000 })
  const key = `archive/${many[0].name}`
  const chosen = {
    [key]: { view: 'artifacts', groups: { '1. Work': true }, tasks: ['1:1'] },
  }
  const options = {
    persisted: {
      plugin: {
        memory: { scopes: { sample: { changes: chosen } }, recent: ['sample'] },
      },
    },
  }
  const [untouched, open] = [
    await mountArchived(many),
    await mountArchived(many, options),
  ]
  assert.equal(fitting(open, 160), fitting(untouched, 160))
  await done(untouched)
  await done(open)

  // At least one, even where the rows alone take all the room, short of what Orca refuses.
  const crowded = await mountArchived(alike(250))
  assert.equal(button(crowded)?.props.tooltip, 'Expand first 1')
  await done(crowded)
})

test('counts the Sessions footer, all of it open, so expanding the first changes still fits above the longest one', async () => {
  const hundred = alike(100, {
    goal: 'Read changes in the worker',
    busyMs: 60_000,
    cost: 1,
  })
  // Active changes with a busy time, a cost and a count, whose rows draw the most while rows show either amount.
  const active = ['one', 'two', 'three'].map((name) => ({
    ...worker(3),
    name,
    busyMs: 600_000,
    cost: 10,
  }))
  const changes = active.map(({ name }) => name)
  const longest = mostChats(changes)
  /** Expands the first archived changes over a worktree whose chats are `chats`: how many, and the footer's size. */
  const expandOver = async (chats: ChatsAnswer, rowAmount = 'time') => {
    const host = mockHost({
      requests: {
        'openspec.changes': { kind: 'changes', changes: active },
        'openspec.archive': { kind: 'changes', changes: hundred, older: 0 },
        'openspec.chats': chats,
      },
    })
    const plugin = { dataSource: 'worktree', rowAmount }
    const view = await mountPanel({ host, persisted: { plugin } })
    // Without a focused worktree, a press on the changes' button is remembered nowhere.
    const context = {
      workspaceId: 'workspace-main',
      branch: 'main',
      displayName: 'main',
      terminals: [],
    }
    await view.emit('workspace.changed', { context })
    await showTab(view, 'archived')
    const count = fitting(view, 100)
    await view.press({ testId: 'changes-toggle' })
    // The footer starts open, and one press shows its earlier chats.
    if (view.find({ testId: 'sessions-earlier-toggle' }))
      await view.press({ testId: 'sessions-earlier-toggle' })
    assert.deepEqual(view.errors, [])
    assert.ok(
      layoutSize(view) <= 4500,
      `${layoutSize(view)} for ${count} changes`
    )
    const footer = nodes(view).find((node) => node.key === 'sessions')
    await done(view)
    return { count, footer: footer ? sizeOf(footer) : 0 }
  }
  const none = await expandOver(chatsAnswer([]))
  const most = await expandOver(longest)
  assert.deepEqual(
    [none.footer, most.footer],
    [0, 2030],
    'the most it can draw but for a failed read'
  )
  assert.equal(none.count, 100, 'all of them without a footer')
  assert.ok(
    most.count > 0 && most.count < 100,
    `${most.count} changes with the footer`
  )
  // As many fit above it whatever rows show, as one press changes that, and its own rows draw no more over their tasks.
  for (const rowAmount of ['none', 'cost']) {
    const other = await expandOver(longest, rowAmount)
    assert.ok(
      other.footer <= most.footer,
      `${other.footer} for the footer, ${rowAmount}`
    )
    assert.equal(other.count, most.count, rowAmount)
  }
})

test('counts the marks of the chats on changes, so expanding the first changes still fits with ten of them', async () => {
  const names = Array.from(
    { length: 160 },
    (_, n) => `change-${String(n).padStart(3, '0')}`
  )
  const changes = names.map((name) =>
    change(name, [group('1. Work', task('1.1', true))])
  )
  /** Expands the first of them with a chat on each change of `keys`: how many, and the size of the first row. */
  const expandWith = async (keys: string[]) => {
    // The mark that pulses is the largest.
    const chats = keys.map((key) =>
      openChat(key, { status: 'working', changes: [key] })
    )
    const { view } = await mountChats(() => chatsAnswer(chats), { changes })
    const expands = fitting(view, names.length)
    await view.press({ testId: 'changes-toggle' })
    assert.deepEqual([shownDetails(view).length, view.errors], [expands, []])
    assert.ok(
      layoutSize(view) <= 4500 && layoutSize(view) > 3500,
      `${layoutSize(view)} for ${expands} changes`
    )
    const row = nodes(view).find(({ key }) => key === 'changes-row-change-000')
    await done(view)
    return { expands, row: row ? sizeOf(row) : 0 }
  }
  // The same footer either way, but no mark in the list for a chat on an archived change.
  const ten = names.slice(0, 10)
  const [marked, bare] = [
    await expandWith(ten),
    await expandWith(ten.map((name) => `archive/${name}`)),
  ]
  assert.equal(marked.row - bare.row, 5, 'what a mark adds to its row')
  assert.ok(
    marked.expands < bare.expands,
    `${marked.expands} with ten marks, ${bare.expands} without`
  )
})

test('counts the goals and days of changes, so expanding the first changes still fits with some on each', async () => {
  /** Expands the first of many archived changes as `item` has them: how many, and the size of the first one's row and details. */
  const expandWith = async (item: Partial<Change>) => {
    const changes = alike(160, item)
    const view = await mountArchived(changes)
    const expands = fitting(view, changes.length)
    await view.press({ testId: 'changes-toggle' })
    assert.deepEqual([shownDetails(view).length, view.errors], [expands, []])
    assert.ok(
      layoutSize(view) <= 4500 && layoutSize(view) > 4000,
      `${layoutSize(view)} for ${expands} changes`
    )
    const key = `archive/${changes[0].name}`
    const sizes = [`changes-row-${key}`, `changes-children-${key}`].map(
      (of) => {
        const node = nodes(view).find((item) => item.key === of)
        return node ? sizeOf(node) : 0
      }
    )
    await done(view)
    return { expands, sizes }
  }
  const [bare, days, both] = [
    await expandWith({}),
    await expandWith({ created: '2026-12-14' }),
    await expandWith({ goal: 'Tidy up', created: '2026-12-14' }),
  ]
  assert.deepEqual(days, both, 'one paragraph holds them')
  // The box around the row, counted for every change with either, and two more than "No goal recorded." takes.
  assert.deepEqual(
    [days.sizes[0] - bare.sizes[0], days.sizes[1] - bare.sizes[1]],
    [1, 2]
  )
  assert.ok(
    days.expands < bare.expands,
    `${days.expands} with days, ${bare.expands} without`
  )
})

test('counts the busy times of rows whether or not they show, so showing them after expanding still fits', async () => {
  const changes = alike(140, { busyMs: 60_000 })
  const times = (view: TestPanel) =>
    nodes(view).filter((node) =>
      node.key?.startsWith('changes-amount-archive/')
    ).length
  const view = await mountArchived(changes)
  // Expanded with the times hidden, then shown at the end of every row with one press.
  await view.press({ testId: 'changes-toggle' })
  const expanded = shownDetails(view)
  assert.ok(expanded.length < changes.length, `${expanded.length} fit`)
  assert.equal(times(view), 0)
  await pressHeader(view, 'busy')
  assert.deepEqual(
    [times(view), shownDetails(view), view.errors],
    [changes.length, expanded, []]
  )
  assert.ok(
    layoutSize(view) <= 4500 && layoutSize(view) > 4000,
    `${layoutSize(view)} with the times`
  )
  // As many fit with the times shown first.
  await view.press({ testId: 'changes-toggle' })
  assert.equal(fitting(view, changes.length), expanded.length)
  await done(view)
})

test('draws `openBranchNodes` layout nodes for each open change beyond its rows, as the changes button counts them', async () => {
  // The current change shows its details.
  const view = await mountWith([worker()])
  const box = nodes(view).find(
    (node) => node.key === 'changes-children-add-data-worker'
  )
  const space = nodes(view).find(
    (node) => node.key === 'changes-end-space-add-data-worker'
  )
  assert.ok(box && space)
  // All else under the change's row: the boxes and the line of its guide, and the divider that ends it with the
  // space after it.
  const rows = treeRows(view, 'changes-children-add-data-worker').filter(
    ({ key }) => !key?.startsWith('changes-end-')
  )
  assert.equal(rows.length, 1, 'its facts')
  assert.equal(
    sizeOf(box)
      + sizeOf(space)
      - rows.reduce((sum, row) => sum + sizeOf(row), 0),
    openBranchNodes
  )
  await done(view)
})

test("[k303wZ5Y1bVIeBdgXktBGr] [MpkfvXAHvwE6xIQvZMWZGX] [Tw8L65PnaCyTVFRdjFhO94] shows and hides the listed changes' details alone from the changes button, on Active and on Archived", async () => {
  const oneTask = (done: boolean) => [group('1. Work', task('1.1', done))]
  const active = [
    change('all-done', oneTask(true)),
    change('next-up', oneTask(false)),
    change('later', oneTask(false)),
  ]
  const archive = [
    ...sixArchived(),
    archived('2026-12-13-given-up', oneTask(false)),
  ]
  const view = await mountWith(active, archive)
  const newest = 'archive/2026-12-17-f'
  await showTab(view, 'archived')
  await pressDetails(view, newest)
  await showTab(view, 'active')
  // "The other tab's changes": the active changes open on the first incomplete one's details, and each press shows
  // or hides theirs alone, while the archived ones stay as the person left them.
  assert.deepEqual(shownDetails(view), ['next-up'])
  for (const shown of [
    ['all-done', 'next-up', 'later'],
    [],
    ['all-done', 'next-up', 'later'],
  ]) {
    await view.press({ testId: 'changes-toggle' })
    assert.deepEqual(shownDetails(view), shown)
    await showTab(view, 'archived')
    assert.deepEqual(shownDetails(view), [newest])
    await showTab(view, 'active')
  }
  // "Stepping through the archived changes": on Archived it shows and hides those, one with an unchecked task too.
  await showTab(view, 'archived')
  const all = archive.map(({ name }) => `archive/${name}`)
  for (const [tooltip, shown] of [
    ['Expand all', all],
    ['Collapse all', []],
    ['Expand all', all],
  ] as const) {
    assert.equal(
      view.find({ testId: 'changes-toggle' })?.props.tooltip,
      tooltip
    )
    await view.press({ testId: 'changes-toggle' })
    assert.deepEqual(shownDetails(view), shown)
  }
  await showTab(view, 'active')
  assert.deepEqual(
    shownDetails(view),
    ['all-done', 'next-up', 'later'],
    "the active ones' are as they were"
  )
  await done(view)
})

// The guide under an open change (see `treeNode`), one test for each scenario of the change-list spec's
// "Guide under an open change" and "Guides take no room". Tests see props, not layout: each reads the
// boxes that place a line and the rows beside it, and shots check the drawing.

/** The guide under the details button of the change keyed `key`, as [where its line is, the rows beside it (see `detailRows`)]. */
const guideOf = (view: TestPanel, key: string) => {
  const [line, rows] = guide(view, 'changes', key) ?? [null, []]
  return [
    line,
    rows.map((row) => row.replace(/^changes-/, '').split(`-${key}`)[0]),
  ]
}

test('[Wbk29t8JFdDkxbnXSoPvEI] guide, an open change: a line under its details button runs along its details down to the divider', async () => {
  const view = await mountWith([
    { ...worker(), goal: 'Read changes in the worker' },
  ])
  // The current change shows its details. Its line is 12px in, under the middle of the 24px details button,
  // along all its details and the divider's box that ends them, so it meets the divider.
  assert.deepEqual(guideOf(view, 'add-data-worker'), [12, ['about', 'end']])
  // The divider starts right after the 1px line, at its foot: a corner.
  assert.equal(startOf(view, 'changes-end-add-data-worker'), 13)
  // Its box comes right under the change's row, and the space under the divider right after it.
  assert.deepEqual(around(view, 'changes-children-add-data-worker'), [
    'changes-row-add-data-worker',
    'changes-end-space-add-data-worker',
  ])
  assert.deepEqual(
    guideKeys(view),
    ['changes-guide-add-data-worker'],
    'the only line'
  )
  await done(view)
})

test("[5UNR22XeGHOk8QfvEJJtUd] guide, nothing open: no line under a hidden change's button", async () => {
  const view = await mountWith([
    worker(),
    { ...worker(), name: 'add-sample-data' },
  ])
  // The current change's details show, the next change's don't.
  assert.equal(guide(view, 'changes', 'add-sample-data'), null)
  assert.deepEqual(
    guideKeys(view),
    ['changes-guide-add-data-worker'],
    "the open change's alone"
  )
  await pressDetails(view, 'add-data-worker')
  assert.deepEqual(guideKeys(view), [])
  await done(view)
})

test("[pbasVWEP01NGMghYbsupBv] guide, several changes open: each change's line runs along its own details down to its own divider", async () => {
  const view = await mountWith([
    worker(),
    { ...worker(4), name: 'add-sample-data' },
  ])
  await showDetails(view, 'add-sample-data')
  for (const name of ['add-data-worker', 'add-sample-data']) {
    assert.deepEqual(guideOf(view, name), [12, ['no-goal', 'end']])
    assert.deepEqual(around(view, `changes-children-${name}`), [
      `changes-row-${name}`,
      `changes-end-space-${name}`,
    ])
  }
  await done(view)
})

test('[D0jIN90kzhs1mjmRk3krmE] guide, a change without tasks: its line runs past "No tasks yet." down to the divider', async () => {
  const view = await mountWith([change('add-view-switcher')])
  await showDetails(view, 'add-view-switcher')
  assert.deepEqual(guideOf(view, 'add-view-switcher'), [
    12,
    ['no-tasks', 'end'],
  ])
  await done(view)
})

test("[47PKggNu1tcRXBiq3GA2ml] guide, an archived change: a line runs under its details button along its details, as an active change's", async () => {
  const { taskGroups } = worker()
  const view = await mountWith(
    [worker()],
    [archived('2026-12-17-load-changes', [...taskGroups])]
  )
  await showTab(view, 'archived')
  const key = 'archive/2026-12-17-load-changes'
  await pressDetails(view, key)
  assert.deepEqual(guideOf(view, key), [12, ['no-goal', 'end']])
  assert.deepEqual(around(view, `changes-children-${key}`), [
    `changes-row-${key}`,
    `changes-end-space-${key}`,
  ])
  await done(view)
})

test("[cZGWOxedkrYEBrThmLwdr2] guide, under the dashboard's first line: the change's line is in that line's column", async () => {
  const view = await mountWith([worker()])
  const first =
    nodes(view).find((node) => node.key?.startsWith('changes-dashboard-line-'))
      ?.key ?? ''
  assert.equal(
    startOf(view, first),
    12,
    "the dashboard's first line, half a slot in"
  )
  assert.equal(
    guide(view, 'changes', 'add-data-worker')?.[0],
    startOf(view, first)
  )
  await done(view)
})

test("[tveRnC6F2z0hCS8b5LVf8S] guide, beside the rows: every row starts right of the line, where the change's name does", async () => {
  const view = await mountWith([
    { ...change('try-notes'), goal: 'Look into it' },
  ])
  await showDetails(view, 'try-notes')
  const [line = 0] = guide(view, 'changes', 'try-notes') ?? []
  const starts = ['about-try-notes-under', 'no-tasks-try-notes'].map((row) =>
    startOf(view, `changes-${row}`)
  )
  // The name comes right after the 24px details button, and so does each row, past the change's 1px line.
  assert.deepEqual(starts, [24, 24])
  assert.ok(24 >= line + 1)
  await done(view)
})

// Remembered choices: a second mount with what the first persisted stands for the panel shown again
// after being hidden, which Orca unloads, and for Orca restarted (see `remount`).

test('[yE53QS0wdaBmKxgpYvjvHt] keeps the details the person showed or hid when the panel shows again', async () => {
  let view = await mountWith([
    worker(),
    { ...worker(), name: 'add-sample-data' },
  ])
  assert.deepEqual(
    shownDetails(view),
    ['add-data-worker'],
    'the current change'
  )
  await hideDetails(view, 'add-data-worker')
  await showDetails(view, 'add-sample-data')
  view = await remount(view)
  assert.deepEqual(shownDetails(view), ['add-sample-data'])
  await done(view)
})

test("[mbPb00qv3WzIirt0DbyKkF] keeps an archived change's details shown when the panel opens on the Archived tab again", async () => {
  const key = 'archive/2026-12-17-load-changes'
  let view = await mountWith(
    [worker()],
    [archived('2026-12-17-load-changes', [group('1. Work', task('1.1', true))])]
  )
  await showTab(view, 'archived')
  await pressDetails(view, key)
  view = await remount(view)
  assert.equal(view.find({ testId: 'tab-archived' })?.props.current, true)
  assert.deepEqual(shownDetails(view), [key])
  await done(view)
})

test('[rtNFflOVY6e8j5EF6FVuu8] lets a change the person never touched follow the current change when the panel shows again', async () => {
  const next = { ...worker(), name: 'add-sample-data' }
  let view = await mountWith([worker(), next])
  // The person opens a group on its page, but neither shows nor hides a change's details.
  await openPage(view, 'add-data-worker')
  await pressChevron(view, 'add-data-worker', 1)
  await goBack(view)
  assert.deepEqual(shownDetails(view), ['add-data-worker'])
  // Meanwhile an agent checks the last task of the current change.
  view = await remount(view, { changes: [worker(6), next] })
  assert.deepEqual(
    shownDetails(view),
    ['add-sample-data'],
    'the next change with an unchecked task'
  )
  await done(view)
})
