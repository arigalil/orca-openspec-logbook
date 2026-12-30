import type { OrcaNode } from 'orca'
import { Box, IconButton } from 'orca'
import { assert, mount, test } from 'orca/testing'
import { boxes, nodes } from '../../testing'
import { endStrip, tabStrip } from './tab-strip'

/** Mounts an `endStrip` of three entries, the second one current and the third disabled, that notes what is pressed. */
async function mountStrip() {
  const pressed: string[] = []
  const entry = (name: string) => ({
    rowKey: `row-${name}`,
    slotKey: `slot-${name}`,
    name,
    current: name === 'Busy',
    disabled: name === 'Cost',
    onPress: () => {
      pressed.push(name)
    },
  })
  const view = await mount(() => (
    <Box>
      {endStrip({
        key: 'strip',
        start: (
          <IconButton key="start" icon="expand" label="Expand" size="xs" />
        ),
        caption: 'Full: $37',
        tabs: ['Tasks', 'Busy', 'Cost'].map(entry),
      })}
    </Box>
  ))
  return { view, pressed }
}

test('[SiMXWdmb8BCWp2iaPPDY4P] [yzGoHIRhzpAmNnRW8w3qvG] [auAteOTLmmGevCsFFeRK6o] starts a strip for a list with its button the caption right after it, and ends it with its entries, as wide as their names', async () => {
  const { view } = await mountStrip()
  const strip = nodes(view).find(({ key }) => key === 'strip')
  assert.equal(strip?.props?.gap, 'xs')
  const [start, ...entries] = boxes(strip?.children)
  // The caption takes the room that the entries leave, and shortens where that is too little.
  assert.deepEqual(
    [start?.props?.grow, start?.props?.width, start?.props?.gap],
    [true, 0, 'none']
  )
  assert.deepEqual(
    boxes(start?.children).map(({ key }) => key),
    ['start', 'strip-caption']
  )
  const caption = view
    .findAll({ type: 'Text' })
    .find(({ path }) => path.includes('/strip-caption/'))
  assert.deepEqual(
    [caption?.text, caption?.props.muted, caption?.props.truncate],
    ['Full: $37', true, true]
  )
  // No entry grows or shrinks, so each is as wide as its name, and nothing comes after the last.
  assert.deepEqual(
    entries.map(({ key, props }) => [key, props]),
    ['Tasks', 'Busy', 'Cost'].map((name) => [`slot-${name}`, { shrink: false }])
  )
  assert.deepEqual(view.errors, [])
})

test('draws one entry as the current one, and another disabled', async () => {
  const { view, pressed } = await mountStrip()
  const entry = (name: string) => {
    const row = view.find({ testId: `row-${name}` })
    const words = view
      .findAll({ type: 'Text' })
      .find((item) => item.text === name)
    return [
      row?.props.current,
      row?.props.disabled,
      words?.props.muted,
      words?.props.weight,
    ]
  }
  assert.deepEqual(entry('Tasks'), [false, false, true, undefined])
  assert.deepEqual(entry('Busy'), [true, false, false, 'semibold'])
  assert.deepEqual(entry('Cost'), [false, true, true, undefined])
  await view.press({ testId: 'row-Tasks' })
  assert.deepEqual([pressed, view.errors], [['Tasks'], []])
})

/** Mounts a `tabStrip` of two tabs, with what `more` says of its start, and gives the boxes that it is made of. */
async function stripBoxes(more: { start?: OrcaNode }) {
  const view = await mount(() => (
    <Box>
      {tabStrip({
        key: 'strip',
        tabs: ['Proposal', 'Specs'].map((name) => ({
          rowKey: `row-${name}`,
          slotKey: `slot-${name}`,
          name,
          current: name === 'Specs',
          onPress: () => {},
        })),
        end: [],
        ...more,
      })}
    </Box>
  ))
  const strip = nodes(view).find(({ key }) => key === 'strip')
  assert.deepEqual([view.errors, view.warnings], [[], []])
  return boxes(strip?.children)
}

test('[dqQwwQLQgRA42oUKYAybjD] starts a strip with a button in a place of its own, 4px before the tabs, which stays there without the button', async () => {
  const button = (
    <IconButton key="start" icon="expand" label="Expand" size="xs" />
  )
  const [withButton, empty, without] = [
    await stripBoxes({ start: button }),
    await stripBoxes({ start: null }),
    await stripBoxes({}),
  ]
  // The button's 24px and the 4px after it, whether or not it is there.
  for (const [place] of [withButton, empty])
    assert.deepEqual([place?.props?.width, place?.props?.shrink], [28, false])
  assert.deepEqual(
    [withButton, empty].map(([place]) =>
      boxes(place?.children).map(({ key }) => key)
    ),
    [['start'], []]
  )
  // The tabs come next, drawn the same in all three, and without a start they come first, with nothing before them.
  assert.equal(without.length, 1)
  assert.deepEqual(
    boxes(without[0]?.children).map(({ key }) => key),
    ['slot-Proposal', 'slot-Specs']
  )
  assert.deepEqual(withButton.slice(1), without)
  assert.deepEqual(empty.slice(1), without)
})
