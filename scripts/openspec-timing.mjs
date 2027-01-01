// Reports the agent's time and usage on OpenSpec changes from the timing.jsonl logs that the hook in
// claude-plugin/hooks/openspec-timing.mjs and the plugin itself (src/session-timing/) write. For each change: its busy time, the working time its lines
// record (a line that records none counts by the clock: the time since its session's previous line, and
// the report says how many it counted so), its requests and output tokens by model and effort, and its
// wall-clock time by phase, and within a phase the busy time up to each artifact written (outside apply
// and verify) or each task ticked. Ticks are the only task boundaries: tasks ticked in one edit share the
// time. Each of these also gets a cost, the price of its lines' tokens by the table in src/shared/openspec/rates.ts:
// nothing where the table can't price a request.
//
// With --compare, it compares the plugin with the hook. Of a turn that the hook logs, the plugin writes its own lines to
// openspec/.local/timing/plugin/<change>.jsonl. For each change with such a file, from its first line on: the busy
// time, cost and ticks of the turns that are in both files, and the ticks and turns that are in one alone. A turn that
// is in timing.jsonl alone was missed by the plugin, or by the hook, as the plugin then logs it in there.
// Usage: pnpm run timing [--compare] [<part of a change's name>]
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { costOf } from '../src/shared/openspec/rates.ts'
import {
  formatDuration as duration,
  logCost,
  readTimingLog,
  timingBreakdown,
  workingTimes,
} from '../src/shared/openspec/timing.ts'

const changesDir = join(process.cwd(), 'openspec', 'changes')
const pluginDir = join(process.cwd(), 'openspec', '.local', 'timing', 'plugin')
// How far apart two logs can have one moment of a turn, in milliseconds.
const LEEWAY = 2000
const args = process.argv.slice(2)
const isComparing = args.includes('--compare')
const filter = args.find((arg) => arg !== '--compare')
const logged = [
  ...folders(changesDir).filter((name) => name !== 'archive'),
  ...folders(join(changesDir, 'archive')).map((name) => `archive/${name}`),
].filter((name) => existsSync(join(changesDir, name, 'timing.jsonl')))
const names = (isComparing ? compared() : logged).filter(
  (name) => !filter || name.includes(filter)
)

if (names.length === 0) {
  const matching = filter ? ` for a change matching "${filter}"` : ''
  process.stdout.write(
    isComparing
      ? `Nothing to compare${matching} in ${pluginDir}\n`
      : `No timing.jsonl${matching} in ${changesDir}\n`
  )
}
process.stdout.write(names.map(isComparing ? compare : report).join('\n'))

function report(name) {
  const events = readTimingLog(
    readFileSync(join(changesDir, name, 'timing.jsonl'), 'utf8')
  )
  // The split by phase and item, with each part's usage and cost, is timingBreakdown(), which the panel's
  // Time view shares.
  const breakdown = timingBreakdown(events, costOf)
  const first = events[0].at
  const last = events.at(-1).at
  const titles = taskTitles(join(changesDir, name, 'tasks.md'))
  const sessions = new Set(events.map((event) => event.s)).size
  const byClock = events.filter((event) => event.ms === undefined).length
  // The cost column shows only for a change with a request the table can price.
  const priced = breakdown.anyPriced
  const cost = (part) => (priced ? dollars(part.cost) : '')
  // An item's row has no wall time: its cost goes under the phases'.
  const itemRow = ({ label, busy, spent = '' }) =>
    `      ${label.padEnd(48)}${busy.padStart(9)}${spent ? spent.padStart(20) : ''}`
  const lines = [
    name,
    `  ${sessions} session${sessions === 1 ? '' : 's'} · busy ${duration(breakdown.ms)} · ${time(first)} → ${time(last)} (${duration(last - first)} wall)`,
    ...breakdown.use.map((row) => `  ${usage(row)}`),
    ...(byClock > 0
      ? [
          `  ${byClock} of ${events.length} lines record no amounts: counted by the clock, with no usage`,
        ]
      : []),
    `  ${'phase'.padEnd(52)}${'busy'.padStart(9)}${'wall'.padStart(10)}${priced ? 'cost'.padStart(10) : ''}`,
  ]
  for (const phase of breakdown.phases) {
    const spent = cost(phase)
    lines.push(
      `  ${(phase.phase ?? '(no phase)').padEnd(52)}${duration(phase.ms).padStart(9)}${duration(phase.wallMs).padStart(10)}${spent ? spent.padStart(10) : ''}`
    )
    for (const item of phase.items) {
      const label =
        item.kind === 'task'
          ? `${item.id} ${titles.get(item.id) ?? ''}`.trim()
          : item.kind === 'artifact'
            ? `${item.file} (${item.op})`
            : 'after the last of these'
      const shown = label.length > 48 ? `${label.slice(0, 47)}…` : label
      // Tasks ticked in one edit share the time and the usage: the first of them shows both.
      lines.push(
        item.kind === 'task' && item.with
          ? itemRow({ label: shown, busy: `with ${item.with}` })
          : itemRow({
              label: shown,
              busy: duration(item.ms),
              spent: cost(item),
            })
      )
    }
  }
  return `${lines.join('\n')}\n`
}

