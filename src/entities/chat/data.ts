import { atom, plugin, read, set } from 'orca'
import type {
  AgentState,
  ChatStatus,
  ChatsAnswer,
  ForWorkspace,
  LinkedChat,
} from '../../shared/openspec'
import { chatStatuses, shortened } from '../../shared/openspec'
import { footerChoice, isChatOpen } from './choices'
import { sampleChats, sampleLinked } from './samples'

/** The chats of a worktree, as the worker found them. */
export type Chats = Extract<ChatsAnswer, { kind: 'chats' }>

/**
 * Reading the focused worktree's chats, while the worktree's changes show: the worker's last answer (null until
 * a read first finishes) and the last read's error message ('' once a read works). It holds only what the panel
 * draws: whether a read runs, or is due, are plain variables (see `chatReads`).
 */
type ChatsData = { answer: ChatsAnswer | null; error: string }
const unread: ChatsData = { answer: null, error: '' }
const chatsData = atom<ChatsData>(unread)

/**
 * The sessions of the change whose page shows, wherever they ran: `now`, what the last read that looked them up found
 * of each, none after a read without such a page; and the `titles` of all that any read found, by the session as a log
 * names it (see `LinkedChat`). A title outlasts its page, which may open again, or follow its change into the archive,
 * but a status doesn't, as nothing keeps it current then.
 */
type LinkedChats = {
  now: readonly LinkedChat[]
  titles: Readonly<Record<string, string>>
}
const noLinks: LinkedChats = { now: [], titles: {} }
const linkedChats = atom<LinkedChats>(noLinks)

/**
 * Why Orca didn't show the last chat that the person wanted to go to, or null (see `goToChat`), and where they pressed
 * its button: on the page of the change keyed `page`, or in the footer, without one.
 */
export const goError = atom<{ reason: string; page?: string } | null>(null)

/**
 * What the reads need to know of the rest of the panel, which this slice can't look up itself: whether the panel
 * is visible, as a hidden one reads nothing; whether an answer was read for a worktree other than the one
 * the panel follows, as such an answer changes nothing; the key of the worktree's change whose page shows, whose
 * sessions are looked up too, or '' while none does; and whether the reads of the changes looked for the one with a
 * key and found it nowhere.
 */
export type ChatReadsContext = {
  isVisible: () => boolean
  isForAnotherWorktree: (answer: ForWorkspace) => boolean
  openChange: () => string
  isMissing: (key: string) => boolean
}
let context: ChatReadsContext = {
  isVisible: () => false,
  isForAnotherWorktree: () => false,
  openChange: () => '',
  isMissing: () => false,
}

/**
 * The number of the newest read, whose answer alone lands; whether it still runs; and whether another is due: one
 * asked for while a read ran or the panel was hidden. Plain variables, as nothing draws them.
 */
let newestRead = 0
let reading = false
let due = false

/** Ends once the reads now running have, one asked for meanwhile too. */
let reads: Promise<void> = Promise.resolve()

/** The key of the change whose sessions the last answer looked up, or '' for none. */
let lookedUp = ''

/**
 * By session, the state that Orca last named for an agent of the page's that no read found open, though Orca says it
 * runs: naming it again is no news (see `isLinkedNews`). A session leaves it as soon as a read finds its status.
 */
const unresolved = new Map<string, AgentState>()

/** Whether the marks of the chats that need the person have their full size now, or else are small (see `pulse`). */
const full = atom(true)

/** Whether those marks have their full size now. */
export function isMarkFull(): boolean {
  return read(full)
}

/** Drops the read still running, if any: its answer won't land, and no other is due after it. */
function dropRead(): void {
  newestRead += 1
  reading = false
  due = false
  reads = Promise.resolve()
}

/**
 * Starts a run of the panel, in the `given` context, with no read running and the marks full: `setup` calls it
 * first, as a variable outlives a run where the module stays loaded, as in the tests.
 */
export function startChatReads(given: ChatReadsContext): void {
  context = given
  dropRead()
  if (!read(full)) set(full, true)
}

/** Forgets the chats read, and drops any read still running, so the footer waits for its next read, as for its first. */
export function forgetChats(): void {
  dropRead()
  lookedUp = ''
  unresolved.clear()
  if (read(chatsData) !== unread) set(chatsData, unread)
  if (read(linkedChats) !== noLinks) set(linkedChats, noLinks)
  forgetGoError(() => true)
}

/** Forgets why the last chat gone to didn't show, where it `matches` where its button was pressed (see `goError`). */
function forgetGoError(matches: (page: string | undefined) => boolean): void {
  const error = read(goError)
  if (error !== null && matches(error.page)) set(goError, null)
}

/** Whether a read of the chats runs, and whether another is due: what the heartbeat goes by (see `setup`). */
export function chatReads(): { reading: boolean; due: boolean } {
  return { reading, due }
}

