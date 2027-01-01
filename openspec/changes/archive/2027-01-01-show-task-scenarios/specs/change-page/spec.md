# Spec Delta

## ADDED Requirements

### Requirement: Scenarios under a task
While a task's details show, the scenarios that it names (see panel-data's "Scenarios that a task names") SHALL show under its text, each under the title of its requirement, muted. The requirements SHALL come in the order in which the task first names a scenario of theirs, and each one's scenarios in the order in which the task names them, each once. A requirement's title SHALL show whole, going on to further lines where it doesn't fit on one.

#### Scenario: [5nbgSIulU7rwYgcVyFWXUj] Scenarios of two requirements
- **GIVEN** task 1.4, which names the scenarios "Over costs" and "Following the choice" of the requirement "What a full bar stands for", then "No list" of "When the list header shows"
- **WHEN** the person shows its details
- **THEN** under its text show "What a full bar stands for", muted, over rows for "Over costs" and "Following the choice", then "When the list header shows", muted, over a row for "No list"
- **AND** all of them go when the person hides the details

#### Scenario: [DkgXuQSzymdjhJs3Z7u6Zc] Requirements named in turns
- **GIVEN** a task that names a scenario of one requirement, then one of another, then a second one of the first
- **WHEN** its details show
- **THEN** each requirement's title shows once, the first one's over both of its scenarios

#### Scenario: [FD41EDQmStEX1ogBj6trxP] A scenario named twice
- **GIVEN** a task that names "Over costs" in its first sentence and again in its last one
- **WHEN** its details show
- **THEN** one row for "Over costs" shows under its text

#### Scenario: [mcqRIMSlgcsed3fXWdEbYA] No scenario named
- **GIVEN** a task whose text names no scenario
- **WHEN** its details show
- **THEN** its text shows alone, with nothing under it

### Requirement: A scenario's row
A scenario's row SHALL show its whole title, going on to further lines where it doesn't fit on one, without its ID and without Markdown marks. It SHALL start with a button that opens the scenario while it is collapsed and collapses it while it is open, named "Expand <title>" or "Collapse <title>". Every scenario SHALL be collapsed until the person opens it, and opening one SHALL leave the others as they are.

#### Scenario: [ggOlx24UPBXoNIIO6EBtzH] Opening and collapsing
- **GIVEN** task 1.4's details show, with every scenario under its text collapsed
- **WHEN** the person presses "Expand Over costs"
- **THEN** that scenario's steps show under its title, the others stay collapsed, and the button is named "Collapse Over costs"
- **AND** once the person presses it again, the steps are gone

#### Scenario: [rSAtTSLu3IucjVlhrhnR0Y] A long title
- **GIVEN** a panel 280px wide and a scenario titled "The archive answered for the newly focused worktree"
- **WHEN** its row shows
- **THEN** all of the title shows, on several lines that start under its first word, with the chevron level with the first line

### Requirement: A scenario's steps
An open scenario SHALL show what its spec says under its title, such as its GIVEN, WHEN and THEN steps, from where the title starts and in the form of a proposal's text (see "A proposal's text"). A guide SHALL run beside it, under the middle of the scenario's chevron, and no divider SHALL end it. A scenario with nothing under its title SHALL have its button disabled.

#### Scenario: [92EeSzQh247HxhaIp9pTij] Three steps
- **GIVEN** a scenario with the steps "**GIVEN** a change without a timing log", "**WHEN** its page shows" and "**THEN** the strip's `Log` is disabled", an item each
- **WHEN** the person opens it
- **THEN** three items show, each with a muted bullet and its keyword in bold, and "Log" as code
- **AND** no `**` and no backtick shows

#### Scenario: [06LqJ40StrmEYh8RcJwGMP] No steps
- **GIVEN** a scenario whose title the next heading follows at once
- **WHEN** its row shows
- **THEN** its chevron is disabled and points right

### Requirement: A step's keyword
The keyword of each step of an open scenario, the bold text that the step starts with, SHALL show in the warning color. A bold "BREAKING" SHALL show in the danger color wherever it stands in a step, as in a proposal (see "Breaking changes in a proposal"). Other bold text SHALL keep the color of the text around it.

#### Scenario: [ret6o9ldwQOQht6Sh9Dx6u] Keywords and other bold text
- **GIVEN** a scenario with the steps "**GIVEN** a list", "**WHEN** it shows" and "**THEN** it has **both** rows", and under the last one a list with the item "**First** the new one"
- **WHEN** the person opens it
- **THEN** "GIVEN", "WHEN" and "THEN" show in bold and in the warning color
- **AND** "both" and "First" show in bold, in the color of the text around them

