# components/entity/ticket-sale/search-published-sales Specification

## Purpose
SearchPublishedSales looks up, in one search per artist, the ticket sales that have not closed yet, upcoming or open, for the given series of the artist, together with the events of each series that each sale is for. It reads the artist's official site and official ticket pages and returns each sale as a discovered sale attributed to one of those series. Extraction is best-effort: its results are verified by an integration test against real pages, not guaranteed per page.

## Requirements

### Requirement: One search covers all of an artist's upcoming series

SearchPublishedSales SHALL take the artist, the artist's official site, and the series to search. Each series SHALL be given with its title, its event period (the dates of its first and last events) and, when the Venues of its upcoming events all have the same time zone, that time zone. SearchPublishedSales SHALL return discovered sales, each attributed to exactly one of the given series. A sale that cannot be attributed to one of the given series SHALL be discarded. The search SHALL NOT resolve which events of a series a sale covers. When no series is given, SearchPublishedSales SHALL return no sales without searching.

#### Scenario: Artist with two tours
- **WHEN** SearchPublishedSales runs for an artist with two series and the pages announce an upcoming presale for one of them
- **THEN** it returns one discovered sale, attributed to that series

#### Scenario: Unattributable sale
- **WHEN** the pages announce an upcoming sale that matches none of the given series
- **THEN** that sale is not returned

#### Scenario: No series given
- **WHEN** SearchPublishedSales is called with no series
- **THEN** it returns no sales

### Requirement: Only sales that have not opened are returned

SearchPublishedSales SHALL return only sales whose start time is after the current time, including lotteries and first-come sales, presales and general on-sales, and every later round (2次, 3次, …) of a series that has not opened yet. A sale that has already opened, whether still open or closed, SHALL NOT be returned. Ticket trades and resales between fans (公式トレード, リセール) SHALL NOT be returned.

#### Scenario: Two rounds announced ahead
- **WHEN** a fan-club page announces a first round opening tomorrow and a second round opening next month
- **THEN** both rounds are returned as two discovered sales

#### Scenario: Sale already open
- **WHEN** a page lists a presale that opened yesterday and closes next week
- **THEN** that presale is not returned

#### Scenario: Official ticket trade
- **WHEN** a page lists an official ticket trade for the series that opens tomorrow
- **THEN** the trade is not returned

### Requirement: Times are read in the time zone of the page

Every milestone time SHALL be returned as the local date-time the source page states, with the IANA time zone the page states or implies, such as Asia/Taipei for a time given as Taipei time; it SHALL NOT be converted to another zone. The sale's time zone SHALL be chosen by the TicketSale rule "Time zone of a discovered sale" from the zone the search reports for the page: when the search reports none, the sale SHALL take the time zone given with its series; when the series was given without one, the sale SHALL be discarded; when the search reports a value that is not an IANA time zone (such as JST), the sale SHALL be discarded rather than given the series' zone. Whether a sale has opened SHALL be judged by the instant of its start time in its time zone. When a page omits the year of a date, the year SHALL be the one that places the date before the end of the series' event period. A time the page states with seconds SHALL be returned cut to the minute.

#### Scenario: Seconds are cut
- **WHEN** a page states that a sale ends at 20:00:30
- **THEN** the discovered sale ends at 20:00

#### Scenario: Sale abroad
- **WHEN** a page for a Taipei show states that a sale opens on 1 November at 12:00 local time
- **THEN** the discovered sale opens on 1 November 12:00 in the time zone Asia/Taipei

#### Scenario: Zone taken from the series
- **WHEN** a page states that a sale opens on 1 November at 12:00 and implies no time zone, and the series was given with the time zone Europe/London
- **THEN** the discovered sale opens on 1 November 12:00 in the time zone Europe/London

#### Scenario: No zone anywhere
- **WHEN** a page states a sale's times and implies no time zone, and the series, with events in Asia/Tokyo and Asia/Seoul, was given without a time zone
- **THEN** that sale is not returned

