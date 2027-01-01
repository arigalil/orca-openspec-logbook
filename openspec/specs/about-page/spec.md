# about-page Specification

## Purpose
The About page of the OpenSpec panel: what the plugin is, which version of it and of its timing hook the person has, whether a newer release exists, and the buttons that install and update them without a terminal.

## Requirements

### Requirement: About button
The header SHALL end with an icon-only (i) button, right after the Refresh button, on every page of the panel. Pressing it SHALL show the About page in place of what shows, and pressing it again SHALL show that again as it was, or, where that was the component gallery, what was under the gallery. While the About page shows, the button SHALL be filled.

#### Scenario: [9NeUJQpfQ4o8MEcYltQOnJ] Opening the About page
- **GIVEN** the Archived tab shows
- **WHEN** the person presses the (i) button
- **THEN** the About page shows in place of the tabs and the list
- **AND** the (i) button is filled

#### Scenario: [xxdiiBl1pT9hVxUIbTGPiV] Closing the About page
- **GIVEN** the person opened the About page from the page of "add-data-worker"
- **WHEN** they press the (i) button again
- **THEN** the page of "add-data-worker" shows again

#### Scenario: [cBmGOYC7ZeQdYBtQdiWckJ] Button name
- **GIVEN** no update is available
- **WHEN** the person hovers over or focuses the (i) button
- **THEN** its tooltip and accessible name read "About"

#### Scenario: [YqwOpr1e4Ec0TheDQjwcHM] From the component gallery
- **GIVEN** the component gallery shows
- **WHEN** the person presses the (i) button
- **THEN** the About page shows in the gallery's place
- **AND** pressing the button again shows the tab or the change's page that was under the gallery

#### Scenario: [xhVpjVIbsrl6zZT60rTMlL] Shown again later
- **GIVEN** the About page shows
- **WHEN** the panel is hidden and then shown again
- **THEN** the panel opens on the tab or the change's page that was under it

### Requirement: The plugin on the About page
The header SHALL read "About" while the About page shows. Under it, the page SHALL start with the plugin's icon (see `sidebar-panel`), then, under it, the plugin's name, "OpenSpec Logbook", and the version that runs, then show one sentence on what the plugin does, and the URL of its repository as a link that opens in the browser.

#### Scenario: [lo2cw486TdE9afydO7nfUi] Name, version and URL
- **GIVEN** version 0.5.0 of the plugin runs
- **WHEN** the About page shows
- **THEN** the panel's first line reads "About"
- **AND** the plugin's icon shows under it, and the line under the icon reads "OpenSpec Logbook" with "v0.5.0" beside it
- **AND** a link reads "github.com/arigalil/orca-openspec-logbook"

#### Scenario: [GvCDstYtOWixjiiIvNDo3d] Opening the repository
- **WHEN** the person presses the link, and allows the site if Orca asks
- **THEN** the repository opens in their browser

#### Scenario: [YyLf29TPS7hcYnJ5RV6hLo] A narrow panel
- **GIVEN** a panel 220px wide
- **WHEN** the About page shows
- **THEN** the plugin's name shows whole on one line, under the icon
- **AND** its version shows beside it or, where there is no room for it there, right under it

#### Scenario: [VyWjud8RwZ3OgbrJ2QjJMm] While the icon loads
- **WHEN** the About page shows and Orca hasn't loaded the icon yet
- **THEN** the icon's place is kept, so nothing under it moves once it shows

#### Scenario: [VAy0IZWY0QBTgipppz5uUX] A screen reader
- **WHEN** a screen reader reads the About page
- **THEN** it reads the plugin's name once, and nothing for the icon

### Requirement: Times and costs on the About page
Between the plugin's part and the timing hook's, the About page SHALL have a part "Times and costs", on the plugin's own logging in the focused worktree's project (see `session-timing`). It SHALL say whether that is on there, with a button that turns it on or off, and, while it is off, what the plugin reads and writes once it is on. Where no worktree on this computer is focused, it SHALL say so and have no button.

