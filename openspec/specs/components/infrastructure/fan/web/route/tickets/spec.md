# components/infrastructure/fan/web/route/tickets Specification

## Purpose
The fan's tickets screen: the tickets issued to their account, grouped by event (the artist, the title, when and where, and one row per ticket with its seat type and state), each opening as a virtual ticket that carries its 特定興行入場券 (covered ticket) face, and the entry QR code the device makes for the tickets entering together, which works without a connection at the venue.

## Requirements

### Requirement: Tickets grouped by event

The screen SHALL list the signed-in fan's tickets grouped by event, nearest event first. Each event SHALL show the performing artist's name, the event's title, its date, its open and start times and its venue with a link to the venue on a map, and the link that adds it to a calendar (see "Each event is shown as its stage"), followed by the button that shows the entry QR code (see "One QR code for the tickets entering together").

#### Scenario: Fan opens their tickets

- **WHEN** a fan with 3 S席 tickets for one event opens the screen
- **THEN** the event is shown once, with its artist, title, date, times, venue and map link, and the button that shows the entry QR code
- **AND** its 3 tickets are shown as 3 rows, each with S席 and 未入場, and no row shows the fan's name, phone number, the resale notice or 指定なし

#### Scenario: The artist is named

- **WHEN** a fan with tickets for an event of 米津玄師 opens the screen
- **THEN** the event shows 米津玄師 together with the event's title

### Requirement: Each ticket is one row with its seat type and state

Each of an event's tickets SHALL be one row that shows its seat type's name and its state: 未入場 (not yet entered), 出品中 (listed for official resale), 入場済み (entered) with the admit time, リセール済み (resold) for a ticket voided by its Sold listing, or 無効 (void) for any other voided ticket.

#### Scenario: Refunded ticket

- **WHEN** one of the fan's tickets was voided by a refund
- **THEN** it is shown as 無効 and offers no QR code

#### Scenario: Resold ticket

- **WHEN** one of the fan's tickets was bought by another fan through official resale
- **THEN** it is shown as リセール済み and offers no QR code

### Requirement: A ticket row leaves the covered-ticket face to the virtual ticket

A ticket row SHALL NOT repeat the covered-ticket face: that resale without the Organizer's consent is prohibited, the eligible person's full name and phone number as the fan's User currently records them, and that no seat is assigned are on the ticket's virtual ticket (see "A ticket opens as a virtual ticket"), which each row opens.

#### Scenario: Fan corrected their phone number

- **WHEN** the fan changed their phone number after the tickets were issued, opens the screen with a connection and turns a ticket's virtual ticket over
- **THEN** its back shows the new phone number

### Requirement: The last loaded list needs no connection

The last loaded list of the fan's tickets SHALL stay viewable without a connection.

#### Scenario: No signal in the venue

- **WHEN** the fan opens the screen without a connection after loading it earlier
- **THEN** the tickets loaded earlier are shown

### Requirement: The entry device is chosen once and moves only when the fan asks

The entry device is the device whose public key is the fan's WalletPublicKey; only it can make an entry QR code that is admitted. When the fan opens or reloads the screen with a connection, the screen SHALL read the fan's WalletPublicKey with WalletPublicKeyUseCase.Get and compare it with this device's key, and SHALL change nothing on the server except as "A fan's first device becomes the entry device unasked" and "Another device becomes the entry device only when the fan confirms" state.

#### Scenario: Reloading on the entry device

- **WHEN** the fan reloads the screen on the entry device
- **THEN** nothing is registered and the QR code is offered

### Requirement: A fan's first device becomes the entry device unasked

When the fan has no WalletPublicKey, the screen SHALL create a key pair on the device if it has none, whose private key cannot be read out of the device by the page, and register its public key with WalletPublicKeyUseCase.Register, asking nothing of the fan.

#### Scenario: First visit on a phone

- **WHEN** a fan with no entry device opens the screen on a phone with a connection
- **THEN** the phone becomes the entry device without asking, and can show the QR code offline from then on

