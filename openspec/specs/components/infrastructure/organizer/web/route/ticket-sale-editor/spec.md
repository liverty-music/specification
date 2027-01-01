# Ticket Sale Editor

## Purpose

The organizer console screen where a member puts one published event on sale, by lottery or first come, first served, or changes that sale: the sale's name and window. The sale sells the event's TicketStocks, each a seat type with its price and quantity, under the event's per-account limit; the screen shows them but does not change them.

## Requirements

### Requirement: A first-come sale's settings and defaults

For an event without a first-come sale, the screen SHALL offer the sale's name and the start time and end time, entered in the sale's time zone, with the name defaulting to 一般発売 and the end time defaulting to the event's start time in that zone.

#### Scenario: Blank form

- **WHEN** a member opens the editor for an event starting 2026-11-20 19:00 at a Venue in Tokyo with the TicketStocks S席 8,000円 × 300 and A席 6,000円 × 700 and a per-account limit of 4
- **THEN** the end time is 2026-11-20 19:00 日本時間, the name is 一般発売, and the screen lists S席 and A席 and says up to 4 tickets per account

### Requirement: The first-come editor shows the stocks the sale will sell

The first-come sale editor SHALL list the event's TicketStocks the sale will sell, each with its seat type's name and price 税込 (tax-inclusive) and its quantity, and SHALL say that the sale sells every seat type of the event and that the per-account limit is the event's, with that limit.

#### Scenario: Seat types the sale will sell

- **WHEN** a member opens the first-come sale editor for an event with the TicketStock S席 8,000円 × 300 and a per-account limit of 4
- **THEN** it lists S席 8,000円 with the quantity 300, and says the sale sells every seat type of the event and up to 4 tickets per account

### Requirement: Saving creates a FirstCome sale or shows what stops it

Saving in the first-come sale editor SHALL create a FirstCome sale of the event's Series naming the event, with TicketSaleService.Create. It SHALL show an error next to a field, without saving, when the end time is after the event's start time, the end is not after the start, or the name is empty or longer than 100 characters. When saving fails because the window overlaps another sale of the event, the screen SHALL say so.

#### Scenario: End after the show starts

- **WHEN** the member sets the end time to 19:30 for a 19:00 show and saves
- **THEN** an error is shown next to the end time and nothing is saved

#### Scenario: Overlapping a presale

- **WHEN** the event's lottery presale runs to 10 November and the member saves a sale starting 8 November
- **THEN** the screen says the window overlaps another sale and nothing is saved

### Requirement: Prerequisites explained

When the event is not published, has no start time, has no TicketStock, or the Organizer does not have complete business details, the screen SHALL say which is missing and not offer to save. For a missing TicketStock, it SHALL link to the event's Sales tab, where stocks are added. For missing business details, it SHALL say they are entered by Liverty Music during vetting.

#### Scenario: No seat type stocked

- **WHEN** the member opens the editor for a published, timed event without a TicketStock
- **THEN** the screen says to add seat types and quantities to the event first, links to the event's Sales tab and to the guide's chapter チケットを販売する, and saving is not offered

#### Scenario: Business details incomplete

- **WHEN** the member opens the editor for a published, timed event of an Organizer without a business phone number
- **THEN** the screen says the business details are entered by Liverty Music during vetting, links to the guide's chapter 事業者情報と受取口座, and saving is not offered

### Requirement: Each notice in the editor links to its chapter of the members' guide

Each notice of the sale editor saying what is missing SHALL also link to the members' guide, opened in a new tab, at the chapter that explains it: 公演をつくって公開する for an unpublished event or a missing start time, チケットを販売する for a missing TicketStock, and 事業者情報と受取口座 for incomplete business details.

#### Scenario: No start time

- **WHEN** the member opens the editor for an event without a start time
- **THEN** the screen says to set the start time in the concert editor first and links to it and to the guide's chapter 公演をつくって公開する

### Requirement: A lottery window defaults to 10 days

A new lottery sale SHALL open with the window starting now and closing 10 days later. The screen SHALL accept a window of 1 to 14 days and SHALL show an error next to the window, without saving, for any other length.

#### Scenario: Blank lottery form

- **WHEN** a member opens the editor for a lottery sale for an event without a sale at 2026-10-01 12:00
- **THEN** the window opens at 2026-10-01 12:00 and closes at 2026-10-11 12:00

#### Scenario: Window too long

- **WHEN** the member sets a window of 15 days and saves
- **THEN** an error is shown next to the window and nothing is saved

### Requirement: An event goes on sale only with its start time

When the event has no start time, the editor SHALL, for a lottery sale, say that the start time must be set in the concert editor before the event can go on sale, link to the concert editor, and SHALL not save the sale. An event without an open time SHALL go on sale as usual.

#### Scenario: Start time not set

- **WHEN** a member opens the editor for a lottery sale for a published event with no start time
- **THEN** the screen says the start time must be set first, links to the concert editor, and saving is not offered

### Requirement: The editor creates a named lottery sale for one event

The editor SHALL create a Lottery TicketSale naming the event it was opened from, with a name and the window. It SHALL list the event's TicketStocks the sale will draw from, each with its seat type's name and price 税込 and its quantity, and say that the per-account limit is the event's, with that limit. The name SHALL be required. When a sale of the event already overlaps the entered window, the screen SHALL say so next to the window and SHALL not save.

