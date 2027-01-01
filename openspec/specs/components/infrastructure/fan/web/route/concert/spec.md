# components/infrastructure/fan/web/route/concert Specification

## Purpose
The Concert page (`/concerts/:id`) is the public, shareable page of one first-party Event: what a fan sees when they open a link posted by an artist or a notification, whether or not they are signed in, and where ticket sales and following start.

## Requirements

### Requirement: Anyone can open the concert page

The Concert page SHALL be shown to guests and signed-in fans alike, without asking anyone to sign in and without waiting for the sign-in state to be known before it starts loading the event. It SHALL load the event with ConcertService.Get and the Series' dates with ConcertService.ListBySeries.

#### Scenario: Guest opens a shared link

- **WHEN** a guest who has never used the app opens `/concerts/<id>` of a published public event
- **THEN** the Concert page shows the event and no sign-in is requested

### Requirement: What the concert page shows

For an event with a concert page, the Concert page SHALL show:
- the Series' cover image, or a brand placeholder when there is none;
- the Series' title;
- each performing Artist's name with a follow control;
- the date and times (see below);
- the venue name and its prefecture as a localized name (never the raw code), with a link that opens the venue in Google Maps;
- the Series' description, when present;
- a ticket section.

The page SHALL NOT show the ticket journey status control.

#### Scenario: Event without a cover image

- **WHEN** the Series has no cover image
- **THEN** the page shows the brand placeholder in its place

### Requirement: The concert page's date and times

The Concert page SHALL show the event's date with weekday and the doors-open and start times when announced, each written as "OPEN" and "START", at the Venue's local time, labelled as global/i18n "Each kind of time is shown in the zone it belongs to" states for an Event's times (the Venue zone's name and the fan's own times when the fan's browser zone has another offset).

#### Scenario: Start time not announced

- **WHEN** the event has a doors-open time of 18:30 at a Venue in Tokyo, no start time, and the fan's browser is set to Japan time
- **THEN** the page shows "OPEN 18:30" and no START time

#### Scenario: Event abroad

- **WHEN** a fan whose browser is set to Japan time opens an event on 2027-02-20 at a Venue in London with OPEN 18:30 and START 19:30
- **THEN** the page shows 2月20日(土), OPEN 18:30 and START 19:30 with ロンドン時間, and the Japan times 2月21日(日) 03:30 and 04:30 in parentheses

#### Scenario: Event in Japan seen from Japan

- **WHEN** a fan whose browser is set to Japan time opens an event at a Venue in Tokyo with OPEN 17:00 and START 18:00
- **THEN** the page shows OPEN 17:00 and START 18:00 with no zone

### Requirement: The Organizer's text is shown as entered

On the Concert page, text the Organizer entered (title, description, venue as listed) SHALL be shown as entered in every display language; labels, dates and times SHALL follow the app's display language.

#### Scenario: English display language

- **WHEN** the display language is English and the Organizer wrote the title in Japanese
- **THEN** the title is shown in Japanese and the date and labels in English

### Requirement: Sharing, and adding to a calendar at the Venue's local time

The Concert page SHALL show a share control and an add-to-calendar control, which SHALL add the event at its Venue's local time in the Venue's time zone.

#### Scenario: Add an event abroad to a calendar

- **WHEN** a fan whose browser is set to Japan time adds an event that starts on 2027-02-20 at 19:30 at a Venue in London to their calendar
- **THEN** the calendar entry starts at 19:30 in the London time zone, which the fan's calendar shows as 04:30 on 21 February in Japan time

### Requirement: Following from the concert page

The follow control of each performer SHALL follow or unfollow that Artist the same way the app's other follow controls do, for guests and signed-in fans alike, and SHALL show whether the fan already follows the Artist. A guest's follows SHALL be kept and carried into the account when the guest signs up.

#### Scenario: Guest follows the artist

- **WHEN** a guest taps the follow control of a performer on the Concert page
- **THEN** the control shows the Artist as followed, and the follow is carried into the guest's account when they sign up

### Requirement: Date tabs for a series with several dates

When the Series has 2 to 4 Events, the Concert page SHALL show one tab per Event, labelled with its date and weekday, in date order, with the displayed Event's tab selected. When the Series has more than 4 Events, the page SHALL instead list the other Events under the main content. Each tab and list entry SHALL be a link to that Event's own `/concerts/:id`, so each date can be shared and the back control returns to the previous date. A Series with one Event SHALL show neither.

#### Scenario: Two-day run

