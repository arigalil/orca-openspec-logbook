import type { OrcaNode } from 'orca'
import { Box, List, ListItem, Separator, Text } from 'orca'
import { slot } from './layout'

/** A tab of a strip: the keys of its list row and of the box around it, its name, and its press. */
export type StripTab = {
  rowKey: string
  slotKey: string
  name: string
  current: boolean
  disabled?: boolean
  onPress: () => void
}

/**
 * What a strip draws for a tab, in the box that gives it its width: a pressable list row, its name centred in it. The
 * current tab's row is filled, and its name is the only one that isn't muted, and is semibold, the boldest weight Orca
 * has. Each row is a one-row list of its own, 24px tall: 6px padding above and below 12px of content, the name's font
 * size. The name keeps its 16px line in a box that can't shrink, centred so it overflows the 12px evenly; a truncating
 * name left to itself would shrink to 12px and lose the bottom of its letters. That box is as wide as the name but never
 * wider than the row, so a long name still shortens.
 */
function stripEntry({
  rowKey,
  name,
  current,
  disabled = false,
  onPress,
}: StripTab): OrcaNode {
  return (
    <List label={name}>
      <ListItem
        key={rowKey}
        current={current}
        disabled={disabled}
        onPress={onPress}
      >
        <Box height={12} justify="center" align="center" minWidth={0}>
          <Box
            height={16}
            shrink={false}
            justify="center"
            minWidth={0}
            maxWidth="100%"
          >
            <Text
              size="xs"
              muted={!current}
              {...(current ? { weight: 'semibold' } : {})}
              truncate
            >
              {name}
            </Text>
          </Box>
        </Box>
      </ListItem>
    </List>
  )
}

/** The room the strip keeps at its right end for `buttons` buttons: the divider, 4px from each side, then the buttons, 4px apart. */
function endWidth(buttons: number): number {
  return 4 + 1 + 4 + buttons * slot + Math.max(0, buttons - 1) * 4
}

/**
 * A strip of tabs: an entry each (see `stripEntry`), all on one row, each as wide as its name needs plus an equal share
 * of the room left. (With equal tabs, a narrow panel would cut "Proposal" while "Tasks" has room to spare.) Once
 * the names don't fit, the longer ones are shortened first, with an ellipsis: a name no longer than
 * the average keeps its width, until that is more than an equal share of the row.
 *
 * `end` holds the `xs` icon buttons for the strip's right end, 4px apart, each in a 24px place of its
 * own. A vertical divider, a 1px line as tall as the tabs, comes between the last tab and them, 4px
 * from each. A null button leaves its place empty, so the others keep theirs; while all of them are
 * null, there is no divider either, but their room stays empty, so the tabs keep their places when
 * the buttons come or go. An empty `end` keeps no room: the tabs take the strip's whole width. A strip without tabs
 * draws its buttons alone, at the right end, with no divider.
 *
 * `start` holds an `xs` icon button for the strip's left end, in a 24px place of its own, 4px before the first tab, with
 * no divider. For null that place stays empty, so the tabs keep theirs, and without a `start` there is none: the
 * tabs start at the strip's left edge.
 *
 * The panel's own tabs and a change's artifacts (see `artifactStrip`) are both drawn by it, so they
 * look the same. Keys: `key` for the strip, and each tab's own.
 */
export function tabStrip({
  key,
  start,
  tabs,
  end,
}: {
  key: string
  start?: OrcaNode
  tabs: readonly StripTab[]
  end: readonly OrcaNode[]
}): OrcaNode {
  const averageLength =
    tabs.reduce((sum, { name }) => sum + name.length, 0) / tabs.length
  const keepsWidth = {
    shrink: false,
    maxWidth: `${Math.floor(100 / tabs.length)}%`,
  } as const
  return (
    <Box key={key} direction="row" gap="none">
      {start !== undefined && (
        <Box direction="row" width={slot + 4} height={slot} shrink={false}>
          {start}
        </Box>
      )}
      <Box grow width={0} direction="row" align="center" gap="xs">
        {tabs.map((tab) => (
          <Box
            key={tab.slotKey}
            grow
            minWidth={0}
            {...(tab.name.length > averageLength ? {} : keepsWidth)}
          >
            {stripEntry(tab)}
          </Box>
        ))}
      </Box>
      {end.length > 0 && (
        <Box
          direction="row"
          justify="end"
          gap="xs"
          width={endWidth(end.length)}
          height={slot}
          shrink={false}
        >
          {end.some(Boolean)
            ? [
                ...(tabs.length > 0
                  ? [<Separator orientation="vertical" />]
                  : []),
                ...end.map(
                  (button) => button ?? <Box width={slot} shrink={false} />
                ),
              ]
            : []}
        </Box>
      )}
    </Box>
  )
}

/**
 * A strip for the head of a list: `start`, an `xs` icon button over those that start its rows, and right after it, over
 * the rows' names, `caption`, muted and shortened with an ellipsis where it doesn't fit; then, at the strip's right edge,
 * its entries (see `stripEntry`), over what the rows end with, 4px apart and each as wide as its name needs, and after
 * them `end`, an `xs` button, where there is one. Without either, the caption has the rest of the strip.
 *
 * Keys: `key` for the strip, `<key>-caption` for the caption's box, `<key>-end` for that of `end`, and each tab's own.
 */
export function endStrip({
  key,
  start,
  caption,
  tabs,
  end = null,
}: {
  key: string
  start: OrcaNode
  caption: string
  tabs: readonly StripTab[]
  end?: OrcaNode
}): OrcaNode {
  return (
    <Box key={key} direction="row" align="center" gap="xs">
      {/* One array in each box, its only child: Orca keeps its elements' keys only then. */}
      {[
        <Box grow width={0} direction="row" align="center" gap="none">
          {[
            start,
            <Box key={`${key}-caption`} grow width={0}>
              <Text size="xs" muted truncate>
                {caption}
              </Text>
            </Box>,
          ]}
        </Box>,
        ...tabs.map((tab) => (
          <Box key={tab.slotKey} shrink={false}>
            {stripEntry(tab)}
          </Box>
        )),
        end ? (
          <Box key={`${key}-end`} shrink={false}>
            {end}
          </Box>
        ) : null,
      ]}
    </Box>
  )
}
