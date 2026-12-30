# Spec Delta

## MODIFIED Requirements

### Requirement: The plugin's icon
The plugin SHALL have an icon of its own, which Orca shows beside its name: a book with a tick on its cover, in a gradient from mint over sky blue and lilac to pink, on a square with rounded corners, in a gradient from midnight blue to violet. The square SHALL show through the tick and the gap of the book's pages. The space around the book SHALL be the same on all four sides. The tick SHALL stand out from the book, and the book from the square, with a contrast of at least 4.5 to 1 all over.

#### Scenario: [Hg7VAnqAjk5mdqhFFt8ABw] In the list of plugins
- **WHEN** the person finds OpenSpec Logbook in Orca's Settings → Plugins
- **THEN** the book with the tick shows beside its name, mint at its top left and pink at its bottom right, on the dark blue and violet square

#### Scenario: [6bBo96csKxlpBu7X2dvrla] Dark and light themes
- **WHEN** the person switches Orca from a dark theme to a light one
- **THEN** the icon keeps its colors
- **AND** nothing shows around its rounded corners but the theme's background

#### Scenario: [NdVwVgnHxcMzYl0aYiyv27] A small size
- **WHEN** the icon shows 24px wide
- **THEN** the book, the tick on its cover and the gap of its pages can be told apart

#### Scenario: [f6d7ZnqHIsZ5vCQ1n1BC6k] Space around the book
- **WHEN** the icon shows at its full size, 512px
- **THEN** the book is as far from the square's left and right edges as from its top and bottom ones
