# Spec Delta

## MODIFIED Requirements

### Requirement: The plugin on the About page
The header SHALL read "About" while the About page shows. Under it, the page SHALL start with the plugin's icon (see `sidebar-panel`), then, under it, the plugin's name, "OpenSpec Logbook", and the version that runs, then show one sentence on what the plugin does, and the URL of its repository as a link that opens in the browser.

#### Scenario: [ABOUT-020] Name, version and URL
- **GIVEN** version 0.5.0 of the plugin runs
- **WHEN** the About page shows
- **THEN** the panel's first line reads "About"
- **AND** the plugin's icon shows under it, and the line under the icon reads "OpenSpec Logbook" with "v0.5.0" beside it
- **AND** a link reads "github.com/arigalil/orca-openspec-logbook"

#### Scenario: [ABOUT-021] Opening the repository
- **WHEN** the person presses the link, and allows the site if Orca asks
- **THEN** the repository opens in their browser

#### Scenario: [ABOUT-022] A narrow panel
- **GIVEN** a panel 220px wide
- **WHEN** the About page shows
- **THEN** the plugin's name shows whole on one line, under the icon
- **AND** its version shows beside it or, where there is no room for it there, right under it

#### Scenario: [ABOUT-023] While the icon loads
- **WHEN** the About page shows and Orca hasn't loaded the icon yet
- **THEN** the icon's place is kept, so nothing under it moves once it shows

#### Scenario: [ABOUT-024] A screen reader
- **WHEN** a screen reader reads the About page
- **THEN** it reads the plugin's name once, and nothing for the icon
