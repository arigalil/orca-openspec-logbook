import { Box, IconButton } from 'orca'
import { assert, mount, test } from 'orca/testing'
import { boxes, nodes } from '../../testing'
import { endStrip } from './tab-strip'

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

test('starts a strip for a list with its button the caption right after it, and ends it with its entries, as wide as their names', async () => {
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
