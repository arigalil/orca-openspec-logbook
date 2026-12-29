import type { OrcaNode } from 'orca'
import { Box, IconButton, read, Spinner } from 'orca'
import {
  changeFacts,
  changeKey,
  dataSource,
  readChangeKey,
  samplesLoadedAt,
  syncedAt,
  timeFact,
} from '../../entities/change'
import type { Change } from '../../shared/openspec'
import type { PageTitle } from '../../shared/ui'
import { badgedTitle, slot } from '../../shared/ui'
import {
  artifactStrip,
  artifactsRow,
  changeDetails,
  logRow,
  shownOf,
} from './details'
import { spentHeader, tasksHeader } from './page-headers'
import type { ChangeListState } from './state'
import { goalAndFacts } from './summary'

/**
 * What a change's page shows in place of its details while the first read of the worktree's changes,
 * or of its archive, hasn't answered since the panel showed: a busy indicator labeled "Reading
 * changes", as the Active tab shows until its first read. Only a page the panel reopened (see
 * `shownPage`) meets it: a list shows its changes, and so their pages, only once a read answered.
 *
 * Key: `<id>-reading`.
 */
export function changePageReading(id: string): OrcaNode {
  return (
    <Box key={`${id}-reading`} align="center" paddingY="md">
      <Spinner label="Reading changes" />
    </Box>
  )
}

/**
 * When the list of the active changes, or the archive for `archived`, was last synced, in words (see
 * `timeFact`), or when the sample changes were loaded while they show.
 */
function synced(archived: boolean): string | undefined {
  if (read(dataSource) === 'sample')
    return timeFact('loaded', read(samplesLoadedAt))
  const at = read(syncedAt)
  return timeFact('synced', archived ? at.archive : at.changes)
}

/**
 * The title of the page of the change keyed `key` (see `changeKey`), which takes the main title's place in the
 * header (see `PageTitle`). Its line comes under the header's first one, which holds the workspace's name and the
 * header's buttons, so it is as wide as the panel. It starts with a back button at the left edge, and right after it
 * comes the change's name in `md` text, 16px, the largest Orca's Text has and two sizes up from the list's 12px names,
 * shortened with an ellipsis when it is too long, on one line. An archived change's name comes without its date, which
 * the dashboard under the header shows, and right after it comes an "Archived" badge, whole beside a long name too (see
 * `badgedTitle`). An active change, the usual one, has no badge.
 *
 * Under that line, from where the name starts to the panel's right edge, comes the change's goal, whole and in full
 * color, when it has one, and right after it, in the same paragraph, muted, facts about the change that its dashboard doesn't
 * show (see `changeFacts`), ending with when its list, the active changes or the archive, was last synced (see
 * `syncedAt`), or, for the sample changes, when they were loaded (see `samplesLoadedAt`); neither while the
 * change isn't listed (see `underTitle`).
 *
 * The back button and the name share a box with no gap, as a change's details button and name do
 * in the list's rows. The back button takes the 24px the details button takes there, so the name
 * starts 24px in, where the list's names start.
 *
 * The back button is a 24px "×" (Orca has no left-pointing icon), the size of the header's buttons
 * and ghost like them. It is named "Back to Changes" for screen readers, with the short tooltip
 * "Back".
 *
 * Keys: `<id>-title` for the line, `<id>-back` for the back button, `<id>-badge` for the badge's box, and those of
 * `underTitle` for the two.
 */
export function changePageTitle({
  id,
  key,
  change,
  onBack,
}: {
  id: string
  key: string
  change: Change | undefined
  onBack: () => void
}): PageTitle {
  const { archived, name } = readChangeKey(key)
  const line = (
    <Box key={`${id}-title`} direction="row" align="start" gap="sm">
      <Box grow width={0} direction="row" align="start" gap="none">
        <IconButton
          key={`${id}-back`}
          icon="close"
          label="Back to Changes"
          tooltip="Back"
          size="xs"
          variant="ghost"
          onPress={onBack}
        />
        {badgedTitle({ id, text: name, badge: archived ? 'Archived' : '' })}
      </Box>
    </Box>
  )
  const under = change
    ? goalAndFacts({
        id,
        change,
        inset: slot,
        facts: [...changeFacts(change), synced(archived)],
        bright: true,
      })
    : null
  return { line, under }
}

/**
 * The rows over the view of a change's page, for the page to pin under its dashboard, right above the body, so they
 * stay in place while the view scrolls: the change's artifact strip (see `artifactStrip`), which a change without
 * artifacts, such as one on a schema other than spec-driven, doesn't have, then the Log row or the Artifacts row while
 * its view shows (see `logRow` and `artifactsRow`), then the header of the view, with a line under it: over the Tasks
 * view, its groups' (see `tasksHeader`), and over the Log view's Spent, its phases' (see `spentHeader`).
 */
export function changePageHead({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): OrcaNode[] {
  const { view, artifact, logView } = shownOf(change, state)
  return [
    ...(change.artifacts.length > 0
      ? [artifactStrip({ id, change, state })]
      : []),
    ...(view === 'log' ? [logRow({ id, change, view: logView })] : []),
    ...(view === 'artifacts'
      ? [artifactsRow({ id, change, artifact, state })]
      : []),
    ...(view === 'tasks' ? tasksHeader({ id, change, state }) : []),
    ...(view === 'log' && logView === 'spent'
      ? spentHeader({ id, change, state })
      : []),
  ]
}

/**
 * The key of the box that a change's page scrolls in (see `ChangeSlots`): one for each change and each of its views,
 * with the artifact for Artifacts and the log's view for Log (see `shownOf`). Orca keeps how far a box is scrolled by
 * its key, so a press on another view opens that one at its top, and so does another change's page.
 */
export function changePageBodyKey({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): string {
  const { view, artifact, logView } = shownOf(change, state)
  const shown =
    view === 'log' ? logView : view === 'artifacts' ? artifact : view
  return `${id}-body-${changeKey(change)}:${shown}`
}

/**
 * The content of that page, under its pinned rows (see `changePageHead`): the view that shows (see `changeDetails`),
 * ending with its last row, such as the last task or "No tasks yet.".
 *
 * Keys: `<id>-content` for the content, and the details' own keys, as `changeDetails` gives them with `id`.
 */
export function changePageContent({
  id,
  change,
  state,
}: {
  id: string
  change: Change
  state: ChangeListState
}): OrcaNode {
  return (
    <Box key={`${id}-content`} gap="xs">
      <Box gap="none">{changeDetails({ id, change, state })}</Box>
    </Box>
  )
}
