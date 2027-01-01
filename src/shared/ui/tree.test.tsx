import { readFileSync } from 'node:fs'
import type { Tone } from 'orca'
import { Box } from 'orca'
import type { TreeSnapshot } from 'orca/testing'
import { assert, mount, test } from 'orca/testing'
import { boxes, doneMark, nodes, sizeOf } from '../../testing'
import { childInset, type LeafMark, nameNodes, treeNode } from './tree'

test("starts a child's lead under its parent's label: a chevron 10px before it, a mark 1px, never before the edge", () => {
  assert.equal(
    childInset(24, 'chevron'),
    14,
    "a group's chevron under a change's name, in the list"
  )
  assert.equal(
    childInset(38, 'mark'),
    37,
    "a task's mark under its group's title, in the list"
  )
  assert.equal(
    childInset(0, 'chevron'),
    0,
    "a group's chevron on a change's page, at the left edge"
  )
})

const mountLeaf = (mark: LeafMark) =>
  mount(() => (
    <Box>{treeNode({ key: 'leaf', lead: { mark }, text: 'Label' })}</Box>
  ))

/** The texts a leaf with `mark` draws before its text, and their tones, in a mounted panel. */
async function markOf(
  mark: LeafMark
): Promise<{ text: string; muted?: unknown; tone?: unknown }[]> {
  const view = await mountLeaf(mark)
  const row = view.find({ testId: 'leaf' })
  assert.ok(row, 'the row shows')
  return view
    .findAll({ type: 'Text' })
    .filter((text) => text.text !== 'Label')
    .map((text) => ({
      text: text.text,
      muted: text.props.muted,
      tone: text.props.tone,
    }))
}

/**
 * What the box of a leaf's `mark` holds, for a mark that is an image. Checks that the box is 16 by 24px, as any other
 * mark's, that the image is `file(theme)` in each of the two themes, named `alt`, and that both files are pictures, from
 * the plugin's folder, where the tests run.
 */
async function imageMark(
  mark: LeafMark,
  { file, alt }: { file: (theme: 'dark' | 'light') => string; alt: string }
): Promise<TreeSnapshot | undefined> {
  const view = await mountLeaf(mark)
  const [box] = boxes(nodes(view).find(({ key }) => key === 'leaf')?.children)
  assert.deepEqual([box?.props?.width, box?.props?.height], [16, 24])
  const images = () =>
    nodes(view)
      .filter(({ type }) => type === 'Image')
      .map(({ props }) => props)
  assert.deepEqual(images(), [{ src: file('dark'), alt }])
  await view.emit('theme', { colorScheme: 'light' })
  assert.deepEqual(images(), [{ src: file('light'), alt }])
  assert.deepEqual([view.errors, view.warnings], [[], []])
  await view.unmount()
  for (const theme of ['dark', 'light'] as const)
    assert.match(readFileSync(file(theme), 'utf8'), /^.PNG/, theme)
  return boxes(box?.children)[0]
}

test("[xgHx6medC7fyQXZuuH3188] [7z3Hk8NiGmVg6smGbwxLMc] [1GVIEo9wJszPjQX1KGcrlf] draws a task's mark as text: a dot in the success tone when done, a muted circle when not", async () => {
  assert.deepEqual(await markOf({ done: true }), [
    { text: '●', muted: undefined, tone: 'success' },
  ])
  assert.deepEqual(await markOf({ done: false }), [
    { text: '○', muted: true, tone: undefined },
  ])
  for (const done of [true, false]) {
    const view = await mountLeaf({ done })
    assert.deepEqual(view.findAll({ type: 'Image' }), [], `${done}: no image`)
    await view.unmount()
  }
  // "Another theme": still text in that tone, which Orca draws in the new theme's color.
  const view = await mountLeaf({ done: true })
  await view.emit('theme', { colorScheme: 'light' })
  assert.deepEqual(view.find({ text: '●' })?.props, doneMark)
  await view.unmount()
})

