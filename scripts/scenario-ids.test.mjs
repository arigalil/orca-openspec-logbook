// Tests for the scenario IDs that openspec/config.yaml asks for, as in `#### Scenario: [PAGE-003] …`. To
// OpenSpec an ID is only a part of the title, so it accepts the same one from two branches. Scenarios without
// an ID, as all those from before the rule, are left out.
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const specs = 'openspec/specs/*/spec.md'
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

test('finds the main specs', () => {
  assert.notEqual(globSync(specs, { cwd: root }).length, 0)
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
