# Design

## Context

See proposal.md for why. What the change builds on:

- **Claude Code's session files**, `~/.claude/projects/<folder>/<session id>.jsonl`. The folder is the worktree's path with a dash for every character but A–Z, a–z and 0–9. One of more than 200 characters is cut there, and ends in a dash and a number made of the whole path. Each entry has its time, and those of an answer its tokens and calls. Claude Code deletes a file after 30 days by default.
- **Orca's event** `agent.status.changed`. It comes for every workspace, about once per call of an agent, and starts the worker if it doesn't run. Orca stops a worker that heard nothing for 5 minutes.
- **The log's format** in `src/shared/openspec/timing.ts`, which the panel and `pnpm run timing` read.

The rules below, tried on this project's 160 session files, 2 GB, take 2 seconds. Against the hook's logs of 49 archived changes they give 40.62 hours for 40.81 and $961 for $965, each change within 7%. All 696 ticks are under the right change, and all documents but two, which the hook dated at the end of a turn. The edits' times came from the hook's logs. How soon the plugin finds an edit by itself was tried in Orca (see The trial in Orca).

For 25 of Orca's chats without subagents, the cost is 7% under Claude Code's own total. Each request of the conversation counts once. The total also has requests that Claude Code makes beside it, and their tokens are in no entry. The hook leaves them out as well. (The prototype's 5% was wrong: it counted a copied session's requests twice.)

## Goals / Non-Goals

**Goals:**

- The worker does all of it: no other process, no hook, nothing in Claude Code's settings.
- One rule says whose an edit is, and one place holds the numbers.

**Non-Goals:**

- The hook's rules for rare cases, which fill most of the 100 lines of its header. What that leaves open is under Risks.

## Decisions

### The worker does it, woken by Orca's event

`orca-plugin.json` lists the event. For a worktree whose project is on, a pass (below) runs a second after it and takes in all events until then. One more runs 3 seconds after the last event, as entries can come late. The second's wait also lets the timing hook finish first, so the plugin can see that it logs the turn. The panel's own reads start a pass too, which catches up on what no event told.

Alternatives:

- Orca loads the hook. It can do so only in terminals that it starts, not in its chat, and the hook needs `node`.
- Orca's own tool hooks. They cover terminals alone too, and a plugin that uses them has its worker running all the time.
- Read only while the panel shows. With a look every two minutes, the prototype missed 187 of the 932 documents.

### A pass reads first and looks second

1. It reads what the worktree's session files gained, by whole lines. Two worktrees whose paths differ only in such characters, as `/app/v2` and `/app-v2`, have one folder for these files. So the first entry with a folder in one of them (`cwd`) tells which of the two a session works in. The worker keeps that in mind and doesn't store it, so after a restart the session's next entry tells it again.
2. It looks at the active changes' ticks and documents, compares them with the last look, and finds the folders that came into the archive since. Of the other files at the top of a change's folder, such as `.openspec.yaml`, it only notes that they were saved: no line tells of them, but they show who works there. An edit has its file's save time, in whole milliseconds, as the sessions' entries have theirs. An archive has the time of its move, which changes both its folder's `ctime` and the `mtime` of `archive/`: the earlier of the two, as a file made in the folder later changes only the first, and another archive only the second. So the last look need not hold the archive's names, which only grow in number. It does hold a change that is away, as while another branch is checked out, for 30 days.
3. It gives each edit to a session, and makes the lines. They are appended once the bookmark is stored that has them (see "The storage holds a bookmark").

As the look comes second, it finds every edit of a call whose result was read. The passes of one project run one after another.

What can't be read, be it a document, a folder or a session's file, is passed over and stays as it was last seen, for a later pass. So one such file never stops the rest. The plugin's log in Orca has the reason once.

The first look at a worktree only notes what is there, or old ticks would count with the first new one. It comes with the press for the worktrees that exist, and with Orca's first event for a later one.

### An edit belongs to the call that was running

It goes to the session that had a call under way at the save time and works on that change. A call runs from `call-started`, which comes after an approval, to its result. It counts from 10 ms before that on, as Linux takes the times of files from a clock that can be a few milliseconds behind. A subagent in the background counts as one, whether a call or a command that the person typed launched it: from its launch to the notice of its end, or to an hour after the session's last entry, as a session that was closed gets no notice. Of two such sessions, the one whose call began last gets the edit. A session that only has a call on that change gives way to one that works on it. A call that never ran, as the person turned it down or a rule refused it, made no edit.

