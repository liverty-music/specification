## RENAMED Requirements

- FROM: `### Requirement: Only sales that have not opened are returned`
- TO: `### Requirement: Only sales that have not closed are returned`

## MODIFIED Requirements

### Requirement: One search covers all of an artist's upcoming series

SearchPublishedSales SHALL take the artist, the artist's official site, and the series to search. Each series SHALL be given with its title, its event period (the dates of its first and last events), its upcoming events, each with its id, date, listed venue name and admin area, and, when the Venues of its upcoming events all have the same time zone, that time zone. SearchPublishedSales SHALL return discovered sales, each attributed to exactly one of the given series. A sale that cannot be attributed to one of the given series SHALL be discarded. When no series is given, SearchPublishedSales SHALL return no sales without searching.

#### Scenario: Artist with two tours
- **WHEN** SearchPublishedSales runs for an artist with two series and the pages announce an upcoming presale for one of them
- **THEN** it returns one discovered sale, attributed to that series

#### Scenario: Unattributable sale
- **WHEN** the pages announce an upcoming sale that matches none of the given series
- **THEN** that sale is not returned

#### Scenario: No series given
- **WHEN** SearchPublishedSales is called with no series
- **THEN** it returns no sales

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

### Requirement: Each external call reports its usage

Every request SearchPublishedSales sends to the search service, including the second request after an invalid one and one that fails, SHALL be reported once for product analytics as an LLM generation under the caller's trace, with the same contents as for Concert.Search, except that it carries the series searched instead of a start date, and the numbers of sales returned and kept, the number discarded per reason and the number of kept sales whose events were not read from the pages, instead of parsed series and events. The prompt text and the response body SHALL NOT be reported. A failure to report SHALL NOT change what SearchPublishedSales returns.

#### Scenario: Discarded sale
- **WHEN** the service returns 3 sales and 1 is discarded because it has closed
- **THEN** the generation reports 3 returned, 2 kept and 1 discarded for that reason

#### Scenario: Events not read
- **WHEN** the service returns 2 sales that are kept and the pages name the events of only one of them
- **THEN** the generation reports 2 kept and 1 kept sale whose events were not read

## ADDED Requirements

### Requirement: A sale names the events its pages say it is for

SearchPublishedSales SHALL return each discovered sale naming the events of its series the pages say the sale is for, chosen only from the upcoming events given with that series, such as the dates or the cities a presale lists. When the pages do not say which events the sale is for, or the events they name match none of the given events, the sale SHALL be series-wide and name no event (TicketSale, "The events a sale is for"); a sale is never dropped for its events. An event the search returns that was not given with the sale's series SHALL be ignored, and the sale SHALL be series-wide when no other event remains. When the events the sale names are every event given with its series, the sale SHALL be series-wide instead and name no event, because both mean every event of the series, so that an event added to the series later is covered and no row per event is stored.

#### Scenario: Presale for two cities
- **WHEN** a series is given with events in Miyagi, Kanagawa and Fukuoka and the page announces 「FC先行 [宮城・神奈川公演]」
- **THEN** the discovered sale names the Miyagi and Kanagawa events and is not series-wide

#### Scenario: Pages do not say
- **WHEN** a series is given with three events and the page announces a general on-sale without naming any date or city
- **THEN** the discovered sale is series-wide and names no event

#### Scenario: Two shows on one day
- **WHEN** a series is given with two events in Tokyo on 7 February and the page announces a presale for the 7 February Tokyo show
- **THEN** the discovered sale names both 7 February events

#### Scenario: Event not given
- **WHEN** the search returns, for a sale of series A, an event that was given with series B
- **THEN** that event is ignored, and the sale is series-wide when no other event remains

#### Scenario: Pages say every show
- **WHEN** a series is given with three events and the search returns all three events for a sale
- **THEN** the discovered sale is series-wide and names no event
