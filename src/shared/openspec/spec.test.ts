import { assert, test } from 'orca/testing'
import { parseSpec } from './spec'

test('reads the requirements of a main spec with their scenarios, in the order of the file', () => {
  const text = `# change-page Specification

## Purpose

What the page of a change shows.

### Why not a requirement

This heading isn't one.

## Requirements

### Requirement: A row's \`end\`
A row SHALL end with **its** amount.

#### Scenario: [PAGE-001] No \`amount\` yet
- **WHEN** a change has no log
- **THEN** its row ends with nothing

#### Scenario: [PAGE-002] An amount
  - **WHEN** it has one
  - **THEN** its row ends with it

### Without the label
<!--
#### Scenario: [PAGE-003] Given up
- **WHEN** it was planned
-->
`
  assert.deepEqual(parseSpec(text), [
    {
      title: "A row's end",
      scenarios: [
        {
          id: 'PAGE-001',
          title: 'No amount yet',
          text: '- **WHEN** a change has no log\n- **THEN** its row ends with nothing',
        },
        {
          id: 'PAGE-002',
          title: 'An amount',
          // Both steps keep the indent that they share.
          text: '  - **WHEN** it has one\n  - **THEN** its row ends with it',
        },
      ],
    },
    { title: 'Without the label', scenarios: [] },
  ])
})

test("reads a change's delta through all of its sections", () => {
  const text = [
    '# Spec Delta',
    '## ADDED Requirements',
    '### Requirement: One',
    '#### Scenario: [A-1] First',
    '- **WHEN** a',
    '## MODIFIED Requirements',
    '### Requirement: Two',
    'What it says now.',
    '#### Scenario: [A-2] Second',
    '- **WHEN** b',
    '### A divider of its author',
    '### Requirement:',
    '## REMOVED Requirements',
    '### Requirement: Three',
    '**Reason**: gone',
  ].join('\r\n')
  assert.deepEqual(
    parseSpec(text).map(({ title, scenarios }) => [
      title,
      ...scenarios.map(({ id, text: steps }) => [id, steps]),
    ]),
    [
      ['One', ['A-1', '- **WHEN** a']],
      ['Two', ['A-2', '- **WHEN** b']],
      ['Three'],
    ]
  )
})

/** The scenarios of a spec with one requirement whose lines are `lines`, each as [its ID, its title, its text]. */
const scenariosOf = (...lines: string[]) =>
  parseSpec(
    ['## Requirements', '### Requirement: One', ...lines].join('\n')
  )[0].scenarios.map(({ id, title, text }) => [id, title, text])

test('takes any word in brackets at the start of a title for its ID, and a scenario without one as it is', () => {
  assert.deepEqual(
    scenariosOf(
      '#### Scenario: [7Wpo1B6YwfYjc5uDrllDIg] Random',
      '#### Scenario: [page_log.3] With other signs ####',
      '#### scenario: No ID, [but] a word further on',
      '#### [B-1] Without the word before it',
      '#### Scenario: [B-2]',
      '#### Scenario: [Docs](docs/x.md) say so'
    ),
    [
      ['7Wpo1B6YwfYjc5uDrllDIg', 'Random', ''],
      ['page_log.3', 'With other signs', ''],
      [undefined, 'No ID, [but] a word further on', ''],
      ['B-1', 'Without the word before it', ''],
      // An ID alone stays as the title.
      ['B-2', 'B-2', ''],
      [undefined, '[Docs](docs/x.md) say so', ''],
    ]
  )
})

test('takes an ID and the titles as their headings have them, also where the file says what they link to', () => {
  const text = `## Requirements

### Requirement: What a [full bar] stands for
#### Scenario: [PAGE-001] Over [the costs]
- **THEN** it reads as in [PAGE-002]

#### Scenario: [PAGE-002] No list

[PAGE-001]: https://tracker.example/PAGE-001
[page-002]: <https://tracker.example/PAGE-002> "An issue"
[full bar]: docs/manual.md
[the costs]: docs/costs.md
`
  assert.deepEqual(parseSpec(text), [
    {
      title: 'What a [full bar] stands for',
      scenarios: [
        {
          id: 'PAGE-001',
          title: 'Over [the costs]',
          // A link in the text has its address with it.
          text: '- **THEN** it reads as in [PAGE-002](<https://tracker.example/PAGE-002> "An issue")',
        },
        { id: 'PAGE-002', title: 'No list', text: '' },
      ],
    },
  ])
})

// panel-data, "Scenarios that a task names"

test('[UL8DR3WRYttbl8Vs4vO638] keeps several words in brackets as a part of the title', () => {
  assert.deepEqual(
    scenariosOf('#### Scenario: [Happy path] Signing in', '- **WHEN** a'),
    [[undefined, '[Happy path] Signing in', '- **WHEN** a']]
  )
})

test('[RrpAhDnD14rRDufk7F30Xp] takes a heading in a code block for text', () => {
  const example = [
    '```md',
    '### Requirement: An example',
    '#### Scenario: [PAGE-003] An example',
    '```',
  ]
  assert.deepEqual(
    scenariosOf('#### Scenario: [PAGE-001] Real', ...example, '- **THEN** b'),
    [['PAGE-001', 'Real', [...example, '- **THEN** b'].join('\n')]]
  )
})
