import type {
  ChangeEvent,
  EventsAnswer,
  TimingBreakdown,
  TimingItem,
} from '../../shared/openspec'
import { sampleTimings } from './samples'

/** What an event records, but for its time. */
type Recorded = ChangeEvent extends infer Event
  ? Event extends ChangeEvent
    ? Omit<Event, 'at'>
    : never
  : never

/** The commands that start the sample changes' phases, by the phase. The others start in a plain prompt's turn. */
const commands: Readonly<Record<string, string>> = {
  explore: 'openspec-explore',
  propose: 'openspec-propose',
  apply: 'openspec-apply-change',
}

/**
 * What follows an item of a sample change that no breakdown has, `gap` after one another, by the change's key and the
 * item's file or task: a document edited twice more, a task unticked and ticked again, and after the last task the end
 * of its turn, a code review in the background and the turn that starts once that has ended.
 */
const more: Readonly<Record<string, Readonly<Record<string, Recorded[]>>>> = {
  'add-openspec-panel': {
    'design.md': [
      { kind: 'document', file: 'design.md', op: 'edited' },
      { kind: 'document', file: 'design.md', op: 'edited' },
    ],
    '1.5': [
      { kind: 'task', id: '1.5', done: false },
      { kind: 'task', id: '1.5', done: true },
    ],
    '6.2': [
      { kind: 'stop' },
      { kind: 'prompt', command: 'code-review' },
      { kind: 'prompt', by: 'job' },
    ],
  },
}
const gap = 20_000

/** The event that ends `item`, with those that follow it in `after`: none for the time after a phase's last item. */
function recordedBy(
  item: TimingItem,
  after: Readonly<Record<string, Recorded[]>>
): Recorded[] {
  if (item.kind === 'task')
    return [
      { kind: 'task', id: item.id, done: true },
      ...(after[item.id] ?? []),
    ]
  if (item.kind === 'artifact')
    return [
      {
        kind: 'document',
        file: item.file,
        op: item.op === 'created' ? 'created' : 'edited',
      },
      ...(after[item.file] ?? []),
    ]
  return []
}

/**
 * The events that a timing log of the sample change keyed `key` would hold, made from its `breakdown`, so that the two
 * agree: for each phase a prompt, which is a command for those in `commands`, the phase's own line, a line for each item
 * once its working time has passed, and the end of the turn. The next phase starts once this one's wall time has. An
 * archived change is archived in its last turn. Their times count from 0, as only those between them show.
 */
function eventsFrom(
  key: string,
  { phases }: TimingBreakdown
): Extract<EventsAnswer, { kind: 'events' }> {
  const events: ChangeEvent[] = []
  let start = 0
  for (const [index, { phase, ms, wallMs, items }] of phases.entries()) {
    const command = commands[phase ?? '']
    events.push({ at: start, kind: 'prompt', ...(command ? { command } : {}) })
    if (phase !== undefined) events.push({ at: start, kind: 'phase', phase })
    let at = start
    for (const item of items) {
      at += item.ms
      for (const [place, event] of recordedBy(item, more[key] ?? {}).entries())
        events.push({ at: at + place * gap, ...event })
    }
    const end = start + ms
    if (key.startsWith('archive/') && index === phases.length - 1)
      events.push({ at: end, kind: 'archived' })
    events.push({ at: end, kind: 'stop' })
    start += wallMs
  }
  return { kind: 'events', start: 0, events: events.reverse(), older: 0 }
}

/**
 * The sample changes' events, by key, which their Events views show in place of reading the worktree, for each sample
 * change with a busy time (see `eventsFrom`).
 */
export const sampleEvents: Readonly<Record<string, EventsAnswer>> =
  Object.fromEntries(
    Object.entries(sampleTimings).map(([key, breakdown]) => [
      key,
      eventsFrom(key, breakdown),
    ])
  )
