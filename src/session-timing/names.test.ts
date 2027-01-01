import { mkdir, writeFile } from 'node:fs/promises'
import { assert, test } from 'orca/testing'
import { withWorktree } from '../testing'
import {
  changesOfCall,
  endedTask,
  isCommandIn,
  openerOf,
  phaseOfPrompt,
  phaseOfSkill,
} from './names'

test('tells what a prompt starts with', () => {
  const of = (text: string) => openerOf(text, (name) => name !== 'tmp')
  assert.deepEqual(of('/code-review high'), { skill: 'code-review' })
  assert.deepEqual(of('  /design:ux-copy\nShort'), { skill: 'design:ux-copy' })
  assert.deepEqual(
    of('<command-name>/loop</command-name>\n<command-args>5m</command-args>'),
    { skill: 'loop' }
  )
  for (const text of [
    '/tmp is full',
    '/usr/bin/env',
    'Run /code-review',
    // Quoted, and not the start.
    'It says <command-name>/loop</command-name>',
    // A monitor's event, not its end.
    '<task-notification><task-id>b1</task-id><summary>Up</summary></task-notification>',
  ])
    assert.deepEqual(of(text), {}, text)
})

test('knows the end of a background task from a text that quotes one', () => {
  const notice =
    '<task-notification>\n<task-id>b1</task-id>\n<status>failed</status>\n<summary>No</summary>'
  assert.deepEqual(
    openerOf(notice, () => false),
    { by: 'job' }
  )
  assert.equal(endedTask(notice), 'b1')
  assert.equal(endedTask(`See:\n${notice}`), undefined)
  assert.equal(
    endedTask(
      '<task-notification><task-id>b1</task-id><summary><status>completed</status></summary>'
    ),
    undefined,
    'an event that tells of a status'
  )
})

test('takes "/" and a name for a command where it could be no path, or where there is a command', () =>
  withWorktree({}, async (root) => {
    // Both name a folder at the root of this computer.
    assert.equal(isCommandIn(root, 'tmp'), false)
    assert.equal(isCommandIn(root, 'dev'), false)
    assert.equal(isCommandIn(root, 'code-review'), true)
    assert.equal(isCommandIn(root, 'design:ux-copy'), true)
    assert.equal(isCommandIn(root, 'index.html'), false)
    assert.equal(isCommandIn(root, 'run'), true, "one of Claude Code's own")
    await mkdir(`${root}/.claude/commands`, { recursive: true })
    await writeFile(`${root}/.claude/commands/dev.md`, 'Start it')
    assert.equal(isCommandIn(root, 'dev'), true, 'a command of the project')
    await mkdir(`${root}/.claude/skills/tmp`, { recursive: true })
    await writeFile(`${root}/.claude/skills/tmp/SKILL.md`, 'Clean up')
    assert.equal(isCommandIn(root, 'tmp'), true, 'a skill of the project')
  }))

test("finds the phase and the possible changes in what is given to OpenSpec's skills", () => {
  const { phase, names, isForExisting, isMaking } =
    phaseOfPrompt('/openspec-apply-change add-notes, please') ?? {}
  assert.deepEqual(
    { phase, names, isForExisting, isMaking },
    {
      phase: 'apply',
      names: ['add-notes', 'add-notes'],
      isForExisting: true,
      isMaking: false,
    }
  )
  // What a new change is like may well be told by naming another.
  assert.deepEqual(
    phaseOfSkill('openspec-propose', 'Notes, as in fix-footer')?.names,
    []
  )
  assert.deepEqual(
    phaseOfSkill('openspec-explore', 'What if fix-footer had two rows?')?.names,
    ['fix-footer']
  )
  assert.equal(phaseOfSkill('team:openspec-explore')?.skill, 'openspec-explore')
  assert.equal(phaseOfPrompt('/code-review add-notes'), undefined)
  assert.equal(phaseOfPrompt('Use /openspec-explore for this'), undefined)
})

/** Where the calls below run: in a worktree that has these two changes. */
const where = {
  cwd: '/w',
  roots: ['/w'],
  isChange: (name: string) => /^(?:add-notes|fix-footer)$/.test(name),
}

const inCommand = (command: string, cwd = '/w') =>
  changesOfCall('Bash', { command }, { ...where, cwd })