### Requirement: Another device becomes the entry device only when the fan confirms

When the fan's WalletPublicKey belongs to another device, the screen SHALL say that the entry QR code is set to another device and offer to use this device instead. Only when the fan confirms SHALL it create a key pair if needed and register its public key, and then say that the QR code now works on this device only. When registering fails, the device SHALL stay a device that is not the entry device and the screen SHALL say so and offer to try again.

#### Scenario: Viewing on another device

- **WHEN** a fan whose entry device is their phone opens the screen on a PC with a connection
- **THEN** the tickets are shown, the screen says the QR code is set to another device and offers no QR code, and the phone stays the entry device

#### Scenario: Moving to a new phone

- **WHEN** the fan opens the screen on a new phone and confirms using this device
- **THEN** the new phone becomes the entry device, the screen says the QR code now works on this device only, and codes from the old phone are refused at the venue

#### Scenario: Moving fails

- **WHEN** the fan confirms using this device and registering fails
- **THEN** the screen says the move failed and offers to try again, and offers no QR code

### Requirement: The last successful check decides when the key cannot be read

When the fan's WalletPublicKey cannot be read although the screen has a connection, the screen SHALL go by the result of its last successful check. Without a connection, the screen SHALL offer the QR code only on a device that was the entry device at its last successful check, and SHALL NOT offer to use this device instead.

#### Scenario: Key cannot be read

- **WHEN** the entry device opens the screen with a connection and reading the fan's WalletPublicKey fails
- **THEN** the QR code is still offered, as at the last check

#### Scenario: Other device without a connection

- **WHEN** a device that was told the QR code is set to another device opens the screen without a connection
- **THEN** it says so again and offers neither the QR code nor to use this device

#### Scenario: Not prepared and offline

- **WHEN** a fan opens the screen for the first time on a phone without a connection
- **THEN** the screen says it needs a connection once before the QR code can be shown

### Requirement: One QR code for the tickets entering together

For an event with tickets that are not yet entered, the screen SHALL offer to show the entry QR code. The code SHALL present every not-yet-entered ticket of the event, up to 10, with no way to leave one out, because the fan and their companions enter together, and SHALL state how many people it admits and which event it is for, naming the artist and the event's title.

#### Scenario: Whole group

- **WHEN** the fan shows the code for an event with 3 not-yet-entered tickets
- **THEN** one QR code stating 3名 and naming the artist and the event's title is shown and it changes every 15 seconds

#### Scenario: No ticket left out

- **WHEN** the fan opens the code for an event with 3 not-yet-entered tickets
- **THEN** all 3 are presented and the screen offers no way to leave one out

#### Scenario: After entry

- **WHEN** the fan's tickets are admitted while the code is shown and the device has a connection
- **THEN** the screen shows them as 入場済み with the admit time

### Requirement: The entry QR code is renewed every 15 seconds

While the entry QR code is shown, the device SHALL make a new code every 15 seconds, signed with its private key, with or without a connection, and SHALL never show a code older than 15 seconds.

#### Scenario: Shown without a connection

- **WHEN** the fan shows the code in the venue without a connection
- **THEN** the code is shown and changes every 15 seconds

### Requirement: The display stays awake while the entry QR code is shown

While the entry QR code is shown the screen SHALL keep the display awake, and stop doing so when the code is closed.

#### Scenario: Screen stays on

- **WHEN** the code has been shown for 2 minutes without the fan touching the screen
- **THEN** the display has stayed on

### Requirement: Supported browsers

The screen, including making the QR code without a connection, opening a virtual ticket, its admission stamp and sharing its image, SHALL work in the latest release of Safari on iOS and Chrome on Android.

#### Scenario: iPhone

- **WHEN** a fan opens the screen in Safari on an iPhone with the current iOS
- **THEN** the QR code can be shown

#### Scenario: Virtual ticket on an iPhone

