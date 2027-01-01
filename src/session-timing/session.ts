// Makes the lines of the changes' timing logs out of the entries of a Claude Code session's own file, in the form that the
// timing hook gives them (see src/shared/openspec/timing.ts).
//
// The reader takes one entry after another and can stop at any: what it holds of the session (`Session`) is plain data,
// and the same after a trip through JSON. Of a prompt, a command or an answer that is no more than the names in it (see
// names.ts), so no text of a session gets into a log or the plugin's storage.
//
//   A turn     starts at an entry that names its origin. It is over at the first entry after an answer that says so
//              (`end_turn`), at the mark of an interruption, at an answer that Claude Code wrote itself, as after an
//              error, or where the next one starts. An answer after that begins another one.
//   A command  can run as a subagent, as /code-review does. In a terminal it goes on in the background, so its turn is
//              over right there. In a chat its turn lasts until it is done, and only then comes into the file, with
//              nothing that names its origin.
//   Its time   is the sum of the gaps between the entries of the main conversation, without the person's waits: from a
//              call's request to its start for one that they approved, and to its result for a question and for one that
//              they turned down.
//   Tokens     count once for each request, by its message's id, however many entries it has.
//   A line     goes to the log of the change that the session works on. The lines that start a turn, its prompt and
//              the phase that this starts, are held until the turn does something: they go where that goes.
//   A session  counts from its `since` on. A turn that began before makes no line, and only tells which change the
//              session works on. So does one that is older than the session's file, as in a copy of another session.
//
// The form of these files is Claude Code's own and can change with any version: an entry that the reader doesn't know is
// passed over, and one that lacks something counts without it.
import type { TimingUse } from '../shared/openspec'
import {
  changesOfCall,
  endedTask,
  isTypedCommand,
  launchedByCommand,
  type Named,
  type Opener,
  openerOf,
  type PhaseStart,
  phaseOfPrompt,
  phaseOfSkill,
  textOr,
} from './names'

/** What the reader looks at of an entry. Any of it can be missing. */
export type Entry = {
  type?: string
  timestamp?: string
  /** Of a subagent's conversation, not of the main one. */
  isSidechain?: boolean
  /** Not the person's words, though in their place. */
  isMeta?: boolean
  /** The folder that the session was in. */
  cwd?: string
  origin?: unknown
  turnOrigin?: unknown
  /** Only noted here, as the notice of a subagent's end whose report started a turn already. */
  queueTranscriptOnly?: boolean
  effort?: string
  message?: {
    id?: string
    model?: string
    stop_reason?: string | null
    usage?: Usage
    content?: unknown
  }
  /** Who decided on the call that this result is of, and why it was denied or stopped, if it was. */
  permissionDecision?: { source?: string }
  toolDenialKind?: string
  toolUseResult?: unknown
  /** Of a `call-started` entry. */
  toolUseId?: string
  /** Of a `queue-operation` entry, and of a `system` one. */
  operation?: string
  subtype?: string
  content?: unknown
}

type Usage = {
  input_tokens?: number
  output_tokens?: number
  output_tokens_details?: { thinking_tokens?: number }
  cache_read_input_tokens?: number
  cache_creation?: {
    ephemeral_5m_input_tokens?: number
    ephemeral_1h_input_tokens?: number
  }
  speed?: string
}

/** A part of an answer or an input. */
type Block = {
  type?: string
  text?: string
  /** Of a call's request. */
  id?: string
  name?: string
  input?: Record<string, unknown>
  /** Of a call's result. */
  tool_use_id?: string
  is_error?: boolean
}

/** A line for a change's log. */
export type Line = Record<string, unknown> & {
  t: string
  s: string
  e: string
  ms: number
  use?: TimingUse[]
}

/** What a line says happened. */
type LineEvent = { e: string } & Record<string, unknown>

/** What was done to a change's files, and when that was saved, in milliseconds. */
export type Edit = {
  change: string
  at: number
  /** Missing for a file of which no line tells, such as `.openspec.yaml`. */
  what?:
    | { e: 'task'; id: string; done: boolean }
    | { e: 'artifact'; file: string; op: 'created' | 'edited' }
    | { e: 'archived'; as: string }
}

