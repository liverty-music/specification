## MODIFIED Requirements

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
