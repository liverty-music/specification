## ADDED Requirements

### Requirement: The live lineup images

The live lineup images SHALL show the upcoming concerts of one calendar year that the fan's Ticket Journey marks as Paid, Tracking, Applied or Unpaid, and no other concert: not one marked Lost, and not one without a journey. The year SHALL be the current year in Japan, or the next one in December. The filters set on Timetable SHALL NOT change the images. Each concert SHALL show its date, its artist's name and its venue's name. When several Artists perform, the concert's artist SHALL be the one the fan follows at the highest hype level, the earliest in display order among equals, as in a Notification (components/entity/notification).

There SHALL be two images of the same concerts, each carrying the app's name and the title 「2027 参戦予定」 (with the year in question), and no hashtag, closing line or address: the hashtag 「#2027年参戦予定」 goes into the text of the post (global/share-preview), and the address is the post's link. The height those took SHALL go to the concerts:
- **Festival poster**: the artists as a festival's line-up, the name larger the higher the artist's hype level. With 4 artists or fewer, and no concert in the band, each artist SHALL have a line of its own and the whole line-up SHALL grow, by up to 2.4 times, to fill the room between the title and the crowd (below 「チケット狙い中」 when it is shown), keeping the order of the sizes; this applies only when they fit that room at the samples' sizes, and with more artists, or when they do not fit, the poster keeps the sizes of the samples. Paid concerts form the line-up and the others stand under it in a smaller band; when no concert is Paid, the others form the line-up themselves, under 「チケット狙い中」.
- **Festival timetable**: three columns, AWAY STAGE, NEARBY STAGE and HOME STAGE, chosen by the artist's hype level and not by the distance to the venue, and one row for each month that has a concert; concerts in the same column and month are stacked.

In both, every concert SHALL be drawn in one style, in its artist's colour (the poster's names with their glow, the timetable's cards filled), whether it is Paid or not (the owner's check of 2026-12-18: white outlines looked poor); a Tracking, Applied or Unpaid concert differs only by its place, under 「チケット狙い中」 where the poster has a band. An artist at Watch SHALL be drawn as one at Home. The images SHALL show at most 12 concerts, Paid ones first and the soonest first among each, and say how many more there are when they leave any out. No text SHALL overlap other text or run off an image.

#### Scenario: Ticket Journey decides what is drawn
- **WHEN** a fan in December 2026 has a 2027 concert marked Paid, one marked Tracking, one marked Lost and one with no journey
- **THEN** both images show the Paid concert and the Tracking concert in one style, the Tracking one under 「チケット狙い中」 where the poster has a band, and neither of the others

#### Scenario: A poster of few artists fills its area
- **WHEN** a fan has 3 concerts of 3 artists at Nearby
- **THEN** the poster shows the 3 names one to a line down the middle, each larger than a Nearby name of the samples, and the lines end above the crowd

#### Scenario: Every concert has one style
- **WHEN** a fan has one Paid concert and four Tracking concerts
- **THEN** on the poster all five names are in their artists' colours with a glow, and on the timetable all five cards are filled; no name or card is in outline or dashed

#### Scenario: The column does not tell where the fan lives
- **WHEN** a fan living in Tokyo has an artist at Away and a Paid concert of that artist in Tokyo
- **THEN** the festival timetable shows the concert under AWAY STAGE

#### Scenario: Several artists play one concert
- **WHEN** a fan with Ado at Nearby and Vaundy at Away has a Paid concert where both perform
- **THEN** each image shows the concert once, under Vaundy and at the Away level

#### Scenario: A full year
- **WHEN** a fan has 12 marked concerts in 2027, one in each month
- **THEN** the festival timetable shows 12 rows, each named by its month, and no text overlaps

#### Scenario: One month in one column
- **WHEN** a fan has three marked concerts in May, all of artists at Away
- **THEN** the festival timetable stacks the three under AWAY STAGE in the row of May

#### Scenario: This year's concerts in December
- **WHEN** a fan on 2026-12-20 has a Paid concert on 2026-12-28 and one on 2027-02-20
- **THEN** the images are titled 2027 and show only the concert on 2027-02-20

#### Scenario: More concerts than fit
- **WHEN** a fan has 20 marked concerts in 2027
- **THEN** each image shows 12 of them and says 8 more

