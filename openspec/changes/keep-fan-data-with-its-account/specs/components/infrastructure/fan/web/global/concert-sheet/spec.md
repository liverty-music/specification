## MODIFIED Requirements

### Requirement: Status controls are shown to signed-in fans only

The row of the other four statuses SHALL be rendered only when the user is authenticated, and only an authenticated user's press of the ticket sale notification button SHALL change a status. An unauthenticated (guest) user SHALL see the ticket sale notification button, which starts sign-up as "A guest's notification button starts sign-up" states, and the official site button when the concert has one, and no status row.

#### Scenario: Authenticated user sees the status controls

- **WHEN** an authenticated user opens the concert sheet
- **THEN** the ticket sale notification button and the row of 申込済み, 当選・未入金, 入金済み and 落選 SHALL be visible
- **AND** the user SHALL be able to select any of the five statuses with one tap, except Tracking while the status is Paid

#### Scenario: Unauthenticated user sees no status row

- **WHEN** an unauthenticated (guest) user opens the concert sheet
- **THEN** the row of the four statuses SHALL NOT be rendered
- **AND** no RPC call to `TicketJourneyService/SetStatus` SHALL be made

### Requirement: The ticket section follows the venue and holds the official site button

The ticket section, which comes after the venue in the concert sheet, SHALL hold, in this order, the ticket sale notification button (not with Paid or on Welcome's demo), the row of the other four statuses for a signed-in fan, the push line when the status has one, and the button that opens the concert's official page (「公式サイトでチケットを見る」, EN "See tickets on the official site") when the concert has one. The sheet SHALL show no other button that opens the official page.

#### Scenario: Back from the official site

- **WHEN** the fan opens 「公式サイトでチケットを見る」, enters a lottery there and comes back to the app
- **THEN** the sheet still shows the ticket section, with 申込済み in the row above the official site button

### Requirement: A guest's ticket section has no push line

A guest SHALL see the ticket section with 「🔔 チケット販売の通知を受け取る」 as its primary button and the official site button when the concert has one, and no push line.

#### Scenario: No guest line in the ticket section

- **WHEN** a guest opens a concert's detail sheet
- **THEN** the ticket section shows no line about creating an account

## ADDED Requirements

### Requirement: The official site button opens only web pages

A concert SHALL have an official site button only when the source page of its Series is an http or https address. Without the button, the rest of the ticket section SHALL stay as it is.

#### Scenario: Source page that is no web page

- **WHEN** a signed-in fan opens the sheet of a concert whose Series has a source page with another scheme
- **THEN** the ticket section shows the notification button and the row of statuses, and no official site button

#### Scenario: No source page

- **WHEN** the sheet opens for a concert whose Series has no source page
- **THEN** it has no official site button

#### Scenario: Web page

- **WHEN** the source page is `https://artist.example/live`
- **THEN** the button opens it