/** The changes with a file of the plugin's own, by name. */
function compared() {
  if (!existsSync(pluginDir)) return []
  return readdirSync(pluginDir)
    .filter((file) => file.endsWith('.jsonl'))
    .map((file) => file.slice(0, -'.jsonl'.length))
    .sort()
}

function compare(change) {
  // The change itself, or else the last archived one of its name.
  const folder =
    logged.find((name) => name === change)
    ?? logged.findLast(
      (name) => name.replace(/^archive\/(\d{4}-\d\d-\d\d-)?/, '') === change
    )
  const own = turnsOf(join(pluginDir, `${change}.jsonl`))
  const start = Math.min(...own.map((turn) => turn.start))
  const log = (
    folder ? turnsOf(join(changesDir, folder, 'timing.jsonl')) : []
  ).filter((turn) => turn.start >= start - LEEWAY)
  const a = totals(log.filter((turn) => isIn(own, turn)))
  const b = totals(own.filter((turn) => isIn(log, turn)))
  const row = (label, [first, second], more = '') =>
    `  ${label.padEnd(32)}${first.padStart(14)}${second.padStart(12)}${more.padStart(9)}`.trimEnd()
  const lines = [
    `${change}, from ${time(start)} on: ${turnCount(b.turns)} in both`,
    row('', ['timing.jsonl', 'plugin']),
    row('busy', [a.ms, b.ms].map(duration), difference(a.ms, b.ms)),
    row('cost', [a.cost, b.cost].map(dollars), difference(a.cost, b.cost)),
    row('ticks', [`${a.ticks.length}`, `${b.ticks.length}`]),
  ]
  for (const [file, ticks] of [
    ['timing.jsonl', without(a.ticks, b.ticks)],
    ["the plugin's", without(b.ticks, a.ticks)],
  ])
    if (ticks.length > 0) lines.push(`  only in ${file}: ${ticks.join(', ')}`)
  for (const [file, turns] of [
    ['timing.jsonl', log.length - a.turns],
    ["the plugin's", own.length - b.turns],
  ])
    if (turns > 0) lines.push(`  ${turnCount(turns)} in ${file} alone`)
  return `${lines.join('\n')}\n`
}

/** The turns of a log, each from a prompt of its session up to the next one, with the working time of each line. */
function turnsOf(path) {
  const events = readTimingLog(readFileSync(path, 'utf8'))
  const times = workingTimes(events)
  const turns = []
  const last = new Map()
  for (const [index, event] of events.entries()) {
    if (event.e === 'prompt' || !last.has(event.s)) {
      last.set(event.s, { s: event.s, start: event.at, events: [] })
      turns.push(last.get(event.s))
    }
    const turn = last.get(event.s)
    turn.end = event.at
    turn.events.push({ ...event, ms: times[index] })
  }
  return turns
}

/** Whether a log has a turn too: its session was at work there at the same time. */
function isIn(turns, { s, start, end }) {
  return turns.some(
    (turn) =>
      turn.s === s && turn.start <= end + LEEWAY && start <= turn.end + LEEWAY
  )
}

/** What some turns add up to. */
function totals(turns) {
  const events = turns.flatMap((turn) => turn.events)
  return {
    turns: turns.length,
    ms: events.reduce((sum, { ms }) => sum + ms, 0),
    cost: logCost(events, costOf),
    ticks: events
      .filter(({ e }) => e === 'task')
      .map(({ id, done }) => `${id} ${done ? 'ticked' : 'unticked'}`),
  }
}

function turnCount(count) {
  return `${count} turn${count === 1 ? '' : 's'}`
}

/** What `list` has more often than `other`. */
function without(list, other) {
  const rest = [...other]
  return list.filter((each) => {
    const index = rest.indexOf(each)
    if (index >= 0) rest.splice(index, 1)
    return index < 0
  })
}

/** How much more `b` is than `a`, as "+1.5%". */
function difference(a, b) {
  if (!a || b === undefined) return ''
  const percent = Math.round((1000 * (b - a)) / a) / 10
  return `${percent > 0 ? '+' : ''}${percent}%`
}

/** A change's usage on one model at one effort: "claude-opus-5-5 high · 137 requests · … · ~$9.43". */
function usage(row) {
  const thinking =
    row.think > 0
      ? ` (${Math.round((100 * row.think) / row.out)}% thinking)`
      : ''
  return [
    [row.model, row.effort, row.fast ? 'fast' : ''].filter(Boolean).join(' '),
    `${number(row.req)} request${row.req === 1 ? '' : 's'}`,
    `${number(row.out)} output tokens${thinking}`,
    dollars(costOf([row])),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** A cost as the report writes it, "~$9.43": nothing for a cost the table couldn't work out. */
function dollars(cost) {
  return cost === undefined ? '' : `~$${cost.toFixed(2)}`
}

function number(count) {
  return count.toLocaleString('en-US')
}

function taskTitles(path) {
  const text = existsSync(path) ? readFileSync(path, 'utf8') : ''
  return new Map(
    [...text.matchAll(/^\s*- \[[ xX]\] (\d+(?:\.\d+)*)\s+(.*)$/gm)].map(
      (match) => [match[1], match[2]]
    )
  )
}

function folders(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
}

function time(ms) {
  return new Date(ms).toLocaleString('sv-SE').slice(0, 16)
}
