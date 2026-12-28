import { plugin, read } from 'orca'
import type { Change, EventsAnswer, ForWorkspace } from '../../shared/openspec'
import { changeKey } from './keys'
import { sampleEvents } from './sample-events'
import { dataSource } from './source'
import type { DrawnView, ViewRead } from './view-reads'
import { viewReads } from './view-reads'

/** What is known of a change's events (see `ViewRead`). */
export type EventsRead = ViewRead<EventsAnswer>

/** The reads of the changes' events whose Events views show, by the change's key (see `ViewReads`). */
const eventsViews = viewReads<DrawnView, EventsAnswer>({
  ask: async ({ of: key }) => {
    const { workspaceId, ...answer }: EventsAnswer & ForWorkspace =
      await plugin.request('openspec.events', { key })
    return { workspaceId, answer }
  },
  // The worker writes the fields of every event in one order.
  isSame: (a, b) => JSON.stringify(a) === JSON.stringify(b),
})

/** Starts a new drawing pass: the Events views it draws note themselves again (see `noteEventsView`). */
export const startEventsViews = eventsViews.start

/**
 * What the events of `change` are read for: its last-modified time, which any file of it moves, and the time of its
 * log's last line. A new line mostly moves both, but the first is that of the newest file, so it stays where another
 * file is dated ahead of the clock.
 */
const versionOf = ({ lastModified, sessions = [] }: Change): string =>
  `${lastModified}\n${Math.max(0, ...sessions.map(({ lastAt }) => lastAt))}`

/** Notes, while drawing, that the Events view of `change` shows, to be read for its `versionOf`. */
export function noteEventsView(change: Change): void {
  eventsViews.note({ of: changeKey(change), version: versionOf(change) })
}

/**
 * Reads the events of each change whose Events view the last pass drew and that needs it (see `ViewReads`), asks for all
 * read before to be read again, or for those whose last read failed.
 */
export const {
  refresh: refreshEvents,
  stale: staleEvents,
  retry: retryEvents,
} = eventsViews

/** Drops the reads of events still running (see `dropReads`), and forgets what was read too (see `forgetWorktree`). */
export const { drop: dropEventsReads, forget: forgetEvents } = eventsViews

/** Has what was read of the events of the change keyed `from` show for the one keyed `to` (see `ViewReads`). */
export function moveEvents(from: string, to: string): void {
  eventsViews.move([[from, to]])
}

/**
 * What is known of the events of the change keyed `key`, for its Events view: the sample changes' own while they show
 * (see `sampleEvents`), else what reading them found, or undefined before a first read has finished.
 */
export function eventsOf(key: string): EventsRead | undefined {
  if (read(dataSource) === 'sample')
    return { answer: sampleEvents[key] ?? { kind: 'no-log' }, error: '' }
  return read(eventsViews.data)[key]
}
