import { Box } from 'orca'
import { assert, mount, test } from 'orca/testing'
import { boxes, nodes } from '../../testing'
import {
  countBadge,
  countWords,
  progressPercent,
  progressRow,
  shareBadge,
} from './progress'

test('[r253PcYxz5cCg2owYfTrps] [MqT2YKy5xA47weGI9arKPv] [lJvILkT5ubOgkz2F5W2ZOH] fills a progress line to the rounded share, but only an empty count shows none and only a full one all', () => {
  assert.deepEqual(
    [progressPercent(2, 6), progressPercent(4, 6), progressPercent(2, 11)],
    [33, 67, 18]
  )
  assert.deepEqual([progressPercent(0, 4), progressPercent(4, 4)], [0, 100])
  assert.equal(progressPercent(1, 300), 1, 'a checked task always shows')
  assert.equal(progressPercent(299, 300), 99, 'an unchecked task always shows')
})

/** What a share badge draws: its text, and its line's fill and name, or `empty` for an empty track. */
async function badge(
  props: Parameters<typeof shareBadge>[0]
): Promise<{ text?: string; line?: unknown }> {
  const view = await mount(() => <Box>{shareBadge(props)}</Box>)
  const progress = view.find({ type: 'Progress' })
  const box = view.find({ testId: props.key })
  assert.ok(box, 'the badge shows')
  const line = progress
    ? { value: progress.props.value, label: progress.props.label }
    : view
          .findAll({ type: 'Box' })
          .some((part) => part.props.background === 'muted')
      ? 'empty'
      : undefined
  return { text: view.find({ type: 'Text' })?.text, line }
}

test('draws an amount with a line filled to its share and named for screen readers', async () => {
  assert.deepEqual(
    await badge({
      key: 'b',
      text: '24m',
      share: 0.75,
      label: '75% of the busy time',
    }),
    {
      text: '24m',
      line: { value: 75, label: '75% of the busy time' },
    }
  )
})

test("[8NSkcTXqVLQt4GSkeU8e14] fills a tiny share's line a little, a nearly whole one not all, and none for nothing", async () => {
  assert.deepEqual(
    (await badge({ key: 'b', text: '4s', share: 0.0005, label: 'x' })).line,
    { value: 1, label: 'x' }
  )
  assert.deepEqual(
    (await badge({ key: 'b', text: '2h', share: 0.999, label: 'x' })).line,
    { value: 99, label: 'x' }
  )
  assert.equal(
    (await badge({ key: 'b', text: '0s', share: 0, label: 'x' })).line,
    'empty'
  )
})

test("[vAMPHo2t4z1JDS5Ls2mrHX] draws the text alone without a share, keeping the line's place empty", async () => {
  assert.deepEqual(await badge({ key: 'b', text: 'with 1.2' }), {
    text: 'with 1.2',
    line: undefined,
  })
})

test('draws an amount in the colors of a count that is done, or of one with tasks left, and else muted beside the accent', async () => {
  /** The text's tone, or "muted", and the tones of the strips that fill the line. */
  const colors = async (tone?: 'success' | 'warning') => {
    const view = await mount(() => (
      <Box>
        {shareBadge({ key: 'b', text: '24m', share: 0.75, label: 'x', tone })}
      </Box>
    ))
    const words = view.find({ type: 'Text' })?.props
    const strips = nodes(view).filter(({ props }) => props?.border)
    return [
      words?.tone ?? (words?.muted ? 'muted' : 'plain'),
      ...new Set(strips.map(({ props }) => props?.border)),
    ]
  }
  assert.deepEqual(await colors('success'), ['success', 'accent'])
  assert.deepEqual(await colors('warning'), ['warning', 'warning'])
  assert.deepEqual(await colors(), ['muted', 'accent'])
})

test('writes a count as a row does: both numbers while some are checked, else the total', () => {
  assert.deepEqual(
    [countWords(2, 11), countWords(0, 4), countWords(16, 16)],
    ['2/11', '4', '16']
  )
})

test("names a count's line by its tasks, as before", async () => {
  const view = await mount(() => (
    <Box>{countBadge({ key: 'c', checked: 2, total: 4 })}</Box>
  ))
  assert.equal(
    view.find({ type: 'Progress' })?.props.label,
    '2 of 4 tasks done'
  )
})