test('[pNBUQhBvaWkzOSGHctaAc2] [SvYlRBxfp3ZBy1hMyvkkep] draws the dot that pulses, full or small, as one image around the same middle, in the yellow of the theme', async () => {
  // One file for both sizes: Orca would load a second one at every other beat.
  const file = (theme: 'dark' | 'light') =>
    `src/shared/ui/yellow-dot-${theme}.png`
  for (const [pulse, width] of [
    ['full', 9],
    ['small', 6],
  ] as const) {
    const place = await imageMark({ dot: 'warning', pulse }, { file, alt: '' })
    // The dot's box, and in it the image's.
    assert.deepEqual(place?.props, {
      direction: 'row',
      width: 10,
      justify: 'center',
      shrink: false,
    })
    assert.deepEqual(boxes(place?.children)[0]?.props, { width, shrink: false })
  }
})

test('draws a dot in its tone, or muted, a bullet, muted, and a blank mark as nothing', async () => {
  assert.deepEqual(await markOf({ dot: 'warning' }), [
    { text: '●', muted: undefined, tone: 'warning' },
  ])
  assert.deepEqual(await markOf({ dot: 'muted' }), [
    { text: '●', muted: true, tone: undefined },
  ])
  assert.deepEqual(await markOf({ kind: 'bullet' }), [
    { text: '•', muted: true, tone: undefined },
  ])
  assert.deepEqual(await markOf({ kind: 'blank' }), [])
})

test("draws a bullet larger than the rows' text, in Orca's largest and boldest", async () => {
  const view = await mount(() => (
    <Box>
      {treeNode({
        key: 'leaf',
        lead: { mark: { kind: 'bullet' } },
        text: 'Label',
      })}
    </Box>
  ))
  const looks = view
    .findAll({ type: 'Text' })
    .map(({ text, props }) => [text, props.size, props.weight])
  assert.deepEqual(looks, [
    ['•', 'md', 'semibold'],
    ['Label', 'xs', undefined],
  ])
  await view.unmount()
})

test("draws a branch's text a little bolder than a leaf's, open, closed or empty, and its prefix as it was", async () => {
  const chevron = (open: boolean) => ({
    key: 'chevron',
    open,
    label: 'Toggle',
    onToggle: () => undefined,
  })
  const children = {
    key: 'children',
    guideKey: 'guide',
    rows: () => treeNode({ key: 'leaf', lead, text: 'Leaf' }),
  }
  const lead = { mark: { kind: 'blank' } } as const
  const looks = async (open: boolean, empty = false) => {
    const branch = {
      key: 'branch',
      lead: { chevron: chevron(open) },
      prefix: '1.',
      text: 'Branch',
    }
    const view = await mount(() => (
      <Box>{treeNode({ ...branch, children: { ...children, empty } })}</Box>
    ))
    const texts = view
      .findAll({ type: 'Text' })
      .map(({ text, props }) => [text, props.size, props.weight])
    await view.unmount()
    return texts
  }
  const branch = [
    ['1.', 'xs', undefined],
    ['Branch', 'xs', 'medium'],
  ]
  assert.deepEqual(await looks(true), [...branch, ['Leaf', 'xs', undefined]])
  assert.deepEqual(await looks(false), branch)
  assert.deepEqual(await looks(true, true), branch)

  // On one line with muted text, or wrapping, its own text alone is bolder.
  const chevronLead = { chevron: chevron(false) }
  for (const more of [
    { inlinePrefix: true, after: 'after' },
    { wrap: { key: 'wrap', after: 'after' } },
  ]) {
    const view = await mount(() => (
      <Box>
        {treeNode({
          key: 'branch',
          lead: chevronLead,
          prefix: '1.',
          text: 'Branch',
          ...more,
        })}
      </Box>
    ))
    const drawn = nodes(view).filter(({ type }) => type === 'Text')
    const texts = drawn.map(({ props }) => [
      props?.muted ?? false,
      props?.weight,
    ])
    assert.deepEqual(texts, [
      [false, 'medium'],
      [true, 'regular'],
      [true, 'regular'],
    ])
    await view.unmount()
  }
})

