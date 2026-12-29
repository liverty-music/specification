# components/entity/ticket-sale Specification

## Purpose
A TicketSale is one sale opportunity (受付) for some or all events of a Series, such as a fan-club presale or a general sale: how tickets are allocated and the window in which fans take part. It is of one of two kinds. An Organizer's sale is sold on the platform for a Series an Organizer owns: it has a name, says whether fans must hold an Active IdentityVerification, and names the events it sells; it sells every TicketStock of those events, and every sale of an event sells from the same stocks. A discovered sale is a sale announced on the artist's official pages for a Series without an Organizer: the platform only reports it to fans under the name its page gives it, and it names the events its pages say it is for, or is series-wide when they do not say, without selling any TicketStock. The Series tells the kind; nothing on the sale marks it.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | the sale's identity | required, assigned on creation |
| series | the Series whose events the sale offers | required |
| name | the label fans and members see, for example ファンクラブ先行 | required, 1-100 characters |
| method | how tickets are allocated | Lottery or FirstCome |
| time zone | the IANA time zone in which the sale's start and end are announced | required; a zone the time zone reference data lists |
| start time | when the sale opens, a local date-time in the sale's time zone | required, in whole minutes, before the end time |
| end time | when the sale closes, a local date-time in the sale's time zone | required, in whole minutes; for an Organizer's Lottery sale, 1 to 14 days after the start time inclusive, measured on the local date-times |
| verification requirement | whether fans must hold an Active IdentityVerification to take part | None (the default), Verified-any or JPKI-only; None on a discovered sale |
| events | the events of its Series it is for: on an Organizer's sale the events it sells, on a discovered sale the events its pages say it covers | each an event of its Series; an Organizer's sale: at least one; a discovered sale: zero or more, none when it is series-wide |
| series wide | a discovered sale for every event of its Series, including one added later, because its pages do not say which events it is for | a discovered sale only, false by default, never both series-wide and naming an event; never changed by deleting or merging events |
| find time | when discovery first stored the sale | a discovered sale only, required; set once and never changed |
| result date | the calendar day on which a lottery's results are announced, as its source states it, without a time zone | a discovered Lottery sale only, optional; no earlier than the date of the local end date-time |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| TicketSale.Discovered | TicketSale.UpsertDiscovered | the discovered TicketSale |

```mermaid
erDiagram
  Series ||--o{ TicketSale : "is sold through"
  TicketSale }o--o{ Event : "is for"
  TicketSale ||--o{ LotteryEntry : "receives"
  TicketSale ||--o{ Checkout : "is bought through"
  TicketSale ||--o{ TicketSaleReminder : "is reminded through"
```

## Requirements

### Requirement: A lottery window lasts 1 to 14 days

A TicketSale's end time SHALL be after its start time. When an Organizer's sale has the method Lottery, its window SHALL last at least 1 day and at most 14 days, measured on its local date-times in the sale's time zone as the wall clock shows them, so a clock change inside the window neither shortens nor lengthens it. A discovered sale's window SHALL have no limit on its length.

#### Scenario: Lottery window within bounds
- **WHEN** an Organizer's Lottery sale runs for 10 days
- **THEN** the window is valid

#### Scenario: Lottery window shorter than 1 day
- **WHEN** an Organizer's Lottery sale runs for 23 hours
- **THEN** the window is invalid

#### Scenario: Lottery window longer than 14 days
- **WHEN** an Organizer's Lottery sale runs for 14 days and 1 hour
- **THEN** the window is invalid

#### Scenario: One day across the clock change
- **WHEN** an Organizer's Lottery sale in Europe/London runs from 2027-03-27 12:00 to 2027-03-28 12:00, although only 23 hours pass because the clocks go forward on 28 March
- **THEN** the window lasts 1 day and is valid

#### Scenario: End not after start
- **WHEN** the end time equals or precedes the start time
- **THEN** the window is invalid

