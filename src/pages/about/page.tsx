import type { IconName, OrcaNode, Tone } from 'orca'
import {
  Badge,
  Box,
  Button,
  Callout,
  Code,
  CodeView,
  Heading,
  Image,
  Link,
  read,
  Separator,
  Spinner,
  Stack,
  Text,
} from 'orca'
import {
  dataSource,
  logging,
  loggingPress,
  turnLogging,
} from '../../entities/change'
import {
  checking,
  install,
  installing,
  knownVersions,
  outcomes,
  pluginIcon,
  pluginName,
  pluginSentence,
  pluginVersion,
  repositoryUrl,
  standing,
} from '../../entities/release'
import type {
  HookState,
  Installable,
  Logging,
  PluginOrigin,
} from '../../shared/openspec'
import type { PageTitle } from '../../shared/ui'
import { badgedTitle } from '../../shared/ui'

// The About page follows Orca's guide to components panels (docs/reference/plugin-declarative-ui.md in its
// repository): each part has a Heading; what the person has to read or act on is a Callout, and what they may
// skip is muted text; and nothing that comes and goes is drawn above the link, as Orca ignores a press on a
// link that moved in the last half second.

/** A version as its badge shows it, "v0.5.0", or as it is when it is none, such as "unknown". */
const versionLabel = (version: string) =>
  /^\d/.test(version) ? `v${version}` : version

/** A muted 12px line that wraps. */
const note = (key: string, text: string): OrcaNode => (
  <Text key={key} size="xs" muted>
    {text}
  </Text>
)

/** What each of the page's three parts is about: the plugin, its own logging of times and costs, or the timing hook. */
type Part = Installable | 'times'

/** One of the page's parts, its `rows` 8px apart: one array, as a nested one would change its rows' keys. */
const part = (what: Part, rows: OrcaNode[]): OrcaNode => (
  <Stack key={`about-${what}`} gap="sm">
    {rows}
  </Stack>
)

/**
 * The first line of a part: the name of what it is about, and right after it its version's badge, or none for ''.
 * A heading of the third level would draw the name in capitals. The badge moves under the name where it doesn't fit
 * beside it, as the name would break otherwise: in the narrowest panel, 220px, "OpenSpec Logbook" and "v0.16.0"
 * need 1px more than there is.
 */
function partTitle(what: Part, name: string, version: string): OrcaNode {
  return (
    <Box
      key={`about-${what}-title`}
      direction="row"
      align="center"
      gap="xs"
      wrap
    >
      <Heading level={2}>{name}</Heading>
      {version === '' ? null : <Badge>{versionLabel(version)}</Badge>}
    </Box>
  )
}

/** What the person has to read or act on: a callout keyed `key`, with its `rows` in one array under its title. */
function callout({
  key,
  tone,
  icon,
  title,
  rows,
}: {
  key: string
  tone: Tone
  icon: IconName
  title: string
  rows: OrcaNode[]
}): OrcaNode {
  return (
    <Callout key={key} tone={tone} icon={icon} title={title}>
      <Stack gap="sm">{rows}</Stack>
    </Callout>
  )
}

/** A callout's text, in 12px that wraps. */
const calloutText = (key: string, text: OrcaNode): OrcaNode => (
  <Text key={key} size="xs">
    {text}
  </Text>
)

/**
 * The command lines that a press on the button of `what` runs, in order, each in a block of its own, whole: a
 * long one wraps, where a `Code` block would cut it off at the panel's edge.
 */
const commandLines = (what: Installable): OrcaNode[] =>
  (read(knownVersions).installed?.commands[what] ?? []).map((line) => (
    <CodeView key={`about-${what}-command-${line}`} code={line} wrap />
  ))

/**
 * The commands that install or update `what`, and under them the button, named `label`, that runs them, or a
 * busy indicator in its place while they run. Nothing where there is nothing to run. The button can't be
 * pressed while the other of the two is installed, or while a check runs, which may change the commands. Its
 * tooltip names what it is for, as both may read "Update to 0.5.1".
 *
 * Keys: `about-<what>-button` for the button and `about-<what>-busy` for the indicator.
 */
function commandsAndButton(what: Installable, label: string): OrcaNode[] {
  const lines = commandLines(what)
  if (lines.length === 0) return []
  const running = read(installing)
  const installs = label === 'Install'
  const button =
    running === what ? (
      <Spinner
        key={`about-${what}-busy`}
        label={installs ? 'Installing' : 'Updating'}
      />
    ) : (
      <Button
        key={`about-${what}-button`}
        size="sm"
        icon="download"
        tooltip={`${installs ? 'Install' : 'Update'} ${what === 'plugin' ? pluginName : 'the timing hook'}`}
        disabled={running !== null || read(checking)}
        onPress={() => install(what)}
      >
        {label}
      </Button>
    )
  return [...lines, button]
}

/**
 * How `what` stands against the latest release known: a muted "Up to date.", or the update that is available
 * in a callout, with its commands and its button; nothing while that release isn't known.
 *
 * Keys: `about-<what>-standing`, or `about-<what>-action` for the callout.
 */