#### Scenario: [ATOEtVq25K86WtTGrhgEco] Off
- **GIVEN** logging is off in the focused worktree's project
- **WHEN** the About page shows
- **THEN** the part says that it is off in this project, and has a "Turn on" button
- **AND** above the button it says that the plugin then reads the files that Claude Code keeps of its sessions in this project, and writes times, token counts and names, never text, to a `timing.jsonl` in each change's folder

#### Scenario: [bmjdiKCgp7O5oNCZr68M2r] Turning it on
- **GIVEN** the part says that logging is off in this project
- **WHEN** the person presses "Turn on"
- **THEN** the part says that it is on in all worktrees of this project, with a "Turn off" button in place of the other

#### Scenario: [FFlnuXP2sr8xaMhOQlFiVO] Turning it off
- **GIVEN** the part says that logging is on
- **WHEN** the person presses "Turn off"
- **THEN** the part says that it is off in this project, with its "Turn on" button
- **AND** the logs that the project has stay as they are

#### Scenario: [LQW5m7p8KNNjDQqAI1aybQ] No worktree on this computer
- **GIVEN** Orca focuses a worktree on another computer
- **WHEN** the About page shows
- **THEN** the part says to focus a worktree on this computer, and has no button

#### Scenario: [m1nhG6hrOd4IyFV5mmYqth] Next to the hook
- **GIVEN** logging is on, and the timing hook is installed and turned on
- **WHEN** the About page shows
- **THEN** the part says that the hook logs here too, that the panel shows what the hook logs, and where the plugin writes its own lines

### Requirement: The timing hook on the About page
The About page SHALL say what the timing hook does, and show the version that Claude Code has installed for the focused worktree, or why there is none to show: it isn't installed there, it is turned off, or Claude Code wasn't found. While it isn't installed there, the page SHALL say that times and costs don't need it, and what it adds to the plugin's own logging.

#### Scenario: [iej6fLw2oomO6sJmfuf2hY] Installed
- **GIVEN** Claude Code has version 0.4.4 of the hook, turned on
- **WHEN** the About page shows
- **THEN** the hook's part reads "Timing hook" with "v0.4.4" beside it

#### Scenario: [DZNotTRIIXy0GXW5WfWb4X] Not installed
- **GIVEN** Claude Code doesn't have the hook
- **WHEN** the About page shows
- **THEN** the hook's part says that it isn't installed, and that the plugin can log times and costs without it
- **AND** it says that the hook also asks Claude to write each change's goal

#### Scenario: [s5IbXY90gRyqFegTe3jLlq] Installed for another project only
- **GIVEN** the hook is installed for one project, and Orca focuses a worktree of another
- **WHEN** the About page shows
- **THEN** the hook's part says that it isn't installed

#### Scenario: [tT9OBBnoxIByLUCdrMBYBw] Turned off
- **GIVEN** the hook is installed for the person and turned off in Claude Code
- **WHEN** the About page shows
- **THEN** the hook's part shows its version and says that it is turned off
- **AND** it has no button

#### Scenario: [7vt0k9iuKHrZjqFCIDbDkF] Claude Code not found
- **GIVEN** the plugin can't find Claude Code on the person's machine
- **WHEN** the About page shows
- **THEN** the hook's part says so, and shows the command that installs the hook, with no button

### Requirement: Installing the timing hook
While the hook isn't installed, its part of the About page SHALL have an "Install" button that installs it for the person, in all their projects. Afterwards the page SHALL show the installed version and say that chats already open need `/reload-plugins`.

#### Scenario: [f652ueCC7tEUkOJLW8CJTk] Pressing Install
- **GIVEN** the About page says that the hook isn't installed
- **WHEN** the person presses "Install" and the installation succeeds
- **THEN** the hook's part shows the installed version, and the button is gone
- **AND** it says to run `/reload-plugins` in the chats that are already open

