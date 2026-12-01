## REMOVED Requirements

### Requirement: ListTop picks the chart from tag, then country, then worldwide

**Reason**: ListTop no longer reads a listening service's chart (Last.fm serves its charts only to Pro key owners since 2026-12-01, and Pro is no commercial licence). It reads the registered artists that have upcoming concerts, and takes no tag.
**Migration**: "ListTop lists the artists with upcoming concerts, the country's first".

### Requirement: ListTop reports an unknown country and catalog failures

**Reason**: There is no external catalog to reject a country or to be unreachable; a country with no concert simply has no artist.
**Migration**: "ListTop reports a store failure".

## ADDED Requirements

### Requirement: ListTop lists the artists with upcoming concerts, the country's first

ListTop SHALL take a country, given as the English country name the fan app derives from the device's time zone (for example "Japan", "United States", "South Korea"), and a limit, and SHALL return the registered artists offered to fans (mbid_status Verified and activity_ended false) that perform in at least one upcoming concert: a concert visible to fans (a discovered concert, or a published concert of a public first-party series, so never a cancelled or draft one) whose date at its venue is today or later. It SHALL list first the artists with an upcoming concert at a venue in that country, ordered by their number of upcoming concerts in that country, most first; then, when fewer than the limit, the other artists with an upcoming concert anywhere, ordered by their number of upcoming concerts, most first. Artists with the same number keep a stable order. An artist is listed once. When the country is empty or is not a name ListTop recognizes, every artist is ordered by its upcoming concerts anywhere. ListTop SHALL return at most the limit, counted after leaving out the artists not offered to fans, so it returns the limit whenever that many offered artists have an upcoming concert; a limit of 0 means 50.

#### Scenario: Country with concerts

- **WHEN** ListTop is called with the country "Japan" and a limit of 3, artist A has 4 upcoming concerts in Japan, B has 2, C has 1 and D has 5 only in Korea
- **THEN** it returns A, B and C, in that order

#### Scenario: Country with too few artists

- **WHEN** ListTop is called with the country "Japan" and a limit of 3, and only A has an upcoming concert in Japan while D has 5 in Korea and E has 2 in Taiwan
- **THEN** it returns A, D and E, in that order

#### Scenario: Country not given

- **WHEN** ListTop is called with no country
- **THEN** the artists are ordered by their upcoming concerts anywhere

#### Scenario: Country name that is not an ISO short name

- **WHEN** ListTop is called with the country "South Korea", and artist D has an upcoming concert in Korea
- **THEN** D is listed among the artists of that country, first

#### Scenario: Artists not offered to fans

- **WHEN** ListTop is called with the country "Japan" and a limit of 2, A has 4 upcoming concerts in Japan but is Unverified, B has 3 and its activity has ended, and C and E have 2 and 1
- **THEN** it returns C and E, in that order

#### Scenario: Country not recognized

- **WHEN** ListTop is called with the country "Atlantis"
- **THEN** it returns the same artists as with no country

#### Scenario: Past and cancelled concerts

- **WHEN** an artist's only concerts in Japan took place yesterday or are cancelled
- **THEN** that artist is not counted for Japan

#### Scenario: Draft event

- **WHEN** an artist's only event in Japan is a draft of a first-party series
- **THEN** that artist is not counted for Japan

#### Scenario: No concert at all

- **WHEN** no artist has an upcoming concert
- **THEN** ListTop returns an empty list

### Requirement: ListTop reports a store failure

ListTop SHALL fail with Unavailable when the store cannot be reached.

#### Scenario: Store unreachable

- **WHEN** the store cannot be reached
- **THEN** ListTop fails with Unavailable
