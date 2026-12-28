import type { Atom } from 'orca'
import { atom, read, set } from 'orca'
import type { ForWorkspace } from '../../shared/openspec'
import { dataSource } from './source'
import { isForAnotherWorktree, reasonOf } from './worktree'

/**
 * A view that the panel drew: which one it is among all that are read in the same way, and the state of its change's
 * folder that it is read for, such as the change's last-modified time.
 */
export type DrawnView = { of: string; version: string }

/**
 * What is known of what a view shows: the worker's last answer (none until a read first works), and the last read's
 * error message, '' once a read works.
 */
export type ViewRead<Answer> = { answer?: Answer; error: string }

/**
 * The reads of what views on a change's page show, each read on its own and only while its view does: while drawing, a
 * view notes that it shows, and the heartbeat reads those that need it, one read of each at a time.
 */
export type ViewReads<View extends DrawnView, Answer> = {
  /**
   * What reading each found, by its `of`, while the worktree's changes show. It holds only what the views draw, and is
   * set only when that changes: a view is read again each time any file of its change is saved, the timing log too, and
   * mostly says the same.
   */
  data: Atom<Readonly<Record<string, ViewRead<Answer>>>>
  /** Starts a new drawing pass: the views it draws note themselves again. */
  start: () => void
  /** Notes, while drawing, that `view` shows. */
  note: (view: View) => void
  /** Whether the last pass drew the view `of`. */
  isDrawn: (of: string) => boolean
  /**
   * Reads each view the last pass drew and that needs it: one never read, one whose version is another since, or one
   * asked to be read again (see `stale`), unless a read of it runs. Nothing is read while the sample changes show, which
   * bring what their views show.
   */
  refresh: () => void
  /** Asks for every one read before to be read again while its view shows, keeping what shows meanwhile. */
  stale: () => void
  /**
   * Asks for each one whose last read failed to be read again while its view shows: the change says nothing new by
   * itself once the reason is gone, such as a worker that was restarting. `setup` calls it after each reload.
   */
  retry: () => void
  /** Drops the reads still running, and what the earlier ones were made for (see `dropReads`). */
  drop: () => void
  /** Forgets all that was read too, as the panel turns to another worktree or to the sample changes. */
  forget: () => void
  /**
   * Has what was read of the view `from` show for the view `to`, in each of `pairs`, `[from, to]`: the same change's,
   * moved to the archive or back (see `followChange`). The next heartbeat reads the one that shows from its new folder,
   * also where `to` was read before: what shows is no longer what that read found.
   */
  move: (pairs: readonly (readonly [from: string, to: string])[]) => void
}

/**
 * The reads of one kind of view (see `ViewReads`): `ask` asks the worker for what `view` shows, and `isSame` says whether
 * two answers would draw the same. Create it once, outside rendering.
 */
export function viewReads<View extends DrawnView, Answer>({
  ask,
  isSame,
}: {
  ask: (view: View) => Promise<ForWorkspace & { answer: Answer }>
  isSame: (a: Answer, b: Answer) => boolean
}): ViewReads<View, Answer> {
  const data = atom<Readonly<Record<string, ViewRead<Answer>>>>({})

  /**
   * The newest read of each view, as only its answer lands: whether it runs, the version it was made for, `null` once
   * something asks for another, and whether it failed. Plain values, as nothing draws them.
   */
  const reads = new Map<
    string,
    { running: boolean; readFor: string | null; failed: boolean }
  >()

  /** The views drawn by the panel's last pass. A plain map, as drawing can't set atoms. */
  let drawn = new Map<string, View>()

  const isSameRead = (
    a: ViewRead<Answer> | undefined,
    b: ViewRead<Answer>
  ): boolean => {
    if (a === undefined || a.error !== b.error) return false
    return a.answer === undefined || b.answer === undefined
      ? a.answer === b.answer
      : isSame(a.answer, b.answer)
  }

  /**
   * Reads what `view` shows into `data`. A read that fails keeps what an earlier one found, with its message, until a
   * later one works (see `retry`). An answer for a workspace other than the one the panel follows (see
   * `isForAnotherWorktree`) changes nothing that shows, and has the view read again, as the focus event that forgets
   * them all may not come. It never rejects.
   */
  const readView = async (view: View): Promise<void> => {
    const { of, version } = view
    const run = {
      running: true,
      readFor: version as string | null,
      failed: false,
    }
    reads.set(of, run)
    let found: ViewRead<Answer>
    try {
      const { workspaceId, answer } = await ask(view)
      if (isForAnotherWorktree({ workspaceId })) {
        run.running = false
        run.readFor = null
        return
      }
      found = { answer, error: '' }
    } catch (error) {
      run.failed = true
      found = { answer: read(data)[of]?.answer, error: reasonOf(error) }
    }
    run.running = false
    // Forgotten since, with its worktree or as its page moved to another key.
    if (reads.get(of) !== run) return
    const known = read(data)
    if (!isSameRead(known[of], found)) set(data, { ...known, [of]: found })
  }

  const drop = () => reads.clear()
  return {
    data,
    start: () => {
      drawn = new Map()
    },
    note: (view) => {
      drawn.set(view.of, view)
    },
    isDrawn: (of) => drawn.has(of),
    refresh: () => {
      if (read(dataSource) === 'sample') return
      for (const [of, view] of drawn) {
        const known = reads.get(of)
        if (known?.running || known?.readFor === view.version) continue
        void readView(view)
      }
    },
    stale: () => {
      for (const known of reads.values()) known.readFor = null
    },
    retry: () => {
      for (const known of reads.values()) if (known.failed) known.readFor = null
    },
    drop,
    forget: () => {
      drop()
      set(data, {})
    },
    move: (pairs) => {
      const known = { ...read(data) }
      let moved = false
      for (const [from, to] of pairs) {
        reads.delete(from)
        reads.delete(to)
        const found = known[from]
        if (!found) continue
        delete known[from]
        known[to] = found
        moved = true
      }
      if (moved) set(data, known)
    },
  }
}