- **WHEN** a fan opens a virtual ticket that is 入場済み in Safari on an iPhone with the current iOS and shares its image
- **THEN** the virtual ticket shows the stamp and the share sheet receives the image of its front with the cover image

#### Scenario: Virtual ticket on an Android phone

- **WHEN** a fan opens a virtual ticket that is 入場済み in Chrome on an Android phone with the current Android and shares its image
- **THEN** the virtual ticket shows the stamp and the share sheet receives the image of its front with the cover image

### Requirement: List a ticket for official resale

The screen SHALL read the fan's listings with ResaleListingService.List and, for each event, its sales with TicketSaleService.ListByEvent. For a ticket that is 未入場 and has no Listed listing, whose TicketStock has its resale open, the screen SHALL offer to list it for 公式リセール. Confirming SHALL call ResaleListingService.Create for that one ticket.

#### Scenario: Fan lists a ticket

- **WHEN** a fan with 2 S席 tickets of 5000 yen for an event whose S席 sold out lists one of them
- **THEN** the screen shows 5,000円, 手数料 500円 and 返金額 4,500円 before confirming, and after confirming that ticket is shown as 出品中

#### Scenario: Admission opened

- **WHEN** the fan opens the screen after the event's admission window opened
- **THEN** no listing is offered

#### Scenario: Resale closed

- **WHEN** the fan opens the screen after the event's resale deadline
- **THEN** no listing is offered

### Requirement: The terms of a resale listing are shown before it is made

Before a ticket is listed for official resale, the screen SHALL show on one screen: the price 税込, the resale fee of 10%, the refund amount, that the refund goes to the card the fan paid with right after another fan buys the ticket, that the listing closes at the resale deadline, that a sale is not guaranteed and an unsold ticket stays valid, that the listing can be withdrawn until a draw allocates it or listing closes, and that a sold ticket becomes invalid.

#### Scenario: Terms shown before confirming

- **WHEN** a fan opens the listing of a ticket whose resale is open, before confirming
- **THEN** the screen says where and when the refund goes, that a sale is not guaranteed and an unsold ticket stays valid, until when the listing can be withdrawn and that a sold ticket becomes invalid

### Requirement: The resale deadline is shown in its time zone

Before a ticket is listed for official resale, the screen SHALL show the date and time of the resale deadline (4 hours before the start time), at which the listing closes, as global/i18n "Each kind of time is shown in the zone it belongs to" states for a resale deadline.

#### Scenario: Resale deadline of an event abroad

- **WHEN** a fan whose browser is set to Japan time opens the listing of a ticket for an event at a Venue in London on 2027-02-20 that starts at 16:00
- **THEN** the screen says listing closes at 2月20日(土) 12:00 ロンドン時間（日本時間 21:00）

### Requirement: A seat type that is not sold out offers no listing

A ticket whose TicketStock is not sold out SHALL offer no listing, and the screen SHALL say that official resale opens only when the seat type sells out for the event.

#### Scenario: Event not sold out

- **WHEN** the seat type of the fan's tickets never sold out for the event
- **THEN** the screen offers no listing and says official resale opens only when the seat type sells out

### Requirement: A listed ticket can be withdrawn until a draw allocates it or listing closes

A ticket shown as 出品中 SHALL offer to withdraw the listing, which calls ResaleListingService.Withdraw; a listing can be withdrawn until a draw allocates it or listing closes. When withdrawing fails with FailedPrecondition, the screen SHALL say that the listing can no longer be withdrawn because a draw allocated it or listing has closed, and SHALL read the fan's listings again.

#### Scenario: Fan withdraws

- **WHEN** the fan withdraws a listed ticket before listing closes
- **THEN** the ticket is shown as 未入場 again

#### Scenario: Listing already closed

- **WHEN** the fan withdraws a listed ticket after a draw allocated it or listing closed
- **THEN** the screen says the listing can no longer be withdrawn and shows the ticket as the listings read again say

### Requirement: What a sold or expired listing leaves on the ticket

