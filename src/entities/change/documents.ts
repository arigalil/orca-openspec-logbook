import { atom, plugin, read, set } from 'orca'
import type {
  Change,
  Design,
  DocumentAnswer,
  DocumentId,
  ForWorkspace,
  Proposal,
} from '../../shared/openspec'
import {
  documentFiles,
  parseDesign,
  parseProposal,
} from '../../shared/openspec'
import { changeKey } from './keys'
import { focusedWorktree } from './memory'
import { sampleDesigns } from './sample-designs'
import { sampleProposals } from './sample-proposals'
import { dataSource } from './source'
import type { DrawnView, ViewRead } from './view-reads'
import { viewReads } from './view-reads'
import { reasonOf } from './worktree'

/** What each of a change's documents is parsed to. */
export type ParsedDocument = { proposal: Proposal; design: Design }

/** A document's text, and what it is parsed to. */
type Shown<Id extends DocumentId> = {
  kind: 'document'
  text: string
  parsed: ParsedDocument[Id]
}

/** What the worker found of a document, its text parsed once, as it lands. */
type DocumentFound<Id extends DocumentId> =
  Shown<Id> | Exclude<DocumentAnswer, { kind: 'document' }>

/** What is known of one of a change's documents (see `ViewRead`). */
export type DocumentRead<Id extends DocumentId = DocumentId> = ViewRead<
  DocumentFound<Id>
>

/** How each document is parsed. */
const parsers: { [Id in DocumentId]: (text: string) => ParsedDocument[Id] } = {
  proposal: parseProposal,
  design: parseDesign,
}

/** The sample changes' own documents, by the change's key. */
const sampleDocuments: {
  [Id in DocumentId]: Readonly<Record<string, string>>
} = {
  proposal: sampleProposals,
  design: sampleDesigns,
}

/** The ids of the documents, in the order of their artifacts. */
const documentIds = Object.keys(documentFiles) as DocumentId[]

/** Names one of a change's documents, `document` of the change keyed `key`, among all that are read. */
const documentKey = (key: string, document: DocumentId) => `${document}\n${key}`

/** A document's view that the panel drew, `of` its `documentKey` and read for its `versionOf`. */
type DocumentView = DrawnView & { key: string; document: DocumentId }

/** The reads of the documents whose views show (see `ViewReads`). */
const documentViews = viewReads<DocumentView, DocumentFound<DocumentId>>({
  ask: async ({ key, document }) => {
    const { workspaceId, ...answer }: DocumentAnswer & ForWorkspace =
      await plugin.request('openspec.document', { key, document })
    return {
      workspaceId,
      answer:
        answer.kind === 'document'
          ? { ...answer, parsed: parsers[document](answer.text) }
          : answer,
    }
  },
  // What is parsed of a text is the same when the text is.
  isSame: (a, b) =>
    a.kind === 'document' && b.kind === 'document'
      ? a.text === b.text
      : a.kind === b.kind,
})

/** What reading each change's documents found, by document and change (see `documentKey`). */
export const documentData = documentViews.data

/** The document (see `documentKey`) that the last press couldn't open, and why; null for none (see `openDocument`). */
const openFailure = atom<{ of: string; reason: string } | null>(null)
/** The number of the newest press on the button that opens a file: only its failure shows. */
let newestOpen = 0

/**
 * Names the state of a change's folder that `document` was read in: its last-modified time, which any file of it
 * moves, and whether it has the document, as a file that goes away can leave that time as it was.
 */
function versionOf(
  { lastModified, artifacts }: Change,
  document: DocumentId
): string {
  return `${lastModified} ${artifacts.find(({ id }) => id === document)?.status}`
}

/** Starts a new drawing pass: the documents' views it draws note themselves again (see `noteDocumentView`). */
export const startDocumentViews = documentViews.start

/** Notes, while drawing, that the view of `document` of `change` shows. */
export function noteDocumentView(change: Change, document: DocumentId): void {
  const key = changeKey(change)
  documentViews.note({
    of: documentKey(key, document),
    key,
    document,
    version: versionOf(change, document),
  })
}

/**
 * Reads each document whose view the last pass drew (see `noteDocumentView`) and that needs it (see `ViewReads`). It also
 * takes away why a file couldn't be opened once the view that says so is left. The sample changes have documents of their
 * own (see `documentOf`).
 */
export function refreshDocuments(): void {
  const failure = read(openFailure)
  if (failure && !documentViews.isDrawn(failure.of)) set(openFailure, null)
  documentViews.refresh()
}

/** Asks for every document read before, or whose last read failed, to be read again while its view shows (see `ViewReads`). */
export const { stale: staleDocuments, retry: retryDocuments } = documentViews

/** Drops the documents' reads still running (see `dropReads`). */
export const dropDocumentReads = documentViews.drop

/**
 * Forgets the documents read, and drops the reads still running, as the panel turns to another worktree or to the
 * sample changes. A press that still opens a file no longer counts either: a change there may have the same key.
 */
export function forgetDocuments(): void {
  documentViews.forget()
  newestOpen += 1
  set(openFailure, null)
}

/** Has what was read of the documents of the change keyed `from` show for the one keyed `to` (see `ViewReads`). */
export function moveDocuments(from: string, to: string): void {
  documentViews.move(
    documentIds.map((document) => [
      documentKey(from, document),
      documentKey(to, document),
    ])
  )
}

/** The sample documents parsed so far, each once, by document and change (see `documentKey`). */
const parsedSamples = new Map<string, DocumentRead>()

/**
 * What is known of `document` of the change keyed `key`, for its view: the sample changes' own while
 * they show, else what reading it found, or undefined before a first read has finished.
 */
export function documentOf<Id extends DocumentId>(
  key: string,
  document: Id
): DocumentRead<Id> | undefined {
  const of = documentKey(key, document)
  // Each entry is what `document`'s own parser made, which its key names but its type can't say.
  if (read(dataSource) !== 'sample')
    return read(documentData)[of] as DocumentRead<Id> | undefined
  const known = parsedSamples.get(of)
  if (known) return known as DocumentRead<Id>
  const text = sampleDocuments[document][key]
  const sample: DocumentRead<Id> = {
    answer:
      text === undefined
        ? { kind: 'no-document' }
        : { kind: 'document', text, parsed: parsers[document](text) },
    error: '',
  }
  parsedSamples.set(of, sample)
  return sample
}

/**
 * Opens `document` of the change keyed `key` in an editor tab of Orca, on the person's press. The worker is told
 * which worktree the panel shows, as Orca may focus another before it looks. Why it couldn't
 * shows in the document's view (see `openErrorOf`) until the next press, or until that view is left.
 */
export async function openDocument(
  key: string,
  document: DocumentId
): Promise<void> {
  const number = ++newestOpen
  if (read(openFailure)) set(openFailure, null)
  try {
    const workspaceId = read(focusedWorktree)?.id
    await plugin.request('openspec.openDocument', {
      key,
      document,
      ...(workspaceId === undefined ? {} : { workspaceId }),
    })
  } catch (error) {
    if (number === newestOpen)
      set(openFailure, {
        of: documentKey(key, document),
        reason: reasonOf(error),
      })
  }
}

/** Why the last press couldn't open `document` of the change keyed `key`, or '' (see `openDocument`). */
export function openErrorOf(key: string, document: DocumentId): string {
  const failure = read(openFailure)
  return failure?.of === documentKey(key, document) ? failure.reason : ''
}
