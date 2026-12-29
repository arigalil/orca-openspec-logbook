# Proposal

## Why

The dot of a session whose agent works stands still, so a glance at the panel doesn't show that anything is under way. Only the dot of a session that needs the person moves. If the working one got the same pulse, the two would look alike, so the one that needs the person has to move in another way.

## What Changes

- The dot of a session whose agent works pulses: it shrinks from its size now and grows back, a second each. It never goes out.
- The dot of a session that needs the person blinks: it shows for a second and is out for the next, in place of the pulse it has now.
- An idle session's dot stays gray and still.
- All of this holds wherever a session's dot shows: on its row and in the heading of the Sessions footer, on the row of its change on the Active tab, and on that change's page.
- While a session works, the visible panel is drawn again each second, as it is now only while a session needs the person.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `sessions`: "Pulsing mark" is about a session at work instead of one that needs the person, a new "Blinking mark" is about the latter, and "Status of an open session" and "Footer heading" say which dot does what.
- `change-list`: the requirements for a session's dot on a change's row say that it pulses or blinks, in step with the footer's.
- `change-page`: the same for the dot in a change's progress row.

## Impact

- `src/widgets/changes/chat-status.ts`: the marks for each status.
- `src/entities/chat/data.ts`: when the heartbeat steps the marks, now also while a session works.
- Comments in `src/app/setup.ts`, `src/app/sessions.tsx` and `src/shared/ui/tree.tsx`.
- Tests, `README.md`, `CLAUDE.md` and a changeset. The README's picture shows both dots at their full size, so it stays.
- `src/worker.ts` and `src/shared/openspec/protocol.ts`: the answer about the sessions no longer counts those that need the person (`needYou`), as only the pulse read that count.
- No change to the manifest or the images, so nothing new to approve, no further request and no new dependency.
- **Not covered:** the dots' colors, the words at the end of a session's row, the order of the sessions, and Orca's setting for reduced motion, which it doesn't tell a plugin.