#### Scenario: [2HYZLALo7U9N69iTCRj4JG] A breaking change in a step
- **GIVEN** a scenario with the step "**THEN** the item says **BREAKING** first"
- **WHEN** the person opens it
- **THEN** "THEN" shows in the warning color, and "BREAKING" in bold and in the danger color

### Requirement: Scenario IDs in a task's text
A task's text SHALL show no ID of a scenario that it names, whole or as a first line, in a change's Tasks, Spent and Events views alike. Parentheses that hold nothing but a list of such IDs SHALL go with it, and so SHALL a sentence after the text's first, or a part of one after a semicolon, that adds only "covers" or "also covers" to one. An ID beside any other word, or in a text of IDs alone, SHALL give way to its scenario's title in quotes. An ID of no scenario SHALL stay as it is.

#### Scenario: [axMWCmH6LzAoo1VdXETj9T] IDs in parentheses
- **GIVEN** a task that reads "Test "Log entry" ([PAGE-1], [PAGE-2]), and that no request is sent.", whose IDs are those of two scenarios
- **WHEN** its row shows
- **THEN** it reads "Test "Log entry", and that no request is sent."

#### Scenario: [biMK84HRmGY1pNfVqJhtjG] A sentence of IDs
- **GIVEN** a task that reads "Draw the rows. Covers [PAGE-1] and [PAGE-2].", whose IDs are those of two scenarios
- **WHEN** its row shows
- **THEN** it reads "Draw the rows."

#### Scenario: [kZtvWyqkzOJAZcIK3o4Ok2] An ID inside a sentence
- **GIVEN** a task that reads "Check [PAGE-1] in a shot.", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows
- **THEN** it reads "Check "Over costs" in a shot."

#### Scenario: [4q16wWINSLqnm4NKBpH9uT] A short sentence with words of its own
- **GIVEN** a task that reads "Draw the rows. Don't test [PAGE-1].", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows
- **THEN** it reads "Draw the rows. Don't test "Over costs"."

#### Scenario: [oqlxINJiEK3480PBO1W84H] An ID of no scenario
- **GIVEN** a task that reads "Test "Log entry" ([PAGE-1], [PAGE-9]).", of whose IDs only PAGE-1 is that of a scenario
- **WHEN** its row shows
- **THEN** it reads "Test "Log entry" ([PAGE-9])."

#### Scenario: [a462o2xiYqdxBKUVeIiv93] A text of IDs alone
- **GIVEN** a task that reads "Covers [PAGE-1].", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows
- **THEN** it reads "Covers "Over costs"."

#### Scenario: [dYyzMDcakdKJBxDavcq10U] The Spent and Events views
- **GIVEN** a done task that reads "Test "Log entry" ([PAGE-1]) with a log of one line", whose ID is that of a scenario
- **WHEN** the change's Spent view or Events view shows its row
- **THEN** the row reads "Test "Log entry" with a log of one line", as in the Tasks view

### Requirement: Names in an open task's text
While a task's details show, the names of what shows under it SHALL stand out wherever a line of its text has them in quotes, in its own words or in place of an ID: a scenario's title, with the quotes around it, in the warning color and a medium weight, and a requirement's name in a medium weight alone. The rest of the text SHALL keep its usual color and a regular weight, and so SHALL a task's first line while its details are hidden. In a text with more than 100 such names, none SHALL stand out.

#### Scenario: [QIlsIY9sUU4xReOIHzccbx] The name of a requirement
- **GIVEN** a task that reads "Test "What a full bar stands for" ([PAGE-1]), as "Bars" in the design says.", whose ID is that of a scenario of the requirement "What a full bar stands for"
- **WHEN** its details show
- **THEN** its text has "What a full bar stands for" in a medium weight, and the quotes around it, "Bars" and the rest in a regular one
- **AND** nothing in it shows in the warning color

#### Scenario: [mYqpFOYk9zQBnWVGFR0RZI] A title in place of an ID
- **GIVEN** a task that reads "Check [PAGE-1] in a shot.", whose ID is that of the scenario "Over costs"
- **WHEN** its details show
- **THEN** its text reads "Check "Over costs" in a shot.", with "Over costs" and the quotes around it in the warning color and a medium weight