A ticket shown as リセール済み SHALL show the refund amount and whether the refund has been made, with its date. A listing returned Expired SHALL leave its ticket shown as 未入場.

#### Scenario: Refund made

- **WHEN** the fan opens the screen after their listed ticket was resold and refunded
- **THEN** the ticket is shown as リセール済み with 返金額 4,500円 and the refund date

#### Scenario: Listing expired

- **WHEN** the fan opens the screen after admission opened and their listing did not sell
- **THEN** the ticket is shown as 未入場 and its QR code can be shown

### Requirement: A ticket opens as a virtual ticket

Tapping a ticket row on the screen SHALL open its virtual ticket in a dialog over the list. The virtual ticket SHALL have two sides, and the fan SHALL be able to turn it over by tapping it or with a button below it. The text of both sides SHALL be selectable and SHALL be read by a screen reader; the side that is turned away SHALL NOT be reachable.

#### Scenario: Reading the ticket aloud

- **WHEN** a fan with a screen reader opens a virtual ticket
- **THEN** the screen reader reads the title, the venue, the date and the other items of the front, and after the ticket is turned over, the eligible person's name and the other items of the back

### Requirement: The front of a virtual ticket

The front of a virtual ticket SHALL show the event's cover image, its performers and title, the date, the venue and its prefecture, the open and start times, the ticket's seat type's name and that no seat is assigned. It SHALL hold no personal details, no QR code and no ticket id.

#### Scenario: Fan taps a ticket

- **WHEN** a fan with an S席 ticket that is not yet entered taps it in the list
- **THEN** a dialog shows the front of its virtual ticket with the cover image, the performers, the title, the date, the venue and its prefecture, the open and start times, S席 and 指定なし, without the fan's name or phone number, and the QR code button below the ticket

### Requirement: The back of a virtual ticket

The back of a virtual ticket SHALL show the same event and seat items as the front, the eligible person's full name and phone number, a statement that the eligible person's name and contact details were confirmed at the sale, and a statement that paid transfer without the organizer's consent is prohibited.

#### Scenario: Fan turns the ticket over

- **WHEN** the fan taps the virtual ticket of a ticket
- **THEN** the ticket turns to its back, which shows the event and seat items, the fan's full name and phone number, 無断有償譲渡禁止 and 入場資格者の氏名・連絡先確認済み, and the front can no longer be reached until the ticket is turned back

### Requirement: A ticket's actions are below it in the dialog

The actions for a ticket (show the QR code, list for official resale, withdraw a listing, view its order) and sharing its image SHALL be placed outside the virtual ticket, below it in the dialog; the list's rows offer none of them.

#### Scenario: Tapping a button in the list

- **WHEN** the fan taps an event's entry-code button in the list
- **THEN** the entry QR code opens and no virtual ticket opens

#### Scenario: Resale from the dialog

- **WHEN** the fan opens a ticket that is 未入場 and whose seat type has its resale open, and taps its resale button below the ticket
- **THEN** the resale action runs and the dialog stays open

### Requirement: A virtual ticket opens without a connection

The virtual ticket SHALL open without a connection from the last loaded list; when the cover image cannot be loaded, the front SHALL be shown without it.

#### Scenario: Opened in the venue without a connection

- **WHEN** the fan opens a virtual ticket without a connection after loading the screen earlier, and the cover image was never loaded on the device
- **THEN** the virtual ticket opens with every item of the front and without the cover image

### Requirement: Every opening draws the virtual ticket anew

The art SHALL be drawn every time a virtual ticket is opened, however many times the fan has closed and opened it before. The dialog SHALL reach its full height every time: the drawing SHALL start after the dialog has finished rising.

#### Scenario: Opened again after it was closed

- **WHEN** the fan opens a virtual ticket, closes it, and opens a ticket again, more than once in a row
- **THEN** each time the dialog rises to its full height, the front is drawn with its art as the first time was, and the screen keeps responding to taps

### Requirement: A swipe on the virtual ticket scrolls its dialog

