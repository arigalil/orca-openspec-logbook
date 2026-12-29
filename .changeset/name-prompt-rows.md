---
"openspec-logbook": minor
---

The Events view on a change's page now names what started a turn: the command that you typed, such as "/code-review", or "Background job ended". So you see where a code review ran, and which turns started by themselves. Any other prompt still shows as "Prompt", and so does every one that is in the log already.

For this, the timing hook now logs the name of the command that you started a turn with, and which turns the end of a background job started. It logs nothing else that you type, neither what follows a command's name nor the text of any other prompt. This takes an update of the `openspec-timing` plugin, which the About page offers, and holds for the turns that start from then on.
