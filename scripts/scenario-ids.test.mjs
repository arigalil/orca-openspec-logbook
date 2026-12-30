// Tests for the scenario IDs that openspec/config.yaml asks for, 22 random letters and digits each, as in
// `#### Scenario: [<id>] …`. To OpenSpec an ID is only a part of the title, so it accepts the same one twice, and none
// at all.
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const specs = 'openspec/specs/*/spec.md'
const archived = 'openspec/changes/archive/*/specs/*/spec.md'
const scenario = /^#### Scenario: *\[([0-9A-Za-z]{22})\].*$/gm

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

test('has an ID on each scenario of the main specs and the archive', () => {
  const all = find(`{${specs},${archived}}`, /^#### Scenario:(.*)$/gm)
  const hasId = ({ text }) =>
    /^#### Scenario: \[[0-9A-Za-z]{22}\] \S/.test(text)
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
    /\[([0-9A-Za-z]{22})\]/g
  )
  const tested = new Set(named.map(({ id }) => id))
  assert.deepEqual(lines(current.filter(({ id }) => !tested.has(id))), [])
})
