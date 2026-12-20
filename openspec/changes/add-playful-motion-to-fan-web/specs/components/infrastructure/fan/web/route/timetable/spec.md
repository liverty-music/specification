## ADDED Requirements

### Requirement: The Timetable opens where the fan left it, its prompt card included

When the fan comes back to the Timetable from another screen, what was at the top of its list SHALL be at the top again. A prompt card above the first date counts as part of the list.

#### Scenario: Left at the top under the install card
- **WHEN** a fan who sees the install card above the first date goes to My Artists and comes back
- **THEN** the install card is at the top of the Timetable, with the first date below it

### Requirement: The concert sheet shows a discovered concert

The system SHALL provide a detail view for a selected discovered concert using a popover-based sheet (not a modal dialog), ensuring compatibility with coach mark overlays in the top layer. The sheet SHALL cover the screen and open from the tapped card, as global/concert-sheet "The concert sheet opens full screen from its card" describes. A first-party concert (one whose Series belongs to an Organizer) SHALL NOT open the sheet; tapping its card opens its Concert page instead (see "Timetable routes event selection and shows its loading states").

#### Scenario: Open detail from timetable

- **WHEN** a user taps a discovered concert's card on the timetable
- **THEN** the system SHALL open the concert sheet full screen, growing from the tapped card, displaying the concert detail
- **AND** the sheet SHALL be shown with `showPopover()` as a non-modal `popover="manual"` sheet, so it never blocks the page behind it and coach marks can still appear above it
- **AND** the sheet element SHALL be a `<dialog>` providing native dialog semantics (implicit `role="dialog"`)
- **AND** the URL SHALL gain `concert=<id>` next to the timetable's other query parameters (for example `/timetable?artists=<artistId>&concert=<id>`) via `history.pushState` without triggering full page navigation
- **AND** the sheet SHALL fill the viewport

#### Scenario: Display venue information

- **WHEN** the concert detail view is open
- **THEN** it SHALL display the venue name (`listed_venue_name`)
- **AND** when `venue.admin_area` is available it SHALL display the administrative area as the human-readable localized prefecture name (the mapped `locationLabel`), NOT the raw ISO 3166-2 subdivision code (e.g. it SHALL render `東京都`, never `JP-13`)
- **AND** when `venue.admin_area` is absent it SHALL omit the administrative-area line

#### Scenario: Google Maps link

- **WHEN** the concert detail view is open
- **THEN** it SHALL render a tappable link that opens Google Maps with a query composed of venue name and admin area
- **AND** the link's visible label SHALL be sourced from the `concertSheet.openInGoogleMaps` i18n key

#### Scenario: Ticket / official info link

- **WHEN** the concert detail view is open and `source_url` is present
- **THEN** it SHALL render a button linking to `source_url` in a new tab
- **AND** the button's visible label SHALL be sourced from the `concertSheet.viewOfficialInfo` i18n key

#### Scenario: Display ticket journey status

- **WHEN** the concert detail view is open
- **AND** the user has a ticket journey for this event
- **THEN** the sheet SHALL display the current ticket journey status
- **AND** the displayed status text SHALL be sourced from `concertSheet.journeyStatus.<value>` (not the raw enum string)
- **AND** the sheet SHALL provide the ticket sale notification button for Tracking (hidden while the status is Paid, as the concert sheet surface states) and the row of the other four statuses
- **AND** each control in that row SHALL have its label sourced from `concertSheet.journeyStatus.<value>`, and the notification button SHALL take its labels from `concertSheet.notify.*`

#### Scenario: Set ticket journey status from detail view

- **WHEN** the user selects a new status from the journey status controls and the change is saved
- **THEN** the displayed status SHALL update to reflect the change, on the sheet and on the Timetable as the story stories/track-ticket-journey describes

#### Scenario: Start tracking from detail view

- **WHEN** the concert detail view is open
- **AND** the user has no ticket journey for this event
- **THEN** the sheet SHALL provide a control to begin tracking (set initial status)

#### Scenario: Remove ticket journey from detail view

- **WHEN** the user presses the selected status button (or the notification button while it reads 「…受け取り中 ✓」) and the removal is saved
- **THEN** the status display SHALL revert to the untracked state
- **AND** the sheet SHALL show no separate control for removing the status

#### Scenario: Dismiss sheet with the close button or Escape

- **WHEN** the detail sheet is open
- **AND** the user presses the close button in its top bar or presses Escape
- **THEN** the sheet SHALL shrink back into its card and close
- **AND** the URL SHALL revert to the timetable URL via `history.replaceState`

#### Scenario: Dismiss sheet via swipe down

- **WHEN** the detail sheet is open
- **AND** the user drags the sheet down by more than 100 px and lets go
- **THEN** the sheet SHALL close, SHALL call `hidePopover()`, and the URL SHALL revert to the timetable URL

#### Scenario: Dismiss sheet via browser back button

- **WHEN** the detail sheet is open
- **AND** the user presses the browser back button (triggering a `popstate` event)
- **THEN** the sheet SHALL close via `hidePopover()`
- **AND** the sheet SHALL NOT call `history.replaceState` (the browser has already navigated back)

## REMOVED Requirements

### Requirement: Concert sheet
**Reason**: The sheet no longer rises from the bottom edge and is no longer closed by tapping a dimmed area above it; it covers the screen and opens from its card.
**Migration**: See "The concert sheet shows a discovered concert" in this spec and "The concert sheet opens full screen from its card" in global/concert-sheet.
