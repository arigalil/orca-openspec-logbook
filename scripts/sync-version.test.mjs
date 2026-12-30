// Tests for sync-version.mjs, which a release runs to give both plugins package.json's version, and CI to check
// that they have it.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const script = 'scripts/sync-version.mjs'
const orca = 'orca-plugin.json'
const timing = 'claude-plugin/.claude-plugin/plugin.json'

test("[6nbKJPD5mEBds6htf1a49Q] gives both plugins the version that a release raises package.json's to", () => {
  const { status, versions } = run({
    'package.json': '0.2.0',
    [orca]: '0.1.0',
    [timing]: '0.1.0',
  })
  assert.equal(status, 0)
  assert.deepEqual(versions, {
    'package.json': '0.2.0',
    [orca]: '0.2.0',
    [timing]: '0.2.0',
  })
})

test("[gR68pTex2NziQoxT4DcSib] fails the check while the plugins' versions differ, and names the file that is behind", () => {
  for (const behind of [orca, timing]) {
    const { status, stderr } = run(
      {
        'package.json': '0.2.0',
        [orca]: '0.2.0',
        [timing]: '0.2.0',
        [behind]: '0.1.0',
      },
      '--check'
    )
    assert.equal(status, 1)
    assert.ok(
      stderr.startsWith(
        `sync-version: ${behind} is at 0.1.0, package.json at 0.2.0`
      ),
      stderr
    )
  }
})

/**
 * Runs the script, with `args`, on scratch copies of the files that it reads and writes, each at its version in
 * `versions`. Returns how it ended, and the versions after it.
 */
function run(versions, ...args) {
  const folder = mkdtempSync(join(tmpdir(), 'sync-version-'))
  const paths = Object.keys(versions)
  const read = (path) => readFileSync(join(folder, path), 'utf8')
  try {
    for (const path of [script, ...paths])
      cpSync(join(root, path), join(folder, path))
    for (const path of paths)
      writeFileSync(
        join(folder, path),
        read(path).replace(
          /"version": "[^"]*"/,
          `"version": "${versions[path]}"`
        )
      )
    const { status, stderr } = spawnSync(
      process.execPath,
      [join(folder, script), ...args],
      { encoding: 'utf8' }
    )
    return {
      status,
      stderr,
      versions: Object.fromEntries(
        paths.map((path) => [path, JSON.parse(read(path)).version])
      ),
    }
  } finally {
    rmSync(folder, { recursive: true })
  }
}
