// What happened on one change, event by event, from its timing log (see timing.ts).
import { shortened } from './text'
import type { TimingEvent } from './timing'

/**
 * One line of a change's timing log, as its Events view shows it, with `at`, its time in milliseconds since the epoch.
 * The names in it are cut as a goal is (see `shortened`), as Orca takes no text of any length.
 */
export type ChangeEvent = { at: number } & (
  | {
      /** A prompt, which starts a turn. */
      kind: 'prompt'
      /** The command that the person typed, by its whole name without the slash, where the prompt was one. */
      command?: string
      /** What sent the prompt where the person didn't, as far as the log says: a background job that ended. */
      by?: 'job'
    }
  | {
      /** The end of a turn, or the change archived. */
      kind: 'stop' | 'archived'
    }
  | {
      /** A phase of OpenSpec's workflow started, by its name, such as `apply`. */
      kind: 'phase'
      phase: string
    }
  | {
      /** One of the change's documents, a file in its folder, was created or edited. */
      kind: 'document'
      file: string
      op: 'created' | 'edited'
    }
  | {
      /** A task was ticked, by its number, or with `done` false unticked. The log doesn't hold its text. */
      kind: 'task'
      id: string
      done: boolean
    }
)

/** The event that a line of the log records: none for a line of another kind, or one that lacks what its kind has. */
function eventOf({
  at,
  e,
  skill,
  by,
  phase,
  file,
  op,
  id,
  done,
}: TimingEvent): ChangeEvent[] {
  if (e === 'prompt' && typeof skill === 'string' && skill.trim())
    return [{ at, kind: e, command: shortened(skill) }]
  if (e === 'prompt') return [{ at, kind: e, ...(by === 'job' ? { by } : {}) }]
  if (e === 'stop' || e === 'archived') return [{ at, kind: e }]
  if (e === 'phase' && typeof phase === 'string')
    return [{ at, kind: 'phase', phase: shortened(phase) }]
  if (e === 'artifact' && typeof file === 'string')
    return [
      {
        at,
        kind: 'document',
        file: shortened(file),
        op: op === 'created' ? op : 'edited',
      },
    ]
  if (e === 'task' && typeof id === 'string')
    return [{ at, kind: 'task', id: shortened(id), done: done === true }]
  return []
}

/**
 * The events of a change, the latest first, from its log's `lines`, oldest first (see `readTimingLog`), one for each
 * line, also one that repeats the line before it. That order keeps lines of one time as they were written, so of those
 * the one written later comes first here.
 */
export function changeEvents(lines: readonly TimingEvent[]): ChangeEvent[] {
  return lines.flatMap(eventOf).reverse()
}