The edit waits until the call is in the session's file. Claude Code writes an answer there only once it is complete, and its calls run before that: 46 of 674 ticking calls here took over 5 seconds to show up, one of them 84. A typed command that runs as a subagent, such as `/code-review`, comes last of all in a chat: its turn is in the file only once it is done, which can take minutes. Until then the file has a note that a prompt left the queue, and an edit waits for that too, and for a session whose file can't be read for now. Once no session can have made the edit any more, and it is over a second old, it is noted as seen and never logged.

With this rule, 1,737 of 1,738 ticks, documents and archives found the right session, and none had two. All 35 files here that still have the save time of their last edit have it inside a running call. None of the 352 subagents here edited a change. In the trial four did, and each of their ticks found its session.

Alternative: take the ticks from the commands' text. That finds 671 of 696 here, and 2 of 47 in another project, where a script ticks.

### Only work on a change moves a session to it

That is a skill with the change's name, `openspec new change`, `openspec archive` or `openspec instructions --change` with it, or a call that edits a file in its folder. `openspec status --change` only looks, so it counts only while a phase that began without a name waits for its change.

What a call edited shows in this way:

- **A tool that writes a file** tells by its result whether it did. The path has to be in this worktree.
- **A command** has to name the change's folder or run in there, and a file of the change has to be saved while it runs. So one that only copies from there, or reads, moves nobody. Where its words say that it writes to that change, as `sed -i` and a `>` into the folder do, and it didn't fail, a later save counts too, as that hides an earlier one. A `sed -i` of another file beside a `cat` of the change's doesn't say so.
- **What Git brought** isn't the command's own, as a branch is often named after its change. That takes a command of Git's that brings files, not such a word in a commit's message.
- **A name in a text**, such as a commit's message, a heredoc or a comment, names nothing. Of this project's 19,766 commands, 769 name a change to OpenSpec where a command stands, and 70 more only in a text.
- **A command that edits the session's own change too** leaves it there. One that archives or edits several others has each one's lines in its own log.

Alternative: the words of a command alone. That is how this was built first, and the code review found sessions that a copy or a refused call took to another change.

A phase that starts on a named change is written at once, with its prompt. The Sessions footer and the dots in the list know a session by its lines. One that names none in the middle of a turn waits for the change that the session then works on. If that is another one, the turn's part in the change so far ends where the phase began.

### The reader can stop at any entry

It takes entries and edits in order and gives lines. What it holds is plain data: its place in the file, the change and the phase, the time and tokens since the last line, the calls under way, and lines that wait for a change. Of a prompt or a command it keeps the names in it and no text, so no text can get into a log or the storage.

- **A turn** starts at an entry with `origin` or `turnOrigin`. It is over at the first entry after an answer that says `end_turn`, at the mark of an interruption, at an error that Claude Code wrote itself, or when the next prompt comes. An answer after that, as to a message from another session, starts another turn. A notice that is only noted (`queueTranscriptOnly`) starts none.
- **A command that runs as a subagent** ends its turn at once in a terminal, where it goes on in the background. In a chat its whole run is the turn, from when it was sent to its answer.
- **Time** is the sum of the gaps between the main conversation's entries, less the waits, which `permissionDecision` marks, and `toolDenialKind` for a call that the person turned down. The time after a turn's end in which only a subagent goes on isn't counted, as in the hook's logs: with it, those of the 49 archived changes would grow by 9.5%, and new times couldn't be compared with them.
- **Tokens** count once for each `message.id`.
- **Turns from before the press** make no line, nor do the entries that a copied session has from its original, which are older than its file. Both only tell which change the session works on. The second rule found all 479 copied requests here, of 20,066, and no other. A session's own first prompt can be older than the file as well: a hook of the person's that runs for 3 seconds at a prompt has the file made 3 seconds after it. Then what follows the prompt is newer than the file, which in a copy it isn't, and the turn counts.
- **What began a turn** is told as the hook does (`openerOf()`). The report of a subagent in the background counts as a background job that ended. Claude Code records most commands with a mark, but `/code-review` as it was typed, where `/tmp` looks the same.

### The storage holds a bookmark, the log the numbers

The plugin's storage has one value for each project that is on: since when, how far each session is read, with what the reader holds, and what the last look saw. It knows a session by its id, as `/cd` moves its file to another folder. The value is saved when a line was made or written, an edit found its owner or was given up, or a turn ended. So a restart reads at most one turn again, 23 MB in the longest one here.