#### Scenario: Discovered lottery longer than 14 days
- **WHEN** a discovered Lottery sale runs from 1 October to 31 October
- **THEN** the window is valid

#### Scenario: First-come window longer than 14 days
- **WHEN** a FirstCome sale runs from 2026-11-01 10:00 to 2026-11-20 18:00
- **THEN** the window is valid

### Requirement: Verification requirement

A sale SHALL require verification when its verification requirement is Verified-any or JPKI-only; both require the fan to hold an Active IdentityVerification. A sale created without a requirement SHALL have the requirement None.

#### Scenario: No requirement given
- **WHEN** a sale is created without a verification requirement
- **THEN** its requirement is None and it does not require verification

#### Scenario: Verified-any or JPKI-only
- **WHEN** the requirement is Verified-any or JPKI-only
- **THEN** the sale requires an Active IdentityVerification

### Requirement: Window open at an instant

A sale's window SHALL be open at an instant when the instant is at or after the start time and before the end time.

#### Scenario: Before start
- **WHEN** the instant precedes the start time
- **THEN** the window is not open

#### Scenario: Between start and end
- **WHEN** the instant is at the start time or later and before the end time
- **THEN** the window is open

#### Scenario: At end
- **WHEN** the instant is the end time or later
- **THEN** the window is not open

### Requirement: Two windows overlap

Two sales' windows SHALL overlap when each one starts before the other ends.

#### Scenario: Back to back
- **WHEN** one sale ends at 2026-11-10 23:59 and the other starts at 2026-11-10 23:59
- **THEN** the windows do not overlap

#### Scenario: Overlapping
- **WHEN** one sale runs from 1 to 10 November and the other from 8 to 20 November
- **THEN** the windows overlap

### Requirement: The find time is set once

A discovered sale's find time SHALL be set when the sale is first stored and SHALL never change afterwards, however often the sale is discovered again.

#### Scenario: Re-discovery keeps the find time
- **WHEN** a sale first stored on 1 June is discovered again on 5 June with new details
- **THEN** its find time stays 1 June

### Requirement: Every sale has a name

Every TicketSale, an Organizer's or a discovered one, SHALL have a name of 1 to 100 characters, the label fans see, such as ファンクラブ先行.

#### Scenario: Named sale
- **WHEN** a sale is named ファンクラブ先行
- **THEN** the name is valid

#### Scenario: Empty name
- **WHEN** a sale has an empty name
- **THEN** the sale is invalid

#### Scenario: Discovered sale with a name
- **WHEN** a discovered sale is named オフィシャル先行
- **THEN** the sale is valid

### Requirement: Every sale has a start and an end time

Every TicketSale SHALL have a start time and an end time.

#### Scenario: Both times
- **WHEN** a sale has a start time and an end time
- **THEN** the sale is valid

#### Scenario: Lottery without a close
- **WHEN** a Lottery sale has no end time
- **THEN** the sale is invalid

#### Scenario: First-come sale without a close
- **WHEN** a FirstCome sale, an Organizer's or a discovered one, has no end time
- **THEN** the sale is invalid

### Requirement: Drawn lottery

An Organizer's Lottery sale SHALL count as drawn at an instant, given its LotteryEntries, when the instant is at or after its end time and none of its entries is Entered. A closed sale with no entries SHALL count as drawn.

#### Scenario: Closed with entries still Entered
- **WHEN** a Lottery sale has closed and one of its entries is Entered
- **THEN** the sale is not drawn

#### Scenario: Every entry decided
- **WHEN** a Lottery sale has closed and every one of its entries is Won or Lost
- **THEN** the sale is drawn

#### Scenario: Closed without entries
- **WHEN** a Lottery sale has closed and has no entries
- **THEN** the sale is drawn

#### Scenario: Still open
- **WHEN** a Lottery sale's end time is after the instant
- **THEN** the sale is not drawn

### Requirement: A sale is not yet over before its end time

A TicketSale SHALL be not yet over at an instant that is before its end time.