### Requirement: Share an image of upcoming concerts

Timetable SHALL offer a share action to a signed-in fan whenever it shows at least one upcoming concert, and SHALL NOT offer it to a guest: a guest has no Ticket Journey, so the images would always be empty, and account-only features are hidden from guests (stories/roam-app-as-guest "Account-Only Features Hidden, Not Blocked"). A guest shares the tier list from My Artists instead.

When the live lineup holds fewer than 3 concerts and there is a concert to offer (see "Picking concerts by tearing their tickets"), the action SHALL open that screen. Otherwise it SHALL open the share preview (global/share-preview) with the two live lineup images, the festival poster first; a live lineup with no concert and nothing to offer SHALL say 「2027年の参戦予定は、まだ空っぽ」 (with the year) and offer no share button. When the Ticket Journeys cannot be read the preview SHALL say so and offer to try again. The share's address SHALL carry the campaign values of a timetable share (stories/recommend-liverty-music-to-a-friend), and its usage analytics event SHALL state which images were shared and how many concerts they show.

#### Scenario: Share the live lineup
- **WHEN** a signed-in fan with 5 concerts in the live lineup uses the share action, keeps the poster selected and completes the share
- **THEN** the share sheet receives the festival poster and the Welcome address with `utm_campaign=timetable`, and one share event with the outcome completed, the poster and 5 concerts is sent

#### Scenario: Fewer than 3 concerts marked
- **WHEN** a signed-in fan with 1 concert in the live lineup, and followed artists with other concerts that year, uses the share action
- **THEN** the screen for picking concerts opens with that concert already among the stubs

#### Scenario: Nothing left to offer
- **WHEN** a signed-in fan with no marked concert of that year, and no concert to offer, uses the share action
- **THEN** the preview says the year's plans are still empty, and offers no share button

#### Scenario: A guest sees no share action
- **WHEN** a guest opens a Timetable that shows 12 concerts
- **THEN** the Timetable offers no share action

#### Scenario: Ticket Journeys cannot be read
- **WHEN** a signed-in fan uses the share action and reading the Ticket Journeys fails
- **THEN** the preview says the images could not be made and offers to try again

#### Scenario: Nothing to share
- **WHEN** Timetable shows no upcoming concert
- **THEN** the share action is not offered

### Requirement: Picking concerts by tearing their tickets

Timetable SHALL have a screen of its own, at `timetable/pick`, for a signed-in fan to mark concerts by tearing paper tickets; it is not a sheet, and going back returns to the Timetable. It SHALL offer the upcoming concerts of the live lineup's year by followed artists that have no Ticket Journey and are not first-party, those matching the fan's hype first and the soonest first, taking one concert of each artist before a second of any. It SHALL show them as a stack of tickets drawn like the virtual ticket, one on top, and three places for stubs holding the concerts already in the live lineup.

Pulling the top ticket to the right SHALL tear it along its perforation: the stub stays, goes to the stubs and marks the concert Tracking. Pulling it to the left SHALL throw it away, saving nothing; it comes round again after the others. Without dragging, tapping the stub or 「ちぎって Interest!」 SHALL tear it, tapping 「見送る」 SHALL throw it away, and the right and left arrow keys SHALL do the same. Tapping a stub torn on this screen SHALL bring its ticket back and remove the Tracking; a stub of a concert marked earlier SHALL NOT be removable here. When saving or removing fails, the screen SHALL return to what is saved and say so. Tearing and throwing SHALL sound like paper unless the fan has turned sound off, and with reduced motion the tickets SHALL change without flying.

When the stubs reach 3, or no concert is left to offer and at least 1 stub is held, the screen SHALL show the festival poster large, with 「共有する」, which hands the poster to the share sheet, and 「もっと追加」, which returns to the stack. While 3 or more stubs are held, the stack SHALL offer 「ポスターを見る」 to show the poster again. When the Ticket Journeys mark no concert as Paid, the poster draws the others as its line-up (see "The live lineup images").

#### Scenario: Tear a ticket
- **WHEN** a fan pulls the top ticket to the right past the tear
- **THEN** its stub joins the stubs, the concert is marked Tracking and the next ticket is on top

#### Scenario: Throw a ticket away
- **WHEN** a fan pulls the top ticket to the left
- **THEN** the next ticket is on top and nothing is saved