test('[su62VakhoUNyh7vDJ4Iv0u] puts a tail right after the text, which is shortened before it, in a box that keeps its width', async () => {
  /** What the row's label draws, with `tail` for its mark or without one. */
  const labelOf = async (tail?: LeafMark, prefix?: string) => {
    const row = treeNode({
      key: 'row',
      lead: { mark: { kind: 'bullet' } },
      text: 'Label',
      ...(prefix === undefined ? {} : { prefix }),
      ...(tail ? { tail: { key: 'tail', mark: tail } } : {}),
      trailing: null,
    })
    const view = await mount(() => <Box>{row}</Box>)
    assert.deepEqual([view.errors, view.warnings], [[], []])
    const drawn = nodes(view).find(({ key }) => key === 'row')
    // The mark's box, then the label's: a box, in it a row, and in that the label and what trails it.
    const label = boxes(
      boxes(boxes(drawn?.children)[1]?.children)[0]?.children
    )[0]
    await view.unmount()
    return label
  }
  const marked = await labelOf({ dot: 'warning' })
  assert.deepEqual(marked?.props, {
    grow: true,
    width: 0,
    direction: 'row',
    align: 'center',
    gap: 'xs',
  })
  const [name, mark] = boxes(marked?.children)
  // The text alone gives way: its box can shrink to nothing, and the mark's can't shrink.
  assert.deepEqual(
    [name?.props, boxes(name?.children)[0]?.props],
    [{ minWidth: 0 }, { size: 'xs', truncate: true }]
  )
  const box = { direction: 'row', width: 12, justify: 'center', shrink: false }
  assert.deepEqual(
    [mark?.key, mark?.props, boxes(mark?.children).length],
    ['tail', box, 1]
  )
  // One that is out keeps its box.
  const out = boxes((await labelOf({ kind: 'blank' }))?.children)[1]
  assert.deepEqual(
    [out?.key, out?.props, boxes(out?.children)],
    ['tail', box, []]
  )
  // Without a tail, the text alone, in the box that takes the row's room, as in every other row.
  const alone = await labelOf()
  assert.deepEqual(alone?.props, { grow: true, width: 0 })
  assert.deepEqual(
    boxes(alone?.children).map(({ type, props }) => [type, props]),
    [['Text', { size: 'xs', truncate: true }]]
  )
  // After a prefix, the tail still follows the text.
  const [before, rest] = boxes(
    (await labelOf({ dot: 'muted' }, '1.'))?.children
  )
  assert.deepEqual(
    [before?.props, boxes(rest?.children).map(({ key }) => key)[1]],
    [{ shrink: false }, 'tail']
  )
})

test("draws a leaf's text in medium weight only where that is asked for", async () => {
  const texts = async (more: Partial<Parameters<typeof treeNode>[0]>) => {
    const view = await mount(() => (
      <Box>
        {treeNode({
          key: 'leaf',
          lead: { mark: { done: false } },
          prefix: '1.1',
          inlinePrefix: true,
          text: 'Label',
          ...more,
        })}
      </Box>
    ))
    assert.deepEqual([view.errors, view.warnings], [[], []])
    const found = nodes(view)
      .filter(({ type }) => type === 'Text')
      .map(({ props }) => [props?.muted ?? false, props?.weight])
    await view.unmount()
    return found
  }
  // The mark, then the line and the number in it, which keeps its weight.
  assert.deepEqual(await texts({}), [
    [true, undefined],
    [false, undefined],
    [true, undefined],
  ])
  assert.deepEqual(await texts({ medium: true }), [
    [true, undefined],
    [false, 'medium'],
    [true, 'regular'],
  ])
})

