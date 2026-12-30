# Spec Delta

## MODIFIED Requirements

### Requirement: Time and cost of a session's change
A session's change that isn't archived SHALL end as its row on the Active tab does (see change-list's "Change rows" and "Rows with times or costs"): with its task count and progress line, or, while that tab's rows show busy times or costs, with its count, muted, then a dot, its own time or cost and a bar, in the same colors and filled as far. The time or cost SHALL be the whole change's, not the session's share. An archived change SHALL end with "archived".

#### Scenario: [dmv5LYzI3v3XyIXe7HhLf3] Rows show costs
- **GIVEN** a session worked on "add-session-footer", which cost $19 so far and has 11 of 15 tasks done
- **WHEN** the person has the Active tab's rows show costs
- **THEN** the change's row under the session ends with "11/15 · $19" and a bar, "11/15" muted and the rest in the warning color

#### Scenario: [IqEUcwmp9ejKr33n8En0Om] Rows show neither
- **WHEN** the person has the Active tab's rows show neither times nor costs
- **THEN** the change's row under the session ends with "11/15" and its progress line

#### Scenario: [SnLWfROjM5KeTYy2T4JT6Q] Rows show busy times
- **GIVEN** a session worked on "add-session-footer", which took 31 minutes so far and has 11 of 15 tasks done, and the longest active change took 2 hours 4 minutes
- **WHEN** the person has the Active tab's rows show busy times
- **THEN** the change's row under the session ends with "11/15 · 31m" and a bar filled to 25%, as its row on the Active tab does

#### Scenario: [oGAvfjlhxtDfwhfRxSm4gI] Under another view
- **GIVEN** the Active tab's rows show busy times, and the footer lists a session on "add-session-footer"
- **WHEN** the person shows the Archived tab, and then a change's page
- **THEN** the change's row under the session stays the same

#### Scenario: [EVaXurNe1y5RSHESE4SUlK] No times on the Active tab
- **GIVEN** the person chose "Busy" on the Active tab in another worktree, and no active change has a timing log
- **WHEN** the footer shows a session's change with 4 of its 12 tasks checked
- **THEN** its row ends with "4/12" in the warning color and its progress line

#### Scenario: [jSvecii4QjYVM4mvT022Mm] No costs on the Active tab
- **GIVEN** the person chose "Cost" on the Active tab in another worktree, and no active change has a cost
- **WHEN** the footer shows a session's change with 4 of its 12 tasks checked
- **THEN** its row ends with "4/12" in the warning color and its progress line

## REMOVED Requirements

### Requirement: A session's change while tasks are hidden
**Reason**: The lists' tasks can't be hidden any more. A session's change follows its row on the Active tab in every case, which "Time and cost of a session's change" now says.
**Migration**: None needed.