A swipe that starts on the virtual ticket SHALL scroll the dialog, and close it from its top, as a swipe elsewhere in it does.

#### Scenario: Swipe on the ticket

- **WHEN** the fan swipes up or down starting on the virtual ticket
- **THEN** the dialog's content scrolls, or at its top the dialog closes, as it does for a swipe outside the ticket

### Requirement: The fan chooses the design of a virtual ticket

A virtual ticket SHALL offer six designs: a standard one and one each for rock, pop, jazz, classical and electronic concerts. A design SHALL change the ticket's colours, typefaces and the treatment of its art, never the items it shows. The fan SHALL be able to pick a design below the ticket, and the ticket SHALL change at once.

#### Scenario: Fan picks a design

- **WHEN** the fan picks the rock design below a virtual ticket shown in the standard design
- **THEN** the ticket changes to the rock design at once, showing the same items and the same side

### Requirement: The device keeps the design picked for each ticket

The device SHALL keep the design picked for each virtual ticket and show the ticket in it when it is opened again; a ticket with no kept design SHALL be shown in the standard design. The choice SHALL stay on the device: another device shows the standard design. Signing out SHALL forget the kept designs.

#### Scenario: Design kept on the device

- **WHEN** the fan picks the rock design for a ticket, closes its virtual ticket and opens it again on the same device
- **THEN** the ticket is shown in the rock design

#### Scenario: Design forgotten on sign-out

- **WHEN** the fan signs out after picking a design for a ticket, signs in again on the same device and opens that virtual ticket
- **THEN** the ticket is shown in the standard design

### Requirement: Entry stamps the virtual ticket

A ticket that is 入場済み SHALL show an admission stamp on the front of its virtual ticket, stating 入場済 and the event's date.

#### Scenario: Not yet entered

- **WHEN** the fan opens the virtual ticket of a ticket that is 未入場
- **THEN** it shows no stamp

### Requirement: The entry code gives way to the stamped ticket

When the tickets presented by the shown QR code are re-read and every one of them is 入場済み, the screen SHALL close the code and open the virtual ticket of the first of them in the list with the admission stamp being pressed onto its front. When some of them are still not entered, the code SHALL stay open for the rest.

#### Scenario: Admitted while the code is shown

- **WHEN** the fan shows the code for 2 tickets, both are admitted, and the device has a connection
- **THEN** the code closes and the first ticket's virtual ticket opens, and a stamp with 入場済 and the event's date is pressed onto its front

#### Scenario: Only some admitted

- **WHEN** the fan shows the code for 3 tickets and 1 of them is admitted
- **THEN** the code stays open for the other 2 and no virtual ticket opens

### Requirement: The admission stamp is pressed once per ticket

A device SHALL play the admission stamp's pressing animation once per ticket: the first time it shows that ticket's virtual ticket as 入場済み, including a ticket admitted while the fan was not watching. Later openings, and every opening when the fan has asked the device to reduce motion, SHALL show the stamp at rest. Signing out SHALL forget which stamps the device has played.

#### Scenario: Admitted without the code on screen

- **WHEN** the fan's ticket was admitted while the fan's device had no connection, and the fan later opens its virtual ticket with a connection
- **THEN** the stamp is pressed onto it with the pressing animation

#### Scenario: Opened again

- **WHEN** the fan opens a virtual ticket whose stamp animation the device has already played
- **THEN** the stamp is shown at rest without the animation

#### Scenario: Reduced motion

- **WHEN** the fan has asked the device to reduce motion and is admitted while the code is shown
- **THEN** the virtual ticket opens with the stamp at rest

#### Scenario: Signed out and in again

- **WHEN** the fan signs out after the stamp of an entered ticket was played, signs in again on the same device and opens that virtual ticket
- **THEN** the stamp is pressed onto it with the pressing animation

### Requirement: The fan can share an image of a virtual ticket without personal details