function standingRow(what: Installable): OrcaNode {
  const stands = read(standing)[what]
  if (stands === null) return null
  if (stands === 'latest') return note(`about-${what}-standing`, 'Up to date.')
  const { latest } = read(knownVersions)
  return callout({
    key: `about-${what}-action`,
    tone: 'warning',
    icon: 'info',
    title: `Version ${latest} is available`,
    rows: commandsAndButton(what, `Update to ${latest}`),
  })
}

/**
 * How the last press of the button of `what` ended, in a callout keyed `about-<what>-outcome`: nothing before
 * one, or while it runs. Once the hook is installed or updated, it says what chats already open need for it.
 * The plugin's own update ends with the panel opening anew, so it says nothing of one that went through.
 */
function outcomeRow(what: Installable): OrcaNode {
  const outcome = read(outcomes)[what]
  const key = `about-${what}-outcome`
  if (outcome === undefined) return null
  if (outcome.kind === 'failed') {
    const title =
      what === 'plugin'
        ? "Couldn't update the plugin"
        : "Couldn't install or update the hook"
    return callout({
      key,
      tone: 'danger',
      icon: 'error',
      title,
      rows: [calloutText('reason', outcome.message)],
    })
  }
  if (outcome.kind === 'needs-approval') {
    const text =
      'This update asks Orca for more access. Until you review it in Settings → Plugins, this version stays.'
    const title = 'Waiting for your review'
    return callout({
      key,
      tone: 'warning',
      icon: 'warning',
      title,
      rows: [calloutText('review', text)],
    })
  }
  if (what === 'plugin') return null
  const text = (
    <>
      In chats that are already open, run <Code>/reload-plugins</Code> to use
      it.
    </>
  )
  return callout({
    key,
    tone: 'success',
    icon: 'check',
    title: 'The hook is ready',
    rows: [calloutText('reload', text)],
  })
}

/** What the page says of a copy of the plugin that it doesn't update, by where the copy comes from. */
const originNotes: Readonly<Record<Exclude<PluginOrigin, 'git'>, string>> = {
  catalog: 'Installed from a catalog. Orca keeps this copy up to date.',
  folder: 'Installed from a folder, so it has no updates here.',
  development: 'This is a development copy, so it has no updates here.',
  unknown:
    "Orca didn't say where this copy comes from, so it has no updates here.",
}

/**
 * The plugin's icon, in a row of its own, as the name and its badge need the whole width of a narrow panel.
 * The box keeps its place while Orca loads it, so the link under it never moves. It has no `alt`: the name comes
 * right after it.
 */
const pluginIconRow: OrcaNode = (
  <Box key="about-plugin-icon" width={48} height={48} shrink={false}>
    <Image src={pluginIcon} alt="" />
  </Box>
)

/**
 * The plugin's part: its icon, its name with the version that runs, what it does, the link to its repository, and
 * how its copy is updated.
 */
function pluginPart(): OrcaNode {
  const origin = read(knownVersions).installed?.origin
  return part('plugin', [
    pluginIconRow,
    partTitle('plugin', pluginName, read(pluginVersion)),
    note('about-plugin-about', pluginSentence),
    <Text key="about-plugin-link" size="xs">
      <Link href={repositoryUrl}>{repositoryUrl.replace('https://', '')}</Link>
    </Text>,
    origin === undefined || origin === 'git'
      ? null
      : note('about-plugin-origin', originNotes[origin]),
    standingRow('plugin'),
    outcomeRow('plugin'),
  ])
}

/**
 * The button that turns the plugin's own logging on or off, as `to` says, in the focused worktree's project, or a busy
 * indicator in its place while the last press runs.
 *
 * Keys: `about-times-button` for the button and `about-times-busy` for the indicator.
 */
function loggingButton(to: Logging): OrcaNode {
  const press = read(loggingPress)
  if (press !== null && press.failed === undefined) {
    const label = press.to === 'on' ? 'Turning on' : 'Turning off'
    return <Spinner key="about-times-busy" label={label} />
  }
  return (
    <Button
      key="about-times-button"
      size="sm"
      variant={to === 'on' ? 'solid' : 'outline'}
      onPress={() => turnLogging(to)}
    >
      {to === 'on' ? 'Turn on' : 'Turn off'}
    </Button>
  )
}

/**
 * Whether the plugin itself logs in the focused worktree's project, and what can be done about it. Off, a callout says
 * what it reads and writes once it is on, over the button; on, one line does, and where the timing hook logs too, whose
 * lines the panel then shows. Nothing until a read of the changes has said which it is.
 */
