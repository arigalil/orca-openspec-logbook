# Design

## Context

See proposal.md for why. What shapes the approach:

- `chatMark()` in `src/widgets/changes/chat-status.ts` picks a session's mark from its status and from the step that `pulse()` (`src/entities/chat/data.ts`) flips on each heartbeat, once a second. The list, a change's page and the footer all use it, so they always agree.
- `leafMark()` in `src/shared/ui/tree.tsx` draws a mark. The dot that pulses is an image, 9px and 6px wide in a 10px box, as no text is smaller than ●. The still dots are ● in one of Orca's tones. A `blank` mark is an empty box.
- Orca animates nothing for a plugin but its `Spinner`, so each step is a draw of the whole panel. Orca draws a gray block until an image is loaded.
- The change `recolor-session-dots` (archived on 2026-12-25) made both dots yellow, had the working one stand still and replaced the other's blink with the pulse, for two reasons: movement alone should say which session wants the person, and a glance can land on the second in which a blinking dot is out.

## Goals / Non-Goals

**Goals:**

- One place still decides how a status looks, and one step moves every mark.
- The two yellow dots can be told apart where no word stands beside them: on a change's row and in the collapsed footer.

**Non-Goals:**

- A pulse smoother than one step a second.
- Fewer draws while a session works.

## Decisions

### The working dot takes the pulse, the other one blinks

| Status | Full step | Other step | Drawn as |
|---|---|---|---|
| working | `{ dot: 'warning', pulse: 'full' }` | `{ dot: 'warning', pulse: 'small' }` | the image, 9px and 6px wide |
| needs you | `{ dot: 'warning' }` | `{ kind: 'blank' }` | ● in the warning tone, then nothing |
| idle | `{ dot: 'muted' }` | the same | ●, muted |

The person asked for the pulse on the working dot, "from current size to smaller", and chose the blink for the other. The sizes are those of today's pulse. `leafMark()` has every mark already, so only the table in `chat-status.ts` changes. Every mark stands in a box that keeps its width, so nothing beside it moves while it is out.

The dot that blinks is text, not the image: it takes the theme's own tone, and an image that comes back every other second could show as a gray block first.

Alternatives, for a session that needs the person:

- **The same pulse for both.** The two would look identical wherever no word stands beside them.
- **A deeper pulse, to about 3px.** It never goes out, but the difference is easy to miss. The person chose the blink over it.

### One step for both

Both marks move on the same step, so the panel is drawn once a second however many sessions work or wait. `isMarkFull()` and `pulse()` keep their names: a mark is at its full step or not, whatever takes its place then.

A session's status can change in the middle of a step. An agent that asks something while its dot is small has it out first, for up to a second. Setting the step back to full on each answer would avoid that, but would make every other mark skip a beat.

### The step runs while any listed session isn't idle

`pulse()` flips the step while the footer lists an open session that works or needs the person, or once more to come back to the full step. It looks at `open`, the listed sessions, in place of `needYou`. The worker lists those that need the person first, then those working, so where it leaves some out, a session that moves is among the listed ones whenever there is any.

`needYou` then has no reader, so it goes from the worker's answer, its type, the sample sessions and the fixtures. The panel and its worker come from one version of the plugin, so no older panel misses it.

### The size of a layout

A mark is still at most an image in two boxes, so what `sessionsNodes()` and `countThatFit()` allow for stays as it is. The marks that reach it are now those of sessions at work, so the fixtures that measure the largest layouts (`mostChats()` and the test of the marks in the list) need sessions that work.

## Risks / Trade-offs

- [A glance can land on the second in which the dot of a session that needs the person is out] → The person knows this and chose the blink. The footer's rows and the change's page say "needs you" beside it, and those sessions come first.
- [The visible panel is drawn each second while any agent works, which is much of the time] → It was drawn as often until 2026-12-25, and still is while a session needs the person. A hidden panel, the About page and the gallery draw nothing, and neither does a panel whose sessions are all idle.
- [A dot that turns from text to image, as an idle session starts to work, could flash gray while Orca loads the image] → The same held for a session that began to need the person, which was checked on the live panel. Check it again there, in both themes.
- [Under a light theme that a plugin brings, the image's yellow is a shade off the tone's] → Accepted, as before: the two dots now differ by it, and they move differently anyway.