/** The worktree that a session works in, as the reader needs it. */
export type Worktree = {
  /** The paths that it goes by. */
  roots: readonly string[]
  /** Whether it has a change of that name, which wasn't archived yet at `at`. */
  hasChange: (name: string, at: number) => boolean
  /** Whether the change was archived by then. One that is only away, as while another branch is checked out, isn't. */
  isArchived: (name: string, at: number) => boolean
  /** Whether a prompt that starts with "/" and this name is a command. */
  isCommand: (name: string) => boolean
  /** The edits of a change that were saved from `from` to `until`, by the session or after what it did so far. */
  findEdits: (change: string, from: number, until: number) => readonly Edit[]
  /** Hands over the edits of a change that the session made up to `until`, oldest first. */
  takeEdits: (change: string, until: number) => Edit[]
  /** Takes a line for the log of a change. */
  log: (change: string, line: Line) => void
}

/** A row's counts: requests, then tokens by kind. */
const counts = ['req', 'in', 'out', 'think', 'read', 'w5m', 'w1h'] as const

/** What a session's requests used on one model, at one effort and speed, with every count. */
type Row = { model: string; effort?: string; fast?: true } & Record<
  (typeof counts)[number],
  number
>

/** A call under way, with the changes that it names. */
type Call = Named & {
  /** When the answer asked for it. Missing while the answer isn't written yet, as a call can start before that. */
  requested?: number
  /** When it began to run, once approved. Claude Code doesn't note this for each call. */
  started?: number
  isQuestion?: true
}

type Turn = {
  start: number
  opener: Opener
  /** Whether it makes no line, as it began before the session counts, or its file was made. */
  isSilent?: true
  isOver?: true
  /** The lines that start it, as long as it did nothing. */
  held: Line[]
  /** Whether it did something for the log that its lines go to now. */
  hasWorked?: boolean
}

/** What the reader holds of a session between two entries. All times are in milliseconds. */
export type Session = {
  /** The first 8 characters of its id, by which the logs name it. */
  id: string
  /** From when on its turns count, and when its file was made. */
  since: number
  madeAt: number
  /** Up to when its time is counted: its last entry that counts. */
  at: number
  /** Its working time and its requests' tokens since its last line, and the request that was counted last. */
  ms: number
  use: Row[]
  request?: string
  change?: string
  /** Whether it started an OpenSpec phase: then its lines wait for a change while it works on none. */
  isInPhase?: boolean
  waiting: Line[]
  /** Whether its last phase is for a change that is there, and that it has yet to name. */
  isUnnamed?: boolean
  /** Its turn, or its last one while none is under way. */
  turn?: Turn
  /** The answer that ends the turn, by its message's id: more entries of it can follow. */
  last?: string
  /** When it was last told something while no turn was under way: an answer without a prompt is to that. */
  told?: number
  /** Whether its last entry is a command as the person typed it (see `isTypedCommand`). */
  isTyped?: boolean
  /** Since when a turn runs that isn't in its file yet, as that of a command which runs as a subagent in a chat. */
  unseen?: number
  /** Its calls under way, and since when each of its subagents works in the background, by their ids. */
  calls: Record<string, Call>
  agents: Record<string, number>
}

/** How long it can take, in milliseconds, until a session's file and the timing hook have what just happened. */
export const ON_ITS_WAY = 1000

/**
 * How many milliseconds a file's time can be behind: Linux takes it from a clock that moves on only every few of them, so what
 * a call saves right after its start can seem to be older than that.
 */
export const BEHIND = 10

/** A session whose file, made at `madeAt`, wasn't read yet, by its whole id. Its turns count from `since` on. */
export function newSession(id: string, since: number, madeAt: number): Session {
  return {
    id: id.slice(0, 8),
    since,
    madeAt,
    at: 0,
    ms: 0,
    use: [],
    waiting: [],
    calls: {},
    agents: {},
  }
}

/**
 * How long after its last entry a session still counts as under way that didn't say that it is over: it may have been
 * closed in the middle of a turn, and then neither the turn nor its subagents get an end.
 */
export const UNDER_WAY = 60 * 60 * 1000

/**
 * When the last of the session's calls and subagents began that were running at `at`, a file's time: `undefined` if none was,
 * as far as the session's file is read.
 */
export function runningSince(session: Session, at: number): number | undefined {
  if (at > session.at + UNDER_WAY) return undefined
  const starts = [
    ...Object.values(session.calls).map((call) => startOf(call) ?? at),
    ...Object.values(session.agents),
  ].filter((start) => start <= at + BEHIND)
  return starts.length === 0 ? undefined : Math.max(...starts)
}