test('[VEmBzx2ZyWKPS3mxn8SrnC] [RdbQibHBmJ38wp1xjgkgyK] [pNQHIobSYAPLLjtPQS0g8p] draws a line 6px tall, filled by strips as wide as its share, yellow until it is full', async () => {
  /** The box of a count's line and, when it holds a Progress, the name that gives the line and the strips after it. */
  const line = async (checked: number) => {
    const view = await mount(() => (
      <Box>{countBadge({ key: 'c', checked, total: 4 })}</Box>
    ))
    const [, box] = boxes(nodes(view).find(({ key }) => key === 'c')?.children)
    const { width, height, radius, background, justify, scroll } =
      box?.props ?? {}
    return {
      track: [width, height, radius, background],
      // What Progress takes past the line's 6px has to go past its top, where nothing scrolls to it.
      clips: [justify, scroll],
      name: view.find({ type: 'Progress' })?.props.label,
      strips: boxes(box?.children)
        .slice(1)
        .map(({ props }) => [props?.width, props?.height, props?.border]),
    }
  }
  const track = [24, 6, 'full', 'muted']
  const strips = (width: string, tone: string) =>
    Array.from({ length: 6 }, () => [width, 0, tone])
  assert.deepEqual(await line(0), {
    track,
    clips: [undefined, undefined],
    name: undefined,
    strips: [],
  })
  assert.deepEqual(await line(1), {
    track,
    clips: ['end', 'x'],
    name: '1 of 4 tasks done',
    strips: strips('25%', 'warning'),
  })
  assert.deepEqual(await line(4), {
    track,
    clips: ['end', 'x'],
    name: '4 of 4 tasks done',
    strips: strips('100%', 'accent'),
  })
})

test("[7Y1cSyV6FuxZdhgARLSfbw] fills a count's line as told, and draws the line alone, yellow, without tasks", async () => {
  /** A badge's text, its line's Progress or `empty`, and the tones that fill the line. */
  const shown = async (
    props: Omit<Parameters<typeof countBadge>[0], 'key'>
  ) => {
    const view = await mount(() => (
      <Box>{countBadge({ key: 'c', ...props })}</Box>
    ))
    const progress = view.find({ type: 'Progress' })?.props
    const parts = boxes(nodes(view).find(({ key }) => key === 'c')?.children)
    return {
      text: view.find({ type: 'Text' })?.text,
      line: progress ? [progress.label, progress.value] : 'empty',
      tones: [
        ...new Set(boxes(parts.at(-1)?.children).map((it) => it.props?.border)),
      ].filter((tone) => tone !== undefined),
      width: parts.at(-1)?.props?.width,
    }
  }
  const label = '1 of 3 planning artifacts done'
  assert.deepEqual(
    await shown({ checked: 2, total: 11, percent: 55, label: 'x' }),
    { text: '2/11', line: ['x', 55], tones: ['warning'], width: 24 }
  )
  assert.deepEqual(
    await shown({ checked: 0, total: 11, percent: 45, label: 'x' }),
    { text: '11', line: ['x', 45], tones: ['warning'], width: 24 }
  )
  assert.deepEqual(await shown({ checked: 0, total: 0, percent: 5, label }), {
    text: undefined,
    line: [label, 5],
    tones: ['warning'],
    width: 24,
  })
  assert.deepEqual(await shown({ checked: 0, total: 0, percent: 0, label }), {
    text: undefined,
    line: 'empty',
    tones: [],
    width: 24,
  })
  // As before, for a group.
  assert.deepEqual(await shown({ checked: 2, total: 11 }), {
    text: '2/11',
    line: ['2 of 11 tasks done', 18],
    tones: ['warning'],
    width: 24,
  })
})

/**
 * A progress row's lines, each as [the width of its part, its name and percent or `empty`, its fill], and its texts. A
 * part's width is `[its width, its least, whether it grows]`, and a line's without parts its own.
 */
