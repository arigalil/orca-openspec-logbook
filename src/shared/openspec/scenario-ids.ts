/**
 * The IDs by which tasks name the scenarios of a spec, such as `[PAGE-003]`: a word in brackets that a scenario's title
 * starts with. Any word counts, in any form, as only a spec says which ones are IDs. One with a space in it isn't a
 * word, so "[Happy path] Signing in" is a title as it stands.
 */

/** A word in brackets, but for the text of a link, `[text](address)`. */
const ONE = String.raw`\[[^\][\s]+\](?!\()`
/** The same, with the word in group 1. */
const NAMED = /\[([^\][\s]+)\](?!\()/g

/**
 * The words in brackets of `text`, a task's, each once and in order: what may be IDs. Backticks don't count, as the
 * panel shows a task's text without them.
 */
export function idsIn(text: string): string[] {
  const words = text.replace(/`/g, '').matchAll(NAMED)
  return [...new Set([...words].map((word) => word[1]))]
}

/** Splits a scenario's title into the ID that it starts with, if any, and the rest. */
export function splitId(title: string): { id?: string; rest: string } {
  const [first] = title.matchAll(NAMED)
  return first?.index === 0
    ? { id: first[1], rest: title.slice(first[0].length).trimStart() }
    : { rest: title }
}

/**
 * A list of one ID or more, with nothing between two of them but a sign, "and" or "or", or both. Each list reads in one
 * way alone, so that a long one that ends in something else is no more work than any other text.
 */
const IDS = String.raw`${ONE}(?:(?:\s*[,;/&+、，；]\s*|\s+|)(?:(?:and|or)\s+)?${ONE})*`
/** Parentheses that hold nothing but a list of IDs, in group 2, and the space before them, in group 1. */
const IN_PARENTHESES = new RegExp(
  String.raw`(?<!\s)(\s*)[(（]\s*(${IDS})\s*[)）]`,
  'gi'
)
/** A sentence, or a part of one, that is a list of IDs, or that only says "covers" or "also covers" of one. */
const COVERS = new RegExp(
  String.raw`^[;；]?\s*(?:(?:also\s+)?covers:?\s*)?${IDS}[\s.!?。！？]*$`,
  'i'
)

/**
 * `text`, a task's without its backticks, without the IDs of the scenarios whose `titles`, by ID, are given:
 *
 * - Those in parentheses that hold nothing but a list of IDs go, and the parentheses with them once they are empty.
 * - A sentence, or a part of one after a semicolon, that is a list of such IDs goes whole, also with "Covers" or "Also
 *   covers" before it. The first one stays, as it is the task's name.
 * - Any other gives way to its scenario's title, in quotes, as do all of them where nothing else would be left.
 *
 * No other word goes, as it may say what to do with the scenario. The rest stays as it is, any other word in brackets
 * too.
 */
export function withoutIds(
  text: string,
  titles: ReadonlyMap<string, string>
): string {
  if (!idsIn(text).some((id) => titles.has(id))) return text
  const titled = (from: string) =>
    from.replace(NAMED, (word, id: string) =>
      titles.has(id) ? `"${titles.get(id)}"` : word
    )
  const sentences = sentencesOf(
    text.replace(IN_PARENTHESES, (whole, space: string, ids: string) => {
      const all = idsIn(ids)
      const unknown = all.filter((id) => !titles.has(id))
      if (unknown.length === all.length) return whole
      if (unknown.length === 0) return ''
      return `${space}(${unknown.map((id) => `[${id}]`).join(', ')})`
    })
  )
  const canGo = (part: string) =>
    COVERS.test(part) && idsIn(part).every((id) => titles.has(id))
  const kept = sentences.map((parts, i) => {
    if (i > 0 && parts.every(canGo)) return ''
    return parts.map((part, n) => {
      if (n === 0 || !canGo(part)) return part
      // The sentence that it ends keeps its full stop.
      return /[.!?。！？]?$/.exec(part)?.[0] ?? ''
    })
  })
  const left = sentences.flat().every(canGo) ? '' : titled(kept.flat().join(''))
  return /[\p{L}\p{N}]/u.test(left) ? left.trim() : titled(text)
}

/** A full stop that ends no sentence: that of a shortened word, as in "e.g." or "cf.", or the last of "then...". */
const SHORTENED = String.raw`(?:\p{L}\.\.|(?<![\p{L}\p{N}])(?:\p{L}\.\s?\p{L}|[Cc]f|[Vv]s|[Ee]x|[Ii]ncl|[Rr]efs?|[Nn]os?))\.`
/** Where a sentence starts, with the space before it (see `sentencesOf`). */
const STARTS = new RegExp(
  [
    String.raw`(?<=[.!?]["'”’»)\]]{0,3})(?<!${SHORTENED})\s+(?=[^\s\p{Ll}])`,
    String.raw`(?<=[。！？][”’」』）]{0,3})(?=[^\s”’」』）])`,
    String.raw`(?<!\n)\n\s*(?=[\p{Lu}\p{Lo}])`,
  ].join('|'),
  'gu'
)

/**
 * `text` in its sentences, each with the space before it, and in its parts: what comes before its first semicolon, then
 * what each semicolon starts. Where a sentence starts is a guess, and a wrong one should never cost a part of the text.
 * So it starts after a full stop or the like, but not with a small letter or after a word such as "e.g.". On a line of
 * its own, it starts with a capital letter, or with one of a script that has none: with anything else, such as an ID,
 * the line above may go on, as in a text wrapped at some width.
 */
function sentencesOf(text: string): string[][] {
  const at = [0, ...[...text.matchAll(STARTS)].map(({ index }) => index)]
  return at.map((start, i) => text.slice(start, at[i + 1]).split(/(?=[;；])/))
}
