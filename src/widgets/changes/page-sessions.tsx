import type { OrcaNode } from 'orca'
import { Box, Text } from 'orca'
import { changeKey } from '../../entities/change'
import type { Change } from '../../shared/openspec'
import { indent, markWidth, mutedLine, slot, treeNode } from '../../shared/ui'
import { agoText, chatButton, statusWords } from './chat-row'
import { chatMark } from './list'
import type { SessionRow } from './session-rows'
import { sessionRows } from './session-rows'

/**
 * Where the rows' marks start, for their titles to start under the text of the dashboard's first cell and the change's
 * name, a `slot` in: so the marks stand under the line before that cell, and the title row's back button.
 */
const markInset = slot - markWidth

/**
 * The space between what an open session's row ends with and its button. A task's time has none before its own, but that
 * one's plus is about 1px further in than this one's icon: so the two look equally far from their icons.
 */
const beforeButton = 1

/** What the row of a session ends with: what it spent on the change, else how it is doing, or how long ago it was there. */
function rowEndOf({ amount, status, lastAt }: SessionRow): OrcaNode {
  const words = amount ?? (status && statusWords[status])
  if (words === undefined) return agoText(lastAt)
  return (
    <Text size="xs" muted>
      {words}
    </Text>
  )
}

/**
 * The sessions that worked on `change`, for its page's dashboard to show between its cells and its progress (see
 * `dashboard`), in a box of their own, or null for a change whose log names none (see `sessionRows`, which says which
 * show and in what order). Each is a row 24px tall: for an open one the mark it has in the Sessions footer, else a
 * bullet; its title, shortened with an ellipsis when it is too long; what it spent on the change (see `rowEndOf`); and
 * for an open one, 1px after that (see `beforeButton`), the button that shows it in Orca (see `chatButton`), in whose
 * place the others have room as wide, so that all of them end in line. A muted line counts those left out, "2 more",
 * and another says why the one last gone to didn't show.
 *
 * Keys: `<id>-sessions` for the box, `<id>-session-<session>` for a row and `<id>-session-go-<session>` for its button,
 * and `<id>-sessions-more` and `<id>-sessions-failed` for the two lines.
 */
export function changeSessions({
  id,
  change,
}: {
  id: string
  change: Change
}): OrcaNode {
  const { rows, more, failed } = sessionRows(change)
  if (rows.length === 0) return null
  const anyOpen = rows.some(({ status }) => status !== undefined)
  return (
    <Box key={`${id}-sessions`} gap="none" shrink={false}>
      {[
        ...rows.flatMap((row) =>
          treeNode({
            key: `${id}-session-${row.id}`,
            inset: markInset,
            lead: {
              mark: row.status ? chatMark(row.status) : { kind: 'bullet' },
            },
            text: row.title,
            trailing: <Box shrink={false}>{rowEndOf(row)}</Box>,
            end: row.status
              ? [
                  indent(beforeButton),
                  chatButton({
                    key: `${id}-session-go-${row.id}`,
                    title: row.title,
                    terminalId: row.terminalId,
                    page: changeKey(change),
                  }),
                ]
              : anyOpen
                ? [indent(beforeButton + slot)]
                : [],
          })
        ),
        ...(more > 0
          ? [mutedLine(`${id}-sessions-more`, slot, `${more} more`)]
          : []),
        ...(failed === undefined
          ? []
          : [
              mutedLine(
                `${id}-sessions-failed`,
                slot,
                `Couldn't open the session: ${failed}`
              ),
            ]),
      ]}
    </Box>
  )
}