async function row(props: Omit<Parameters<typeof progressRow>[0], 'key'>) {
  const view = await mount(() => (
    <Box>{progressRow({ key: 'p', ...props })}</Box>
  ))
  type Boxes = ReturnType<typeof boxes>
  const line = (width: unknown, box: Boxes[number]) => {
    const [progress, ...strips] = boxes(box.children)
    return [
      width,
      progress ? [progress.props?.label, progress.props?.value] : 'empty',
      strips.at(-1)?.props?.border,
    ]
  }
  const whole = boxes(nodes(view).find(({ key }) => key === 'p')?.children)[0]
  const first = boxes(whole?.children)[0]
  const inParts = first?.props?.direction === 'row'
  const part = ({ props, children }: Boxes[number]) =>
    line(
      [props?.width, props?.minWidth, props?.grow ?? false],
      boxes(children)[1]
    )
  return {
    gap: first?.props?.gap,
    lines: inParts
      ? boxes(first.children).map(part)
      : [line(first?.props?.width, first)],
    texts: view.findAll({ type: 'Text' }).map(({ text }) => text),
  }
}

// change-page, "Progress line in parts" and "Names of a progress line's parts"
test("[RdbQibHBmJ38wp1xjgkgyK] [pNQHIobSYAPLLjtPQS0g8p] [fdVJbR2Vn7sjNEKVb0JM32] [jhHcPolTP1SDfQUnaezkJQ] [Kc8dxnEs5BgpDZfgipx5Fv] [EbMSlGG0cFpBbWpjydPZyV] [Osfm6dYUoLMIfHwuLBgpdt] [GXo6GBROpTXwp4UUltKFaG] [mbJnlFVg6CtltGiOVIGFu7] draws a row's line in parts of one width, each under its title, the tasks' last", async () => {
  // Each takes an equal share of the row, whatever its title.
  const width = [0, 0, true]
  const part = (key: string, full: boolean) => ({
    key,
    title: key.toUpperCase(),
    full,
    label: `${key} done`,
  })
  const planned = ['a', 'b', 'c'].map((key) => part(key, true))
  // In the accent, whatever the tasks' line is in.
  const full = (key: string) => [width, [`${key} done`, 100], 'accent']
  const titles = ['A', 'B', 'C', 'Tasks']
  assert.deepEqual(
    await row({ checked: 2, total: 11, parts: planned, start: '9m' }),
    {
      gap: 'xs',
      lines: [
        ...['a', 'b', 'c'].map(full),
        [width, ['2 of 11 tasks done', 18], 'warning'],
      ],
      texts: [...titles, '9m', '2/11 · 18%'],
    }
  )
  // The tasks' line turns to the accent too.
  assert.deepEqual(await row({ checked: 4, total: 4, parts: planned }), {
    gap: 'xs',
    lines: [
      ...['a', 'b', 'c'].map(full),
      [width, ['4 of 4 tasks done', 100], 'accent'],
    ],
    texts: [...titles, '4 · 100%'],
  })
  // Nothing checked, and no tasks at all, with a part still empty.
  assert.deepEqual(
    (await row({ checked: 0, total: 4, parts: planned })).texts,
    [...titles, '0/4 · 0%']
  )
  const planning = [part('a', true), part('b', false), part('c', true)]
  const lines = [
    full('a'),
    [width, 'empty', undefined],
    full('c'),
    [width, 'empty', undefined],
  ]
  assert.deepEqual(
    await row({ checked: 0, total: 0, parts: planning, start: '<1d' }),
    {
      gap: 'xs',
      lines,
      texts: [...titles, '<1d'],
    }
  )
  assert.deepEqual(
    (await row({ checked: 0, total: 0, parts: planning, middle: 'Dec 18' }))
      .texts,
    [...titles, 'Dec 18']
  )
})

// change-page, "Widths of a progress line's parts"
test("[tzWtn1EoxLo2NVhfuHRRZk] [bDeJe6eyeTt9iS6bOpi1b2] gives half of the line to the tasks' part while it is wide, and equal shares of the rest to the others", async () => {
  const parts = ['a', 'b', 'c'].map((key) => ({
    key,
    title: key,
    full: key === 'a',
    label: `${key} done`,
  }))
  const widths = async (wideTasks?: boolean) => {
    const { lines } = await row({ checked: 0, total: 0, parts, wideTasks })
    return lines.map(([width]) => width)
  }
  const equal = [0, 0, true]
  const half = [0, '50%', true]
  assert.deepEqual(await widths(true), [equal, equal, equal, half])
  assert.deepEqual(await widths(), [equal, equal, equal, equal])
})