#### Scenario: Lottery before its close
- **WHEN** a Lottery sale closes on 22 October 23:59 and the instant is 20 October
- **THEN** the sale is not yet over

#### Scenario: First-come sale after its close
- **WHEN** a FirstCome sale closes at 20:00 and the instant is 20:00
- **THEN** the sale is over

### Requirement: Only a discovered lottery has a result date

A TicketSale's result date SHALL be the calendar day on which the lottery's results are announced, as its source states it; it is a date without a time of day or a time zone. Only a discovered Lottery sale MAY have one, and it SHALL be no earlier than the calendar day of the sale's end time, which is the date of its local end date-time in the sale's time zone. A sale without a result date is valid.

#### Scenario: Discovered lottery with a result date

- **WHEN** a discovered lottery closes on 22 October 23:59 and its result date is 3 November
- **THEN** the sale is valid

#### Scenario: Result date before the close

- **WHEN** a discovered lottery closes on 22 October 23:59 and its result date is 20 October
- **THEN** the sale is invalid

#### Scenario: Result date on the closing day abroad

- **WHEN** a discovered lottery in Europe/London closes on 22 October 23:30, which is 23 October in Japan time, and its result date is 22 October
- **THEN** the sale is valid

#### Scenario: First-come sale with a result date

- **WHEN** a discovered first-come sale has a result date
- **THEN** the sale is invalid

#### Scenario: Organizer's lottery with a result date

- **WHEN** an Organizer's lottery has a result date
- **THEN** the sale is invalid

#### Scenario: Discovered lottery without a result date

- **WHEN** a discovered lottery has no result date
- **THEN** the sale is valid

### Requirement: Every sale has a time zone

Every TicketSale SHALL have a time zone, the IANA time zone name in which its start and end are announced, such as Asia/Taipei.

#### Scenario: Sale in Taipei
- **WHEN** a sale's time zone is Asia/Taipei
- **THEN** the time zone is valid

### Requirement: A sale needs a time zone of the IANA database

A sale without a time zone, or with a name that is not a time zone of the IANA time zone database, SHALL be invalid; an abbreviation or a UTC offset is not a time zone. A stored sale's time zone SHALL be one the time zone reference data lists (the names of the IANA zone.tab), so a discovered sale that names another IANA name, such as a backward-compatibility alias, is not stored.

#### Scenario: Abbreviation instead of a zone
- **WHEN** a sale's time zone is JST or +09:00
- **THEN** the sale is invalid

#### Scenario: No time zone
- **WHEN** a sale has no time zone
- **THEN** the sale is invalid

### Requirement: The window is local date-times in the sale's time zone

A TicketSale's start time and end time SHALL each be a local date-time, a calendar date and a time of day without an offset, read in the sale's time zone. The instant of each SHALL be computed from the local date-time and the sale's time zone whenever a rule needs one, so a change of the zone's rules before the sale moves the instant and keeps the announced wall-clock time. A start time and an end time SHALL be in whole minutes, with no seconds or fraction.

#### Scenario: Times are whole minutes
- **WHEN** a sale is stored with an end time of 2026-11-10 20:00:30
- **THEN** the sale is invalid

#### Scenario: Sale abroad
- **WHEN** a sale's time zone is Asia/Taipei and its start time is 2026-11-01 12:00
- **THEN** the sale opens at the instant 2026-11-01 04:00 UTC, which is 13:00 in Japan time

### Requirement: Rules compare sale windows by their instants

Every rule that compares a TicketSale's start or end with an instant, with another sale's window or with an event's start SHALL use the instants of the start time and end time; the length of an Organizer's Lottery window is measured on the local date-times instead ("A lottery window lasts 1 to 14 days").

#### Scenario: Windows in two time zones
- **WHEN** one sale in Asia/Tokyo ends at 2026-11-10 20:00 and another sale in Asia/Taipei starts at 2026-11-10 19:30, which is 20:30 in Japan time
- **THEN** the windows do not overlap