A pass saves the value with its lines in it, appends them, and saves the value without them. If the worker stops in between, the next pass has the very same lines, and one that the log has already, character for character, isn't appended twice. While Orca can't save the value, as on a full disk, nothing is appended and nothing more is read.

Alternative: append first, and make the lines again after a stop. That is how this was built first. The code review found lines that came twice, as they can differ the second time: by then a later save can hide an earlier one.

Orca takes at most 256 KiB for a value. It writes the plugin's whole storage at each save and reads all of it for each question, so the worker asks once in a run and keeps the answer in mind. What the plugin keeps of this project's 164 sessions takes 107 KB, 46 KB of it lines that wait for a change. A session is dropped once its file is gone, and a worktree once its folder is: without its bookmark, a session would be read from its start and logged again. Should a value get too large all the same, two kinds of things stay out. Of the worktrees, those looked at the longest ago, once they all take over 180,000 bytes: the next look there only notes what it finds. Of the sessions, those whose files changed the longest ago, and the value's "since when" moves on to the last of those changes. A session that isn't in the value counts only from there on, so none is logged again.

Lines that no log takes, as while the file is locked or read-only, stay in the value and come first with the next pass, so nothing is lost by it. Of each worktree, at most the 200 latest wait. Putting the whole bookmark back instead would have to undo what the same pass wrote to other logs.

Alternative: no bookmark, and each file read from its start and compared with the log. Lines that the person discarded in Git would then come back after a restart.

### On and off is the person's, not the project's

The choice is in the same value, by the project's id in Orca, or by the path where Orca gives none. "Turn off" deletes the value, and a later press starts anew from its own time.

Alternative: a setting in the project's files. Once committed, it would turn logging on for everyone who works there, and the person decided on 2026-12-26 that nobody gets these files unasked.

### The plugin makes way for the hook, turn by turn

The hook's `openspec/.local/timing/state.json` has two times for a session that it logs: `seen`, of its last run, which goes when the turn ends, and `spent`, of its last line, which stays. If either is within the turn, the hook logs that turn, and the plugin's lines go to `openspec/.local/timing/plugin/<change>.jsonl`, which the hook's `.gitignore` covers. The hook forgets a session whose turn ended with an archive. Its line of that is in the change's log by then, and tells the same. So nobody has to switch anything when the hook comes or goes. This part leaves with the hook.

At a turn's end, the hook starts about 130 ms after the last answer is in the session's file, so a pass right then would take the turn for its own. Where the hook has its state, a pass therefore leaves entries younger than a second to the next one.

Alternative: ask `claude plugin list`. That starts a program each time, and tells what is installed, not what a running session has loaded.

### Little is written, and only where it belongs

- The plugin appends only to a regular file, in a folder that isn't a link. Otherwise a repository could hold a link that leads it to any file of the person's. Where `openspec` itself is a link, or a part of the hook's folder in it, a pass stops before it reads or writes anything.
- Before an archive's line, it asks Git whether the last commit has that folder already (`git cat-file -e`). If so, it writes nothing more. 20 of 64 archive commands here commit at once.
- A change that is away, as while another branch is checked out, takes no line, and the plugin makes no folder for it. What a session does on it meanwhile isn't logged, as with the hook.

### The panel learns it with the changes

Each answer of `openspec.changes` says whether logging is on (`logging`), and says nothing of it where no worktree on this computer is focused, or where Orca can't read the plugin's storage. A new request, `openspec.setLogging`, changes it. The heartbeat asks for the changes anyway, so it needs no request more.

"Turn on times" in the list's header gets its press as a callback from `src/app/`, which alone navigates. Whether the hook logs is what the last check of the versions found (`knownVersions`), and before the first check there is no button.

## The trial in Orca

On 2027-01-01, with Orca 1.4.329 and Claude Code 2.1.358: four sessions at once in one worktree, 26 turns, with the hook on. One of the turns only committed an archive, and counts for no change. From the middle of alpha's fifth turn on, nothing read the changes, as with the panel closed.

| Session | Turns | Time: hook, plugin | Cost: hook, plugin | Ticks: hook, plugin |
| --- | --- | --- | --- | --- |
| alpha, terminal | 6 | 56 s, 59 s | $0.32, $0.32 | 5, 5 |
| beta, terminal | 5 | 45 s, 45 s | $0.29, $0.29 | 4, 4 |
| sigma, terminal | 6 | 36 s, 20 s | $0.26, $0.28 | 4, 4 |
| delta, Orca's chat | 8 | 43 s, 43 s | $0.05, $0.37 | 6, 6 |