// change-page, "Headers of a progress line's parts": Orca cuts a text with `truncate` that is wider than its box.
test("[5xbsN9o3PYciyO3hLKLR83] cuts the title over each part where the part is too narrow for it, and keeps the part's width", async () => {
  const part = { key: 'a', title: 'A', full: true, label: 'A done' }
  const view = await mount(() => (
    <Box>{progressRow({ key: 'p', checked: 1, total: 2, parts: [part] })}</Box>
  ))
  const titles = view.findAll({ type: 'Text' }).slice(0, 2)
  assert.deepEqual(
    titles.map(({ text, props }) => [text, props]),
    ['A', 'Tasks'].map((title) => [
      title,
      { size: 'xs', muted: true, truncate: true },
    ])
  )
  await view.unmount()
})

test("[J3FsMniXpn8feZtFq8jNKz] [qahIHYvBsKYhTntCXC80gn] draws a row's line whole without parts", async () => {
  const whole = {
    gap: undefined,
    lines: [['100%', ['1 of 3 tasks done', 33], 'warning']],
    texts: ['9m', '1/3 · 33%'],
  }
  const props = { checked: 1, total: 3, start: '9m' }
  assert.deepEqual(await row(props), whole)
  // The tasks' line has nothing to be wider than.
  assert.deepEqual(await row({ ...props, wideTasks: true }), whole)
})

/** What a progress row starts with under its line, with its boxes, and what it ends with there. */
async function start(props: Partial<Parameters<typeof progressRow>[0]>) {
  const view = await mount(() => (
    <Box>
      {progressRow({ key: 'p', checked: 1, total: 3, start: 'idle', ...props })}
    </Box>
  ))
  const row = boxes(
    boxes(nodes(view).find(({ key }) => key === 'p')?.children)[0]?.children
  )[1]
  const [first] = boxes(row?.children)
  const last = boxes(row?.children).at(-1)
  const mark = nodes(view).find(({ key }) => key === 'p-mark')
  await view.unmount()
  return { first, last, mark }
}

// change-page, "Session's status in the progress row" and "Room for a session's status"
test("[3U9yGYUqKgK3wS7DHyPHLp] [Xiu9tEileKAD7TpXlts3h8] starts a row with a mark before its text, in a box that keeps its width as the mark's size changes", async () => {
  const words = { size: 'xs', muted: true }
  for (const mark of [
    { dot: 'muted' },
    { dot: 'warning' },
    { dot: 'warning', pulse: 'full' },
    { dot: 'warning', pulse: 'small' },
  ] as const) {
    const { first, mark: box } = await start({ mark })
    assert.deepEqual(first?.props, {
      direction: 'row',
      align: 'center',
      gap: 'xs',
      shrink: false,
    })
    const [before, text, ...others] = boxes(first?.children)
    assert.equal(before?.key, 'p-mark')
    assert.deepEqual([text?.props, text?.children], [words, ['idle']])
    assert.equal(others.length, 0)
    assert.deepEqual(box?.props, {
      direction: 'row',
      width: 12,
      justify: 'center',
      shrink: false,
    })
  }
  // "A narrow panel": neither the status nor the count at the row's end is shortened.
  const { first, last } = await start({
    checked: 12,
    total: 48,
    start: 'needs you',
    mark: { dot: 'warning' },
  })
  assert.deepEqual(
    [boxes(first?.children)[1], last].map((it) => [it?.props, it?.children]),
    [
      [words, ['needs you']],
      [words, ['12/48 · 25%']],
    ]
  )
})

test('cuts the text after a mark, not the mark, in a row with a middle', async () => {
  const { first } = await start({ mark: { dot: 'muted' }, middle: 'Dec 18' })
  const [line] = boxes(first?.children)
  assert.deepEqual(line?.props, {
    direction: 'row',
    align: 'center',
    gap: 'xs',
  })
  const [before, text] = boxes(line?.children)
  assert.equal(before?.key, 'p-mark')
  assert.deepEqual(text?.props, { size: 'xs', muted: true, truncate: true })
})

test('starts a row without a mark with its text alone, as before', async () => {
  const { first, mark } = await start({})
  assert.deepEqual(
    [first?.type, first?.props, first?.children],
    ['Text', { size: 'xs', muted: true }, ['idle']]
  )
  assert.equal(mark, undefined)
  const { first: side } = await start({ middle: 'Dec 18' })
  const [text] = boxes(side?.children)
  assert.deepEqual(
    [text?.type, text?.props],
    ['Text', { size: 'xs', muted: true, truncate: true }]
  )
})