- **WHEN** the fan opens the first day of a Series with Events on 2026-11-20 and 2026-11-21
- **THEN** the page shows two tabs, the 11/20 tab selected, and tapping the 11/21 tab opens `/concerts/<id of the 11/21 Event>`

#### Scenario: Six-stop tour

- **WHEN** the Series has 6 Events
- **THEN** the page shows no tabs and lists the other 5 Events

### Requirement: Ticket section shows the fan's purchased tickets

The ticket section SHALL show, for a signed-in fan holding at least one Issued Ticket for the displayed Event, how many tickets they hold for it and a link to the Tickets screen. What the ticket section offers for sale is defined by the ticket sale and is not part of this page's own behavior. A guest, or a fan holding no Issued Ticket for the Event, SHALL see no purchased-tickets line.

#### Scenario: Fan holding two tickets

- **WHEN** a signed-in fan holding 2 Issued Tickets for the Event opens the page
- **THEN** the ticket section says 2 tickets are purchased and links to the Tickets screen

#### Scenario: Voided tickets are not counted

- **WHEN** a signed-in fan's only Ticket for the Event is Voided
- **THEN** no purchased-tickets line is shown

### Requirement: Sign-up started on the concert page returns to it

When a guest starts sign-up from the Concert page, after the sign-up completes the app SHALL show the same Concert page, mark onboarding complete, and carry the guest's follows into the new account. The app SHALL NOT take the fan to the Timetable first.

#### Scenario: Guest signs up to buy

- **WHEN** a guest who followed the performer starts sign-up on `/concerts/<id>` and completes it
- **THEN** the app shows `/concerts/<id>` signed in, the performer is followed on the account, and onboarding is complete

### Requirement: Cancelled event

When the Event is CANCELLED, the Concert page SHALL show a banner stating that the concert is 中止 (cancelled), that tickets are no longer sold and that purchased tickets are refunded, together with a link to the performing Artist's other concerts; it SHALL show no sale in the ticket section. The other dates of the same Series SHALL keep their own state: a PUBLISHED date shows no banner.

#### Scenario: Shared link after cancellation

- **WHEN** a fan opens the link of an event that was cancelled, on its own or with its whole Series
- **THEN** the page shows the event with the 中止 banner, the refund notice and the link to the artist's other concerts, and nothing is offered for sale

#### Scenario: Other date of a partly cancelled tour

- **WHEN** a fan opens the link of a PUBLISHED event whose Series has another, CANCELLED event
- **THEN** the page shows no 中止 banner, and the cancelled date is marked 中止 among the dates

### Requirement: Ended event

When the Event's local date is before the current date at its Venue (entity/venue "Current date at a venue"), the Concert page SHALL show that the event has ended and SHALL show no ticket section.

#### Scenario: Day after the show

- **WHEN** a fan opens the page on 2026-11-21 for an Event dated 2026-11-20
- **THEN** the page says the event has ended and shows no ticket section

### Requirement: Event without a page

When ConcertService.Get fails with NotFound, the Concert page SHALL show one "event not found" view with a link to the Timetable, the same for every reason. When the event cannot be loaded for any other reason, the page SHALL show a retry control instead.

#### Scenario: Unlisted event

- **WHEN** a fan opens `/concerts/<id>` of an event whose Series is UNLISTED
- **THEN** the page shows the "event not found" view, identical to an unknown id

#### Scenario: Network failure

- **WHEN** loading the event fails with Unavailable
- **THEN** the page shows a retry control, and retrying loads the event

### Requirement: A referral link's code is kept on the device

When the Concert page is opened with a `ref` query parameter whose value, lowercased, is a valid ReferralCode (1 to 32 lowercase ASCII letters, digits or hyphens) and the event loads, the page SHALL keep that lowercased code on the device together with the event's Series and an expiry 7 days after the page was opened, replacing any code kept before (the last link wins). This SHALL happen for guests and signed-in fans alike and SHALL NOT change what the page shows.

#### Scenario: Guest opens a referral link
- **WHEN** a guest opens `/concerts/<id>?ref=member-a` of an event of the Series XX Tour 2026 on 1 November at 12:00
- **THEN** the page shows the event as usual, and the device keeps `member-a` for XX Tour 2026 until 8 November 12:00

#### Scenario: Newer link replaces the code
- **WHEN** the device keeps `member-a` and the fan opens `/concerts/<id>?ref=member-b` of any event
- **THEN** the device keeps `member-b` for that event's Series with a new 7-day expiry

