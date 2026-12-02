## RENAMED Requirements

- FROM: `### Requirement: Tickets grouped by event with their face`
- TO: `### Requirement: Tickets grouped by event`

## MODIFIED Requirements

### Requirement: Tickets grouped by event

The screen SHALL list the signed-in fan's tickets grouped by event, nearest event first. Each event SHALL show the performing artist's name, the event's title, its date, its open and start times and its venue with a link to the venue on a map, and the link that adds it to a calendar, as the concert sheet shows them, followed by the button that shows the entry QR code (see "One QR code for the tickets entering together"). Each of the event's tickets SHALL be one row that shows its seat type's name and its state: 未入場 (not yet entered), 出品中 (listed for official resale), 入場済み (entered) with the admit time, リセール済み (resold) for a ticket voided by its Sold listing, or 無効 (void) for any other voided ticket. A row SHALL NOT repeat the covered-ticket face: that resale without the Organizer's consent is prohibited, the eligible person's full name and phone number as the fan's User currently records them, and that no seat is assigned are on the ticket's virtual ticket (see "A ticket opens as a virtual ticket"), which each row opens. The last loaded list SHALL stay viewable without a connection.

#### Scenario: Fan opens their tickets

- **WHEN** a fan with 3 S席 tickets for one event opens the screen
- **THEN** the event is shown once, with its artist, title, date, times, venue and map link, and the button that shows the entry QR code
- **AND** its 3 tickets are shown as 3 rows, each with S席 and 未入場, and no row shows the fan's name, phone number, the resale notice or 指定なし

#### Scenario: Fan corrected their phone number

- **WHEN** the fan changed their phone number after the tickets were issued, opens the screen with a connection and turns a ticket's virtual ticket over
- **THEN** its back shows the new phone number

#### Scenario: Refunded ticket

- **WHEN** one of the fan's tickets was voided by a refund
- **THEN** it is shown as 無効 and offers no QR code

#### Scenario: Resold ticket

- **WHEN** one of the fan's tickets was bought by another fan through official resale
- **THEN** it is shown as リセール済み and offers no QR code

#### Scenario: No signal in the venue

- **WHEN** the fan opens the screen without a connection after loading it earlier
- **THEN** the tickets loaded earlier are shown

#### Scenario: The artist is named

- **WHEN** a fan with tickets for an event of 米津玄師 opens the screen
- **THEN** the event shows 米津玄師 together with the event's title

### Requirement: A ticket opens as a virtual ticket

Tapping a ticket row on the screen SHALL open its virtual ticket in a dialog over the list. The virtual ticket SHALL have two sides, and the fan SHALL be able to turn it over by tapping it or with a button below it.

- The front SHALL show the event's cover image, its performers and title, the date, the venue and its prefecture, the open and start times, the ticket's seat type's name and that no seat is assigned. It SHALL hold no personal details, no QR code and no ticket id.
- The back SHALL show the same event and seat items, the eligible person's full name and phone number, a statement that the eligible person's name and contact details were confirmed at the sale, and a statement that paid transfer without the organizer's consent is prohibited.

The text of both sides SHALL be selectable and SHALL be read by a screen reader; the side that is turned away SHALL NOT be reachable. The actions for that ticket (show the QR code, list for official resale, withdraw a listing, view its order) and sharing its image SHALL be placed outside the ticket, below it in the dialog; the list's rows offer none of them. The virtual ticket SHALL open without a connection from the last loaded list; when the cover image cannot be loaded, the front SHALL be shown without it.

#### Scenario: Fan taps a ticket

- **WHEN** a fan with an S席 ticket that is not yet entered taps it in the list
- **THEN** a dialog shows the front of its virtual ticket with the cover image, the performers, the title, the date, the venue and its prefecture, the open and start times, S席 and 指定なし, without the fan's name or phone number, and the QR code button below the ticket

#### Scenario: Fan turns the ticket over

- **WHEN** the fan taps the virtual ticket of a ticket
- **THEN** the ticket turns to its back, which shows the event and seat items, the fan's full name and phone number, 無断有償譲渡禁止 and 入場資格者の氏名・連絡先確認済み, and the front can no longer be reached until the ticket is turned back

#### Scenario: Tapping a button in the list

- **WHEN** the fan taps an event's entry-code button in the list
- **THEN** the entry QR code opens and no virtual ticket opens

#### Scenario: Resale from the dialog

- **WHEN** the fan opens a ticket that is 未入場 and whose seat type has its resale open, and taps its resale button below the ticket
- **THEN** the resale action runs and the dialog stays open

#### Scenario: Opened in the venue without a connection

- **WHEN** the fan opens a virtual ticket without a connection after loading the screen earlier, and the cover image was never loaded on the device
- **THEN** the virtual ticket opens with every item of the front and without the cover image

#### Scenario: Reading the ticket aloud

- **WHEN** a fan with a screen reader opens a virtual ticket
- **THEN** the screen reader reads the title, the venue, the date and the other items of the front, and after the ticket is turned over, the eligible person's name and the other items of the back

### Requirement: One QR code for the tickets entering together

For an event with tickets that are not yet entered, the screen SHALL offer to show the entry QR code. The code SHALL present every not-yet-entered ticket of the event, up to 10, with no way to leave one out, because the fan and their companions enter together, and SHALL state how many people it admits and which event it is for, naming the artist and the event's title. The device SHALL make a new code every 15 seconds while it is shown, signed with its private key, with or without a connection, and SHALL never show a code older than 15 seconds. While the code is shown the screen SHALL keep the display awake, and stop doing so when the code is closed.

#### Scenario: Whole group

- **WHEN** the fan shows the code for an event with 3 not-yet-entered tickets
- **THEN** one QR code stating 3名 and naming the artist and the event's title is shown and it changes every 15 seconds

#### Scenario: No ticket left out

- **WHEN** the fan opens the code for an event with 3 not-yet-entered tickets
- **THEN** all 3 are presented and the screen offers no way to leave one out

#### Scenario: Shown without a connection

- **WHEN** the fan shows the code in the venue without a connection
- **THEN** the code is shown and changes every 15 seconds

#### Scenario: Screen stays on

- **WHEN** the code has been shown for 2 minutes without the fan touching the screen
- **THEN** the display has stayed on

#### Scenario: After entry

- **WHEN** the fan's tickets are admitted while the code is shown and the device has a connection
- **THEN** the screen shows them as 入場済み with the admit time

## REMOVED Requirements

### Requirement: A ticket card answers a pointer

**Reason**: A ticket is now one row of its event's list, not a card holding the ticket's face, and the row's own button, named by the seat type and the state, is its keyboard control instead of the ticket number; the requirement and its scenario "A ticket card answers a pointer" no longer hold.
**Migration**: "A ticket row answers a pointer" holds the same behavior for the row, with its scenario renamed "A ticket row answers a pointer".

## ADDED Requirements

### Requirement: A ticket row answers a pointer

A ticket row, which opens the ticket when tapped anywhere on it, SHALL show the shared state layer while a pointer is over it and while it is pressed, as any control does. The row's own button, named by its seat type and its state, stays its keyboard control.

#### Scenario: A ticket row answers a pointer

- **WHEN** the fan moves a pointer over a ticket row
- **THEN** the row shows the hover state layer
