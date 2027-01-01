// Entries of a Claude Code session's file, made up for the tests. They have the form of the real ones in 2.1.358, with what
// src/session-timing/ reads of them. Every time is in minutes from `sessionStart`.
import { appendFile, mkdir, readFile } from 'node:fs/promises'
import type { Entry } from '../session-timing'

/** A time of the made-up sessions, in milliseconds: 9:00 UTC, so no zone moves the hours after it to another day. */
export const sessionStart = Date.UTC(2026, 11, 14, 9)

/** The time that many minutes after `sessionStart`, in milliseconds. */
export const minute = (minutes: number): number =>
  sessionStart + minutes * 60_000

/** The tokens of each made-up answer. */
export const answerTokens = {
  in: 10,
  out: 200,
  think: 50,
  read: 5000,
  w1h: 300,
}

let made = 0
/** An id that no other entry has. */
const newId = (kind: string): string => {
  made += 1
  return `${kind}_${made}`
}

const entry = (
  at: number,
  type: string,
  more: Record<string, unknown>
): Entry => ({ type, timestamp: new Date(minute(at)).toISOString(), ...more })

const input = (
  at: number,
  content: unknown,
  more: Record<string, unknown> = {}
): Entry =>
  entry(at, 'user', {
    isSidechain: false,
    message: { role: 'user', content },
    ...more,
  })

/** A prompt that the person typed in a terminal. */
export const typed = (at: number, text: string): Entry[] => [
  input(at, text, { origin: { kind: 'human' }, turnOrigin: 'human' }),
]

/** A command that Claude Code records as one, with what the person typed after its name. */
export const command = (at: number, name: string, args = ''): Entry[] =>
  typed(
    at,
    `<command-message>${name}</command-message>\n<command-name>/${name}</command-name>\n<command-args>${args}</command-args>`
  )

/** What Claude Code notes of a command that it ran by itself. */
const outputOf = (at: number, output: string, more = ''): Entry =>
  entry(at, 'system', {
    subtype: 'local_command',
    content: `<local-command-stdout>${output}</local-command-stdout>${more}`,
  })

/** A command that the person typed and that works as a subagent in the background from there on, by that one's id. */
export const launches = (
  at: number,
  name: string,
  agentId: string
): Entry[] => {
  const launch = { agentId, skillName: name, description: `/${name}` }
  return [
    ...typed(at, `/${name}`),
    outputOf(
      at,
      `Running in the background as @${name}`,
      `\n<forked-skill-launch>${JSON.stringify(launch)}</forked-skill-launch>`
    ),
  ]
}

/**
 * A command that ran as a subagent in Orca's own chat, from when the person sent it to its answer. Unlike a prompt, it names
 * no origin, and its entries come all at once when it is done.
 */
export const ranAsSubagent = (
  from: number,
  to: number,
  text: string
): Entry[] => [
  ...meta(to, '<local-command-caveat>It ran by itself.</local-command-caveat>'),
  input(from, text),
  outputOf(to, 'It is done.'),
]

/** A command that Claude Code itself answers, without the agent. */
export const answersItself = (at: number, name: string): Entry[] => [
  ...meta(at, '<local-command-caveat>It ran by itself.</local-command-caveat>'),
  input(
    at,
    `<command-name>/${name}</command-name>\n<command-message>${name}</command-message>\n<command-args></command-args>`
  ),
  outputOf(at, 'All is well.'),
]

/** The note that a prompt left the queue for a turn of its own. */
export const leavesQueue = (at: number): Entry[] => [
  entry(at, 'queue-operation', { operation: 'dequeue' }),
]

/** A prompt that the person sent in Orca's own chat. */
export const sent = (at: number, text: string): Entry[] => [
  input(at, [{ type: 'text', text }], { turnOrigin: 'sdk' }),
]

/** The notice of a background task that ended. */
const noticeOf = (task: string): string =>
  `<task-notification>\n<task-id>${task}</task-id>\n<status>completed</status>\n<summary>It is done</summary>\n</task-notification>`

/** A background task's end, as Claude Code notes it at once, whether or not a turn is under way. */
export const taskEnds = (at: number, task: string): Entry[] => [
  entry(at, 'queue-operation', {
    operation: 'enqueue',
    content: noticeOf(task),
  }),
]

/** The turn that Claude Code starts for a background task that ended. */
export const taskPrompt = (at: number, task: string): Entry[] => [
  input(at, noticeOf(task), {
    origin: { kind: 'task-notification' },
    turnOrigin: 'task_notification',
  }),
]

/** The notice of a background task's end where Claude Code only notes it, as the report of a subagent already told of it. */
export const taskNoted = (at: number, task: string): Entry[] => [
  ...leavesQueue(at),
  input(at, noticeOf(task), {
    origin: { kind: 'task-notification' },
    queueTranscriptOnly: true,
  }),
]

/** The turn that Claude Code starts with the report of a subagent that worked in the background. */
export const handBack = (at: number, agent: string): Entry[] => [
  input(
    at,
    `Another Claude session sent a message:\n<agent-message from="${agent}">\n[Subagent hand-back] It is done.\n</agent-message>`,
    {
      isMeta: true,
      origin: { kind: 'peer', from: agent, handback: true },
      turnOrigin: 'peer',
    }
  ),
]

/** A word of Claude Code's own to the agent, in the place of the person's. */
export const meta = (
  at: number,
  text: string,
  more: Record<string, unknown> = {}
): Entry[] => [input(at, text, { isMeta: true, ...more })]