function timesState(): OrcaNode {
  const key = 'about-times-state'
  switch (read(logging)) {
    case 'on': {
      const { installed } = read(knownVersions)
      return (
        <Stack key={key} gap="sm">
          {[
            note('on', 'On in all worktrees of this project.'),
            installed?.hook.kind === 'installed'
              ? note(
                  'hook',
                  'The timing hook logs here too. The panel shows what the hook logs, and the plugin writes its own lines to openspec/.local/timing/plugin/, which Git ignores.'
                )
              : null,
            loggingButton('off'),
          ]}
        </Stack>
      )
    }
    case 'off': {
      const text = (
        <>
          Once it is on, the plugin reads the files that Claude Code keeps of
          its sessions in this project, and writes times, token counts and
          names, never text, to a <Code>timing.jsonl</Code> in each change's
          folder.
        </>
      )
      return callout({
        key,
        tone: 'neutral',
        icon: 'info',
        title: 'Off in this project',
        rows: [calloutText('what', text), loggingButton('on')],
      })
    }
    case 'nowhere':
      return note(key, 'Focus a worktree on this computer to turn this on.')
    case 'unknown': {
      const text =
        "Orca couldn't read what the plugin has stored. The panel asks again by itself."
      return callout({
        key,
        tone: 'warning',
        icon: 'warning',
        title: "Couldn't read whether this is on",
        rows: [calloutText('reason', text)],
      })
    }
    default:
      return read(dataSource) === 'sample'
        ? note(key, "Show the worktree's changes to turn this on.")
        : null
  }
}

/**
 * The part on the times and costs that the plugin logs by itself (see src/session-timing/): what that is, its state, and
 * why the last press on its button failed, until the next one.
 */
function timesPart(): OrcaNode {
  const press = read(loggingPress)
  return part('times', [
    partTitle('times', 'Times and costs', ''),
    note(
      'about-times-about',
      'The plugin itself can log the time and tokens that Claude Code spends on each change, with nothing to install. The panel shows them.'
    ),
    timesState(),
    press?.failed === undefined
      ? null
      : callout({
          key: 'about-times-outcome',
          tone: 'danger',
          icon: 'error',
          title: `Couldn't turn this ${press.to}`,
          rows: [calloutText('reason', press.failed)],
        }),
  ])
}

/** The hook's state, and what can be done about it: keyed `about-hook-action` where that is a callout. */
function hookState(hook: HookState): OrcaNode {
  const key = 'about-hook-action'
  switch (hook.kind) {
    case 'installed':
      return standingRow('hook')
    case 'off':
      return note('about-hook-state', 'Turned off in Claude Code.')
    case 'missing': {
      const text = calloutText(
        'why',
        "Times and costs don't need it, as the plugin can log them by itself. The hook also asks Claude to write each change's goal."
      )
      const rows = [text, ...commandsAndButton('hook', 'Install')]
      return callout({
        key,
        tone: 'neutral',
        icon: 'info',
        title: 'Not installed',
        rows,
      })
    }
    case 'no-claude': {
      const text = calloutText(
        'why',
        "It isn't on this machine's PATH. Where it is installed, this installs the hook:"
      )
      const rows = [text, ...commandLines('hook')]
      return callout({
        key,
        tone: 'neutral',
        icon: 'info',
        title: "Claude Code wasn't found",
        rows,
      })
    }
    case 'unknown': {
      const rows = [calloutText('reason', hook.message)]
      return callout({
        key,
        tone: 'warning',
        icon: 'warning',
        title: "Couldn't read the hook's version",
        rows,
      })
    }
  }
}

/** The timing hook's part: its name with its version beside it, what it does, and its state. */
function hookPart(): OrcaNode {
  const hook = read(knownVersions).installed?.hook
  const version =
    hook?.kind === 'installed' || hook?.kind === 'off' ? hook.version : ''
  return part('hook', [
    partTitle('hook', 'Timing hook', version),
    note(
      'about-hook-about',
      "Logs the time and tokens that Claude Code spends on each change, and asks Claude to write each change's goal. The panel shows them."
    ),
    hook === undefined ? null : hookState(hook),
    outcomeRow('hook'),
  ])
}

/**
 * The About page, for the bare layout: "About" in the header (see `badgedTitle`); then the plugin's part, that on the
 * times and costs it logs by itself and the timing hook's, and whether the last check for a new release failed. What a
 * new check finds out replaces what is shown, which stays until then; before the first answer ever, a busy indicator
 * stands for it.
 *
 * Keys: `about-title`, `about-plugin`, `about-plugin-icon` for the icon's box, `about-times`, `about-hook`,
 * `about-reading` and `about-check-failed`.
 */
export function aboutPage(): { title: PageTitle; body: OrcaNode } {
  const { failed, installed } = read(knownVersions)
  const checkFailed = callout({
    key: 'about-check-failed',
    tone: 'warning',
    icon: 'warning',
    title: "Couldn't check for a new version",
    rows: [calloutText('retry', "GitHub didn't answer. Refresh checks again.")],
  })
  return {
    title: {
      line: (
        <Box key="about-title" direction="row">
          {badgedTitle({ id: 'about-title', text: 'About', badge: '' })}
        </Box>
      ),
      under: null,
    },
    body: (
      <Stack gap="md">
        {pluginPart()}
        <Separator />
        {timesPart()}
        <Separator />
        {hookPart()}
        {installed === null && read(checking) ? (
          <Spinner key="about-reading" label="Reading versions" />
        ) : null}
        {failed && !read(checking) ? checkFailed : null}
      </Stack>
    ),
  }
}