### Requirement: Updating the timing hook
While the installed hook is turned on and older than the latest known release, its part of the About page SHALL have an "Update to <version>" button that updates it where it is installed: for the person, or for one project. Afterwards the page SHALL show the new version and say that chats already open need `/reload-plugins`.

#### Scenario: [Ji3OrRqoCGf5z79IpK1xxX] Pressing Update
- **GIVEN** the hook is at 0.4.4 and the latest release is 0.5.0
- **WHEN** the person presses "Update to 0.5.0" and the update succeeds
- **THEN** the hook's part shows "v0.5.0" and says that it is up to date
- **AND** it says to run `/reload-plugins` in the chats that are already open

#### Scenario: [lQvZ1FOKeIZCBgGiayeAN8] Up to date
- **GIVEN** the hook is at the latest release
- **WHEN** the About page shows
- **THEN** the hook's part says that it is up to date, and has no button

### Requirement: Updating the plugin
While the plugin was installed from its Git URL and is older than the latest known release, the About page SHALL have an "Update to <version>" button for it. Once the update has replaced the running version, the panel SHALL show the About page again, with the new version.

#### Scenario: [Rk4T6WKR9AwpaYCM3vMvLX] Pressing Update
- **GIVEN** version 0.5.0 of the plugin was installed from its Git URL, and the latest release is 0.5.1
- **WHEN** the person presses "Update to 0.5.1" and the update succeeds
- **THEN** the panel shows the About page, reading "v0.5.1" and that the plugin is up to date

#### Scenario: [mluVHhltb9wnQiiW3qbvgm] The hook after the plugin
- **GIVEN** the plugin and the hook are both at 0.5.0
- **WHEN** the person updates the plugin to 0.5.1
- **THEN** the hook's part has an "Update to 0.5.1" button

### Requirement: Copies that Orca doesn't update from Git
The About page SHALL offer no update for a copy of the plugin that wasn't installed from its Git URL, and SHALL say where that copy comes from: a catalog, which Orca keeps up to date itself, or a folder.

#### Scenario: [Y5DQw9dGxLVSq0oxDoKEw4] A development copy
- **GIVEN** the plugin runs under `pnpm run dev`
- **WHEN** the About page shows
- **THEN** it says that this is a development copy, and has no button for the plugin

#### Scenario: [meQH9yXPYd5KwKAsQSVqmT] From a catalog
- **GIVEN** the plugin was installed from an Orca catalog that still offers an older version than the latest release
- **WHEN** the About page shows
- **THEN** it says that Orca updates this copy, and has no button for the plugin
- **AND** the (i) button shows no warning for the plugin

### Requirement: More access needs the person's approval
The plugin SHALL NOT approve an update of itself. When an update asks for more access than the person approved, the running version SHALL stay, and the About page SHALL say that the update waits for their review in Orca's plugin settings.

#### Scenario: [vnKm2vM7ZdWzzDRmp4BF5E] An update that asks for more
- **GIVEN** the latest release asks Orca for a capability that the running version doesn't have
- **WHEN** the person presses the plugin's "Update" button
- **THEN** the running version stays as it is
- **AND** the page says to review the update in Settings → Plugins

### Requirement: The command is shown
Each install or update button SHALL have the exact command that a press runs shown above it. The plugin SHALL run it only on such a press.

#### Scenario: [aPsxwkV7q5RSuF4coffVYS] Before installing
- **GIVEN** the hook isn't installed
- **WHEN** the About page shows
- **THEN** `claude plugin install openspec-timing --marketplace arigalil/orca-openspec-logbook` shows above the "Install" button

#### Scenario: [Iz0vCrBNErh0WGR3CPw1wh] Without a press
- **GIVEN** the hook is outdated
- **WHEN** the panel shows for days and the person never presses "Update"
- **THEN** the hook stays at its version

### Requirement: While an install or update runs
While an install or update runs, a busy indicator SHALL take its button's place, and no other install or update SHALL start. One that fails SHALL leave the button in place, with the reason that the command gave.

