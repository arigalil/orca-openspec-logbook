import type { OrcaNode, Tone } from 'orca'
import { Badge, Box, Text } from 'orca'
import { indent, slot } from './layout'

/**
 * `text`, a truncating Text, in the room its row has left, and before it, 4px apart, `prefix` in
 * muted 12px text that keeps its width: a group's number or an archived change's date. With `tail`, a
 * box that keeps its width, that stands right after the text, 4px on: after its last letter when it is
 * short, and after its ellipsis when it is too long.
 */
export function prefixedText(
  prefix: string | undefined,
  text: OrcaNode,
  tail?: OrcaNode
): OrcaNode {
  const rest = tail ? (
    <Box grow width={0} direction="row" align="center" gap="xs">
      {[<Box minWidth={0}>{text}</Box>, tail]}
    </Box>
  ) : (
    <Box grow width={0}>
      {text}
    </Box>
  )
  if (prefix === undefined) return rest
  return (
    <Box grow width={0} direction="row" align="center" gap="xs">
      <Box shrink={false}>
        <Text size="xs" muted>
          {prefix}
        </Text>
      </Box>
      {rest}
    </Box>
  )
}

/** The marks that a name in quotes stands between: double and single ones, straight, curly or of another script. */
const quoteMarks = `"'“”„‘’‚«»‹›「」『』`

/** The names that stand out in a text where it has them in quotes, each with its tone, `neutral` for the text's own. */
export type NameTones = ReadonlyMap<string, Tone>

/**
 * Where `text` has one of `names` in quotes, whole and right between two quotation marks, in order: from `start` up to
 * `end`, the name alone, or together with the quotes around it where it has a tone of its own. Of two such names with one
 * mark between them, the first has it.
 */
export function quotedNames(
  text: string,
  names: NameTones
): { start: number; end: number; tone: Tone }[] {
  const words = [...names.keys()]
    .filter((name) => name !== '')
    .map((name) => name.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&'))
  if (words.length === 0) return []
  const quoted = new RegExp(
    `(?<=[${quoteMarks}])(?:${words.join('|')})(?=[${quoteMarks}])`,
    'g'
  )
  let end = 0
  return [...text.matchAll(quoted)].map(({ 0: name, index }) => {
    const tone = names.get(name) ?? 'neutral'
    const quote = tone === 'neutral' ? 0 : 1
    const start = Math.max(end, index - quote)
    end = index + name.length + quote
    return { start, end, tone }
  })
}

/** A muted 12px line keyed `key`, `inset` in, as tall as a row: 4px above and below its 16px text. */
export function mutedLine(key: string, inset: number, text: string): OrcaNode {
  return (
    <Box key={key} direction="row" gap="none" paddingY="xs">
      {indent(inset)}
      <Text size="xs" muted>
        {text}
      </Text>
    </Box>
  )
}

/**
 * A page's title, as the panel's header draws it: `line`, its first line, beside the header's buttons, or on a change's
 * page under them, and `under`, what comes under that line, as wide as the panel, or null for nothing.
 */
export type PageTitle = { line: OrcaNode; under: OrcaNode }

/**
 * A title on one line, in the room its row has left: `text` in `md` text, 16px and medium, one step bolder than
 * other text, shortened with an ellipsis when it is too long, and right after it, 8px on, `badge`, a neutral Badge that keeps its size, so the badge
 * follows a short title and stays in view beside a long one; none when it is ''.
 *
 * Key: `<id>-badge` for the badge's box.
 */
export function badgedTitle({
  id,
  text,
  badge,
}: {
  id: string
  text: string
  badge: string
}): OrcaNode {
  return (
    <Box grow width={0} direction="row" align="center" gap="sm">
      <Box minWidth={0}>
        <Text size="md" weight="medium" truncate>
          {text}
        </Text>
      </Box>
      {badge === '' ? null : (
        <Box key={`${id}-badge`} shrink={false}>
          <Badge>{badge}</Badge>
        </Box>
      )}
    </Box>
  )
}

/**
 * What comes under a title's line (see `PageTitle`), or under a change's row in a list, `inset` in, where the
 * title's text starts, and from there to the middle of the icon button at the right edge over it, half a `slot` from that
 * edge: one paragraph of muted 12px text that wraps, with `subtitle`, a sentence on what the title
 * names, and right after it, after a dot, `description`, facts about it. Either can be '' and then doesn't show,
 * nor does the dot; with neither this is null. After a subtitle, the spaces before the dots don't break, so a dot
 * ends a line rather than starts one. With `bright`, `subtitle` is in full color, so it stands out from the facts
 * after it, which stay muted.
 *
 * Keys: `<id>-under` for the row and `<id>-description` for the paragraph's box.
 */
export function underTitle({
  id,
  inset = 0,
  subtitle = '',
  description,
  bright = false,
}: {
  id: string
  inset?: number
  subtitle?: string
  description: string
  bright?: boolean
}): OrcaNode {
  if (subtitle === '' && description === '') return null
  const facts =
    description === '' ? '' : ` · ${description}`.replaceAll(' · ', '\u00a0· ')
  return (
    <Box key={`${id}-under`} direction="row" gap="none">
      {inset === 0 ? null : indent(inset)}
      <Box key={`${id}-description`} grow width={0}>
        {bright && subtitle !== '' ? (
          <Text size="xs">
            {subtitle}
            {facts === '' ? null : (
              <Text size="xs" muted>
                {facts}
              </Text>
            )}
          </Text>
        ) : (
          <Text size="xs" muted>
            {subtitle === '' ? description : `${subtitle}${facts}`}
          </Text>
        )}
      </Box>
      {indent(slot / 2)}
    </Box>
  )
}
