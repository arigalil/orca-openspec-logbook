# Spec Delta

## ADDED Requirements

### Requirement: The plugin's icon
The plugin SHALL have an icon of its own, which Orca shows beside its name: a light green book with a dark green tick on its cover, on a dark green square with rounded corners. The tick SHALL stand out from the book, and the book from the square, with a contrast of at least 4.5 to 1.

#### Scenario: [Hg7VAnqAjk5mdqhFFt8ABw] In the list of plugins
- **WHEN** the person finds OpenSpec Logbook in Orca's Settings → Plugins
- **THEN** the green book with the tick shows beside its name

#### Scenario: [6bBo96csKxlpBu7X2dvrla] Dark and light themes
- **WHEN** the person switches Orca from a dark theme to a light one
- **THEN** the icon keeps its colors
- **AND** nothing shows around its rounded corners but the theme's background

#### Scenario: [NdVwVgnHxcMzYl0aYiyv27] A small size
- **WHEN** the icon shows 24px wide
- **THEN** the book, the tick on its cover and the gap of its pages can be told apart

### Requirement: Icon of the panel's tab
The panel's tab in the right sidebar's activity bar SHALL show Orca's built-in book icon, in the color that the theme gives the icons of the other tabs.

#### Scenario: [nF3IIy8x2heP8ED5S5ApLV] In the activity bar
- **WHEN** the person looks at the right sidebar's activity bar
- **THEN** the OpenSpec Logbook tab shows a book, drawn in lines as the icons of Orca's own tabs are

#### Scenario: [A38HecxpcbgIYXMCrJQyoE] Beside another OpenSpec plugin
- **GIVEN** another plugin whose tab shows Orca's layers icon
- **WHEN** both tabs show in the activity bar
- **THEN** the two icons differ
