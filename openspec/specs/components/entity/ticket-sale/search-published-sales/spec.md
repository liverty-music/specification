# components/entity/ticket-sale/search-published-sales Specification

## Purpose
SearchPublishedSales looks up, in one search per artist, the ticket sales that have not closed yet, upcoming or open, for the given series of the artist, together with the events of each series that each sale is for. It reads the artist's official site and official ticket pages and returns each sale as a discovered sale attributed to one of those series. Extraction is best-effort: its results are verified by an integration test against real pages, not guaranteed per page.

## Requirements

### Requirement: One search covers all of an artist's upcoming series

SearchPublishedSales SHALL take the artist, the artist's official site, and the series to search. Each series SHALL be given with its title, its event period (the dates of its first and last events), its upcoming events, each with its id, date, listed venue name and admin area, and, when the Venues of its upcoming events all have the same time zone, that time zone. When no series is given, SearchPublishedSales SHALL return no sales without searching.

#### Scenario: No series given
- **WHEN** SearchPublishedSales is called with no series
- **THEN** it returns no sales

### Requirement: Each discovered sale belongs to one of the given series

SearchPublishedSales SHALL return discovered sales, each attributed to exactly one of the given series. A sale that cannot be attributed to one of the given series SHALL be discarded.

#### Scenario: Artist with two tours
- **WHEN** SearchPublishedSales runs for an artist with two series and the pages announce an upcoming presale for one of them
- **THEN** it returns one discovered sale, attributed to that series

#### Scenario: Unattributable sale
- **WHEN** the pages announce an upcoming sale that matches none of the given series
- **THEN** that sale is not returned

### Requirement: Only sales that have not closed are returned

SearchPublishedSales SHALL return only sales whose end time is after the current time: sales that have not opened and sales that are open, including lotteries and first-come sales, presales and general on-sales, and every later round (2次, 3次, …) of a series. A sale that has closed SHALL NOT be returned. Ticket trades and resales between fans (公式トレード, リセール) SHALL NOT be returned.

#### Scenario: Two rounds announced ahead
- **WHEN** a fan-club page announces a first round opening tomorrow and a second round opening next month
- **THEN** both rounds are returned as two discovered sales

#### Scenario: Sale already open
- **WHEN** a page lists a presale that opened yesterday and closes next week
- **THEN** that presale is returned

#### Scenario: Sale announced and opened the same day
- **WHEN** at 21:00 a page lists a lottery announced and opened at 12:00 the same day that closes in five days
- **THEN** that lottery is returned

#### Scenario: Sale closed
- **WHEN** a page lists a presale that closed yesterday
- **THEN** that presale is not returned

#### Scenario: Official ticket trade
- **WHEN** a page lists an official ticket trade for the series that opens tomorrow
- **THEN** the trade is not returned

### Requirement: Times are read in the time zone of the page

Every milestone time SHALL be returned as the local date-time the source page states, with the IANA time zone the page states or implies, such as Asia/Taipei for a time given as Taipei time; it SHALL NOT be converted to another zone. Whether a sale has opened SHALL be judged by the instant of its start time in its time zone. A time the page states with seconds SHALL be returned cut to the minute.

#### Scenario: Seconds are cut
- **WHEN** a page states that a sale ends at 20:00:30
- **THEN** the discovered sale ends at 20:00

#### Scenario: Sale abroad
- **WHEN** a page for a Taipei show states that a sale opens on 1 November at 12:00 local time
- **THEN** the discovered sale opens on 1 November 12:00 in the time zone Asia/Taipei

### Requirement: A searched sale takes its time zone from the page or the series

A discovered sale's time zone SHALL be chosen by the TicketSale rule "Time zone of a discovered sale" from the zone the search reports for the page: when the search reports none, the sale SHALL take the time zone given with its series; when the series was given without one, the sale SHALL be discarded; when the search reports a value that is not an IANA time zone (such as JST), the sale SHALL be discarded rather than given the series' zone.

#### Scenario: Zone taken from the series
- **WHEN** a page states that a sale opens on 1 November at 12:00 and implies no time zone, and the series was given with the time zone Europe/London
- **THEN** the discovered sale opens on 1 November 12:00 in the time zone Europe/London

#### Scenario: No zone anywhere
- **WHEN** a page states a sale's times and implies no time zone, and the series, with events in Asia/Tokyo and Asia/Seoul, was given without a time zone
- **THEN** that sale is not returned

#### Scenario: Zone reported that is not an IANA name
- **WHEN** the search reports the zone JST for a sale's times, and the series was given with the time zone Asia/Tokyo
- **THEN** that sale is not returned

### Requirement: A missing year is placed before the series' event period ends

When a page omits the year of a date, the year SHALL be the one that places the date before the end of the series' event period.

#### Scenario: Year omitted
- **WHEN** the series' events run from February to March 2027 and the page states a sale opening on 10 November without a year
- **THEN** the discovered sale opens on 10 November 2026

