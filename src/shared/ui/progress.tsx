import type { BoxProps, OrcaNode } from 'orca'
import { Box, Progress, Text } from 'orca'
import { slot } from './layout'
import type { LeafMark } from './tree'
import { boxedMark } from './tree'

/** The height of a progress line: 6px, a little taller than the 4px memory bar in Orca's own resource popover. */
const progressHeight = 6

/** The least that the tasks' part of a progress row's line takes of it while it is wide, gaps included (see `progressRow`): half. */
const wideTasksShare = '50%'

/**
 * The strips that fill a progress line, by key: boxes without a height, of which only the top and bottom borders
 * show, 2px of a tone in all, as a box's background has only a faint tint of it. Three fill the line's 6px, but at a
 * fractional zoom Orca rounds the width of borders down, by almost half at most, and six fill it at any.
 */
const fillStrips = [1, 2, 3, 4, 5, 6].map((n) => `fill-${n}`)

/** What a progress line is filled in: the theme's accent, or yellow, which is Orca's warning tone. */
type LineFill = 'accent' | 'warning'

/**
 * What fills the line of `checked` of `total` tasks: yellow, as their count's text, while some are left or there are
 * none yet, else the accent.
 */
function lineFill(checked: number, total: number): LineFill {
  return total > 0 && checked >= total ? 'accent' : 'warning'
}

/**
 * The 12px text of a count of `checked` of `total` tasks (see `countLabel`): green, Orca's success tone,
 * once every task is checked, so a finished change or group stands out from the rest; yellow, its
 * warning tone, while some are checked and some left, as work under way or stopped part way; and
 * before any is checked only the total, muted (see `countWords`): nothing is under way yet, and the
 * empty line beside it says so.
 */
function countText(checked: number, total: number): OrcaNode {
  const words = countWords(checked, total)
  if (checked === total) {
    return (
      <Text size="xs" tone="success">
        {words}
      </Text>
    )
  }
  if (checked === 0) {
    return (
      <Text size="xs" muted>
        {words}
      </Text>
    )
  }
  return (
    <Text size="xs" tone="warning">
      {words}
    </Text>
  )
}

/** A row's count of `checked` of `total` tasks in words: as `countLabel`, but only the total before any is checked, as "4" for none of 4. */
export function countWords(checked: number, total: number): string {
  return checked === 0 ? `${total}` : countLabel(checked, total)
}

/** A count in words: `<checked>/<total>`, or only `<total>` when the two are equal (16/16 shows "16"). */
export function countLabel(checked: number, total: number): string {
  return checked === total ? `${total}` : `${checked}/${total}`
}

/**
 * A count keyed `key` of `checked` of `total` tasks, as 12px text: green once all are checked, yellow
 * while some are, and only the total, muted, before any is (see `countText`). Then, 8px on, a small
 * progress line as wide as a task's details expander and ending at the right edge as the expanders
 * do, so every count's text ends at the same place and its line spans the expanders' column. No border
 * or fill. Without tasks there is no count, and the line stands alone in its place.
 * The line is yellow while some tasks are left or there are none (see `lineFill`).
 *
 * The line is filled to `percent`, by default the share of the tasks that are checked, and named `label` for screen
 * readers, by default by its tasks: a change's line in the lists stands for more than its tasks.
 */
export function countBadge({
  key,
  checked,
  total,
  percent = progressPercent(checked, total),
  label = tasksLabel(checked, total),
}: {
  key: string
  checked: number
  total: number
  percent?: number
  label?: string
}): OrcaNode {
  return (
    <Box key={key} direction="row" align="center" gap="sm" shrink={false}>
      {total === 0 ? null : countText(checked, total)}
      {progressLine({
        percent,
        label,
        size: { width: slot },
        fill: lineFill(checked, total),
      })}
    </Box>
  )
}

/**
 * How much of a progress line `checked` of `total` fills, in whole percent. Only an empty count
 * shows 0 and only a full one 100, so a line never looks finished, or untouched, while its count
 * says otherwise.
 */
export function progressPercent(checked: number, total: number): number {
  if (checked >= total) return 100
  if (checked <= 0) return 0
  return Math.min(99, Math.max(1, Math.round((checked / total) * 100)))
}