/** An answer: one request, with an entry for each part of it. */
export function answer(
  at: number,
  parts: readonly Record<string, unknown>[],
  more: { stop_reason?: string; model?: string; effort?: string } = {}
): Entry[] {
  const { effort = 'high', ...message } = more
  const id = newId('msg')
  return parts.map((part) =>
    entry(at, 'assistant', {
      isSidechain: false,
      effort,
      message: {
        id,
        role: 'assistant',
        model: 'claude-opus-5-6',
        stop_reason: 'tool_use',
        content: [part],
        usage: {
          input_tokens: answerTokens.in,
          output_tokens: answerTokens.out,
          output_tokens_details: { thinking_tokens: answerTokens.think },
          cache_read_input_tokens: answerTokens.read,
          cache_creation: {
            ephemeral_5m_input_tokens: 0,
            ephemeral_1h_input_tokens: answerTokens.w1h,
          },
          speed: 'standard',
        },
        ...message,
      },
    })
  )
}

const thought = { type: 'thinking', thinking: 'Let me see.' }

/** An entry that the agent's answer to the person ends with, and one of those that Claude Code writes after it. */
export const ends = (at: number, text = 'Done.'): Entry[] => [
  ...answer(at, [thought, { type: 'text', text }], { stop_reason: 'end_turn' }),
  { type: 'last-prompt' },
]

/** A call: unless it says otherwise, it began at once and ran in the conversation itself. */
type Call = {
  name: string
  input: Record<string, unknown>
  /** When the person approved it, after it had asked them. */
  approved?: number
  /** What its result holds beside its text. */
  result?: unknown
  /** It ran, but to no good, as an edit whose text to replace isn't there. */
  hasFailed?: boolean
}

/** A call, from the answer that asks for it to its result. */
export function runs(
  from: number,
  to: number,
  {
    name,
    input,
    approved,
    result = { stdout: '', stderr: '' },
    hasFailed = false,
  }: Call
): Entry[] {
  const id = newId('toolu')
  return [
    ...answer(from, [thought, { type: 'tool_use', id, name, input }]),
    started(approved ?? from, id),
    resultOf(to, id, {
      permissionDecision: {
        decision: 'accept',
        source: approved === undefined ? 'config' : 'user_temporary',
      },
      toolUseResult: result,
      ...(hasFailed ? { is_error: true } : {}),
    }),
  ]
}

/** A question to the person, from when it was asked to their answer. */
export function asks(from: number, to: number): Entry[] {
  const id = newId('toolu')
  const question = { questions: [{ question: 'Which one?' }] }
  return [
    ...answer(from, [
      { type: 'tool_use', id, name: 'AskUserQuestion', input: question },
    ]),
    resultOf(to, id, {
      permissionDecision: { decision: 'accept', source: 'user_temporary' },
    }),
  ]
}

/**
 * A call that the person turned down at `to`, after it had asked them, or that was refused for another `reason`. One with
 * an `approved` began to run then, and was stopped.
 */
export function turnedDown(
  from: number,
  to: number,
  {
    name,
    input,
    approved,
    reason = 'user-rejected',
  }: Call & {
    reason?: string
  }
): Entry[] {
  const id = newId('toolu')
  return [
    ...answer(from, [{ type: 'tool_use', id, name, input }]),
    ...(approved === undefined ? [] : [started(approved, id)]),
    resultOf(to, id, {
      toolDenialKind: reason,
      toolUseResult: 'User rejected tool use',
    }),
  ]
}

/** A command of the agent's (see `runs`). */
export const bash = (from: number, to: number, command: string): Entry[] =>
  runs(from, to, { name: 'Bash', input: { command } })

/** The entries as a session has them while it is in that folder: those of its conversation say so. */
export const inFolder = (cwd: string, entries: readonly Entry[]): Entry[] =>
  entries.map((each) =>
    /^(?:user|assistant|system)$/.test(each.type ?? '')
      ? { ...each, cwd }
      : each
  )

/** The note that a call began to run. */
export const started = (at: number, toolUseId: string): Entry =>
  entry(at, 'call-started', { toolUseId })

/** A call's result. */
export const resultOf = (
  at: number,
  tool_use_id: string,
  { is_error, ...more }: Record<string, unknown> = {}
): Entry =>
  input(
    at,
    [{ type: 'tool_result', tool_use_id, content: 'Done.', is_error }],
    more
  )

/** Where Claude Code keeps the file of a session of a worktree, in its folder `projects`. */
export const sessionFile = (
  projects: string,
  worktree: string,
  session: string
): string =>
  `${projects}/${worktree.replace(/[^A-Za-z0-9]/g, '-')}/${session}.jsonl`

/** Adds entries to a session's file, which it makes if there is none. */
export async function writeEntries(
  path: string,
  ...entries: Entry[][]
): Promise<void> {
  await mkdir(path.slice(0, path.lastIndexOf('/')), { recursive: true })
  const lines = entries.flat().map((each) => `${JSON.stringify(each)}\n`)
  await appendFile(path, lines.join(''))
}

/** The lines of a change's log, as "a1 task 1.1 +4": the session, what happened and the minutes of work. None without a log. */
export async function logLines(path: string): Promise<string[]> {
  const text = await readFile(path, 'utf8').catch(() => '')
  return text
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => JSON.parse(line))
    .map(({ s, e, id, file, phase, ms }) =>
      [s.slice(0, 2), e, id ?? file ?? phase, `+${ms / 60_000}`]
        .filter((word) => word !== undefined)
        .join(' ')
    )
}

/** The mark of a turn that the person interrupted. */
export const interrupted = (at: number): Entry[] => [
  input(at, [{ type: 'text', text: '[Request interrupted by user]' }]),
]
