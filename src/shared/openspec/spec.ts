/**
 * Parses a spec, a main one or a change's delta, into its requirements with their scenarios, as OpenSpec 2.5.0 reads
 * them. A requirement is a heading `### Requirement: <title>` in any `##` section, and in a main spec's "Requirements"
 * any `###` heading. Each `####` heading under it is a scenario's, whose text goes on to the next `##`, `###` or `####`
 * heading. A heading in a code block is an example, and counts as text. What is in a comment is left out, as in a
 * proposal, though OpenSpec reads it. Both kinds of heading are taken as they are written, as an ID in one may be a link
 * too, by its address at the file's end, `[PAGE-1]: https://…`.
 */

import type { Part } from './markdown'
import { headingOf, parseSections, plainText, splitAt } from './markdown'
import { splitId } from './scenario-ids'

/**
 * A scenario: the ID that its title starts with, if any, its title without that and without marks, and its `text`, what
 * the file says under the title, as Markdown.
 */
export type Scenario = { id?: string; title: string; text: string }

/** A requirement: its title without marks, and its scenarios in the file's order. */
export type Requirement = { title: string; scenarios: Scenario[] }

/** Parses the text of a spec (see this file's header). */
export function parseSpec(text: string): Requirement[] {
  const sectionOf = ({ title: section, lines }: Part): Requirement[] => {
    const labelled = !/^requirements$/i.test(section)
    return splitAt(lines, 3).parts.flatMap(({ heading, lines: body }) => {
      const title = said(heading)
      if (labelled && !/^Requirement:\s*\S/i.test(title)) return []
      return [
        {
          title: plainText(title.replace(/^Requirement:\s*/i, '')),
          scenarios: splitAt(body, 4).parts.map(scenarioOf),
        },
      ]
    })
  }
  return parseSections(text, sectionOf, isTitle).sections.flat()
}

/** Whether `line` is the heading of a requirement or a scenario. */
const isTitle = (line: string) => [3, 4].includes(headingOf(line)?.level ?? 0)

/** What a heading says, with its marks: those of an ID, as in `[PAGE_1]`, are no marks of a style. */
const said = (heading: string) => headingOf(heading)?.text ?? ''

function scenarioOf({ heading, lines }: Part): Scenario {
  const { id, rest } = splitId(said(heading).replace(/^Scenario:\s*/i, ''))
  return {
    ...(id === undefined ? {} : { id }),
    // A title that is an ID alone keeps it, so that its row says something.
    title: plainText(rest) || id || '',
    // Without the blank lines around it, but with the first line's indent, which the next ones share.
    text: lines
      .join('\n')
      .replace(/^(?:[ \t]*\n)+/, '')
      .trimEnd(),
  }
}