#### Scenario: Uppercase code
- **WHEN** a guest opens `/concerts/<id>?ref=Member-A`
- **THEN** the device keeps `member-a`

### Requirement: An opening without a valid code or event leaves the kept code

A `ref` value that is not a valid ReferralCode, a Concert page opened without `ref`, and a Concert page whose event does not load SHALL leave the kept code as it is.

#### Scenario: Malformed code ignored
- **WHEN** the device keeps `member-a` and the fan opens `/concerts/<id>?ref=member_b`
- **THEN** the device still keeps `member-a`

#### Scenario: Unknown event
- **WHEN** a fan opens `/concerts/<id>?ref=member-a` of an event that is not found
- **THEN** no code is kept

### Requirement: A kept code stays on the device until it expires or is replaced

A kept referral code SHALL stay on the device across sign-up and sign-in, across other tabs and windows of the same browser, and across sign-out, until it expires or a newer valid link replaces it; after its expiry it SHALL be treated as absent. The Concert page SHALL NOT add it to the sign-up return path, to the links to the checkout and the lottery entry screen, to its share control or to its link preview: the checkout and the entry screen read it from the device.

#### Scenario: Code survives sign-up
- **WHEN** a guest opens `/concerts/<id>?ref=member-a`, starts sign-up from the page and completes it
- **THEN** the app shows `/concerts/<id>` without the query, and the device still keeps `member-a`

### Requirement: Sharing and adding to a calendar are reported

When the fan uses the share control or the add-to-calendar control of the Concert page, the page SHALL send one usage analytics event naming the control, with the Event; for share, it SHALL also state whether the share completed or was cancelled where the device reports it.

#### Scenario: Share
- **WHEN** a fan shares the Concert page and completes the share
- **THEN** one share event is sent with the Event and the share completed

### Requirement: Ticket section shows the sale and its seat types

The ticket section SHALL read the Event's sales with TicketSaleService.ListByEvent and show one of them: the sale whose window is open, otherwise the next to open, otherwise the last that ended. Sales of one event never overlap, so at most one is open. When the Event has no sale, the section SHALL show no sale. The fan's purchased tickets are shown as before.

#### Scenario: Presale over, general sale upcoming

- **WHEN** a lottery presale ended on 10 November and a first-come general sale opens on 20 November, and the fan opens the page on 15 November
- **THEN** the section shows the general sale's name and its opening date and time

#### Scenario: Every sale ended

- **WHEN** the presale and the general sale have both ended
- **THEN** the section shows the general sale as ended

#### Scenario: No sale

- **WHEN** no sale names the Event
- **THEN** the section shows no sale

### Requirement: What the ticket section shows of every sale

Of the sale it shows, the ticket section SHALL show the sale's name, that one account may hold up to the Event's per-account limit across all sales, with that limit, and each TicketStock of the Event with its seat type's name and price 税込 (tax-inclusive). Every sale date and time SHALL be shown in the fan's browser time zone, with that zone's name when it is not the sale's time zone (global/i18n "Each kind of time is shown in the zone it belongs to").

#### Scenario: Not yet on sale

- **WHEN** the first-come sale in the time zone Asia/Tokyo opens on 2026-11-01 10:00 and the fan's browser is set to Japan time
- **THEN** the section shows 11月1日(日) 10:00 with no zone, each seat type with its price, and no action to buy

#### Scenario: Sale abroad seen from Japan

- **WHEN** the first-come sale in the time zone Asia/Taipei opens on 2027-02-01 12:00 and the fan's browser is set to Japan time
- **THEN** the section shows the opening as 2月1日(月) 13:00 日本時間

### Requirement: The ticket section of a FirstCome sale

For a FirstCome sale the ticket section SHALL show:
- before its start time: the sale's start date and time;
- within its window, for each TicketStock by its state: Available: an action to buy, adding 残りわずか (few left) when it is LowStock, and never a count; AllHeld: 売り切れ (sold out), with the note that other fans are checking out and that tickets may be available again in a few minutes; SoldOut: 売り切れ;
- after its end time: that the sale has ended.

#### Scenario: On sale with few left

- **WHEN** a guest opens the page of an open first-come sale whose S席, priced 3000 yen, is Available and LowStock
- **THEN** the section shows S席 3,000円（税込）, 残りわずか and the action to buy, with no count

#### Scenario: Two seat types

- **WHEN** an open first-come sale's event has S席 Available and A席 SoldOut
- **THEN** the section shows S席 with the action to buy and A席 as 売り切れ