/**
 * A progress line sized by `size`, 6px tall with round ends, filled to `percent` (see `progressPercent`) in `fill`,
 * by default the theme's accent, as Orca's Progress is, on a track of muted background. A full line keeps that color:
 * only the count beside it turns green. An empty one is the track alone.
 *
 * Progress itself is always 8px tall, and no part of it cut to 6px has even ends. So it only names the line `label`
 * for screen readers, with its value, and the strips under it draw the fill (see `fillStrips`). All of them stand
 * on the box's bottom edge, and what goes past its top is cut off, as a box with a `scroll` clips what it holds. It
 * has to be the top: there is no scrolling up to what sticks out there, so no scrollbar shows. The box's round ends
 * cut the strips' square ones.
 */
function progressLine({
  percent,
  label,
  size,
  fill = 'accent',
}: {
  percent: number
  label: string
  size: Pick<BoxProps, 'width' | 'grow'>
  fill?: LineFill
}): OrcaNode {
  const track = {
    ...size,
    height: progressHeight,
    shrink: false,
    radius: 'full',
    background: 'muted',
  } as const
  if (percent === 0) return <Box {...track} />
  return (
    <Box {...track} justify="end" scroll="x">
      <Progress label={label} labelHidden value={percent} />
      {fillStrips.map((strip) => (
        <Box
          key={strip}
          width={`${percent}%`}
          height={0}
          shrink={false}
          border={fill}
        />
      ))}
    </Box>
  )
}

/** A line's accessible name for `checked` of `total` tasks: "<checked> of <total> tasks done". */
function tasksLabel(checked: number, total: number): string {
  return `${checked} of ${total} tasks done`
}

/**
 * An amount keyed `key` with its share of a whole, laid out as a count is (see `countBadge`): `text` in
 * muted 12px text, then, 8px on, a progress line as wide as a task's details expander filled to `share`, a
 * fraction of 1, by the rule of a count's line (see `progressPercent`), and named `label` for screen
 * readers. Without a `share`, the text alone, and the line's place left empty, so the text still ends
 * where the others do.
 *
 * With a `tone`, the amount has a count's colors (see `countText` and `lineFill`): for `success`, green text and a
 * line in the accent, as a count with every task checked, and for `warning`, both yellow, as one with tasks left.
 *
 * With a `tone`, `before` may come first, such as a change's count, muted, then a dot, as a part of the amount's text: a
 * box and a text of its own would cost a list of many rows a layout node more for each.
 */
export function shareBadge({
  key,
  text,
  share,
  label = '',
  tone,
  before,
}: {
  key: string
  text: string
  share?: number
  label?: string
  tone?: 'success' | 'warning'
  before?: string | undefined
}): OrcaNode {
  return (
    <Box key={key} direction="row" align="center" gap="sm" shrink={false}>
      {tone === undefined ? (
        <Text size="xs" muted>
          {text}
        </Text>
      ) : (
        <Text size="xs" tone={tone}>
          {before === undefined ? null : (
            // No-break spaces keep the dot between the two, and all of it on one line.
            <Text size="xs" muted>{`${before}\u00a0·\u00a0`}</Text>
          )}
          {text}
        </Text>
      )}
      {share === undefined ? (
        <Box width={slot} shrink={false} />
      ) : (
        progressLine({
          percent: progressPercent(share, 1),
          label,
          size: { width: slot },
          fill: tone === 'warning' ? 'warning' : 'accent',
        })
      )}
    </Box>
  )
}

/**
 * A part of a progress row's line before its tasks (see `progressRow`): the `title` over it, whether it
 * is `full` or empty, and its name for screen readers while it is full.
 */
export type ProgressPart = {
  key: string
  title: string
  full: boolean
  label: string
}

/**
 * What a progress row starts with under its line: `text`, muted 12px, cut with an ellipsis where it doesn't fit for
 * `truncate`, and else whole. With a `mark`, that comes first, 4px before the text, in a box keyed `<key>-mark` that
 * keeps its width (see `boxedMark`), so the text starts at one place whatever the mark, and as it changes.
 */