#### Scenario: [cWlfyU7r1m7arjVLtE9Bry] Running
- **GIVEN** the hook and the plugin both have an "Update" button
- **WHEN** the person presses the hook's
- **THEN** a busy indicator shows in its place
- **AND** the plugin's button can't be pressed until the hook's update ends

#### Scenario: [8jec1OCsizZRZSJeCNidpa] A failed update
- **GIVEN** the person's machine is offline
- **WHEN** they press the hook's "Update" button
- **THEN** the hook's part shows the reason the update failed
- **AND** the button is there to press again

### Requirement: Checking for a new release
The plugin SHALL ask GitHub for its latest release when the panel shows and the last check is a day old or more, each time the About page opens, on Refresh there, and, while that page shows, when Orca focuses another worktree and after an install or update. It SHALL NOT check while the panel is hidden. The same check SHALL cover the timing hook, which each release gives the plugin's version.

#### Scenario: [qih0xDhvgBd7JMHZgH3hIw] Once a day
- **GIVEN** the panel's last check was at 09:00
- **WHEN** the panel shows for the rest of that day, is hidden and shown again, and Orca restarts
- **THEN** the plugin asks GitHub again only at 09:00 the next day, or once the panel next shows after that

#### Scenario: [8SJOWC1cm70kNM7ErYFka7] Opening the About page
- **GIVEN** the last check was a minute ago
- **WHEN** the person opens the About page
- **THEN** the plugin checks again
- **AND** the page shows what is known already until the answer comes

#### Scenario: [vbQF3HuOCbJObZU3ZN9dhN] Refresh on the About page
- **GIVEN** the About page shows
- **WHEN** the person presses Refresh
- **THEN** the plugin checks again, and reads again which versions are installed

#### Scenario: [S9T9rjhX1pIR5sub2zLStv] Another worktree under the About page
- **GIVEN** the About page shows, and the hook is installed for the focused worktree's project alone
- **WHEN** Orca focuses a worktree of another project
- **THEN** the page says that the hook isn't installed, with the command that installs it

#### Scenario: [4MNTJjPiHuiwX3Frqm0VS8] GitHub can't be reached
- **GIVEN** an earlier check found release 0.5.1
- **WHEN** a later one fails
- **THEN** 0.5.1 stays the latest release known
- **AND** the About page says that it couldn't check for a new version

### Requirement: What a check sends
A check SHALL send GitHub nothing about the person, their projects or their machine, beyond what any request to a web server shows it, such as the IP address.

#### Scenario: [GA44qoYpOnpCeINLtwtQvV] One request
- **WHEN** the plugin checks for a new release
- **THEN** it sends GitHub one request, for the latest release of the plugin's public repository
- **AND** the request names neither the person, nor a project, nor the installed version

### Requirement: Warning of an outdated version
While the plugin, installed from its Git URL, or the hook, turned on, is older than the latest known release, the (i) button SHALL have a frame in the warning colour on every page, and its tooltip and accessible name SHALL name the release.

#### Scenario: [PpZgIrGLlfIthgsZjCUKYL] An outdated plugin
- **GIVEN** version 0.5.0 of the plugin was installed from its Git URL
- **WHEN** a check finds release 0.5.1
- **THEN** the (i) button has a frame in the warning colour
- **AND** its tooltip reads "Update available: 0.5.1"

#### Scenario: [6jy7i8Ws3ysG0NnpB23IA9] An outdated hook only
- **GIVEN** the plugin is at the latest release, 0.5.1, and the hook at 0.5.0
- **WHEN** the panel shows
- **THEN** the (i) button shows the same warning

#### Scenario: [xFRDbnjKrbIKwP096X96KM] Once both are up to date
- **GIVEN** the (i) button shows the warning for the hook alone
- **WHEN** the person updates the hook
- **THEN** the (i) button no longer shows it

#### Scenario: [IAt1hNLczoSZiv0CP1CAOk] No hook
- **GIVEN** the hook isn't installed, and the plugin is at the latest release
- **WHEN** the panel shows
- **THEN** the (i) button shows no warning