From a virtual ticket, the fan SHALL be able to share an image of it. The image SHALL be the ticket's front in the design the ticket is shown in, and SHALL contain no full name, no phone number, no admission stamp, no QR code and no ticket id. Making the image SHALL never change the virtual ticket the fan is looking at. When the cover image cannot be loaded, the image SHALL be made without it.

#### Scenario: Shared after entry

- **WHEN** the fan shares the image of a virtual ticket that is 入場済み
- **THEN** the image shows no stamp

#### Scenario: Sharing without the cover image

- **WHEN** the fan taps 画像を共有 without a connection on a virtual ticket whose cover image was never loaded on the device
- **THEN** the share sheet opens with the image of the front without the cover image

### Requirement: The virtual ticket's image goes to the share sheet

The image of a virtual ticket SHALL be handed to the device's share sheet as a file; where the browser cannot share files, it SHALL be downloaded instead.

#### Scenario: Sharing from a phone

- **WHEN** the fan taps 画像を共有 on a virtual ticket on a phone
- **THEN** the share sheet opens with an image of the ticket's front, which shows neither the fan's name nor their phone number

#### Scenario: Browser without file sharing

- **WHEN** the fan taps 画像を共有 in a desktop browser that cannot share files
- **THEN** the image is downloaded

### Requirement: The screen's address

The tickets screen SHALL be served at `/tickets`.

#### Scenario: The screen's address
- **WHEN** a fan taps the Tickets tab
- **THEN** the address bar shows `/tickets`

### Requirement: A ticket row answers a pointer

A ticket row, which opens the ticket when tapped anywhere on it, SHALL show the shared state layer while a pointer is over it and while it is pressed, as any control does. The row's own button, named by its seat type and its state, stays its keyboard control.

#### Scenario: A ticket row answers a pointer

- **WHEN** the fan moves a pointer over a ticket row
- **THEN** the row shows the hover state layer

### Requirement: Each event is shown as its stage

Each event's card SHALL be headed by the series' cover image with the performing artists' names and the event's title over it, under stage lights and a crowd drawn by the app. Under the image the card SHALL show, in this order, the date, the largest text of the card after the artist's name, the venue with the open and start times, a map link and a calendar link for the event, then the entry button and the ticket rows.

#### Scenario: Where and when
- **WHEN** a fan opens the screen holding a ticket for an upcoming event
- **THEN** under the image the card shows the date, the venue, the open and start times, the map link and the calendar link, above the entry button

### Requirement: The stage stands without a cover image

Without a cover image, or when it cannot be loaded, the stage lights and the crowd of an event's card SHALL stand without it.

#### Scenario: No cover image
- **WHEN** an event's series has no cover image
- **THEN** its card shows the artist's name and title over the lights and the crowd

### Requirement: The card states how near the event is

An event's card SHALL state how near the event is, by the venue's calendar date. The first row of this table that applies decides the label:

| the event | label (ja / en) |
|---|---|
| holds no ticket that is 未入場, 出品中 or 入場済み (every one is 無効 or リセール済み) | no label |
| holds a ticket that is 入場済み and none that is 未入場 or 出品中 | 参戦済み / You were there |
| is on an earlier date | no label |
| is today | ついに当日!! / It's today!! |
| is N days from today | あとN日! / N days to go! |

#### Scenario: Ten days before
- **WHEN** a fan opens the screen 10 days before an event
- **THEN** its card shows あと10日! over the stage

#### Scenario: The day of the event
- **WHEN** a fan opens the screen on the event's date at the venue
- **THEN** its card shows ついに当日!!

#### Scenario: Every ticket refunded or resold
- **WHEN** every one of the fan's tickets for an event is 無効 or リセール済み
- **THEN** its card shows no label and no stamp

### Requirement: The card of an attended event is stamped

An event's card whose label is 参戦済み SHALL also show a stamp reading 入場済.

#### Scenario: After entry
- **WHEN** every one of the fan's tickets for an event is 入場済み, on the event's date
- **THEN** its card shows 参戦済み and the 入場済 stamp, not ついに当日!!

### Requirement: The stage moves for the nearest event

