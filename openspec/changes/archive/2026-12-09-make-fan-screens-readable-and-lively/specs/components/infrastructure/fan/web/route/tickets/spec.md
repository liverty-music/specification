## ADDED Requirements

### Requirement: Each event is shown as its stage

Each event's card SHALL be headed by the series' cover image with the performing artists' names and the event's title over it, under stage lights and a crowd drawn by the app; without a cover image, or when it cannot be loaded, the lights and the crowd SHALL stand without it. Under the image the card SHALL show, in this order, the date, which SHALL be the largest text of the card after the artist's name, the venue with the open and start times, a link to the venue on a map and a link that adds the event to a calendar, then the entry button and the ticket rows. The card SHALL state how near the event is, by the venue's calendar date. The first row of this table that applies decides the label:

| the event | label (ja / en) |
|---|---|
| holds no ticket that is 未入場, 出品中 or 入場済み (every one is 無効 or リセール済み) | no label |
| holds a ticket that is 入場済み and none that is 未入場 or 出品中 | 参戦済み / You were there |
| is on an earlier date | no label |
| is today | ついに当日!! / It's today!! |
| is N days from today | あとN日! / N days to go! |

A card whose label is 参戦済み SHALL also show a stamp reading 入場済.

#### Scenario: Where and when
- **WHEN** a fan opens the screen holding a ticket for an upcoming event
- **THEN** under the image the card shows the date, the venue, the open and start times, the map link and the calendar link, above the entry button

#### Scenario: Ten days before
- **WHEN** a fan opens the screen 10 days before an event
- **THEN** its card shows あと10日! over the stage

#### Scenario: The day of the event
- **WHEN** a fan opens the screen on the event's date at the venue
- **THEN** its card shows ついに当日!!

#### Scenario: After entry
- **WHEN** every one of the fan's tickets for an event is 入場済み, on the event's date
- **THEN** its card shows 参戦済み and the 入場済 stamp, not ついに当日!!

#### Scenario: Every ticket refunded or resold
- **WHEN** every one of the fan's tickets for an event is 無効 or リセール済み
- **THEN** its card shows no label and no stamp

#### Scenario: No cover image
- **WHEN** an event's series has no cover image
- **THEN** its card shows the artist's name and title over the lights and the crowd

### Requirement: The stage moves for the nearest event

While Animation is on (route/settings "The fan can stop the decorative motion"), the card of the nearest event whose label is あとN日! or ついに当日!! SHALL move: the lights sweep, the crowd jumps, a shine runs across the artist's name, the label beats, the date drops in, the entry button glows and the ticket rows slide in. On the day of the event, confetti SHALL burst once when the screen is shown; tapping the label SHALL burst it again. Every other card SHALL stand still, and the motion SHALL stop while its card is off the screen. While Animation is off, every card SHALL stand still and no confetti SHALL burst.

#### Scenario: Two upcoming events
- **WHEN** a fan with tickets for two upcoming events opens the screen with Animation on
- **THEN** the nearer event's stage moves and the other's stands still

#### Scenario: Confetti on the day
- **WHEN** a fan opens the screen on the day of the event with Animation on
- **THEN** confetti bursts once

#### Scenario: Animation off
- **WHEN** a fan with Animation off opens the screen on the day of the event
- **THEN** nothing on the card moves and no confetti bursts

### Requirement: The entry button and ticket rows speak to the moment

The entry button SHALL read 入場用QRコードを出す (Show your entry QR code), and QRコードを出して入場! (Show your QR code and get in!) on the day of the event. The row of a ticket that is 未入場 SHALL carry, beside its seat type and state, the line タップして券を見る (Tap to see your ticket), or 入口でQRを見せてね (Show the QR at the door) on the day of the event; the row of a ticket that is 入場済み SHALL carry 思い出を見る (Relive it). The row of a ticket that is 出品中, リセール済み or 無効 SHALL carry no such line. The card SHALL add no other message of its own. Notices about resale, refunds and the entry device keep their polite wording.

#### Scenario: Wording on the day
- **WHEN** a fan opens the screen on the day of the event with 未入場 tickets
- **THEN** the button reads QRコードを出して入場! and each row reads 入口でQRを見せてね

#### Scenario: Refunded ticket on the day
- **WHEN** a ticket is 無効 on the day of the event
- **THEN** its row carries no line about the QR code

#### Scenario: Entered ticket
- **WHEN** a ticket is 入場済み
- **THEN** its row reads 思い出を見る

### Requirement: A fan without tickets is invited to get the first one

When the fan holds no tickets, the screen SHALL show Liverty Music でチケットをゲットして ここに思い出を集めよう!! (Get your tickets on Liverty Music and collect your memories here!!) and a button to the timetable, with no further explanation.

#### Scenario: No tickets yet
- **WHEN** a fan with no tickets opens the screen
- **THEN** the invitation and a button to the timetable are shown, and tapping the button opens the timetable

## MODIFIED Requirements

### Requirement: Tickets grouped by event

The screen SHALL list the signed-in fan's tickets grouped by event, nearest event first. Each event SHALL show the performing artist's name, the event's title, its date, its open and start times and its venue with a link to the venue on a map, and the link that adds it to a calendar (see "Each event is shown as its stage"), followed by the button that shows the entry QR code (see "One QR code for the tickets entering together"). Each of the event's tickets SHALL be one row that shows its seat type's name and its state: 未入場 (not yet entered), 出品中 (listed for official resale), 入場済み (entered) with the admit time, リセール済み (resold) for a ticket voided by its Sold listing, or 無効 (void) for any other voided ticket. A row SHALL NOT repeat the covered-ticket face: that resale without the Organizer's consent is prohibited, the eligible person's full name and phone number as the fan's User currently records them, and that no seat is assigned are on the ticket's virtual ticket (see "A ticket opens as a virtual ticket"), which each row opens. The last loaded list SHALL stay viewable without a connection.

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