#### Scenario: Zone reported that is not an IANA name
- **WHEN** the search reports the zone JST for a sale's times, and the series was given with the time zone Asia/Tokyo
- **THEN** that sale is not returned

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

SearchPublishedSales SHALL call the search service once per search, and a second time only when the service rejects the first request as invalid: that second request SHALL be the same request without the optional report of the search service's own tool calls. SearchPublishedSales SHALL fail with an error, and return no sales, in these cases:

- The service is unreachable or overloaded: Unavailable.
- The service rejects the request: the matching error (InvalidArgument when the request without the tool-call report is rejected as invalid too, Unauthenticated, PermissionDenied when the service denies access, as it does once a spending limit has stopped it, ResourceExhausted when it refuses for a rate or spending limit, or DeadlineExceeded).
- The service returns no result, or a result that cannot be read: Internal.

A readable result that lists no sale SHALL return no sales without an error.

#### Scenario: Spend cap reached
- **WHEN** the search service denies access to the request because the monthly spend cap has stopped it
- **THEN** SearchPublishedSales fails with PermissionDenied

#### Scenario: Refused for a limit
- **WHEN** the search service refuses the request because a rate or spending limit is reached
- **THEN** SearchPublishedSales fails with ResourceExhausted

#### Scenario: No result
- **WHEN** the search service answers without a result
- **THEN** SearchPublishedSales fails with Internal

#### Scenario: Service unreachable
- **WHEN** the search service is unreachable
- **THEN** SearchPublishedSales fails with Unavailable

#### Scenario: Invalid request recovered without the tool report
- **WHEN** the search service rejects the request as invalid and accepts it without the tool-call report
- **THEN** SearchPublishedSales returns the sales of the second request

#### Scenario: Invalid request rejected twice
- **WHEN** the search service rejects the request as invalid with and without the tool-call report
- **THEN** SearchPublishedSales fails with InvalidArgument after those two requests

### Requirement: Each external call reports its usage

Every request SearchPublishedSales sends to the search service, including the second request after an invalid one and one that fails, SHALL be reported once for product analytics as an LLM generation under the caller's trace, with the same contents as for Concert.Search, except that it carries the series searched instead of a start date, and the numbers of sales returned and kept and the number discarded per reason instead of parsed series and events. The prompt text and the response body SHALL NOT be reported. A failure to report SHALL NOT change what SearchPublishedSales returns.

#### Scenario: Discarded sale
- **WHEN** the service returns 3 sales and 1 is discarded because it already opened
- **THEN** the generation reports 3 returned, 2 kept and 1 discarded for that reason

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

For a discovered Lottery sale, SearchPublishedSales SHALL return the result date when the searched pages state the day the lottery's results are announced, as the calendar day the page states, without converting it to another zone. It SHALL return no result date when the pages do not state that day, and, as the TicketSale rule "Result date kept from the pages" decides, for a first-come sale and when the stated day is before the day of the sale's end time; in each of these cases the sale itself SHALL still be returned.

#### Scenario: Lottery page states the result day

- **WHEN** a lottery's page states its application period and 「当落発表：11月3日(月)15:00」
- **THEN** the discovered sale has the result date 3 November

#### Scenario: Result day abroad

- **WHEN** a page for a London show states that a lottery's results are announced on 3 November at 20:00 London time, which is 4 November in Japan time
- **THEN** the discovered sale has the result date 3 November

#### Scenario: Result announced over several days

- **WHEN** a lottery's page states 「当落発表：11月3日(月)〜11月5日(水)」
- **THEN** the discovered sale has the result date 3 November

#### Scenario: No result day on the page

- **WHEN** a lottery's page states its application period and no result day
- **THEN** the sale is returned without a result date

#### Scenario: Result day before the close

- **WHEN** a page yields a lottery closing on 22 October and a result day of 20 October
- **THEN** the sale is returned without a result date
