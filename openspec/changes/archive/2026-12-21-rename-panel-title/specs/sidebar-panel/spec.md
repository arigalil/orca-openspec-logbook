## MODIFIED Requirements

### Requirement: Panel in the right sidebar
The plugin SHALL add a panel titled "OpenSpec Logbook" to Orca's right sidebar, opened from its own tab in the sidebar's activity bar.

#### Scenario: [n79HMCBQTQLf7iCp4516Vg] Opening the panel from its tab
- **WHEN** the person selects the OpenSpec Logbook tab in the right sidebar's activity bar
- **THEN** Orca shows the OpenSpec Logbook panel in the right sidebar

#### Scenario: [k4O9ZqSKQxCsx6np55mU9k] Tab tooltip
- **WHEN** the person hovers over the OpenSpec Logbook tab
- **THEN** the tooltip reads "OpenSpec Logbook"

### Requirement: Panel header
The panel SHALL show a header at its top with the title "OpenSpec Logbook" at the start and an icon-only Refresh button at the end of the same row, matching the header style of Orca's built-in Agents panel. The title SHALL read "OpenSpec Logbook" alone on every view, with nothing after it.

#### Scenario: [5humUHU4VadBIhSBX5D1XR] Header contents
- **WHEN** the panel is shown
- **THEN** the header shows the title "OpenSpec Logbook"
- **AND** an icon-only Refresh button sits at the end of the same row

#### Scenario: [3qPnqQlRum9j9oJOfKmYBG] Nothing after the title
- **WHEN** the panel shows the sample changes, the worktree's changes, a change's page or the component gallery
- **THEN** the header's title reads "OpenSpec Logbook", with no "·" or view name after it

#### Scenario: [3wRRZgh48hiJoXOhla1N1i] Refresh button name
- **WHEN** the person hovers over or focuses the Refresh button
- **THEN** its tooltip and accessible name read "Refresh"

#### Scenario: [fnuKX81jnLuYVSu0sx6wV5] Matching the Agents panel header
- **WHEN** the OpenSpec Logbook panel and Orca's Agents panel are compared at the same sidebar width
- **THEN** both titles use the same text size and weight
- **AND** both Refresh buttons have the same size