/**
 * Notes what a read gave, the page's sessions apart from the footer's chats, setting nothing when it learned nothing,
 * so the panel isn't drawn again. `asked` is the key of the change that the read named, or ''.
 *
 * Without `linked` though it asked, Orca couldn't look the sessions up: they show as closed, by their titles, as a
 * status and a terminal may be long out of date. With no session where the last answer found some, the change's log is
 * no longer in its place, as after an archive: what is known stays until the page follows the change, or nothing has it.
 */
function land(answer: ChatsAnswer & ForWorkspace, asked: string): void {
  if (context.isForAnotherWorktree(answer)) return
  const { linked, ...chats }: ChatsAnswer & { linked?: LinkedChat[] } = answer
  if (asked === '') landLinked([])
  else if (linked === undefined)
    landLinked(
      read(linkedChats).now.map(({ session, title }) => ({
        session,
        ...(title === undefined ? {} : { title }),
      }))
    )
  else if (linked.length > 0 || asked !== lookedUp || context.isMissing(asked))
    landLinked(linked)
  lookedUp = asked
  const held = read(chatsData)
  // As text: an answer lists at most 20 chats, and the worker builds each one alike.
  if (JSON.stringify(chats) !== JSON.stringify(held.answer)) {
    set(chatsData, { answer: chats, error: '' })
    forgetGoError((page) => page === undefined)
  } else if (held.error !== '') set(chatsData, { ...held, error: '' })
}

/** Notes what a read found of the sessions of the page's change: none for a read without a page. */
function landLinked(now: readonly LinkedChat[]): void {
  const held = read(linkedChats)
  if (JSON.stringify(now) === JSON.stringify(held.now)) return
  const titles = { ...held.titles }
  for (const { session, title, status } of now) {
    if (title !== undefined) titles[session] = title
    if (status !== undefined) unresolved.delete(session)
  }
  set(linkedChats, { now, titles })
  forgetGoError((page) => page !== undefined)
}

/**
 * Reads the focused worktree's chats through the plugin's worker into the footer (see `shownChats`), and while a
 * change's page shows, that change's sessions into it (see `linkedChat`). One read runs
 * at a time: asked for again meanwhile, however often, it reads once more after the one that runs. Asked for
 * while the panel is hidden, it reads nothing, and is due once the panel shows. A failed read keeps the chats
 * the last one found, and its message shows above them. It never rejects.
 */
export async function readChats(): Promise<void> {
  if (reading || !context.isVisible()) {
    due = true
    return
  }
  reads = readWhileDue()
  await reads
}

/** Reads the chats, and once more for as long as a read is due by the end of the last. */
async function readWhileDue(): Promise<void> {
  const number = ++newestRead
  reading = true
  do {
    due = false
    try {
      const change = context.openChange()
      const answer = await (change === ''
        ? plugin.request('openspec.chats')
        : plugin.request('openspec.chats', { change }))
      if (number !== newestRead) return
      land(answer, change)
    } catch (error) {
      if (number !== newestRead) return
      const reason = reasonOf(error)
      if (read(chatsData).error !== reason)
        set(chatsData, { ...read(chatsData), error: reason })
    }
  } while (due && context.isVisible())
  reading = false
}

/** What an error says. */
const reasonOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/**
 * Has Orca show the open chat whose terminal is `terminalId`, for a press in the footer, or on the page of the change
 * keyed `page`. Where it can't, as for one closed since the last read, the chats are read again, and the reason shows
 * where the button was pressed (see `goError`) until a read finds the chats there changed or the person goes to
 * another. A read that ran already may be older than the press, so it waits for the one after that too: whichever
 * finds the chat closed would take the reason away again. It never rejects.
 */
export async function goToChat(
  terminalId: string,
  page?: string
): Promise<void> {
  forgetGoError(() => true)
  try {
    await plugin.request('openspec.focusChat', { terminalId })
  } catch (error) {
    await readChats()
    await reads
    set(goError, {
      reason: reasonOf(error),
      ...(page === undefined ? {} : { page }),
    })
  }
}

/**
 * Whether what Orca says of a chat's agent, its `state`, is news to the panel: Orca sends it with every tool
 * call, mostly with the state that the footer shows already. It counts as news too while a read runs, which may
 * have looked before the state changed, for a chat the footer doesn't list, and before the first answer. Where the
 * worker found nowhere to read from, it is none: no chat shows there.
 */
export function isChatNews({
  sessionId,
  state,
}: {
  sessionId?: string
  state: AgentState
}): boolean {
  const { answer } = read(chatsData)
  if (reading || answer === null) return true
  if (answer.kind !== 'chats') return false
  return (
    answer.open.find((chat) => chat.id === sessionId)?.status
    !== chatStatuses[state]
  )
}

/**
 * The same for a chat of another worktree: news only where it is one that the last read found on the change whose page
 * shows, with a state other than the one its row shows already. For one that shows as closed, it notes the state, which
 * is news once: where the read it leads to finds no status either, the same state again, with each tool call, would
 * lead to another such read.
 */
