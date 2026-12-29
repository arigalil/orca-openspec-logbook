# Proposal

## Why

The README explains the panel in 14 long bullets, the longest of 227 words, and in one picture that packs five views and 21 captions together, far from the text about them. GitHub shrinks that picture until its captions are hard to read, and every visible change to the panel means redoing all of it by hand: 23 versions so far, about 39 MB of Git's history.

## What Changes

- The README gets a manual, "Using the panel": eight short sections, one for each thing a person does with the panel. Each has one sentence, one picture and a list of three to five steps.
- Each picture shows one view, cropped to what its section is about. It carries numbers alone, and the section's list says what each number is. Two of the views, Artifacts and About, have no picture today.
- The pictures come in a light and a dark version, and GitHub shows the one that fits the reader's theme.
- The README starts with one clean picture and a few one-line highlights that link to the sections. "Install" moves up, right after them.
- The details move to a new folder, `docs/`: the panel's to `docs/manual.md`, the timing hook's and the goals' to `docs/timing-hook.md`, and the full account of the plugin's access to `docs/permissions.md`. The README keeps a short version of each, with a link.
- The README has two note boxes: that times and costs need the timing hook, and that Orca asks for approval on install.
- A new command, `pnpm run pictures`, makes the pictures from the panel's named states, so a change to the panel redoes only the pictures it touches. `images/panel.png` goes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The panel, the worker and the timing hook behave as before, so the change skips specs (`skip_specs: true`).

## Impact

- `README.md`, and the new `docs/manual.md`, `docs/timing-hook.md` and `docs/permissions.md`.
- `images/manual/`: nine pictures, each light and dark. `images/panel.png` is deleted.
- `scripts/pictures.mjs` and its command in `package.json`, for development alone. It adds no dependency, but needs Orca's desktop app and Google Chrome.
- `src/panel.check.ts`: a named state for each picture that has none. Orca never loads this file.
- `CLAUDE.md`, and a comment in `claude-plugin/hooks/openspec-timing.mjs`, which both name the README as the place of the goal rule.
- The heading "Time and cost" stays in the README, as the Claude Code plugin's homepage links to it.
- No changeset: nothing changes for someone who has the plugin.
- **Not covered:**
  - The Specs tab, which is a placeholder: the manual says so in one line and shows no picture of it.
  - The sections "Develop", "Release" and "License", which stay as they are.
  - A website for the docs, videos, and translations.
  - Making the pictures in CI, as Orca takes a shot only in its desktop app, with its window hidden.