### Requirement: A skipped local time is invalid and a repeated one is earlier

A local date-time that does not exist in a TicketSale's time zone, because the clocks skip it when daylight saving time starts, SHALL be invalid. A local date-time that occurs twice, because the clocks repeat it when daylight saving time ends, SHALL stand for the earlier of the two instants.

#### Scenario: Start in the spring-forward gap
- **WHEN** a sale's time zone is America/New_York and its start time is 2027-03-14 02:30, which the clocks skip that night
- **THEN** the sale is invalid

#### Scenario: End in the repeated hour
- **WHEN** a sale's time zone is America/New_York and its end time is 2026-11-01 01:30, which occurs twice that night
- **THEN** the sale closes at the instant 2026-11-01 05:30 UTC, the first 01:30

### Requirement: Due for its draw

An Organizer's Lottery sale's draw SHALL be due at an instant when its end time is at least 1 minute before that instant. Whether entries are left to draw is the sale's "Drawn lottery" question, not this one.

#### Scenario: Closed two minutes ago

- **WHEN** a Lottery sale ended 2 minutes before the instant
- **THEN** its draw is due

#### Scenario: Closed exactly one minute ago

- **WHEN** a Lottery sale ended 1 minute before the instant
- **THEN** its draw is due

#### Scenario: Just closed

- **WHEN** a Lottery sale ended 30 seconds before the instant
- **THEN** its draw is not due

#### Scenario: Lottery still open

- **WHEN** a Lottery sale's end time is after the instant
- **THEN** its draw is not due

### Requirement: Pending milestone within a lookahead and a lookback

A TicketSale SHALL have a pending milestone at an instant, within a lookahead and a lookback, when its start time is no later than the instant plus the lookahead and its end time is no earlier than the instant minus the lookback.

#### Scenario: Opened days ago, closes tomorrow

- **WHEN** a sale opened 10 days before the instant and ends the day after it
- **THEN** it has a pending milestone

#### Scenario: Opens beyond the lookahead

- **WHEN** the lookahead is 7 days and a sale opens 10 days after the instant
- **THEN** it has no pending milestone

#### Scenario: All milestones long past

- **WHEN** the lookback is 2 hours and a sale ended 3 hours before the instant
- **THEN** it has no pending milestone

#### Scenario: Latest milestone just past

- **WHEN** the lookback is 2 hours and a sale ended 1 hour before the instant
- **THEN** it has a pending milestone

### Requirement: Time zone of a discovered sale

A sale found on an artist's pages SHALL take, given the time zone read from its pages (stated or implied, as the search reports it) and the time zone given with its Series, the time zone read from its pages, and only when the pages give none, the time zone given with its Series. A zone read from the pages that is not a time zone (such as "JST") SHALL NOT fall back to the Series' time zone.

#### Scenario: Zone the page implies

- **WHEN** a page for a Taipei show gives a sale's times in Taipei time and the Series was given with Asia/Tokyo
- **THEN** the sale's time zone is Asia/Taipei

#### Scenario: Zone taken from the series

- **WHEN** a page implies no time zone and the Series was given with Europe/London
- **THEN** the sale's time zone is Europe/London

#### Scenario: Zone read that is not a time zone

- **WHEN** the zone read from the pages is "JST" and the Series was given with Asia/Tokyo
- **THEN** the sale is not kept

### Requirement: A discovered sale without a usable time zone is not kept

When neither the pages of a discovered sale nor its Series gives a time zone, or the one taken (the pages', and the Series' only when the pages give none) is not a time zone ("A sale needs a time zone of the IANA database"), the sale SHALL have no time zone and SHALL NOT be kept.

#### Scenario: No zone anywhere

- **WHEN** a page implies no time zone and the Series was given without one
- **THEN** the sale is not kept

### Requirement: Result date kept from the pages