#### Scenario: [SFQW1God5e3fIdLxGsrcH0] A title beside its requirement's name
- **GIVEN** a task that reads "Test "Over costs" of "What a full bar stands for" ([PAGE-1]).", whose ID is that of this scenario of this requirement
- **WHEN** its details show
- **THEN** its text has "Over costs" and the quotes around it in the warning color, and "What a full bar stands for" in the usual one, both in a medium weight

#### Scenario: [xdvRkWL9sxysxdSePX9rrT] A title that is its requirement's name too
- **GIVEN** a task that reads "Test "Costs at the end of rows" ([PAGE-1]).", whose ID is that of a scenario of that title, of a requirement of the same name
- **WHEN** its details show
- **THEN** its text has "Costs at the end of rows" and the quotes around it in the warning color and a medium weight

#### Scenario: [EqUneE6TRFofGzY1KNAsPj] Details hidden
- **GIVEN** a task that reads "Check [PAGE-1] in a shot.", whose ID is that of the scenario "Over costs"
- **WHEN** its row shows with its details hidden
- **THEN** it reads "Check "Over costs" in a shot.", all of it in its usual color and a regular weight

### Requirement: Remembered scenario choices
The scenarios that the person opened SHALL stay open across reads, while their task's details are hidden and shown again, when the panel is hidden and shown again and after Orca restarts. They SHALL be remembered for each task on its own, separately for the sample changes and each worktree, and forgotten with the change's other choices.

#### Scenario: [0aOLEfj5fcmEdFZmO3UidU] Hidden and shown again
- **GIVEN** the person opened "Over costs" under task 1.4, then hid the task's details
- **WHEN** the panel is hidden and shown again, and the person shows the task's details
- **THEN** "Over costs" is still open, and the task's other scenarios are collapsed

#### Scenario: [LA2MzrqyuROBXtnc7zy3e1] Another task that names it
- **GIVEN** tasks 1.4 and 2.2 both name "Over costs", and the person opened it under task 1.4
- **WHEN** the person shows the details of task 2.2
- **THEN** "Over costs" is collapsed there

#### Scenario: [OAAXT7TYmr67FBduyRTyqq] A change removed and added again
- **GIVEN** the person opened a scenario under a task of "add-data-worker"
- **WHEN** a read finishes without "add-data-worker", a later read finds it again, and the person shows that task's details
- **THEN** every scenario under the task is collapsed

### Requirement: Reading a change's scenarios
A change's scenarios SHALL be read only while its Tasks, Spent or Events view shows and a task's text has a word in brackets: when such a view first shows, on Refresh, and again when a read finds the change modified since. Until the first answer, the tasks' texts SHALL show as the change's file has them, and "Reading the scenarios…", muted, SHALL show under each one with such a word whose details show.

#### Scenario: [1AAm9O4ACybMFKoBNtPKxM] Showing a page
- **GIVEN** a change with a task that names a scenario, and whose details the person left open
- **WHEN** the change's page opens on its Tasks view
- **THEN** "Reading the scenarios…" shows under the task's text until the scenario's requirement and row take its place, and the scenario's ID leaves the text

#### Scenario: [T5rAWc7Fm3qrniYbm2GZe0] An edit while they show
- **GIVEN** a scenario of the change's own specs that is open under a task
- **WHEN** an agent rewrites one of its steps
- **THEN** within a few seconds the new step shows, without a press on Refresh, and "Reading the scenarios…" doesn't show meanwhile

#### Scenario: [Hlf4g0coROppe2KO315zVX] A spec deleted while its scenarios show
- **GIVEN** a scenario under a task that the change's own spec and a main one both have, in different words
- **WHEN** an agent deletes the change's spec
- **THEN** within a few seconds the scenario shows as the main spec has it, without a press on Refresh

#### Scenario: [TLOPbsaEUaLTkC11p4C2lz] Nothing new
- **GIVEN** a change's Tasks view shows its tasks' scenarios, and no file of the change changes
- **WHEN** further reads of the changes finish
- **THEN** its scenarios aren't read again, and the panel isn't drawn again for them

#### Scenario: [JOTot8AOM7YrvD7llyh8Jv] A view without tasks
- **GIVEN** a change's Tasks view showed, then the person chose its Proposal view
- **WHEN** a file of the change changes
- **THEN** its scenarios aren't read