### Requirement: Inconsistent sales are discarded

A sale SHALL be discarded when its times break the TicketSale rules for a discovered sale, including a start or end time that does not exist in the sale's time zone, or when its start date is after the last day of its series' event period.

#### Scenario: Close before open
- **WHEN** a page yields a start time of 10 July and an end time of 5 July
- **THEN** that sale is not returned

#### Scenario: Opening after the last show
- **WHEN** a series' last event is on 20 December and a sale is read as opening on 10 January
- **THEN** that sale is not returned

#### Scenario: Time skipped by the clock change
- **WHEN** a page yields a sale opening on 2027-03-14 02:30 in the time zone America/New_York, a time the clocks skip that night
- **THEN** that sale is not returned

### Requirement: A failed search fails

SearchPublishedSales SHALL fail with an error, and return no sales, in these cases:

- The search service is unreachable or overloaded: Unavailable.
- The search service returns no result, stops a result before it is complete, or returns two results in a row that cannot be read: Internal.

A readable result that lists no sale SHALL return no sales without an error.

#### Scenario: No result
- **WHEN** the search service answers without a result
- **THEN** SearchPublishedSales fails with Internal

#### Scenario: Service unreachable
- **WHEN** the search service is unreachable
- **THEN** SearchPublishedSales fails with Unavailable

#### Scenario: Result stopped at the output limit
- **WHEN** the search service stops the result at the output limit
- **THEN** SearchPublishedSales fails with Internal after that one request

#### Scenario: Two unreadable results
- **WHEN** neither the first nor the second result can be read
- **THEN** SearchPublishedSales fails with Internal after those two requests

### Requirement: A rejected search request fails with the matching error

When the search service rejects the request, SearchPublishedSales SHALL fail with the matching error, and return no sales (InvalidArgument when the request without the optional tool-call report is rejected as invalid too, Unauthenticated, PermissionDenied when the service denies access, as it does once a spending limit has stopped it, ResourceExhausted when it refuses for a rate or spending limit, or DeadlineExceeded).

#### Scenario: Spend cap reached
- **WHEN** the search service denies access to the request because the monthly spend cap has stopped it
- **THEN** SearchPublishedSales fails with PermissionDenied

#### Scenario: Refused for a limit
- **WHEN** the search service refuses the request because a rate or spending limit is reached
- **THEN** SearchPublishedSales fails with ResourceExhausted

#### Scenario: Invalid request rejected twice
- **WHEN** the search service rejects the request as invalid with and without the tool-call report
- **THEN** SearchPublishedSales fails with InvalidArgument after those two requests

### Requirement: A search repeats its request only in two cases

SearchPublishedSales SHALL call the search service once per search, and again only in these cases, each at most once:

- The service rejects a request, the first or a repeated one, as invalid: the same request without the optional report of the search service's own tool calls.
- A result ends normally but cannot be read, because it has no text or its text is not the structured result asked for: the same request, in the form the service accepted.

#### Scenario: Invalid request recovered without the tool report
- **WHEN** the search service rejects the request as invalid and accepts it without the tool-call report
- **THEN** SearchPublishedSales returns the sales of the second request

#### Scenario: Unreadable result, then a readable one
- **WHEN** the first result cannot be read and the second lists one sale
- **THEN** SearchPublishedSales returns that sale

#### Scenario: Repeated request rejected as invalid
- **WHEN** the first result cannot be read, the service rejects the repeated request as invalid, and its result for the request without the tool-call report lists one sale
- **THEN** SearchPublishedSales returns that sale after those three requests

### Requirement: An unreadable result is not asked for again once the caller has stopped

When a result cannot be read and the caller has cancelled SearchPublishedSales or the caller's deadline has passed by then, SearchPublishedSales SHALL NOT send the request again, and SHALL fail with Canceled or DeadlineExceeded.

#### Scenario: Unreadable result after the caller stopped
- **WHEN** the caller cancels SearchPublishedSales during a request, and a result that cannot be read still arrives
- **THEN** SearchPublishedSales fails with Canceled after that one request

### Requirement: Each external call reports its usage

Every request SearchPublishedSales sends to the search service, including the second request after an invalid one and one that fails, SHALL be reported once for product analytics as an LLM generation under the caller's trace. A failure to report SHALL NOT change what SearchPublishedSales returns.

#### Scenario: Usage report fails
- **WHEN** the service returns 2 sales that are kept and the report of that request for product analytics fails
- **THEN** SearchPublishedSales still returns the 2 sales

### Requirement: A usage report carries what was searched and counted, not the texts

The LLM generation reported for a request SearchPublishedSales sends to the search service SHALL have the same contents as for Concert.Search, except that it carries the series searched instead of a start date, and the numbers of sales returned and kept, the number discarded per reason and the number of kept sales whose events were not read from the pages, instead of parsed series and events. The prompt text and the response body SHALL NOT be reported.