test('draws the names that a wrapped text has in quotes in medium weight, one with a tone in that and with its quotes, each for 3 nodes more, and all else as it was', async () => {
  const names = new Map<string, Tone>([
    ['Over costs', 'neutral'],
    ['Over costs (old)', 'neutral'],
    ['"a" first', 'neutral'],
    ['a.b', 'neutral'],
    ['', 'warning'],
    ['No list', 'warning'],
  ])
  /**
   * The lines that the leaf draws for `text`, with medium text in `<m>`, or in the name of its tone, such as `<warning>`,
   * and muted text in `<muted>`, and its nodes.
   */
  const draw = async (text: string, standOut?: ReadonlyMap<string, Tone>) => {
    const view = await mount(() => (
      <Box>
        {treeNode({
          key: 'leaf',
          lead: { mark: { kind: 'blank' } },
          prefix: '1.1',
          inlinePrefix: true,
          text,
          wrap: { key: 'wrap', after: '6m', names: standOut },
        })}
      </Box>
    ))
    assert.deepEqual([view.errors, view.warnings], [[], []])
    const short = (node: TreeSnapshot | string): string => {
      if (typeof node === 'string') return node
      const inner = (node.children ?? []).map(short).join('')
      const { weight, tone = 'm', muted } = node.props ?? {}
      if (weight === 'medium') return `<${tone}>${inner}</${tone}>`
      return muted ? `<muted>${inner}</muted>` : inner
    }
    const column = nodes(view).find(({ key }) => key === 'wrap')
    const lines = boxes(column?.children).map(short)
    const row = nodes(view).find(({ key }) => key === 'leaf')
    const count = row ? sizeOf(row) : 0
    await view.unmount()
    return { lines, count }
  }
  for (const [text, bold] of [
    // Between marks of any kind, one after another too.
    ['See "Over costs".', 'See "<m>Over costs</m>".'],
    [
      `“Over costs”, «Over costs», 「Over costs」 and 'Over costs'`,
      `“<m>Over costs</m>”, «<m>Over costs</m>», 「<m>Over costs</m>」 and '<m>Over costs</m>'`,
    ],
    ['"Over costs""Over costs"', '"<m>Over costs</m>""<m>Over costs</m>"'],
    // All of a name, with any sign in it.
    ['"Over costs (old)"', '"<m>Over costs (old)</m>"'],
    ['""a" first"', '"<m>"a" first</m>"'],
    ['"a.b" or "axb"', '"<m>a.b</m>" or "axb"'],
    // Nothing without quotes on both sides, or that goes on.
    ['Over costs", "Over costs', 'Over costs", "Over costs'],
    ['"Over costs and more", ""', '"Over costs and more", ""'],
    // One with a tone takes its quotes along, but none that the name before it took.
    [
      'See "No list", “No list”',
      'See <warning>"No list"</warning>, <warning>“No list”</warning>',
    ],
    [
      '"No list""Over costs"',
      '<warning>"No list"</warning>"<m>Over costs</m>"',
    ],
    ['"Over costs"No list"', '"<m>Over costs</m><warning>"No list"</warning>'],
    [
      '"No list"No list"',
      '<warning>"No list"</warning><warning>No list"</warning>',
    ],
    ['No list", "No list', 'No list", "No list'],
    // In any line.
    ['One\n\n  "a.b"\n"a.b"', 'One\n  "<m>a.b</m>"\n"<m>a.b</m>"'],
  ]) {
    const { lines, count } = await draw(text, names)
    const drawn = `<muted>1.1</muted> ${bold}<muted>\u00a0·\u00a06m</muted>`
    assert.deepEqual(lines, drawn.split('\n'))
    const plain = await draw(text)
    assert.equal(/<(m|warning)>/.test(plain.lines.join()), false)
    const marks = bold.split(/<(?:m|warning)>/).length - 1
    assert.equal(count, plain.count + nameNodes * marks, text)
  }
})

test('[mEZTOUzyTM4zQyPkB7do6i] ends a line at its prefix where it has no text, or at what comes after it', async () => {
  const words = async (after?: string) => {
    const view = await mount(() => (
      <Box>
        {treeNode({
          key: 'leaf',
          lead: { mark: { kind: 'blank' } },
          prefix: '3.4',
          inlinePrefix: true,
          text: '',
          ...(after === undefined ? {} : { after }),
        })}
      </Box>
    ))
    const line = nodes(view).find(({ type }) => type === 'Text')
    await view.unmount()
    return line?.children?.map((part) =>
      typeof part === 'string' ? part : part?.children?.join('')
    )
  }
  assert.deepEqual(await words(), ['3.4'])
  assert.deepEqual(await words('unticked'), ['3.4', '\u00a0·\u00a0unticked'])
})

test('mutes a line without text as a whole, as the ellipsis takes the color of the line that it ends', async () => {
  const looks = async (text: string) => {
    const view = await mount(() => (
      <Box>
        {treeNode({
          key: 'leaf',
          lead: { mark: { kind: 'blank' } },
          prefix: '3.4',
          inlinePrefix: true,
          text,
        })}
      </Box>
    ))
    const line = nodes(view).find(({ type }) => type === 'Text')
    await view.unmount()
    return [line?.props?.muted ?? false, line?.props?.truncate ?? false]
  }
  assert.deepEqual(await looks(''), [true, true])
  assert.deepEqual(await looks('Read the events'), [false, true])
})
