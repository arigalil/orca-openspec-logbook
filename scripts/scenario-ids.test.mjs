// Tests for the scenario IDs that openspec/config.yaml asks for, as in `#### Scenario: [PAGE-003] …`. To
// OpenSpec an ID is only a part of the title, so it accepts the same one from two branches, and none at all.
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const specs = 'openspec/specs/*/spec.md'
const archived = 'openspec/changes/archive/*/specs/*/spec.md'
const scenario = /^#### Scenario: *\[([A-Z][A-Z0-9]*-\d+)\].*$/gm

/** Each match of `pattern` in the files of `glob`: its text, the ID in it and its file. */
const find = (glob, pattern) =>
  globSync(glob, { cwd: root }).flatMap((file) =>
    [...readFileSync(`${root}${file}`, 'utf8').matchAll(pattern)].map(
      ([text, id]) => ({ text, id, file })
    )
  )
const lines = (found) => found.map(({ text, file }) => `${file}: ${text}`)

const current = find(specs, scenario)

test('finds the main specs and the archived ones', () => {
  assert.notEqual(globSync(specs, { cwd: root }).length, 0)
  assert.notEqual(globSync(archived, { cwd: root }).length, 0)
})

test('has an ID with the prefix of its capability on each scenario of the main specs and the archive', () => {
  const prefixes = new Map(
    find('openspec/ids.yaml', /^([a-z-]+): *[A-Z][A-Z0-9]*$/gm).map(
      ({ text, id }) => [id, text.split(/: */)[1]]
    )
  )
  const hasId = ({ text, file }) =>
    new RegExp(
      `^#### Scenario: \\[${prefixes.get(basename(dirname(file)))}-\\d{3,}\\] \\S`
    ).test(text)
  const all = find(`{${specs},${archived}}`, /^#### Scenario:(.*)$/gm)
  assert.deepEqual(lines(all.filter((found) => !hasId(found))), [])
})

test('has one title for each scenario ID, in the main specs and all changes', () => {
  // A title never changes, so a second one means an ID used again, perhaps one that only the archive still has.
  const all = find('openspec/{specs,changes/**/specs}/*/spec.md', scenario)
  const byId = Object.values(Object.groupBy(all, ({ id }) => id))
  const clashes = byId.filter(
    (uses) => new Set(uses.map(({ text }) => text)).size > 1
  )
  assert.deepEqual(lines(clashes.flat()), [])
})

test('has each scenario ID on one scenario, in the main specs and the active changes', () => {
  // A MODIFIED requirement repeats the scenarios that its main spec has, so only a change's new ones count.
  const titles = new Set(current.map(({ text }) => text))
  const added = find('openspec/changes/*/specs/*/spec.md', scenario).filter(
    ({ text }) => !titles.has(text)
  )
  const byId = Object.values(
    Object.groupBy([...current, ...added], ({ id }) => id)
  )
  assert.deepEqual(lines(byId.filter((uses) => uses.length > 1).flat()), [])
})

test('has a test that names each scenario ID of the main specs', () => {
  // A `test.todo` is enough here: it stands for a scenario that only a person can check by eye.
  const named = find(
    '{src,scripts,claude-plugin}/**/*.test.{ts,tsx,mjs}',
    /\[([A-Z][A-Z0-9]*-\d+)\]/g
  )
  const tested = new Set(named.map(({ id }) => id))
  assert.deepEqual(lines(current.filter(({ id }) => !tested.has(id))), [])
})
