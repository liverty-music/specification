## ADDED Requirements

### Requirement: The concert sheet opens full screen from its card

The system SHALL provide a detail view for a selected discovered concert using a popover-based sheet (not a modal dialog), ensuring compatibility with coach mark overlays in the top layer. The sheet SHALL cover the whole screen, the navigation bar included, and SHALL open from the tapped card through a Material 3 container transform: the card's box grows into the screen within 500 ms while the card's content fades out and the sheet's content fades in, with no frame in which both are fully opaque. Closing the sheet SHALL shrink it back into its card within 400 ms when the card is on screen, and fade it out otherwise. The sheet SHALL have a top bar with a close button (accessible name 「閉じる」 / "Close"). Under reduced motion the sheet SHALL open and close through a fade of 100 ms or less, without growing or shrinking. A first-party concert (one whose Series belongs to an Organizer) SHALL NOT open the sheet; tapping its card opens its Concert page instead (see "Timetable routes event selection and shows its loading states").

#### Scenario: Open detail from timetable

- **WHEN** a user taps a discovered concert's card on the timetable
- **THEN** the system SHALL open the concert sheet full screen, growing from the tapped card, displaying the concert detail
- **AND** the sheet SHALL be shown with `showPopover()` as a non-modal `popover="manual"` sheet, so it never blocks the page behind it and coach marks can still appear above it
- **AND** the sheet element SHALL be a `<dialog>` providing native dialog semantics (implicit `role="dialog"`)
- **AND** the URL SHALL gain `concert=<id>` next to the timetable's other query parameters (for example `/timetable?artists=<artistId>&concert=<id>`) via `history.pushState` without triggering full page navigation
- **AND** the sheet SHALL fill the viewport, and the card's place on the timetable SHALL be empty while the sheet is open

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
- **THEN** the sheet SHALL shrink back into its card, SHALL call `hidePopover()`, and the URL SHALL revert to the timetable URL

#### Scenario: Dismiss sheet via browser back button

- **WHEN** the detail sheet is open
- **AND** the user presses the browser back button (triggering a `popstate` event)
- **THEN** the sheet SHALL close via `hidePopover()`
- **AND** the sheet SHALL NOT call `history.replaceState` (the browser has already navigated back)

#### Scenario: Container transform from the card

- **WHEN** a user taps a discovered concert's card
- **THEN** the sheet's box starts at the card's box and fills the screen within 500 ms
- **AND** the card's content fades out while the sheet's content fades in, and the two are never both fully opaque

#### Scenario: Closing when the card has scrolled away

- **WHEN** the sheet was opened from a deep link and its card is not on screen
- **THEN** closing the sheet fades it out instead of shrinking it

#### Scenario: Reduced motion

- **WHEN** the fan has asked for reduced motion and taps a card
- **THEN** the sheet appears through a fade of 100 ms or less, without growing from the card

## REMOVED Requirements

### Requirement: Concert sheet
**Reason**: The sheet no longer rises from the bottom edge and is no longer closed by tapping a dimmed area above it; it opens full screen from its card.
**Migration**: See "The concert sheet opens full screen from its card" in this spec.
