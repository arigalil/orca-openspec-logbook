// The names in what a session's file has of prompts and calls: of the command that started a turn, of an OpenSpec phase
// and of changes. They are all that the reader keeps of such a text (see session.ts).
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

/** What began a turn, as its prompt's line has it: a command, a background job that ended, or neither. */
export type Opener = { skill?: string; by?: 'job' }

/** The phase that each of OpenSpec's skills starts. */
const phases: ReadonlyMap<string, string> = new Map([
  ['openspec-explore', 'explore'],
  ['openspec-propose', 'propose'],
  ['openspec-new-change', 'propose'],
  ['openspec-continue-change', 'propose'],
  ['openspec-ff-change', 'propose'],
  ['openspec-update-change', 'propose'],
  ['openspec-apply-change', 'apply'],
  ['openspec-verify-change', 'verify'],
  ['openspec-sync-specs', 'archive'],
  ['openspec-archive-change', 'archive'],
  ['openspec-bulk-archive-change', 'archive'],
])

/** Those that make a change: what they are for isn't there yet. */
const makers: ReadonlySet<string> = new Set([
  'openspec-propose',
  'openspec-new-change',
  'openspec-ff-change',
])

/** The start of a phase: its skill, and the names in what was given to it that may be a change's, the likeliest first. */
export type PhaseStart = {
  phase: string
  skill: string
  /** Whether it makes a change, and whether it is for one that is there, named or not. An exploration is neither. */
  isMaking: boolean
  isForExisting: boolean
  names: string[]
}

/** How a prompt starts that is a command: as Claude Code records most of them, and as the person typed it. */
const RECORDED =
  /^\s*(?:<command-message>[^<]*<\/command-message>\s*)?<command-name>\/?([^\s<]+)<\/command-name>(?:\s*<command-args>([\s\S]*?)<\/command-args>)?/
const TYPED = /^\s*\/([^\s/<]+)(?!\S)([\s\S]*)/

/**
 * How the notice of a background task that ended starts, with the task's id. Only an end has a status, ahead of the
 * summary, and what follows the summary may quote anything.
 */
const ENDED =
  /^\s*<task-notification>\s*(?:<task-id>([^<]*)<\/task-id>)?(?:(?!<summary>)[\s\S])*<status>(?:completed|failed|killed|stopped)<\/status>/

/** What Claude Code notes of a command that works as a subagent in the background from there on, with that one's id. */
const LAUNCHED = /<forked-skill-launch>[^<]*"agentId":"([^"<]+)"/

/** Commands of Claude Code's own that have the name of something at the root of some machines, as Linux has /run. */
const bundled: ReadonlySet<string> = new Set(['run', 'init'])

/** What a turn began with, by its prompt's text (see `Opener`). `isCommand` tells a command from other text after a "/". */
export function openerOf(
  text: string,
  isCommand: (name: string) => boolean
): Opener {
  if (ENDED.test(text)) return { by: 'job' }
  const recorded = RECORDED.exec(text)?.[1]
  if (recorded) return { skill: recorded }
  const typed = TYPED.exec(text)?.[1]
  return typed && isCommand(typed) ? { skill: typed } : {}
}

/**
 * Whether a prompt that starts with "/" and `name`, typed in the worktree at `root`, is a command. Claude Code takes it as
 * text unless there is one of that name. One that could also be text, as "/tmp" and "/index.html" could, counts only
 * where Claude Code, the project or the person has such a command or skill. One of a plugin isn't looked for.
 */
export function isCommandIn(root: string, name: string): boolean {
  if (/^[\w:-]+$/.test(name) && !existsSync(`/${name}`)) return true
  return (
    bundled.has(name)
    || [root, homedir()].some(
      (home) =>
        existsSync(join(home, '.claude', 'commands', `${name}.md`))
        || existsSync(join(home, '.claude', 'skills', name, 'SKILL.md'))
    )
  )
}

/** The id of the background task whose end `text` tells of, or `undefined` for any other text. */
export function endedTask(text: string): string | undefined {
  return ENDED.exec(text)?.[1]
}

/**
 * Whether a prompt is a command as the person typed it. Claude Code records others in a form of its own, so if this one's
 * answer comes right after it, it ran as a subagent.
 */
export const isTypedCommand = (text: string): boolean => TYPED.test(text)

