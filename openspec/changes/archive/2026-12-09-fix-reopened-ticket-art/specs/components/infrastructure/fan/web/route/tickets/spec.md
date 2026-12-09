## MODIFIED Requirements

### Requirement: A ticket opens as a virtual ticket

Tapping a ticket row on the screen SHALL open its virtual ticket in a dialog over the list. The virtual ticket SHALL have two sides, and the fan SHALL be able to turn it over by tapping it or with a button below it.

- The front SHALL show the event's cover image, its performers and title, the date, the venue and its prefecture, the open and start times, the ticket's seat type's name and that no seat is assigned. It SHALL hold no personal details, no QR code and no ticket id.
- The back SHALL show the same event and seat items, the eligible person's full name and phone number, a statement that the eligible person's name and contact details were confirmed at the sale, and a statement that paid transfer without the organizer's consent is prohibited.

The text of both sides SHALL be selectable and SHALL be read by a screen reader; the side that is turned away SHALL NOT be reachable. The actions for that ticket (show the QR code, list for official resale, withdraw a listing, view its order) and sharing its image SHALL be placed outside the ticket, below it in the dialog; the list's rows offer none of them. The virtual ticket SHALL open without a connection from the last loaded list; when the cover image cannot be loaded, the front SHALL be shown without it. The art SHALL be drawn every time the ticket is opened, however many times the fan has closed and opened it before.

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

#### Scenario: Opened again after it was closed

- **WHEN** the fan opens a virtual ticket, closes it, and opens a ticket again, more than once in a row
- **THEN** each time the front is drawn with its art as the first time was, and the screen keeps responding to taps