/** Whether a session works on a change, or has a call under way that does. */
export const worksOn = ({ change, calls }: Session, name: string): boolean =>
  change === name
  || Object.values(calls).some(
    ({ names, written }) => names?.includes(name) || written?.includes(name)
  )

/** When a call began to run, or was asked for where its start isn't noted. */
const startOf = ({ requested, started }: Call): number | undefined =>
  started ?? requested

/** Whether a turn of the session is under way. */
export const isAtWork = ({ turn }: Session): boolean =>
  turn !== undefined && !turn.isOver

/** The tools that ask the person something. */
const questions: ReadonlySet<unknown> = new Set([
  'AskUserQuestion',
  'ExitPlanMode',
])

/**
 * Reads `session` on: `read` takes its next entry, and `takeEdits` what its subagents did in the background while no turn
 * is under way, for which no entry of its own comes. Both write what they learn into `session`, and give the lines that this
 * makes to `worktree`.
 */
export function sessionReader(
  session: Session,
  worktree: Worktree
): { read: (entry: Entry) => void; takeEdits: (until: number) => void } {
  /** The line for `event`, with what the session spent since its last one. */
  function line(at: number, event: LineEvent): Line {
    const { id, ms, use } = session
    session.ms = 0
    session.use = []
    return {
      t: new Date(at).toISOString(),
      s: id,
      ...event,
      ms,
      ...(use.length === 0 ? {} : { use: use.map(withoutZeros) }),
    }
  }

  /** Gives lines to the log of the session's change, or has them wait for one. */
  function add(lines: readonly Line[]): void {
    if (session.turn?.isSilent) return
    if (session.change !== undefined)
      for (const each of lines) worktree.log(session.change, each)
    else if (session.isInPhase) session.waiting.push(...lines)
  }

  /** Writes the lines that start the turn. */
  function addHeld(): void {
    const { turn } = session
    if (!turn || turn.isSilent) return
    const { held } = turn
    turn.held = []
    turn.hasWorked = true
    add(held)
  }

  /** The same once a phase is among them: by that the panel knows the session's change, so it doesn't wait for an edit. */
  function addPhase(): void {
    if (session.turn?.held.some(({ e }) => e === 'phase')) addHeld()
  }

  function write(at: number, event: LineEvent): void {
    addHeld()
    add([line(at, event)])
  }

  /** Has the turn's next lines start with a prompt, as they go to a log that has none of it yet. */
  function holdPrompt(at: number): void {
    const { turn } = session
    if (!turn) return
    turn.held = [line(at, { e: 'prompt', ...turn.opener })]
    turn.hasWorked = false
  }

  function begin(start: number, opener: Opener): void {
    session.at = start
    session.ms = 0
    session.use = []
    const { since, madeAt } = session
    session.turn = {
      start,
      opener,
      ...(start < Math.max(since, madeAt - ON_ITS_WAY)
        ? { isSilent: true }
        : {}),
      held: [],
    }
    delete session.told
    delete session.unseen
    holdPrompt(start)
  }

  /** Ends the turn under way, if there is one, where its last entry was. */
  function end(): void {
    const { turn } = session
    if (turn && !turn.isOver) {
      write(session.at, { e: 'stop' })
      turn.isOver = true
    }
    session.calls = {}
    delete session.last
  }

  /** Counts the time up to `at` as work, but for `waited` of it. */
  function work(at: number, waited = 0): void {
    if (!isAtWork(session)) begin(session.told ?? at, {})
    const { turn, since, madeAt } = session
    // A session's first prompt can be older than its file as well, as with a hook of the person's that runs before that is
    // made. Then what follows the prompt is newer, and in a copy it isn't.
    const isFirst = turn?.start === session.at
    if (turn?.isSilent && isFirst && turn.start >= since && at >= madeAt) {
      delete turn.isSilent
      if (!session.isUnnamed) addPhase()
    }
    session.ms += Math.max(0, at - session.at - waited)
    session.at = Math.max(session.at, at)
  }

  /** Has the session leave its change. What its turn did there stays there, up to `at`. */
  function leave(at: number): void {
    if (
      session.change !== undefined
      && session.turn?.hasWorked
      && isAtWork(session)
    ) {
      write(at, { e: 'stop' })
      holdPrompt(at)
    }
    delete session.change
  }

  /**
   * Has the turn's part in the change so far end where the phase began that it still holds, which named no change and turns
   * out to be for another one. What came since goes along with the phase.
   */
  function endAtPhase(): void {
    const { turn, change } = session
    const [first, ...others] = turn?.held ?? []
    if (!turn?.hasWorked || !first || change === undefined) return
    const { t, s, ms, use, ...phase } = first
    add([{ t, s, e: 'stop', ms, ...(use ? { use } : {}) }])
    turn.held = [
      { t, s, e: 'prompt', ...turn.opener, ms: 0 },
      { t, s, ...phase, ms: 0 },
      ...others,
    ]
    turn.hasWorked = false
  }

  /** Has the session work on a change, whose log gets what waited for one. */
  function goTo(change: string, at: number): void {
    const { isUnnamed } = session
    delete session.isUnnamed
    if (change === session.change) return
    if (isUnnamed) endAtPhase()
    leave(at)
    session.change = change
    const { waiting } = session
    session.waiting = []
    add(waiting)
  }

  /**
   * Has the session leave its change once that is archived: what the turn does from there on, and did since its last line,
   * counts on the change that it goes on to, or nowhere.
   */
  function leaveArchived(at: number): void {
    const { change, turn } = session
    if (change === undefined || !worktree.isArchived(change, at)) return
    if (turn?.hasWorked) holdPrompt(session.at)
    delete session.change
    delete session.isInPhase
    delete session.isUnnamed
  }

  function startPhase(start: PhaseStart, at: number): void {
    const { phase, skill, names, isMaking, isForExisting } = start
    const change = names.find((name) => worktree.hasChange(name, at))
    if (change !== undefined) goTo(change, at)
    // What a new change is for isn't about the one so far.
    else if (isMaking) leave(at)
    session.isInPhase = true
    session.isUnnamed = change === undefined && isForExisting
    session.turn?.held.push(line(at, { e: 'phase', phase, skill }))
    if (change !== undefined) addPhase()
  }

  /** Writes the edits that the session made up to `until` in the change that it works on. */
  function takeEdits(until: number): void {
    if (session.change === undefined) return
    for (const { at, what } of worktree.takeEdits(session.change, until)) {
      if (what) write(Math.max(session.at, at), what)
      delete session.isUnnamed
    }
    leaveArchived(until)
  }

  function readAnswer(entry: Entry, at: number): void {
    delete session.isTyped
    const { id, model, stop_reason, content } = entry.message ?? {}
    // Claude Code's own words, as after an error or at a limit: nobody worked on them.
    if (model === '<synthetic>') {
      end()
      return
    }
    work(at)
    if (id !== undefined && id !== session.request) {
      count(session.use, entry)
      session.request = id
    }
    const requests = blocksOf(content).filter(({ type }) => type === 'tool_use')
    const where = {
      cwd: textOr(entry.cwd),
      roots: worktree.roots,
      isChange: (word: string) => worktree.hasChange(word, at),
    }
    for (const { id: call = '', name, input } of requests)
      session.calls[call] = {
        ...session.calls[call],
        requested: at,
        ...(questions.has(name) ? { isQuestion: true } : {}),
        ...changesOfCall(name, input, where),
      }
    takeEdits(at)
    for (const { name, input } of requests) {
      if (name !== 'Skill') continue
      const phase = phaseOfSkill(textOr(input?.skill), textOr(input?.args))
      if (phase) startPhase(phase, at)
    }
    if (stop_reason === 'end_turn') session.last = id
  }

  function readResults(
    entry: Entry,
    results: readonly Block[],
    at: number
  ): void {
    const calls = results.flatMap(({ tool_use_id: id = '', is_error }) => {
      const call = session.calls[id]
      return call ? { ...call, id, hasFailed: is_error === true } : []
    })
    const isTurnedDown = entry.toolDenialKind === 'user-rejected'
    const isDecided =
      isTurnedDown
      || textOr(entry.permissionDecision?.source).startsWith('user')
    let waited = 0
    for (const { requested, started, isQuestion } of calls) {
      if (!isDecided || requested === undefined) continue
      const until =
        isQuestion || (isTurnedDown && started === undefined)
          ? at
          : (started ?? requested)
      waited += Math.max(0, until - Math.max(requested, session.at))
    }
    work(at, waited)
    // One that was denied never ran, unless it was stopped while it did.
    const ran = calls.filter(
      ({ started }) =>
        entry.toolDenialKind === undefined
        || entry.toolDenialKind === 'interrupted'
        || started !== undefined
    )
    for (const call of calls)
      if (!ran.includes(call)) delete session.calls[call.id]
    followCalls(ran, at)
    const agent = launchedAgent(entry.toolUseResult)
    if (agent !== undefined) session.agents[agent] = calls.map(startOf)[0] ?? at
    for (const { id } of calls) delete session.calls[id]
  }

  /** The changes of `files` that a call edited, which ended at `at`. */
  function editedBy(
    call: Call & { hasFailed: boolean },
    files: readonly string[],
    at: number
  ): string[] {
    const { hasFailed, isSure, written } = call
    if (isSure) return hasFailed ? [] : [...files]
    const from = (startOf(call) ?? at) - BEHIND
    const isEdited = (name: string, until: number) =>
      worktree.findEdits(name, from, until).length > 0
    const edited = files.filter((name) => {
      // A later edit hides what was written before it.
      const isHidden = !hasFailed && written?.includes(name)
      return isEdited(name, isHidden ? Number.POSITIVE_INFINITY : at)
    })
    const own = session.change
    // A command needn't name that one.
    const isOwnToo = edited.length > 0 && own !== undefined && isEdited(own, at)
    return isOwnToo ? [...edited, own] : edited
  }

  /**
   * Writes what calls edited that ended at `at`, each in its change's log, and has the session go on to the change that they
   * worked on.
   */
  function followCalls(
    calls: readonly (Call & { hasFailed: boolean })[],
    at: number
  ): void {
    const own = session.change
    const named: string[] = []
    const edited: string[] = []
    const asked: string[] = []
    for (const call of calls) {
      // By when it began, as it may have archived the change.
      const there = (names: string[] = []) =>
        names.filter((name) => worktree.hasChange(name, startOf(call) ?? at))
      named.push(...there(call.names))
      edited.push(...editedBy(call, there(call.files), at))
      if (session.isUnnamed) asked.push(...there(call.asked))
    }
    // What they edited of the change so far comes first.
    takeEdits(at)
    const other = edited.find((name) => name !== own)
    const worked = named[0] ?? other ?? edited[0]
    const change = worked ?? asked[0]
    if (change === undefined) return
    goTo(change, at)
    if (worked !== undefined) addPhase()
    takeEdits(at)
    // One command can archive several changes, or edit them.
    for (const name of new Set([...named, ...edited])) {
      if (!worktree.findEdits(name, 0, at).some(({ what }) => what)) continue
      goTo(name, at)
      takeEdits(at)
    }
    // An edit of its own change next to that of another one leaves it there.
    const isBack = change === other && own !== undefined && edited.includes(own)
    const last = isBack ? own : change
    if (worktree.hasChange(last, at)) goTo(last, at)
  }

  function readPrompt(text: string, at: number, opener: Opener): void {
    // Those of a turn that was cut off, and what a subagent did since the last one.
    takeEdits(at)
    end()
    // The subagents of a session that was closed meanwhile got no notice of their end.
    if (at > session.at + UNDER_WAY) session.agents = {}
    begin(at, opener)
    const phase = phaseOfPrompt(text)
    if (phase) startPhase(phase, at)
  }

  /** Ends the turn at the end of what it did last: a command that ran as a subagent, or whatever the person interrupted. */
  function finish(at: number, isCommand?: boolean): void {
    // Such a command is the turn's one call, and it may have edited something.
    if (isCommand && session.turn)
      session.calls[''] = { requested: session.turn.start }
    work(at)
    takeEdits(at)
    end()
  }

  function readInput(entry: Entry, at: number): void {
    const { isTyped: isCommand } = session
    delete session.isTyped
    if (entry.queueTranscriptOnly) {
      delete session.unseen
      return
    }
    const blocks = blocksOf(entry.message?.content)
    const results = blocks.filter(({ type }) => type === 'tool_result')
    if (results.length > 0) {
      readResults(entry, results, at)
      return
    }
    const text =
      typeof entry.message?.content === 'string'
        ? entry.message.content
        : blocks.map((block) => textOr(block.text)).join('\n')
    if (!entry.isMeta && isTypedCommand(text)) session.isTyped = true
    const isPrompt = Boolean(
      entry.origin || entry.turnOrigin || session.isTyped
    )
    // One from another session or a schedule, too, but in the middle of a turn that is no new one.
    if (isPrompt && !(entry.isMeta && isAtWork(session)))
      readPrompt(
        text,
        at,
        isReport(entry) ? { by: 'job' } : openerOf(text, worktree.isCommand)
      )
    else if (isAtWork(session)) {
      if (text.startsWith('[Request interrupted')) finish(at, isCommand)
    }
    // What starts with a tag comes with a command that Claude Code runs by itself.
    else if (entry.isMeta && !text.startsWith('<')) session.told = at
  }

  /** Has a subagent in the background be done, if `text` is the notice of its end. */
  function endAgent(text: string, at: number): void {
    const agent = endedTask(text)
    if (agent === undefined || !Object.hasOwn(session.agents, agent)) return
    takeEdits(at)
    delete session.agents[agent]
  }

  /** Reads what Claude Code notes of a command that it ran by itself. Only one that runs as a subagent is work. */
  function readNote(note: string, at: number): void {
    delete session.unseen
    const { isTyped: isCommand } = session
    delete session.isTyped
    const agent = launchedByCommand(note)
    if (agent !== undefined) {
      session.agents[agent] = at
      end()
    } else if (isCommand) finish(at, isCommand)
  }

  function read(entry: Entry): void {
    const isOfLast =
      entry.type === 'assistant' && entry.message?.id === session.last
    if (session.last !== undefined && !isOfLast) end()
    const time = Date.parse(textOr(entry.timestamp))
    if (!Number.isFinite(time) || entry.isSidechain) return
    // A prompt that waited for its turn has the time when it was typed.
    const at = Math.max(session.at, time)
    if (entry.type === 'assistant') readAnswer(entry, at)
    else if (entry.type === 'user') readInput(entry, at)
    else if (entry.type === 'call-started') {
      const id = textOr(entry.toolUseId)
      session.calls[id] = { ...session.calls[id], started: time }
    } else if (entry.type === 'queue-operation') {
      if (entry.operation === 'enqueue') endAgent(textOr(entry.content), at)
      else if (entry.operation === 'dequeue') session.unseen = time
    } else if (entry.type === 'system' && entry.subtype === 'local_command')
      readNote(textOr(entry.content), at)
  }

  return { read, takeEdits }
}