/** The id of the subagent that a command goes on as in the background, by what Claude Code notes of the command. */
export function launchedByCommand(note: string): string | undefined {
  return LAUNCHED.exec(note)?.[1]
}

/** The phase that a prompt starts, if it is one of OpenSpec's skills. */
export function phaseOfPrompt(text: string): PhaseStart | undefined {
  const [, skill, args] = RECORDED.exec(text) ?? TYPED.exec(text) ?? []
  return skill === undefined ? undefined : phaseOfSkill(skill, args)
}

/**
 * The phase that a skill starts, if it is one of OpenSpec's, with the names in its arguments: the first word, and any
 * other with a dash. For a skill that makes a change only the first counts, as an idea may well name another one.
 */
export function phaseOfSkill(name: string, args = ''): PhaseStart | undefined {
  // A skill's name can come after a plugin's.
  const skill = name.split(':').at(-1) ?? ''
  const phase = phases.get(skill)
  if (phase === undefined) return undefined
  const isMaking = makers.has(skill)
  const first = /^\s*["']?([a-z0-9][a-z0-9-]*)/.exec(args)?.[1]
  const others = isMaking ? [] : (args.match(/[a-z0-9]+(?:-[a-z0-9]+)+/g) ?? [])
  return {
    phase,
    skill,
    isMaking,
    isForExisting: !isMaking && phase !== 'explore',
    names: first === undefined ? others : [first, ...others],
  }
}

/** A change's name in a command, after what names it there. */
const NAME = `["']?([a-z0-9][a-z0-9-]*)`
/** What parts two words of one command, which can go on on the next line, and what parts an option and its value. */
const GAP = String.raw`(?:\\\n|[^\S\n])+`
const IS = `(?:=|${GAP})`
/** What may stand between the words that count: anything but the command's end. */
const WITHIN = String.raw`(?:\\\n|[^\n;&|])*?`
/** The options that may come before a name, some with a value of their own. */
const WITH_VALUE = '--(?:description|goal|preset|schema|store)'
const VALUE = String.raw`(?:"[^"]*"|'[^']*'|[^\s"'])+`
const OPTIONS = String.raw`(?:${WITH_VALUE}${IS}${VALUE}${GAP}|(?!${WITH_VALUE}\b)-[\w-]+${GAP})*`
const OPENSPEC = String.raw`\bopenspec(?:@[\w.^~-]+)?${GAP}`
/** The folder of a change, by its path from the project's or from `openspec`, and no file of such a name. */
const FOLDER = /(?<![\w-])changes\/([a-z0-9][a-z0-9-]*)(?![\w-]|\.\w)/g
/** The folder of all changes, as in a `cd` to it, and a name that can be a folder's in there. */
const ALL = /\bopenspec\/changes\/?(?![\w./$*{-])/
const AMONG_ALL = /(?<=^|[\s"'=(])(?:\.\/)?([a-z0-9][a-z0-9-]*)/g
/** A command of OpenSpec's that works on a change. */
const WORKS_ON = new RegExp(
  String.raw`${OPENSPEC}(?:instructions\b${WITHIN}--change${IS}|(?:new${GAP}change|archive)${GAP}${OPTIONS})${NAME}`,
  'g'
)
/** Any command of OpenSpec's about a change. */
const ASKS_ABOUT = new RegExp(`${OPENSPEC}${WITHIN}--change${IS}${NAME}`, 'g')
/** A command that writes files, by its words: where it only puts something into one, as with ">", into one of a change. */
const WRITES =
  /\bsed\s+-i|\bperl\s+-\w*i|\bmv\s|\bopen\([^)]*,\s*(?:mode=)?['"][wa]|\bwrite_text\(|\bwriteFile|\bappendFile|(?:>|\btee\s+(?:-a\s+)?)\s*["']?[^\s"'|;&]*\bchanges\//
/** A command that brings files with Git. */
const BRINGS =
  /\bgit\b[^\n;&|]*?\s(?:merge|pull|checkout|switch|rebase|reset|restore|stash|cherry-pick|revert|am|apply)\b|\bgh\s+pr\s+(?:checkout|merge)\b/
/** A heredoc, whose text runs up to a line with the word that it starts with. */
const HEREDOC =
  /(?<!<)<<-?\s*["'\\]?([\w-]+)["']?([^\n]*)\n(?:[\s\S]*?\n)?[ \t]*\1(?![\w-])/g
/**
 * Another part of a command that may be text: something quoted, or a comment. What `-c` hands to a shell is none, nor is a
 * character after a backslash.
 */
const TEXT =
  /\\[\s\S]|(?<=\s-\w*c\s+)(?:"(?:[^"\\]|\\[\s\S])*"|'[^']*')|("(?:[^"\\]|\\[\s\S])*"|'[^']*')|(?<!\S)(#)[^\n]*/g

/** The changes that a call names. In each list, the one named last comes first. */
export type Named = {
  /** It names them to OpenSpec, to work on them. */
  names?: string[]
  /** It only asks OpenSpec about them. */
  asked?: string[]
  /** It may change a file of theirs, as it names their folder or runs in there. */
  files?: string[]
  /** Whether it does: a tool that writes a file, unless it fails, and a command that writes files, as far as its words tell. */
  writes?: 'surely' | 'likely'
}

/** Where a call runs: the folder that its session is in, the paths of the worktree, and which changes that has. */
export type Where = {
  cwd: string
  roots: readonly string[]
  isChange: (name: string) => boolean
}

/** The changes that a call names (see `Named`). */
export function changesOfCall(
  tool: unknown,
  input: unknown,
  where: Where
): Named {
  const { file_path, command } = (input ?? {}) as Record<string, unknown>
  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') {
    const path = slashed(textOr(file_path))
    const change = changeAt(path, where.roots)
    // A path that isn't in the worktree as it is written may still lead there, by a link.
    return change === undefined
      ? { files: namesBy(FOLDER, path) }
      : { files: [change], writes: 'surely' }
  }
  if (tool !== 'Bash') return {}
  const text = textOr(command)
  const bare = withoutTexts(text)
  const isWriting = WRITES.test(text)
  return {
    names: namesBy(WORKS_ON, bare),
    asked: namesBy(ASKS_ABOUT, bare),
    // What Git brought isn't the command's own.
    files: BRINGS.test(text) && !isWriting ? [] : filesOf(text, where),
    ...(isWriting ? { writes: 'likely' } : {}),
  }
}

/** The changes that a command may change a file of (see `Named`). */
function filesOf(text: string, { cwd, roots, isChange }: Where): string[] {
  const folder = `${slashed(cwd)}/`
  const isAmongAll = folder.endsWith('/openspec/changes/') || ALL.test(text)
  const own = changeAt(folder, roots)
  return [
    ...namesBy(FOLDER, text),
    // Any other word could stand there as well, and none of those is to be kept.
    ...(isAmongAll ? namesBy(AMONG_ALL, text).filter(isChange) : []),
    ...(own === undefined ? [] : [own]),
  ]
}

const slashed = (path: string): string => path.replaceAll('\\', '/')

/** The change in whose folder a path is, if that is in the worktree with these `roots`. */
function changeAt(path: string, roots: readonly string[]): string | undefined {
  const folder = roots
    .map((root) => `${slashed(root)}/openspec/changes/`)
    .find((each) => path.startsWith(each))
  return folder === undefined
    ? undefined
    : /^([a-z0-9][a-z0-9-]*)\//.exec(path.slice(folder.length))?.[1]
}

/**
 * A command without the texts in it, such as a commit's message. A name or a path in quotes is none, nor is something
 * quoted with a command in it, which may take its own text from a heredoc.
 */
function withoutTexts(command: string): string {
  return command
    .replace(HEREDOC, (_all, _word, rest: string) => `${rest}\n`)
    .replace(TEXT, (all, quoted?: string, comment?: string) => {
      if (comment !== undefined) return ''
      const isText = quoted && /\s/.test(quoted) && !/\$\(|`/.test(quoted)
      return isText ? '""' : all
    })
}

/** What an entry has in a place where a text should be: '' for anything else. */
export const textOr = (value: unknown): string =>
  typeof value === 'string' ? value : ''

/** The names that `pattern` finds in `text`, each once, the last one first. */
function namesBy(pattern: RegExp, text: string): string[] {
  const names = [...text.matchAll(pattern)].map((match) => match[1])
  return [...new Set(names.reverse())]
}
