import type { OrcaNode } from 'orca'
import { Box, Text } from 'orca'
import { changeKey, eventsOf, noteEventsView } from '../../entities/change'
import type { Change, ChangeEvent } from '../../shared/openspec'
import type { LeafMark } from '../../shared/ui'
import { mutedLine, slot, treeNode } from '../../shared/ui'
import { oneLine } from './document-view'
import { leftOut, lineNodes, pageRoom, rowNodes } from './room'
import { phaseName } from './spent-view'

/** What an event's row says before its time: its mark, and its words as `treeNode` draws them on one line. */
type RowWords = {
  mark: LeafMark
  /** Muted, before the text: a task's number, or all that a prompt or the end of a turn says. */
  prefix?: string
  text: string
  /** Muted, after a dot: "created", "edited" or "unticked". */
  after?: string
  /** Whether the text is a little bolder than the other rows'. */
  medium?: boolean
}

/** An event's row: its place in the change's log, from 1 for the oldest, which names it while newer ones come. */
type EventRow = RowWords & { place: number; time: string }

/**
 * How long after the log's first line an event was, `ms` in milliseconds, in whole minutes, without the one under way:
 * "+0m", "+57m", "+1h 05m", and from a day on "+1d 02h 10m". The spaces don't break, so it stays on one line.
 */
export function sinceStart(ms: number): string {
  const minutes = Math.floor(ms / 60_000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const two = (count: number) => String(count).padStart(2, '0')
  if (hours === 0) return `+${minutes}m`
  if (days === 0) return `+${hours}h\u00a0${two(minutes % 60)}m`
  return `+${days}d\u00a0${two(hours % 24)}h\u00a0${two(minutes % 60)}m`
}

const blank: LeafMark = { kind: 'blank' }

/** What a prompt's row says: the command that the person typed or the background job that ended, where the log names one. */
function promptWords({
  command,
  by,
}: Extract<ChangeEvent, { kind: 'prompt' }>): string {
  if (command) return `/${oneLine(command)}`
  return by === 'job' ? 'Background job ended' : 'Prompt'
}

/**
 * What the row of `event` says. A prompt and the end of a turn are muted, and a phase and the archive a little bolder,
 * all four without a mark, so what the agent did stands out between them. `taskTitle` gives a task's first line by its
 * id, '' for one that the change's tasks no longer hold.
 */
export function wordsOf(
  event: ChangeEvent,
  taskTitle: (taskId: string) => string
): RowWords {
  switch (event.kind) {
    case 'prompt':
      return { mark: blank, prefix: promptWords(event), text: '' }
    case 'stop':
      return { mark: blank, prefix: 'Turn ended', text: '' }
    case 'archived':
      return { mark: blank, text: 'Archived', medium: true }
    case 'phase':
      return { mark: blank, text: phaseName(event), medium: true }
    case 'document':
      return {
        mark: { kind: 'bullet' },
        text: oneLine(event.file),
        after: event.op,
      }
    case 'task':
      return {
        mark: { done: event.done },
        prefix: oneLine(event.id),
        text: taskTitle(event.id),
        ...(event.done ? {} : { after: 'unticked' }),
      }
  }
}

/**
 * What an event's row counts for at most in a layout (see `rowNodes`), in the change keyed `key`: it draws 17 nodes at
 * most, a task's that was unticked.
 */
export const eventNodes = (
  { time, prefix, text, after }: Omit<EventRow, 'place'>,
  key: string
): number =>
  rowNodes({
    row: 'leaf',
    nodes: 17,
    texts: [prefix, text, after, time],
    key,
  })

/**
 * The first of `rows`, the latest events, that the page of the change keyed `key` has room for (see `pageRoom`), over a
 * line.
 */
function thoseThatFit(
  key: string,
  rows: readonly EventRow[]
): readonly EventRow[] {
  let left = pageRoom() - lineNodes
  const end = rows.findIndex((row) => {
    left -= eventNodes(row, key)
    return left < 0
  })
  return end === -1 ? rows : rows.slice(0, end)
}

/**
 * The rows of a change's Events view, under its Log row: the lines of its timing log (see `eventsOf`), noted as shown so
 * they are read (see `noteEventsView`), the latest first. `taskTitle` gives a task's first line by its id, '' for none.
 *
 * - Until the first answer, "Reading the events…", and after a read that failed with none before it, "Couldn't read the
 *   events: <reason>", muted, keyed `<id>-events-reading-<change>` and `<id>-events-error-<change>`, where a group's
 *   title would start; "No timing log." for a change whose log is gone, keyed `<id>-events-none-<change>`.
 * - Otherwise a row for each event, keyed `<id>-event-<change>:<n>`, the nth of the log's events from its oldest: its
 *   mark, from where a group's title starts, and its words (see `wordsOf`), on one line, shortened with an ellipsis when
 *   it is too long, then, at the right edge, how long after the log's first line it was (see `sinceStart`), muted and
 *   always whole. Nothing in a row can be pressed, and none shows an amount.
 * - Where a layout doesn't take them all, the latest ones that fit (see `thoseThatFit`), and under them a muted line,
 *   keyed `<id>-events-left-<change>`, that counts the others, with those that the worker left out: "12 earlier events
 *   aren't shown."
 */
export function eventsView({
  id,
  change,
  taskTitle,
}: {
  id: string
  change: Change
  taskTitle: (taskId: string) => string
}): OrcaNode[] {
  const key = changeKey(change)
  noteEventsView(change)
  const data = eventsOf(key)
  const answer = data?.answer
  if (!answer) {
    return data?.error
      ? [
          mutedLine(
            `${id}-events-error-${key}`,
            slot,
            `Couldn't read the events: ${data.error}`
          ),
        ]
      : [mutedLine(`${id}-events-reading-${key}`, slot, 'Reading the events…')]
  }
  if (answer.kind !== 'events')
    return [mutedLine(`${id}-events-none-${key}`, slot, 'No timing log.')]
  const { start, events, older } = answer
  const rows = events.map((event, index) => ({
    place: older + events.length - index,
    time: sinceStart(event.at - start),
    ...wordsOf(event, taskTitle),
  }))
  const shown = thoseThatFit(key, rows)
  return [
    ...shown.flatMap(({ place, time, mark, ...words }) =>
      treeNode({
        key: `${id}-event-${key}:${place}`,
        inset: slot,
        lead: { mark },
        inlinePrefix: true,
        ...words,
        trailing: (
          <Box shrink={false}>
            <Text size="xs" muted>
              {time}
            </Text>
          </Box>
        ),
      })
    ),
    ...leftOut({
      key: `${id}-events-left-${key}`,
      inset: slot,
      count: older + events.length - shown.length,
      noun: 'earlier event',
    }),
  ]
}
