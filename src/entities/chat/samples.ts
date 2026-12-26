import type { LinkedChat } from '../../shared/openspec'
import type { Chats } from './data'

const hour = 3_600_000

/**
 * The chats that show with the sample changes, one of each kind: one that needs the person, one working, on a
 * change after another it archived, an idle one that worked on no change, and an earlier one. They name sample
 * changes by their keys, which a test in src/app/ checks, as this slice can't.
 */
export const sampleChats: Chats = {
  kind: 'chats',
  open: [
    {
      id: 'sample-needs-you',
      title: 'Plan a view switcher',
      status: 'needs-you',
      changes: ['add-view-switcher'],
      moreChanges: 0,
    },
    {
      id: 'sample-working',
      title: "Load the worktree's changes in a worker",
      status: 'working',
      changes: [
        'add-data-worker',
        'archive/2026-12-11-pin-header-and-scroll-body',
      ],
      moreChanges: 0,
    },
    {
      id: 'sample-idle',
      title: 'Question about Biome',
      status: 'idle',
      changes: [],
      moreChanges: 0,
    },
  ],
  openCount: 3,
  needYou: 1,
  earlier: [
    {
      id: 'sample-earlier',
      title: 'Show when changes were archived',
      activeAt: Date.now() - 26 * hour,
      changes: ['archive/2026-12-10-show-archive-dates'],
      moreChanges: 0,
    },
  ],
  earlierCount: 1,
}

/**
 * What is known of the sample changes' other sessions, those that the footer doesn't list (see `sessionAmounts` in
 * src/entities/change/samples.ts): their titles, as they are closed. Two of the changes' sessions aren't here either, as
 * Orca doesn't list every one.
 */
export const sampleLinked: readonly LinkedChat[] = [
  { session: '5c1e07a4', title: 'Build the OpenSpec panel' },
  { session: '8d20b6f1', title: "Check the panel's spacing" },
  { session: '3f7ab912', title: 'Show how long changes take' },
  { session: '71d3c5e8', title: 'Pin the header and scroll the body' },
  { session: 'e8025b9d', title: 'Try an HTML panel' },
  { session: '2b6f90ca', title: "Note the panel's limits" },
]
