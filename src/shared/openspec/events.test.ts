import { assert, test } from 'orca/testing'
import { changeEvents } from './events'
import { readTimingLog } from './timing'

/** A log's line at `t`, a time of day in UTC, of kind `e`, with `more`. */
const line = (t: string, e: string, more: Record<string, unknown> = {}) =>
  JSON.stringify({ t: `2026-12-28T${t}:00Z`, s: 'session-a', e, ...more })
const at = (t: string) => Date.parse(`2026-12-28T${t}:00Z`)
const eventsOf = (...lines: string[]) =>
  changeEvents(readTimingLog(lines.join('\n')))

// panel-data, "A change's events"
test("gives each line of a change's log as an event, the latest first, repeats too", () => {
  assert.deepEqual(
    eventsOf(
      line('09:00', 'prompt', { ms: 5 }),
      line('09:00', 'phase', { phase: 'explore' }),
      line('09:04', 'artifact', { file: 'proposal.md', op: 'created' }),
      line('09:05', 'artifact', { file: 'proposal.md', op: 'edited' }),
      line('09:06', 'artifact', { file: 'proposal.md', op: 'edited', ms: 60 }),
      line('09:07', 'task', { id: '1.1', done: true }),
      line('09:08', 'task', { id: '1.1', done: false }),
      line('09:09', 'stop'),
      line('09:10', 'archived')
    ),
    [
      { at: at('09:10'), kind: 'archived' },
      { at: at('09:09'), kind: 'stop' },
      { at: at('09:08'), kind: 'task', id: '1.1', done: false },
      { at: at('09:07'), kind: 'task', id: '1.1', done: true },
      { at: at('09:06'), kind: 'document', file: 'proposal.md', op: 'edited' },
      { at: at('09:05'), kind: 'document', file: 'proposal.md', op: 'edited' },
      { at: at('09:04'), kind: 'document', file: 'proposal.md', op: 'created' },
      // "A turn that starts a phase": of two lines at one time, the one written later comes first.
      { at: at('09:00'), kind: 'phase', phase: 'explore' },
      { at: at('09:00'), kind: 'prompt' },
    ]
  )
  assert.deepEqual(eventsOf(''), [])
})

test('places lines added later, from a transcript, among the others by their times', () => {
  // "Lines rebuilt from a transcript"
  assert.deepEqual(
    eventsOf(
      line('09:00', 'prompt'),
      line('09:30', 'stop'),
      line('09:10', 'task', { id: '1.1', done: true, src: 'transcript' }),
      line('09:20', 'phase', { phase: 'verify', src: 'transcript' })
    ).map(({ kind }) => kind),
    ['stop', 'phase', 'task', 'prompt']
  )
})

test('passes over a line that it has no event for, and keeps the others', () => {
  // "A line the panel can't use"
  assert.deepEqual(
    eventsOf(
      line('09:00', 'prompt'),
      'not json',
      line('09:01', 'task', { done: true }),
      line('09:02', 'commit', { id: 'abc' }),
      line('09:03', 'phase'),
      line('09:04', 'artifact', { op: 'created' }),
      line('09:05', 'stop')
    ),
    [
      { at: at('09:05'), kind: 'stop' },
      { at: at('09:00'), kind: 'prompt' },
    ]
  )
})

test('cuts a long name after 300 characters', () => {
  const long = '任'.repeat(1000)
  const cut = `${'任'.repeat(299)}…`
  assert.deepEqual(
    eventsOf(
      line('09:00', 'phase', { phase: long }),
      line('09:01', 'artifact', { file: long, op: 'created' }),
      line('09:02', 'task', { id: long, done: true })
    ).map(({ at: _, ...event }) => event),
    [
      { kind: 'task', id: cut, done: true },
      { kind: 'document', file: cut, op: 'created' },
      { kind: 'phase', phase: cut },
    ]
  )
})