test('finds the changes that a command names to OpenSpec, to work on them or only to ask', () => {
  for (const command of [
    'openspec new change fix-footer',
    'openspec new change --schema spec-driven --json fix-footer',
    'openspec new change --goal "Two rows" fix-footer',
    `openspec new change --goal 'It'"'"'s two rows' fix-footer`,
    'openspec archive "fix-footer" --yes',
    'npx openspec@2.5.0 archive fix-footer',
    'openspec instructions tasks --json --change=fix-footer',
    'openspec instructions tasks \\\n  --change fix-footer',
    'openspec archive \\\n  --yes \\\n  fix-footer',
    'STATE="$(openspec instructions apply --change fix-footer --json)"',
    "zsh -lc 'cd /w && openspec archive fix-footer'",
    "# It's done\nopenspec archive fix-footer && echo 'Done'",
    'cat <<EOF > notes.txt && openspec archive fix-footer\nNot this one\nEOF',
    `git commit -m "$(cat <<'EOF'\nIt's "done"\nEOF\n)" && openspec archive fix-footer`,
  ])
    assert.deepEqual(inCommand(command).names, ['fix-footer'], command)
  for (const command of [
    'openspec status --change fix-footer --json',
    'openspec list; echo --change fix-footer',
    'git log --grep "archive fix-footer"',
    // In a text.
    'grep -rn "openspec archive fix-footer" docs',
    "git commit -m 'Say how\n\nopenspec archive fix-footer'",
    `git commit -m "$(cat <<'EOF'\nSay how\n\nopenspec archive fix-footer\nEOF\n)"`,
    "cat > docs/archive.md <<'EOF'\nopenspec archive fix-footer\nEOF",
    'ls # then openspec archive fix-footer',
    'openspec archive\nfix-footer',
    'openspec archive --yes\nfix-footer',
    'openspec instructions tasks --change\nfix-footer',
  ])
    assert.deepEqual(inCommand(command).names, [], command)
  assert.deepEqual(inCommand('openspec status --change a && ls').asked, ['a'])
  assert.deepEqual(
    inCommand(
      'openspec instructions tasks --change a; openspec instructions tasks --change b'
    ).names,
    ['b', 'a'],
    'the last one first'
  )
})

test('finds the changes whose files a command may change, and those that it writes to', () => {
  const folder = 'openspec/changes/fix-footer'
  const other = 'openspec/changes/add-notes'
  for (const command of [
    `cat > ${folder}/design.md <<'EOF'\n## Context\nEOF`,
    `date | tee -a "${folder}/design.md"`,
    `cd ${folder} && sed -i '' 's/a/b/' design.md`,
    `mv ${folder} openspec/changes/archive/2026-12-14-fix-footer`,
    `python3 - <<'EOF'\nopen('${folder}/tasks.md', 'w').write('')\nEOF`,
    "cd openspec && perl -pi -e 's/a/b/' changes/fix-footer/tasks.md",
    // Another one that it only reads, or names in a text.
    `cat ${other}/design.md > ${folder}/design.md`,
    `cat > ${folder}/design.md <<'EOF' && cat ${other}/design.md\nIt's like date > ${other}/a.md\nEOF`,
    `cat ${other}/tasks.md; sed -i '' 's/a;b/$c/' ${folder}/tasks.md`,
    `cd ${other} && cat tasks.md; cd /w/${folder} && mv a.md design.md`,
    // Where its words come from elsewhere.
    `f=${folder}/tasks.md; sed -i '' s/a/b/ "$f"`,
    `for f in ${folder}/*.md; do perl -pi -e 's/a/b/' \${f}; done`,
    `grep -l a ${folder}/*.md | xargs sed -i '' s/a/b/`,
    `python3 - ${folder}/a.md <<'EOF'\nopen(sys.argv[1], 'w')\nEOF`,
    'for c in fix-footer; do mv openspec/changes/$c openspec/changes/archive/$c; done',
  ]) {
    const { files, written } = inCommand(command)
    assert.equal(files?.includes('fix-footer'), true, command)
    assert.deepEqual(written, ['fix-footer'], command)
  }
  for (const command of [
    `cat ${folder}/design.md; sed -i '' s/a/b/ src/app.ts`,
    `sed -i '' 's/$/;/' src/app.ts && cat ${folder}/design.md`,
    `grep -n "sed -i" ${folder}/design.md`,
    `git commit -m "mv the rows\n\nSee ${folder}"`,
    `cd ${folder} && cat design.md; cd /w && sed -i '' s/a/b/ src/app.ts`,
    `node tick.mjs ${folder}/tasks.md 1.1`,
    `grep -c '\\[x\\]' ${folder}/tasks.md 2>&1 | head`,
    `cat ${folder}/tasks.md > /tmp/tasks.md`,
    `cat ${folder}/tasks.md | tee /tmp/tasks.md`,
    'cd openspec/changes && node tick.mjs ./fix-footer/tasks.md',
  ])
    assert.deepEqual(
      inCommand(command),
      { names: [], asked: [], files: ['fix-footer'], written: [] },
      command
    )
  assert.deepEqual(
    inCommand('node tick.mjs fix-footer', '/w/openspec/changes').files,
    ['fix-footer'],
    'in the folder of all'
  )
  for (const cwd of [`/w/${folder}`, `/w/${folder}/specs/footer`])
    assert.deepEqual(inCommand('node tick.mjs', cwd).files, ['fix-footer'], cwd)
})