While Animation is on (route/settings "The fan can stop the decorative motion"), the card of the nearest event whose label is あとN日! or ついに当日!! SHALL move: the lights sweep, the crowd jumps, a shine runs across the artist's name, the label beats, the date drops in, the entry button glows and the ticket rows slide in. Every other card SHALL stand still, and the motion SHALL stop while its card is off the screen. While Animation is off, every card SHALL stand still.

#### Scenario: Two upcoming events
- **WHEN** a fan with tickets for two upcoming events opens the screen with Animation on
- **THEN** the nearer event's stage moves and the other's stands still

#### Scenario: Animation off
- **WHEN** a fan with Animation off opens the screen on the day of the event
- **THEN** nothing on the card moves and no confetti bursts

### Requirement: Confetti bursts on the day of the event

On the day of the event, while Animation is on, confetti SHALL burst once when the screen is shown; tapping the label ついに当日!! SHALL burst it again. While Animation is off, no confetti SHALL burst.

#### Scenario: Confetti on the day
- **WHEN** a fan opens the screen on the day of the event with Animation on
- **THEN** confetti bursts once

### Requirement: The entry button and ticket rows speak to the moment

The entry button SHALL read 入場用QRコードを出す (Show your entry QR code), and QRコードを出して入場! (Show your QR code and get in!) on the day of the event. An event's card SHALL add no message of its own beyond its label, its entry button and the lines of its ticket rows. Notices about resale, refunds and the entry device keep their polite wording.

#### Scenario: Wording on the day
- **WHEN** a fan opens the screen on the day of the event with 未入場 tickets
- **THEN** the button reads QRコードを出して入場! and each row reads 入口でQRを見せてね

### Requirement: The line of a ticket row

The row of a ticket that is 未入場 SHALL carry, beside its seat type and state, the line タップして券を見る (Tap to see your ticket), or 入口でQRを見せてね (Show the QR at the door) on the day of the event; the row of a ticket that is 入場済み SHALL carry 思い出を見る (Relive it). The row of a ticket that is 出品中, リセール済み or 無効 SHALL carry no such line.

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

### Requirement: The saved list stays in place while the live list is read

When the fan opens the screen on a device that has a saved list, the screen SHALL show that list at once, together with the notice for the result of the device's last entry-device check, if that result has one. The screen SHALL say that there is no connection only after reading the live list has failed, not while it is being read. The live list and the result of the new entry-device check SHALL be shown together, so an unchanged list and device state leave every event where it is on screen.

#### Scenario: Back on the Tickets tab with a connection
- **WHEN** a fan with a ticket opens the Tickets tab again on their entry device and the live list takes half a second to arrive
- **THEN** the event shows from the first frame where it stays, and no notice about the connection shows at any time

#### Scenario: Back on the Tickets tab on another device
- **WHEN** a fan whose entry device is another phone opens the Tickets tab again
- **THEN** the notice that the QR code is set to another device shows together with the event, and the event does not move when the live list arrives

#### Scenario: The read fails
- **WHEN** a fan opens the screen again without a connection
- **THEN** the saved list shows, and once the read has failed the screen says that it shows the list loaded earlier

### Requirement: A virtual ticket keeps its typefaces without a connection

On a device that has finished installing the app's offline files, a virtual ticket SHALL be drawn without a connection in the typefaces its design adds to the app's own (every design but the standard one), also in a design the device has never shown.

#### Scenario: A design never shown, without a connection
- **WHEN** a fan without a connection picks a design below a virtual ticket that the device has never shown
- **THEN** the ticket is drawn in the typefaces that design adds, not in the device's system font

### Requirement: A ticket being sold stays shown as 出品中

A listing that is being sold is returned Listed, so its ticket SHALL stay shown as 出品中 until the sale is completed or ends.

#### Scenario: Sale being completed

- **WHEN** the fan opens the screen after the resale deadline while the fan who won their ticket is still being charged
- **THEN** the ticket is shown as 出品中
