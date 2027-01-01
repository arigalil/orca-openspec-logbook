import type { NamedScenario } from '../../shared/openspec'

/** The scenarios of `requirement` of the spec of `capability`, each its ID, its title and what the spec says under it. */
const scenariosIn = (
  capability: string,
  requirement: string,
  ...scenarios: readonly [id: string, title: string, text: string][]
): NamedScenario[] =>
  scenarios.map(([id, title, text]) => ({
    id,
    capability,
    requirement,
    title,
    text,
  }))

/**
 * The scenarios that the tasks of each sample change name, by the change's key, as the worker gives those of a worktree's
 * change (see `ScenariosAnswer`), but by requirement. Only `add-data-worker` has some. With its tasks (see `samples.ts`)
 * they hold each way in which a task's IDs and scenarios show: task 2.4 names scenarios of two requirements, in turns,
 * 3.4 has an ID that no spec has, and 3.5 one inside a sentence; and there is a scenario with code in its steps, one with
 * a code block, one whose title takes two lines, and one that has no steps yet.
 */
export const sampleScenarios: Readonly<Record<string, NamedScenario[]>> = {
  'add-data-worker': [
    ...scenariosIn(
      'panel-data',
      "Where the panel's changes come from",
      [
        'READ-1',
        'Changes of the focused worktree',
        `- **GIVEN** the focused worktree has three active changes
- **WHEN** the panel asks the worker for the changes
- **THEN** all three show, the one modified last first`,
      ],
      [
        'READ-2',
        'A worktree without OpenSpec',
        `- **GIVEN** the focused worktree has no \`openspec\` folder
- **WHEN** the panel asks the worker for the changes
- **THEN** the panel says so
- **AND** nothing counts as an error`,
      ]
    ),
    ...scenariosIn('panel-data', "A change's tasks", [
      'READ-3',
      'A section of notes alone',
      `- **GIVEN** a \`tasks.md\` whose last heading has notes under it and no task
- **WHEN** the change's tasks show
- **THEN** no group shows for that heading`,
    ]),
    ...scenariosIn('panel-data', "A change's artifacts", [
      'READ-4',
      'Specs left out',
      `- **GIVEN** a change whose \`.openspec.yaml\` says \`skip_specs: true\`
- **WHEN** its artifacts show
- **THEN** "Specs" is \`skipped\`, and no task waits for it`,
    ]),
    ...scenariosIn(
      'panel-data',
      "Changes that can't be read",
      [
        'FAIL-1',
        'No CLI on the path',
        `- **GIVEN** a machine without the \`openspec\` CLI
- **WHEN** the panel asks the worker for the changes
- **THEN** the message in the list's place names the command that installs it:

  \`\`\`bash
  npm install -g @fission-ai/openspec
  \`\`\``,
      ],
      [
        'FAIL-2',
        'The CLI ends with an error',
        `- **GIVEN** a \`config.yaml\` that the CLI can't read
- **WHEN** the panel asks the worker for the changes
- **THEN** the last line that the CLI printed shows as the reason`,
      ],
      ['FAIL-3', 'An answer that is no JSON', '']
    ),
    ...scenariosIn(
      'sidebar-panel',
      'Refresh button',
      [
        'REFRESH-1',
        'Pressed again once the CLI that was missing is installed',
        `- **GIVEN** the message about the missing CLI shows
- **WHEN** the person installs it and presses Refresh
- **THEN** the changes take the message's place`,
      ],
      [
        'REFRESH-2',
        'Spinning until the changes land',
        `- **WHEN** the person presses Refresh
- **THEN** the button spins until the worker has answered
- **AND** a press meanwhile starts no second read`,
      ]
    ),
  ],
}