test('takes no name from a command where Git may have brought the change, or where nothing says that it is one', () => {
  const file = 'openspec/changes/fix-footer/tasks.md'
  for (const command of [
    'node tick.mjs fix-footer',
    `git merge fix-footer && cat ${file}`,
    `git -C . pull --rebase; grep -c x ${file}`,
    `gh pr checkout 12 && cat ${file}`,
    'cd openspec/changes && grep -rn walrus .',
    'cat docs/changes/walrus.md',
  ])
    assert.deepEqual(inCommand(command).files, [], command)
  assert.deepEqual(
    inCommand(`git checkout -b footer && sed -i '' 's/a/b/' ${file}`).files,
    ['fix-footer'],
    'one that writes there itself'
  )
  for (const command of [
    'git commit -am "feat: apply the notes"',
    "git commit -m 'Merge both' -m 'Then pull'",
    `git commit -F - <<'EOF'\ngit merge fix-footer\nEOF`,
    'git log --grep merge',
    'git branch --list apply',
  ])
    assert.deepEqual(
      inCommand(`node tick.mjs ${file} && ${command}`).files,
      ['fix-footer'],
      command
    )
})

test('reads a command with many options at once, as the worker does nothing else meanwhile', () => {
  const start = performance.now()
  inCommand(`git ${'-c '.repeat(33)}status openspec/changes/fix-footer`)
  const took = performance.now() - start
  assert.equal(took < 500, true, `${took} ms`)
})

test('knows the change that a tool writes a file of', () => {
  const file = 'openspec/changes/fix-footer/tasks.md'
  const wrote = (tool: string, file_path: string, roots = ['/w']) =>
    changesOfCall(tool, { file_path }, { ...where, roots })
  for (const tool of ['Edit', 'Write', 'MultiEdit'])
    assert.deepEqual(wrote(tool, `/w/${file}`), {
      files: ['fix-footer'],
      written: ['fix-footer'],
      isSure: true,
    })
  assert.deepEqual(wrote('Edit', `C:\\w\\${file}`, ['C:\\w']), {
    files: ['fix-footer'],
    written: ['fix-footer'],
    isSure: true,
  })
  // In another worktree, or this one by a link.
  for (const root of ['/w-2', '/w/nested', '/link'])
    assert.deepEqual(wrote('Edit', `${root}/${file}`), {
      files: ['fix-footer'],
    })
  for (const tool of ['Read', 'Grep', 'mcp__files__write'])
    assert.deepEqual(wrote(tool, `/w/${file}`), {})
})

test('finds no change in a call whose input has another form', () => {
  const command = ['openspec archive add-notes']
  for (const input of [undefined, null, 'x', {}, { command }, { command: 1 }])
    assert.deepEqual(changesOfCall('Bash', input, where), {
      names: [],
      asked: [],
      files: [],
      written: [],
    })
  const path = ['openspec/changes/add-notes/tasks.md']
  assert.deepEqual(changesOfCall('Edit', { file_path: path }, where), {
    files: [],
  })
})