/** Whether an input is the report of a subagent that worked in the background. */
const isReport = ({ origin }: Entry): boolean =>
  typeof origin === 'object'
  && origin !== null
  && (origin as { handback?: unknown }).handback === true

/** The id of the subagent that a call's result says it left working in the background. */
function launchedAgent(result: unknown): string | undefined {
  if (typeof result !== 'object' || result === null) return undefined
  const { status, agentId, taskId, resumedAgentId } = result as Record<
    string,
    unknown
  >
  const id =
    status === 'async_launched' || status === 'forked'
      ? (agentId ?? taskId)
      : resumedAgentId
  return typeof id === 'string' ? id : undefined
}

/** Adds an answer's request to the row of its model, effort and speed, if it records its tokens. */
function count(rows: Row[], { effort, message }: Entry): void {
  const { model, usage } = message ?? {}
  if (typeof model !== 'string' || !usage) return
  const isFast = usage.speed === 'fast'
  let row = rows.find(
    (each) =>
      each.model === model
      && each.effort === effort
      && Boolean(each.fast) === isFast
  )
  if (!row) {
    row = {
      model,
      ...(effort === undefined ? {} : { effort }),
      ...(isFast ? { fast: true } : {}),
      req: 0,
      in: 0,
      out: 0,
      think: 0,
      read: 0,
      w5m: 0,
      w1h: 0,
    }
    rows.push(row)
  }
  row.req += 1
  row.in += tokens(usage.input_tokens)
  row.out += tokens(usage.output_tokens)
  row.think += tokens(usage.output_tokens_details?.thinking_tokens)
  row.read += tokens(usage.cache_read_input_tokens)
  row.w5m += tokens(usage.cache_creation?.ephemeral_5m_input_tokens)
  row.w1h += tokens(usage.cache_creation?.ephemeral_1h_input_tokens)
}

const tokens = (value: unknown): number =>
  typeof value === 'number' && value > 0 ? value : 0

/** The row as a line has it. */
function withoutZeros(row: Row): TimingUse {
  const kept = Object.entries(row).filter(
    ([name, value]) =>
      value !== 0 || !(counts as readonly string[]).includes(name)
  )
  return Object.fromEntries(kept) as TimingUse
}

const blocksOf = (content: unknown): Block[] =>
  Array.isArray(content)
    ? content.filter((block) => typeof block === 'object' && block !== null)
    : []