#### Scenario: Presale for one event
- **WHEN** a member names the sale ファンクラブ先行 and keeps the 10-day window for an event with the TicketStock S席 8,000円 × 100
- **THEN** a Lottery sale named ファンクラブ先行 naming the event is created, and it draws from S席

#### Scenario: Missing name
- **WHEN** the member saves without a name
- **THEN** an error is shown next to the name and nothing is saved

#### Scenario: Overlapping window
- **WHEN** the event already has a sale from 1 to 10 November and the member enters a window starting 8 November
- **THEN** the screen says the window overlaps that sale and nothing is saved

### Requirement: Opened from the event's Sales tab and back

The editor for a lottery sale SHALL be opened from 抽選で販売する on an event's Sales tab, or from 編集 on one of the event's lottery sales, SHALL show that event's date, start time and venue, and SHALL have the event as its parent in the breadcrumb. After the sale is created or changed the console SHALL return to the event's Sales tab; leaving without saving SHALL return there too, guarding unsaved changes.

#### Scenario: Back after creating

- **WHEN** a member creates a lottery sale from the Sales tab of the 3 November event
- **THEN** the Sales tab of the 3 November event opens and lists the new sale

#### Scenario: Breadcrumb

- **WHEN** the editor is open for the 3 November event of XX Tour 2026
- **THEN** the breadcrumb reads 公演 › XX Tour 2026 › 11月3日(火) › 抽選で販売

### Requirement: Only the window of a first-come sale changes

For an event with a first-come sale, read with TicketSaleService.ListByEvent, the screen SHALL show the sale's name and window. A change to the start or end time SHALL be saved with TicketSaleService.SetWindow. Nothing else SHALL be changeable: the seat types and quantities are the event's TicketStocks, which never change.

#### Scenario: Sale extended

- **WHEN** the member moves the end time later, still no later than the event's start time, and saves
- **THEN** the sale's window is updated

#### Scenario: Nothing else to edit

- **WHEN** the member opens the editor for an event with a first-come sale
- **THEN** the screen offers the window only, and no price, quantity or per-account limit

### Requirement: Only the window of a lottery sale changes, before it opens

Opened with 編集 for a lottery sale, the editor SHALL show the sale's name without letting it change, and SHALL let the member change the window under the same rules as a new sale, saving it with TicketSaleService.SetWindow. When the sale has opened by the time the member saves, the editor SHALL say that a lottery cannot change once its window has opened and SHALL save nothing.

#### Scenario: Move the window before it opens

- **WHEN** a member moves an unopened lottery's window from 10 to 17 October to 12 to 19 October and saves
- **THEN** the sale opens on 12 October and the Sales tab shows the new window

#### Scenario: Sale opened while editing

- **WHEN** a member saves a change after the lottery's window has opened
- **THEN** the editor says the lottery cannot change once its window has opened and nothing is saved

### Requirement: A sale's window is entered in the sale's time zone

The sale's start and end SHALL be entered as wall-clock date and times in the sale's time zone, whatever the device's time zone, and each field SHALL show the zone's name. Saving SHALL send the window with that zone. The editor SHALL show an error next to a time that does not exist in the zone, because the clocks move forward then.

#### Scenario: Device in another time zone

- **WHEN** a member whose device is set to London time enters a start of 2026-10-10 12:00 for a sale whose time zone is Asia/Tokyo and saves
- **THEN** the sale opens at 12:00 Japan time on 10 October

#### Scenario: Time skipped by the clocks moving forward

- **WHEN** a member enters a start of 2027-03-14 02:30 for a sale whose time zone is America/New_York and saves
- **THEN** an error is shown next to the start and nothing is saved

### Requirement: The editor shows the sale's time zone, as text or as a select

The editor SHALL show the sale's time zone, by its name. When the venues of the events the sale names share one time zone (the usual case, a sale of one event), the zone SHALL be that zone, shown as read-only text. When those venues are in different zones, the zone SHALL be a select of their zones, preselected with the sale's zone for an existing sale and with none for a new sale.

#### Scenario: Event in Japan

- **WHEN** a member opens the editor for a new sale of an event at a Venue in Tokyo
- **THEN** the time zone shows 日本 as text with no select, and the start and end fields are marked 日本時間

#### Scenario: Event abroad

- **WHEN** a member opens the editor for a new sale of an event at a Venue in Taipei and enters a start of 2027-02-01 12:00
- **THEN** the time zone shows 台北 as text, and the sale opens at 12:00 Taipei time on 1 February

### Requirement: The editor does not save without a time zone of the events' venues

The editor SHALL NOT save while no zone is selected. When saving is refused because the zone is not one of the zones of the events' venues, the screen SHALL say so next to the zone and nothing is saved.

#### Scenario: Events at venues in different zones

- **WHEN** a member opens the editor for a new sale whose events are at a Venue in Tokyo and a Venue in Taipei
- **THEN** the time zone is a select of 日本 and 台北 with none selected, and saving says a time zone must be chosen until one is

### Requirement: The editor shows seat type prices with yen separators

The seat types' prices SHALL be shown with yen separators in the sale editor.

#### Scenario: Price with a yen separator

- **WHEN** the sale editor shows a seat type priced at 8000 yen
- **THEN** the price is shown as 8,000円