export function isLinkedNews({
  sessionId,
  state,
}: {
  sessionId?: string
  state: AgentState
}): boolean {
  if (sessionId === undefined || context.openChange() === '') return false
  const chat = read(linkedChats).now.find(({ session }) =>
    isSession(sessionId, session)
  )
  if (chat === undefined) return false
  if (chat.status !== undefined)
    return reading || chat.status !== chatStatuses[state]
  if (unresolved.get(chat.session) === state) return false
  unresolved.set(chat.session, state)
  return true
}

/** Whether `id` is the session that a log names `session`, by the first 8 characters of its id. */
const isSession = (id: string, session: string) => id.slice(0, 8) === session

/**
 * What is known of the session that a change's log names `session`, for its row on that change's page: its title, unless
 * Orca was never found to list it, and while it is open its status and its terminal. The footer's word on a chat it
 * lists as open comes first, so that the two always agree. While the sample changes show (`sampleShown`), the sample
 * chats and titles are all there is.
 */
export function linkedChat(session: string, sampleShown: boolean): LinkedChat {
  const chats = shownChats(sampleShown)?.chats
  const open = chats?.open.find(({ id }) => isSession(id, session))
  if (open)
    return {
      session,
      title: shortened(open.title),
      status: open.status,
      ...(open.terminalId === undefined ? {} : { terminalId: open.terminalId }),
    }
  const { now, titles } = sampleShown
    ? { now: sampleLinked, titles: {} as LinkedChats['titles'] }
    : read(linkedChats)
  const title =
    titles[session]
    ?? chats?.earlier.find(({ id }) => isSession(id, session))?.title
  return {
    ...now.find((chat) => chat.session === session),
    session,
    ...(title === undefined ? {} : { title: shortened(title) }),
  }
}

/**
 * What the footer shows: the chats the last read that worked found, none before one has, and the last read's error
 * message, '' once a read works. While the sample changes show (`sampleShown`), the sample chats. Null when there
 * is nothing to show: before the first read, with nowhere to read from, and without a chat to list.
 */
export function shownChats(
  sampleShown: boolean
): { chats?: Chats; error: string } | null {
  if (sampleShown) return { chats: sampleChats, error: '' }
  const { answer, error } = read(chatsData)
  if (answer === null) return error === '' ? null : { error }
  if (answer.kind !== 'chats') return null
  if (answer.openCount === 0 && answer.earlierCount === 0 && error === '')
    return null
  return { chats: answer, error }
}

/**
 * How the open chat on the change keyed `key` is doing, or `undefined` without one. A chat is on one change at most:
 * the one it logged on last, the first of its `changes`. Of several chats on the change, it is the one that needs the
 * person, else one that works, else an idle one: the order in which the answer lists them.
 */
export function statusOn(
  key: string,
  sampleShown: boolean
): ChatStatus | undefined {
  return shownChats(sampleShown)?.chats?.open.find(
    ({ changes }) => changes[0] === key
  )?.status
}

/**
 * Has the marks of the chats that need the person pulse: full, small and full again from one call to the next, as Orca
 * animates none itself, and draws no animated image in a panel. The panel's heartbeat calls it each second while the
 * footer can show, and with it a change's page, whose sessions of other worktrees count too. Each step draws the panel,
 * so without such a chat it sets nothing, but for leaving the marks full, as the next one starts.
 */
export function pulse(sampleShown: boolean): void {
  const needYou =
    (shownChats(sampleShown)?.chats?.needYou ?? 0) > 0
    || (context.openChange() !== ''
      && read(linkedChats).now.some(({ status }) => status === 'needs-you'))
  if (needYou || !read(full)) set(full, !read(full))
}

/**
 * What the footer draws under its heading, as the person left it (see `footerChoice`), or with all of it open, its
 * earlier chats too, for `allOpen`: the titles of its chats, the keys of their changes, and how many lines count those
 * left out. Null when it shows none (see `shownChats`). For rows that have to fit in what Orca accepts beside it.
 */
export function footerContent(
  sampleShown: boolean,
  { allOpen }: { allOpen: boolean }
): { titles: string[]; changes: string[]; lines: number } | null {
  const shown = shownChats(sampleShown)
  if (!shown) return null
  if (!shown.chats) return { titles: [], changes: [], lines: 0 }
  const { open, openCount, earlier, earlierCount } = shown.chats
  const choice = allOpen ? { open: true, earlier: true } : read(footerChoice)
  const branches: {
    chats: (Chats['open'] | Chats['earlier'])[number][]
    count: number
  }[] = [
    ...(choice.open ? [{ chats: open, count: openCount }] : []),
    ...(choice.open && choice.earlier
      ? [{ chats: earlier, count: earlierCount }]
      : []),
  ]
  const listed = branches.flatMap(({ chats }) => chats)
  const opened = listed.filter(({ id }) => allOpen || isChatOpen(id))
  return {
    titles: listed.map(({ title }) => title),
    changes: opened.flatMap(({ changes }) => changes),
    lines:
      opened.filter(({ moreChanges }) => moreChanges > 0).length
      + branches.filter(({ chats, count }) => count > chats.length).length,
  }
}
