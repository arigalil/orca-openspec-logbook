## MODIFIED Requirements

### Requirement: Change page header
While a change's page shows, the panel's header SHALL read "OpenSpec Logbook" alone, as on every view, with no " · Changes" after it. The header's buttons SHALL stay as they are. Once the page closes, the header SHALL read the same.

#### Scenario: [mCSANlmUgJEMOJXlHTuWZu] Header on a change's page
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** the person looks at the header
- **THEN** it reads "OpenSpec Logbook", with no " · Changes" after it
- **AND** the Refresh button is still at the end of the header

#### Scenario: [7yfz4vyZjLo7smPLVNa0B9] Leaving the page
- **GIVEN** the page for "add-data-worker" shows
- **WHEN** the person presses the back button
- **THEN** the header still reads "OpenSpec Logbook"
