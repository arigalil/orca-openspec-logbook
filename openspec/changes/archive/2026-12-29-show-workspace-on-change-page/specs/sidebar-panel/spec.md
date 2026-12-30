# Spec Delta

## ADDED Requirements

### Requirement: Place of the header's buttons
The Refresh button and the About button SHALL end the header's first line on every view, whatever that line shows, so neither moves when the panel goes from one view to another.

#### Scenario: [BlweAdpGSRmcErOcNTLXpT] Opening a change's page
- **GIVEN** the Active tab shows
- **WHEN** the person opens a change's page, and then goes back
- **THEN** both buttons stay in the same place all along

#### Scenario: [8V6OxWvFBI3cyjbGU9U4q1] The About page from a change's page
- **GIVEN** a change's page shows
- **WHEN** the person presses the (i) button, and then presses it again without moving the pointer
- **THEN** the About page shows, and then the change's page again

## MODIFIED Requirements

### Requirement: Title and Refresh in the header
The panel SHALL show a header at its top. It SHALL start with the title row of what shows, the one above the tabs (see "Title row above the tabs") or "About" (see `about-page`), or with the workspace's name over a change's (see `change-page`), and an icon-only Refresh button, then the About button, SHALL end its first line. Where there is no title to show, the header SHALL show its buttons alone. Off the About page, "OpenSpec Logbook" SHALL show only as the sample project's name.

#### Scenario: [5humUHU4VadBIhSBX5D1XR] Header contents
- **GIVEN** Orca focuses the worktree "open-change-view" and its changes show
- **WHEN** the Active tab shows
- **THEN** the panel's first line starts with "open-change-view", then a "Workspace" badge
- **AND** an icon-only Refresh button and, right after it, the (i) button sit at the right end of the same line

#### Scenario: [PJrEoNKAVjNSxqCrPSwzzY] No plugin name
- **WHEN** the panel shows the worktree's changes, the page of one of them or the component gallery
- **THEN** "OpenSpec Logbook" shows nowhere in the panel

#### Scenario: [D65hbRnQYPYd7tzQtczGrh] No title to show
- **GIVEN** the About page shows its developer tools
- **WHEN** the person switches to the component gallery
- **THEN** the header shows its buttons alone, where they are beside a title
- **AND** the gallery comes right under the header

#### Scenario: [3wRRZgh48hiJoXOhla1N1i] Refresh button name
- **WHEN** the person hovers over or focuses the Refresh button
- **THEN** its tooltip and accessible name read "Refresh"