#### Scenario: Discarded sale
- **WHEN** the service returns 3 sales and 1 is discarded because it has closed
- **THEN** the generation reports 3 returned, 2 kept and 1 discarded for that reason

#### Scenario: Events not read
- **WHEN** the service returns 2 sales that are kept and the pages name the events of only one of them
- **THEN** the generation reports 2 kept and 1 kept sale whose events were not read

### Requirement: A sale is returned only with its name, method, start and end from the pages

Every value in a discovered sale SHALL come from the searched pages; a value SHALL never be guessed. A sale SHALL be returned only when the pages state its name, its method, its start time and its end time. Otherwise the sale SHALL be discarded.

#### Scenario: Lottery with its application period
- **WHEN** a lottery's page names it オフィシャル先行 and states its application period
- **THEN** the discovered sale has the name オフィシャル先行, method Lottery, a start time and an end time

#### Scenario: First-come sale until sold out
- **WHEN** a page announces a fan-club first-come sale that opens tomorrow at 18:30 and ends when tickets run out
- **THEN** that sale is not returned

#### Scenario: Lottery without a stated close
- **WHEN** a page announces a lottery with a start date and no end date
- **THEN** that sale is not returned

#### Scenario: Sale without a name
- **WHEN** a page announces a sale's period without naming the sale
- **THEN** that sale is not returned

### Requirement: A lottery's result date is returned when the pages state it

For a discovered Lottery sale, SearchPublishedSales SHALL return the result date when the searched pages state the day the lottery's results are announced, as the calendar day the page states, without converting it to another zone.

#### Scenario: Lottery page states the result day

- **WHEN** a lottery's page states its application period and 「当落発表：11月3日(月)15:00」
- **THEN** the discovered sale has the result date 3 November

#### Scenario: Result day abroad

- **WHEN** a page for a London show states that a lottery's results are announced on 3 November at 20:00 London time, which is 4 November in Japan time
- **THEN** the discovered sale has the result date 3 November

#### Scenario: Result announced over several days

- **WHEN** a lottery's page states 「当落発表：11月3日(月)〜11月5日(水)」
- **THEN** the discovered sale has the result date 3 November

### Requirement: A sale without a usable result day is still returned

SearchPublishedSales SHALL return no result date when the pages do not state the day the lottery's results are announced, and, as the TicketSale rule "Result date kept from the pages" decides, for a first-come sale and when the stated day is before the day of the sale's end time; in each of these cases the sale itself SHALL still be returned.

#### Scenario: No result day on the page

- **WHEN** a lottery's page states its application period and no result day
- **THEN** the sale is returned without a result date

#### Scenario: Result day before the close

- **WHEN** a page yields a lottery closing on 22 October and a result day of 20 October
- **THEN** the sale is returned without a result date

### Requirement: A sale names the events its pages say it is for

SearchPublishedSales SHALL return each discovered sale naming the events of its series the pages say the sale is for, chosen only from the upcoming events given with that series, such as the dates or the cities a presale lists. An event the search returns that was not given with the sale's series SHALL be ignored, and the sale SHALL be series-wide when no other event remains.

#### Scenario: Presale for two cities
- **WHEN** a series is given with events in Miyagi, Kanagawa and Fukuoka and the page announces 「FC先行 [宮城・神奈川公演]」
- **THEN** the discovered sale names the Miyagi and Kanagawa events and is not series-wide

#### Scenario: Two shows on one day
- **WHEN** a series is given with two events in Tokyo on 7 February and the page announces a presale for the 7 February Tokyo show
- **THEN** the discovered sale names both 7 February events

#### Scenario: Event not given
- **WHEN** the search returns, for a sale of series A, an event that was given with series B
- **THEN** that event is ignored, and the sale is series-wide when no other event remains

### Requirement: A sale whose events the pages do not say is series-wide

When the pages do not say which events a discovered sale is for, or the events they name match none of the given events, the sale SHALL be series-wide and name no event (TicketSale, "The events a sale is for"); a sale is never dropped for its events.

#### Scenario: Pages do not say
- **WHEN** a series is given with three events and the page announces a general on-sale without naming any date or city
- **THEN** the discovered sale is series-wide and names no event

### Requirement: A sale naming every given event is series-wide

When the events the sale names are every event given with its series, the sale SHALL be series-wide instead and name no event, because both mean every event of the series, so that an event added to the series later is covered and no row per event is stored.

#### Scenario: Pages say every show
- **WHEN** a series is given with three events and the search returns all three events for a sale
- **THEN** the discovered sale is series-wide and names no event

### Requirement: A result that cannot be read is logged with the place where it breaks

For every result that cannot be read, SearchPublishedSales SHALL log the same warning as Concert.Search does for such a response.

#### Scenario: Broken in the middle
- **WHEN** a result of 3,000 characters cannot be read from its character 2,000 on
- **THEN** a warning is logged with the length of the text, the position, and the text from 500 characters before it to 500 characters after it
