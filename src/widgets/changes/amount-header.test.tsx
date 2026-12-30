import type { OrcaNode } from 'orca'
import { Box, IconButton } from 'orca'
import { assert, mount, test } from 'orca/testing'
import type { RowAmount } from '../../entities/change'
import { boxes, done, nodes } from '../../testing'
import { amountHeader } from './amount-header'

/** Mounts a header with `button`, over rows that show busy times and have no costs, that notes what is chosen in it. */
async function mountHeader(button: OrcaNode) {
  const chosen: RowAmount[] = []
  const view = await mount(() => (
    <Box>
      {amountHeader({
        key: 'header',
        button,
        full: '5m',
        entries: [
          { amount: 'none', current: false },
          { amount: 'time', current: true },
          { amount: 'cost', current: false, disabled: true },
        ],
        onChoose: (amount) => {
          chosen.push(amount)
        },
      })}
    </Box>
  ))
  return { view, chosen }
}

// change-page, "Place of the buttons that expand all": "Phases without items"
test("[d1XGqpN82S8CxrnHMyI4um] keeps the place of a header's button without one, so its caption stays over the rows' names", async () => {
  const button = (
    <IconButton key="button" icon="expand" label="Expand" size="xs" />
  )
  for (const start of [button, null]) {
    const { view } = await mountHeader(start)
    const header = nodes(view).find(({ key }) => key === 'header')
    const [place, caption] = boxes(boxes(header?.children)[0]?.children)
    assert.equal(caption?.key, 'header-caption')
    // An `xs` icon button is 24px wide, as the empty place in its stead.
    assert.deepEqual(
      [place?.type, place?.props?.width ?? place?.props?.size],
      start ? ['IconButton', 'xs'] : ['Box', 24]
    )
    if (!start) assert.equal(place?.props?.shrink, false)
    await done(view)
  }
})

test('names its entries for what rows show, and calls back with the amount of the one pressed, but not of a disabled one', async () => {
  const { view, chosen } = await mountHeader(null)
  const entries = view.findAll({ type: 'ListItem' })
  assert.deepEqual(
    entries.map((item) => [
      item.key,
      item.text,
      item.props.current,
      item.props.disabled,
    ]),
    [
      ['header-tasks', 'Tasks', false, false],
      ['header-busy', 'Busy', true, false],
      ['header-cost', 'Cost', false, true],
    ]
  )
  await view.press({ testId: 'header-tasks' })
  await view.press({ testId: 'header-busy' })
  assert.deepEqual(chosen, ['none', 'time'])
  await done(view)
})
