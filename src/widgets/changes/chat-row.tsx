// What the rows of sessions share, those of the Sessions footer (src/app/sessions.tsx) and those of a change's page
// (page-sessions.tsx), so that a session looks and acts alike in both. Its mark is `chatMark`'s.
import type { OrcaNode } from 'orca'
import { IconButton, RelativeTime, Text } from 'orca'
import { goToChat } from '../../entities/chat'
import type { ChatStatus } from '../../shared/openspec'

/** What an open chat's row says of how it is doing. */
export const statusWords: Readonly<Record<ChatStatus, string>> = {
  working: 'working',
  'needs-you': 'needs you',
  idle: 'idle',
}

/**
 * How long ago `at` was, muted, "5m ago", which Orca keeps current. A RelativeTime takes no size, but has that of the
 * text it stands in, here 12px, and it needs its own `muted`, as it sets its own color.
 */
export const agoText = (at: number): OrcaNode => (
  <Text size="xs">
    <RelativeTime at={at} format="short" muted />
  </Text>
)

/**
 * The button at the end of an open chat's row, keyed `key`, that shows the chat in Orca, as clicking its terminal
 * does. It looks as the one that opens a change's page, in line with it, and is disabled where Orca doesn't know the
 * chat's terminal, as for a sample chat. A closed chat has no terminal to show, and so no button. On a change's page,
 * `page` is the change's key, for a failure to show there (see `goToChat`).
 */
export function chatButton({
  key,
  title,
  terminalId,
  page,
}: {
  key: string
  title: string
  terminalId: string | undefined
  page?: string
}): OrcaNode {
  return (
    <IconButton
      key={key}
      icon="open-external"
      label={`Open the session ${title}`}
      tooltip="Open session"
      size="xs"
      variant="ghost"
      onPress={() => {
        if (terminalId !== undefined) void goToChat(terminalId, page)
      }}
      {...(terminalId === undefined ? { disabled: true } : {})}
    />
  )
}
