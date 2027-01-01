// Logs by itself: runs the passes over the worktrees of each project where the person turned that on. One comes a second
// after Orca told of an agent there, and takes in all that happened until then. One more comes three seconds after the last
// of these, as Claude Code can write late. The panel's reads have one come too, for what nobody told of.
//
// Which projects those are is in the plugin's storage, which holds a bookmark for each (see bookmark.ts). Orca reads the
// storage's whole file at each call, so this run of the worker asks once and then keeps it in mind. A line is written only
// once the bookmark is stored that has it. While Orca can't store that, nothing is written and nothing more read.
import { homedir } from 'node:os'
import type { Logging } from '../shared/openspec'
import { type Bookmark, newBookmark, openBookmark, storable } from './bookmark'
import { pass, type Step } from './pass'

/** A workspace on this computer, with the key of its project in the storage. */
export type Workspace = { id: string; path: string; project: string }

/** What the logger needs of Orca. */
export type Host = {
  storage: {
    get: (key: string) => Promise<unknown>
    set: (key: string, value: Bookmark) => Promise<void>
    delete: (key: string) => Promise<void>
    keys: () => Promise<string[]>
  }
  /** Every workspace on this computer. */
  listWorkspaces: () => Promise<Workspace[]>
  log: (message: string) => void
}

/** How long a pass waits for more to happen, and how long after the last event one more comes, in milliseconds. */
const SOON = 1000
const LATER = 3000

/** Where Claude Code keeps its sessions' files. */
const sessionsFolder = (): string => `${homedir()}/.claude/projects`

export function sessionLogger({ storage, listWorkspaces, log }: Host) {
  /** The projects that are on, by their keys, with the bookmarks of those that this run needed so far. */
  let known: Map<string, Bookmark | undefined> | undefined
  /** Those whose bookmark is yet to be stored. */
  const unstored = new Set<string>()
  const soon = new Map<string, ReturnType<typeof setTimeout>>()
  const later = new Map<string, ReturnType<typeof setTimeout>>()
  const told = new Set<string>()
  let last: Promise<unknown> = Promise.resolve()

  async function projectsOn(): Promise<Map<string, Bookmark | undefined>> {
    if (known) return known
    const keys = await storage.keys()
    known ??= new Map(keys.map((key) => [key, undefined]))
    return known
  }

  /** One after another: two at a time would each store a bookmark without what the other read. */
  function inTurn<T>(task: () => Promise<T>): Promise<T> {
    const done = last.then(task)
    last = done.catch(() => {})
    return done
  }

  /** Logs a reason once: the next pass meets it again. */
  function tell(error: unknown): void {
    const reason = error instanceof Error ? error.message : String(error)
    if (told.has(reason)) return
    told.add(reason)
    log(`logging times: ${reason}`)
  }

  async function store(project: string, bookmark: Bookmark): Promise<void> {
    unstored.add(project)
    await storage.set(project, storable(bookmark))
    unstored.delete(project)
  }

  async function passOver(id: string): Promise<void> {
    const on = await projectsOn()
    if (on.size === 0) return
    const workspace = (await listWorkspaces()).find((each) => each.id === id)
    if (!workspace || !on.has(workspace.project)) return
    const { path, project } = workspace
    const bookmark =
      on.get(project)
      ?? openBookmark(await storage.get(project), sessionsFolder(), Date.now())
    on.set(project, bookmark)
    const keep = async ({ isNews, problems }: Step) => {
      problems.forEach(tell)
      if (isNews) await store(project, bookmark)
    }
    if (unstored.has(project)) await store(project, bookmark)
    const read = pass(bookmark, path, sessionsFolder())
    await keep(read)
    await keep(read.write())
  }

  /** Has a pass over a workspace come after `wait`, unless that one's timer is in `timers` already. */
  function schedule(
    id: string,
    timers: Map<string, ReturnType<typeof setTimeout>>,
    wait: number
  ): void {
    if (timers.has(id)) return
    const run = () => {
      timers.delete(id)
      inTurn(() => passOver(id)).catch(tell)
    }
    timers.set(id, setTimeout(run, wait))
  }

  return {
    /** Whether a project is on, or `undefined` where the storage can't tell. */
    async stateOf(project: string): Promise<Logging | undefined> {
      try {
        return (await projectsOn()).has(project) ? 'on' : 'off'
      } catch (error) {
        tell(error)
        return undefined
      }
    },

    /**
     * Turns a project on or off. Once on, it counts from now on, so what is in its worktrees by then is only looked at. It
     * fails where Orca can't store the choice, and then changes nothing.
     */
    turn: (project: string, logging: Logging): Promise<void> =>
      inTurn(async () => {
        const on = await projectsOn()
        if (on.has(project) === (logging === 'on')) return
        if (logging === 'off') {
          await storage.delete(project)
          on.delete(project)
          return
        }
        const workspaces = await listWorkspaces()
        const bookmark = newBookmark(Date.now())
        for (const { path, project: its } of workspaces) {
          if (its !== project) continue
          try {
            pass(bookmark, path, sessionsFolder()).problems.forEach(tell)
          } catch (error) {
            tell(error)
          }
        }
        await storage.set(project, storable(bookmark))
        on.set(project, bookmark)
      }),

    /** The panel read a workspace. */
    noteRead: (id: string): void => schedule(id, soon, SOON),

    /** Orca told of an agent in a workspace. */
    noteAgent(id: string): void {
      schedule(id, soon, SOON)
      clearTimeout(later.get(id))
      later.delete(id)
      schedule(id, later, LATER)
    },
  }
}