#### Scenario: [NVmDcoKBwsUb7CjUiE1OEH] No word in brackets
- **GIVEN** a change whose tasks' texts have no word in brackets
- **WHEN** its page shows its Tasks view, a task's details open
- **THEN** no scenarios are read, and the task's text shows alone

### Requirement: Scenarios that can't be read
A read of a change's scenarios that fails SHALL show "Couldn't read the scenarios: <reason>", muted, in the place of "Reading the scenarios…", or leave what an earlier answer gave. While such a view shows, the scenarios SHALL be read again after each further read of the changes until a read works.

#### Scenario: [s10c5JkgHzJdgzcuiygmlD] A failed read
- **GIVEN** a task whose details show and that names a scenario of a spec that the person's account may not read
- **WHEN** the change's scenarios are read
- **THEN** "Couldn't read the scenarios:" and the reason show under the task's text, muted, and the text keeps its IDs

#### Scenario: [6aYBmmMTWGJBWDntKns2uW] Working again
- **GIVEN** "Couldn't read the scenarios:" shows under a task's text
- **WHEN** the spec can be read again
- **THEN** within a few seconds the scenarios take its place, without a press on Refresh

### Requirement: Scenarios that don't fit
Where a task names more scenarios than the panel can set aside for one task, the first that fit SHALL show, and a muted line under them SHALL count the others, as "12 scenarios aren't shown.", and go on "Collapse other scenarios to make room." while one of those that show is open. Opening a scenario SHALL never take its own row away. Scenarios of any number and length, in any script, SHALL not keep the panel from updating.

#### Scenario: [7Wpo1B6YwfYjc5uDrllDIg] A task that names 1,000 scenarios
- **GIVEN** a task that names 1,000 scenarios, each collapsed
- **WHEN** the person shows its details
- **THEN** the first ones show under its text, then a muted line that counts all the others
- **AND** the panel goes on updating

#### Scenario: [xRnzmBXPwSMkiNzsG1JzU5] Making room
- **GIVEN** a task under which ten scenarios are open and a line counts those left out
- **WHEN** the person collapses the ten
- **THEN** more scenarios show than before, and the line counts fewer

## MODIFIED Requirements

### Requirement: Choices that follow a change
When a page follows its change into the archive or back, the choices the person made for the change SHALL go with it: its details shown or hidden, its groups, its tasks' details and the scenarios opened under them, its view, its artifact and its Log row's entry, its proposal's sections, its design's sections and decisions, and its Spent view's phases and footer branches. What the person made no choice about SHALL follow the change as it now is.

#### Scenario: [AYc514eRfe4JdK1rkW6ldh] A group opened by hand
- **GIVEN** the person opened the first group of "add-data-worker" on its page, and every task is checked
- **WHEN** the change is archived and the page follows it
- **THEN** the first group is open and the others are collapsed

#### Scenario: [2jnsbFAd1sLl3qMXeFIYNZ] The Spent view
- **GIVEN** the page for "add-data-worker" shows its Spent view, its time read
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Spent view
- **AND** its time tree shows without a wait for another read

#### Scenario: [zI2OabAg9qrxLZjIs9Qlo0] The Proposal view
- **GIVEN** the page for "add-data-worker" shows its Proposal view, its proposal read and its "Impact" collapsed
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Proposal view, with "Impact" collapsed
- **AND** its proposal shows without a wait for another read

#### Scenario: [EglPnUnZ0sNDt2X8EekxHP] The Design view
- **GIVEN** the page for "add-data-worker" shows its Design view, its design read and one of its decisions open
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Design view, with that decision open
- **AND** its design shows without a wait for another read

#### Scenario: [d35KtBraAyc4VGqfQMvKQO] No choices made
- **GIVEN** the person made no choice about "add-data-worker", whose tasks are all checked
- **WHEN** the change is archived and the page follows it
- **THEN** its Tasks view shows, every group collapsed

#### Scenario: [kAnfyncgLh6YGUL46D4QCB] The Events view
- **GIVEN** the page for "add-data-worker" shows its Events view, its events read
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows its Events view
- **AND** its events show without a wait for another read, and "Archived" comes on top of them once they are read again

#### Scenario: [efMXAVkK2v0AvKYXN4m4bS] An opened scenario
- **GIVEN** the page for "add-data-worker" shows a task's details, its scenarios read and one of them open
- **WHEN** the change is archived and the page follows it
- **THEN** the archived page shows that task's details, with that scenario open
- **AND** its scenarios show without a wait for another read