#### Scenario: Without dragging
- **WHEN** a fan taps the stub of the top ticket, then taps 「見送る」
- **THEN** the first concert is marked Tracking and the second is thrown away

#### Scenario: Put a stub back
- **WHEN** a fan taps a stub torn on this screen
- **THEN** that ticket is on top again and the concert has no Ticket Journey

#### Scenario: Saving fails
- **WHEN** a fan tears a ticket and saving the Tracking fails
- **THEN** the ticket is on top again, no stub is added and the screen says it could not be saved

#### Scenario: The third stub
- **WHEN** a fan with 2 concerts in the live lineup tears a ticket
- **THEN** the festival poster with the 3 concerts is shown with 「共有する」 and 「もっと追加」

#### Scenario: Going back
- **WHEN** a fan on this screen goes back
- **THEN** the Timetable is shown and the torn concerts are marked Tracking on it

## MODIFIED Requirements

### Requirement: Concert sheet

The system SHALL provide a detail view for a selected discovered concert using a popover-based sheet (not a modal dialog), so that a guide can be shown above it. A first-party concert (one whose Series belongs to an Organizer) SHALL NOT open the sheet; tapping its card opens its Concert page instead (see "Timetable routes event selection and shows its loading states").

#### Scenario: Open detail from timetable

- **WHEN** a user taps a discovered concert's card on the timetable
- **THEN** the system SHALL open a bottom sheet displaying the concert detail
- **AND** the sheet SHALL be shown with `showPopover()` as a non-modal `popover="manual"` sheet, so it never blocks the page behind it and a guide's tutorial screen can still appear above it
- **AND** the sheet element SHALL be a `<dialog>` providing native dialog semantics (implicit `role="dialog"`)
- **AND** the URL SHALL gain `concert=<id>` next to the timetable's other query parameters (for example `/timetable?artists=<artistId>&concert=<id>`) via `history.pushState` without triggering full page navigation
- **AND** the sheet SHALL be anchored flush to the bottom edge of the viewport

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

#### Scenario: Dismiss sheet by tapping outside it or pressing Escape

- **WHEN** the detail sheet is open
- **AND** the user taps the dimmed area above the sheet or presses Escape
- **THEN** the sheet SHALL close
- **AND** the URL SHALL revert to the timetable URL via `history.replaceState`

#### Scenario: Dismiss sheet via swipe down

- **WHEN** the detail sheet is open
- **AND** the user swipes the sheet down until its body leaves the viewport
- **THEN** the sheet SHALL call `hidePopover()` and the URL SHALL revert to the timetable URL

#### Scenario: Dismiss sheet via browser back button

- **WHEN** the detail sheet is open
- **AND** the user presses the browser back button (triggering a `popstate` event)
- **THEN** the sheet SHALL close via `hidePopover()`
- **AND** the sheet SHALL NOT call `history.replaceState` (the browser has already navigated back)

### Requirement: Data-ready side effects gate on observed data arrival
Side effects that must only run once a route's data is genuinely present (e.g. the Timetable post-signup/guest celebration and the onboarding-completion latch) SHALL be triggered by observing the arrival of that data, NOT by relying on the router having awaited the fetch before the view attaches. Every arrival of the timetable SHALL count as an arrival, including one served from concert data already fetched earlier in the same session.

#### Scenario: Celebration fires only once the timetable is real
- **WHEN** the Timetable loads data non-blocking and the data arrives after the view has attached
- **THEN** the celebration decision SHALL be evaluated when the loaded data is observed to be present
- **AND** the celebration SHALL NOT be presented over a still-loading (spinner) timetable

#### Scenario: Completion latch waits for engagement data
- **WHEN** the onboarding-completion latch condition depends on loaded follow/engagement data
- **THEN** the latch SHALL be evaluated upon observed arrival of that data
- **AND** it SHALL NOT short-circuit on not-yet-loaded state when the route attaches

#### Scenario: Home area chosen on arrival, timetable served from session data
- **WHEN** a guest in onboarding who follows at least one artist arrives at the Timetable without a home area
- **AND** the guest chooses a home area in the home-area prompt
- **AND** the timetable then appears from concert data already fetched earlier in the same session
- **THEN** the celebration decision SHALL be evaluated exactly once
- **AND** the onboarding-completion latch SHALL be evaluated exactly once