function rowStart({
  key,
  text,
  mark,
  truncate,
}: {
  key: string
  text: string
  mark: LeafMark | undefined
  truncate: boolean
}): OrcaNode {
  const words = (
    <Text size="xs" muted {...(truncate ? { truncate } : {})}>
      {text}
    </Text>
  )
  if (mark === undefined) return words
  return (
    <Box
      direction="row"
      align="center"
      gap="xs"
      {...(truncate ? {} : { shrink: false })}
    >
      {boxedMark(`${key}-mark`, mark)}
      {words}
    </Box>
  )
}

/**
 * A full-width progress row keyed `key`: a progress
 * line (see `progressLine`) across the row, then, 4px under it, `start`, when given, at the left end,
 * and, ending at the right edge, the tasks and the share of them that are checked, as "3/16 · 18%",
 * or "16 · 100%" once all are (see `countLabel` and `progressPercent`). Both are muted 12px text,
 * also once every task is checked: unlike a count, the row doesn't turn green. Without tasks, the
 * line is empty and there is nothing at the right end.
 * The tasks' line is yellow while some are left (see `lineFill`).
 * With a `mark`, `start` has it before its text (see `rowStart`).
 *
 * With `parts`, the line is a row of lines, 4px apart: one for each part, full or empty, and then the tasks' own, all
 * of one width. With `wideTasks`, the tasks' own takes half of the row, and the others share what is left equally.
 * Each has its title 4px over it, in muted 12px text, which ends
 * in an ellipsis where the part is too narrow for it. A full part is in the accent, as it is done, whatever the
 * tasks' line is in. The text under them stays about the tasks: it says how full the last line is.
 *
 * With `middle`, also muted 12px text, the row under the line has three parts: `start` and the count in two
 * boxes of equal share on either side, and `middle` between them at its own width, so it stands in the
 * middle of the row whatever their lengths. `start` then ends in an ellipsis when too long.
 */
export function progressRow({
  key,
  checked,
  total,
  parts = [],
  wideTasks = false,
  start,
  mark,
  middle,
}: {
  key: string
  checked: number
  total: number
  parts?: readonly ProgressPart[]
  wideTasks?: boolean
  start?: string
  mark?: LeafMark
  middle?: string
}): OrcaNode {
  // 0 of 0 would count as full.
  const percent = total === 0 ? 0 : progressPercent(checked, total)
  const label =
    total === 0 ? undefined : `${countLabel(checked, total)} · ${percent}%`
  const tasks = progressLine({
    percent,
    label: tasksLabel(checked, total),
    size: { width: '100%' },
    fill: lineFill(checked, total),
  })
  return (
    <Box key={key} direction="row" align="center" gap="none">
      <Box grow width={0} gap="xs">
        {parts.length === 0 ? (
          tasks
        ) : (
          <Box direction="row" gap="xs">
            {parts.map(({ key, title, full, label }) => (
              <Box key={key} grow width={0} minWidth={0} gap="xs">
                <Text size="xs" muted truncate>
                  {title}
                </Text>
                {progressLine({
                  percent: full ? 100 : 0,
                  label,
                  size: { width: '100%' },
                })}
              </Box>
            ))}
            <Box
              grow
              width={0}
              minWidth={wideTasks ? wideTasksShare : 0}
              gap="xs"
            >
              <Text size="xs" muted truncate>
                Tasks
              </Text>
              {tasks}
            </Box>
          </Box>
        )}
        {middle === undefined ? (
          <Box
            direction="row"
            justify={start === undefined ? 'end' : 'between'}
            gap="sm"
          >
            {start === undefined
              ? null
              : rowStart({ key, text: start, mark, truncate: false })}
            {label === undefined ? null : (
              <Text size="xs" muted>
                {label}
              </Text>
            )}
          </Box>
        ) : (
          <Box direction="row" align="center" gap="sm">
            <Box grow width={0} minWidth={0}>
              {start === undefined
                ? null
                : rowStart({ key, text: start, mark, truncate: true })}
            </Box>
            <Box shrink={false}>
              <Text size="xs" muted>
                {middle}
              </Text>
            </Box>
            <Box grow width={0} minWidth={0} direction="row" justify="end">
              {label === undefined ? null : (
                <Text size="xs" muted truncate>
                  {label}
                </Text>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}