- Every tick, document and archive is in the plugin's log once, under the right change. That holds for the ticks of four subagents and for two that a commit followed.
- Sigma's difference is the 15.9 seconds in which only the subagent of a typed command worked. They don't count (see Time). The hook sees no end of such a turn, and so counts up to the subagent's tick. Without them, both have 20.0 seconds.
- In the chat, the hook got no amounts on most of its lines, so its cost there is far too low.
- Two more turns of beta, with the hook off, went to `timing.jsonl` by themselves. A commit right after the second one's tick took along the first turn, and left the second one's lines for the next commit.
- The code review came after the trial. What it changed gives the same 3,610 lines over this project's session files as the code of the trial, and its tests pass on Orca's own runtime.
- A tick's line came after 1.8 seconds (at most 2.8), a document's after 2.3, an archive's after 2.4, a phase's after 1.9 and a turn's end after 1.8 (at most 2.9). A prompt's line waits until its turn does something for the change, 5 seconds here and at most 25. All but one of the hook's lines came within 0.11 seconds.

### Once more, with the final code

The first trial was to restart the plugin in the middle of a turn, and didn't: `orca plugin dev reload` leaves the worker's process running while nothing in the plugin's folder has changed. A saved file starts a new one. So five more sessions ran on the same day, after the code review and the rebase. While zeta and eta worked, a saved file restarted the worker every five seconds, eleven times in all, each time as a new process.

| Session | Turns logged | Requests: Claude Code's file, plugin | Ticks: made, plugin |
| --- | --- | --- | --- |
| alpha, terminal | 4 | 11, 11 | 3, 3 |
| delta, Orca's chat | 3 | 8, 7 | 3, 3 |
| epsilon, terminal, hook off | 4 | 9, 9 | 4, 4 |
| zeta, terminal, restarts | 3 | 12, 12 | 4, 4 |
| eta, terminal, hook off, restarts | 4 | 10, 10 | 4, 4 |

- Every line is there once and in order, also those of a turn with four restarts in it. The output tokens are those of Claude Code's files, to the last one. All that delta lacks is its answer after the archive, as `archived` is a log's last line.
- In the terminals with the hook on, both logs have the same times, requests and ticks. In the chat, the hook has 3 of the 8 requests.
- The logs of epsilon and eta couldn't be written for two turns each, eta's over six of the restarts. Their lines came within two seconds after they could, ahead of the next turn's.
- Alpha read and copied files of another change, asked `openspec status` for it, tried an edit of it that failed, and named it in a commit's message, `openspec archive` included. All of that stayed with its own change. One `sed` on the other change's tasks then took the session there, with the whole turn.
- Logging was turned on while alpha, delta and a sixth session were in their first turn, the only one of the sixth. Those turns aren't in the plugin's logs, as it starts with a session's next prompt.

## Risks / Trade-offs

- [Claude Code changes the form of its files] → Unknown entries are passed over. A change to the ones used here would stop the times until the plugin is updated, as with the hook today.
- [A merge or a checkout that a session runs on its own change counts as its edits] → 67 of 11,065 calls here ran a Git command that rewrites files. Leaving those out would have lost 4 ticks and 12 documents.
- [What the person edits by hand counts for a session whose call runs on that change at that moment] → Accepted. So it does for a command that names another change, and then takes the session there.
- [A command that edits another change stays unseen if it writes only to a folder in there other than `specs/`, or if nothing in its words says that it writes and a later save hides its edit before the next look] → The session goes there with its next edit. Looks come every second while agents work.
- [Not found: sessions with their own `CLAUDE_CONFIG_DIR`, and those started in a subfolder of the worktree] → The manual says so. None of 280 sessions here started in a subfolder.
- [Where the disk doesn't record when a file was made, a copied session counts the original's part again] → Accepted.
- [The worker runs while agents work, for everyone who has the plugin] → About 60 MB, until 5 minutes after the last event.
- [On in both an installed and a development copy, the plugin logs twice] → `CLAUDE.md` says to turn it on in one.
- [Orca runs the worker on its own runtime, where file times can differ from Node's] → The trial ran there.

## Migration Plan

1. A minor release. Orca asks each person once to approve the new access, and keeps their version until they do. Logging starts off, so nothing else changes.
2. People with the hook can turn it on beside it. Once they uninstall the hook, the plugin goes on in `timing.jsonl` by itself.
3. When the comparison holds up, a later change removes the hook.

To go back, install the version before: it leaves the logs as they are and doesn't look at the storage.