#### Scenario: Temporarily all held

- **WHEN** the open first-come sale's S席 is AllHeld
- **THEN** the section shows S席 as 売り切れ with the note that tickets may be available again in a few minutes

### Requirement: The ticket section of a Lottery sale

For a Lottery sale, the ticket section SHALL show its start and end date and time and, while its window is open, an action to enter for each TicketStock, which opens the lottery entry screen for that sale and TicketStock; outside the window it shows no action.

#### Scenario: Lottery open

- **WHEN** a lottery sale named ファンクラブ先行 is open, with S席 priced 8000 yen
- **THEN** the section shows ファンクラブ先行, its window, S席 8,000円（税込） and the action to enter, which opens the entry screen for that sale and S席

### Requirement: Listing for official resale is mentioned under the seat type

For each TicketStock whose resale is open, whichever sale is shown, the ticket section SHALL add 公式リセール (official resale) under that seat type, saying that fans who cannot attend can list their tickets from the tickets screen. It SHALL never show how many tickets are listed.

#### Scenario: Sold out with resale open

- **WHEN** S席, priced 5000 yen, is SoldOut and its resale is open
- **THEN** the section shows S席 as 売り切れ and 公式リセール with the note that tickets can be listed from the tickets screen, and no action to buy

### Requirement: A fan gets actions only for the seat type they hold

When the signed-in fan already holds or has applied for tickets of a seat type for the Event, the ticket section SHALL offer actions only for that seat type and SHALL say that one account holds tickets of one seat type per date, naming it.

#### Scenario: Fan already holds another seat type

- **WHEN** a signed-in fan holds 2 S席 tickets for the event and opens the page of an open sale with S席 and A席 Available
- **THEN** the section offers the action to buy for S席 only and says the fan's tickets for this date are S席

### Requirement: The action to buy or to enter needs an account

The ticket section's action to buy or to enter SHALL open the checkout or the entry screen for a signed-in fan. For a guest, it SHALL start sign-up and return to the Concert page.

#### Scenario: Guest buys

- **WHEN** a guest taps the action to buy
- **THEN** sign-up starts and, once it completes, the guest is back on the Concert page

### Requirement: Official resale by lottery in the ticket section

When a TicketStock of the Event is SoldOut and its resale is open, the ticket section SHALL show, for that stock, 公式リセール (official resale): that tickets listed by fans who cannot attend are allocated at face value by a daily draw, and an action 公式リセールに申し込む (apply for official resale) that opens the resale entry screen for the stock. It SHALL never show how many tickets are listed or how many fans applied.

#### Scenario: Sold out, resale open
- **WHEN** a guest opens the page of an event whose S席 stock is sold out and whose resale is open
- **THEN** the ticket section shows 公式リセール for S席 with the action 公式リセールに申し込む and no count

### Requirement: A fan who applied for official resale sees it

When the fan already has an Entered resale entry for the Event, the ticket section's action 公式リセールに申し込む SHALL instead show 申し込み済み (applied) and open the resale entry screen.

#### Scenario: Already applied
- **WHEN** a fan with an Entered resale entry for the event opens the page
- **THEN** the section shows 申し込み済み

### Requirement: The screen's address

The concert page SHALL be served at `/concerts/<id>`, where `<id>` is the Event. `/events/<id>` SHALL NOT be an address of the concert page; it is an unknown address like any other.

#### Scenario: The page's address
- **WHEN** a guest opens a shared link to a published public event
- **THEN** the app shows its concert page at `/concerts/<id>`

#### Scenario: The old address is gone
- **WHEN** a guest opens `/events/<id>` of a published public event
- **THEN** the app shows the not-found screen

### Requirement: A performer's follow control at the limit

When the fan already follows as many artists as their plan allows (a guest: 30), tapping a performer's follow control SHALL NOT follow the Artist and SHALL open the follow-limit sheet for that Artist. When the server refuses the follow, the control SHALL show the Artist as not followed again; when it refuses because the fan is at the limit, the same sheet SHALL open, and when because the fan has newly followed 50 artists today, a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」

#### Scenario: Guest at 30

- **WHEN** a guest who follows 30 artists taps a performer's follow control on the Concert page
- **THEN** the Artist is not followed and the follow-limit sheet opens with the Sign Up invitation

#### Scenario: Signed-in fan at the limit

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps a performer's follow control
- **THEN** the Artist is not followed and the follow-limit sheet opens with HALL and ARENA