A day that the pages state as a lottery's result announcement SHALL be kept as a discovered sale's result date only when the sale is a Lottery sale and the day is no earlier than the calendar day of the sale's end time in the sale's time zone ("Only a discovered lottery has a result date"). Otherwise the sale SHALL be kept without a result date: a result date that cannot be kept drops the date, never the sale.

#### Scenario: Result day after the close

- **WHEN** the pages state the result day 3 November for a lottery closing on 22 October 23:59
- **THEN** the sale's result date is 3 November

#### Scenario: Result day on a first-come sale

- **WHEN** the pages state a result day for a FirstCome sale
- **THEN** the sale is kept without a result date

#### Scenario: Result day before the close

- **WHEN** the pages state the result day 20 October for a lottery closing on 22 October
- **THEN** the sale is kept without a result date

### Requirement: A discovered sale is stored only with a start and an end time

A sale found by discovery SHALL be storable only when both its start time and its end time are known. A sale whose start time or end time is unknown SHALL be skipped: it is not stored, and skipping it is not an error, because its pages did not give the window ("Every sale has a start and an end time").

#### Scenario: Both times known

- **WHEN** a discovered sale opens on 1 November 12:00 and closes on 5 November 23:59
- **THEN** it is storable

#### Scenario: Unknown start

- **WHEN** a discovered sale has no start time
- **THEN** it is skipped

#### Scenario: First-come sale until sold out

- **WHEN** a discovered FirstCome sale has no end time
- **THEN** it is skipped

### Requirement: The events a sale is for

A discovered sale SHALL be stored either naming the events of its Series its pages say it is for, or series-wide, when the pages do not say which, and then it is for every event of its Series; it SHALL NOT be both. It is neither only after every event it named was deleted or merged away. A sale SHALL be for an event when it names that event, or when it is series-wide and the event belongs to its Series. No sale SHALL name an event of another Series.

#### Scenario: Series-wide discovered sale
- **WHEN** a discovered sale of a Series with five events is series-wide
- **THEN** the sale is valid and is for all five events, and for an event added to the Series later

#### Scenario: Discovered sale that is both
- **WHEN** a discovered sale names an event and is series-wide
- **THEN** the sale is invalid

#### Scenario: Event of another Series
- **WHEN** an Organizer's sale or a discovered sale names an event of another Series
- **THEN** the sale is invalid

### Requirement: An Organizer's sale names the events it sells

An Organizer's sale SHALL name at least one event, each an event of its Series: the events it sells. It SHALL sell every TicketStock of those events, SHALL have no find time and SHALL NOT be series-wide.

#### Scenario: Organizer's presale
- **WHEN** a sale belongs to a Series owned by an Organizer and names two of its events
- **THEN** it is the Organizer's sale, it is for those two events and sells every TicketStock of them

#### Scenario: Organizer's sale without an event
- **WHEN** a sale of a Series with an Organizer names no event
- **THEN** the sale is invalid

#### Scenario: Organizer's sale that is series-wide
- **WHEN** a sale of a Series with an Organizer is series-wide
- **THEN** the sale is invalid

### Requirement: A discovered sale sells no TicketStock

A discovered sale SHALL sell no TicketStock, SHALL have a find time and SHALL have the verification requirement None.

#### Scenario: Discovered sale for two dates of a tour
- **WHEN** a sale belongs to a Series that has no Organizer and names its Miyagi and Kanagawa events out of five
- **THEN** it is a discovered sale for those two events only and sells no TicketStock

### Requirement: Deleting or merging events never makes a sale series-wide

A discovered sale that names no event and is not series-wide, which is what deleting or merging away all the events it named leaves, SHALL be for no event. Naming or not naming an event SHALL NOT change whether a sale is series-wide: deleting or merging an event never makes a sale series-wide.

#### Scenario: Discovered sale left for no event
- **WHEN** the only event a discovered sale named is deleted and the sale is not series-wide
- **THEN** the sale is for no event and is not for the other events of its Series
