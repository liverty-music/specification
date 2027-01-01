# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: ListTop returns offered artists with an upcoming concert`
- TO: `### Requirement: ListTop returns every artist with an upcoming concert`

## MODIFIED Requirements

### Requirement: ListTop returns every artist with an upcoming concert

ListTop SHALL return every registered artist that performs in at least one upcoming concert: a concert visible to fans (a discovered concert, or a published concert of a public first-party series, so never a cancelled or draft one) whose date at its venue is today or later. Which of them are offered to fans, and how many, is the caller's choice.

#### Scenario: Artists not offered to fans

- **WHEN** ListTop is called with the country "Japan", A has 4 upcoming concerts in Japan but is Unverified, B has 3 and its activity has ended, and C has 2
- **THEN** it returns A, B and C, each with its mbid_status and activity_ended

#### Scenario: Past and cancelled concerts

- **WHEN** an artist's only concerts in Japan took place yesterday or are cancelled
- **THEN** that artist is not counted for Japan

#### Scenario: Draft event

- **WHEN** an artist's only event in Japan is a draft of a first-party series
- **THEN** that artist is not counted for Japan

#### Scenario: No concert at all

- **WHEN** no artist has an upcoming concert
- **THEN** ListTop returns an empty list

### Requirement: ListTop lists the artists with upcoming concerts, the country's first

ListTop SHALL list first the artists with an upcoming concert at a venue in the given country, ordered by their number of upcoming concerts in that country, most first; then the other artists with an upcoming concert anywhere, ordered by their number of upcoming concerts, most first. Artists with the same number keep a stable order. An artist is listed once.

#### Scenario: Country with concerts

- **WHEN** ListTop is called with the country "Japan", artist A has 4 upcoming concerts in Japan, B has 2, C has 1 and D has 5 only in Korea
- **THEN** it returns A, B, C and D, in that order

#### Scenario: Country with too few artists

- **WHEN** ListTop is called with the country "Japan", and only A has an upcoming concert in Japan while D has 5 in Korea and E has 2 in Taiwan
- **THEN** it returns A, D and E, in that order

#### Scenario: Country name that is not an ISO short name

- **WHEN** ListTop is called with the country "South Korea", and artist D has an upcoming concert in Korea
- **THEN** D is listed among the artists of that country, first

### Requirement: ListTop takes the fan app's country name, which may be empty

ListTop SHALL take a country, given as the English country name the fan app derives from the device's time zone (for example "Japan", "United States", "South Korea"). When the country is empty or is not a name ListTop recognizes, every artist is ordered by its upcoming concerts anywhere.

#### Scenario: Country not given

- **WHEN** ListTop is called with no country
- **THEN** the artists are ordered by their upcoming concerts anywhere

#### Scenario: Country not recognized

- **WHEN** ListTop is called with the country "Atlantis"
- **THEN** it returns the same artists as with no country

## REMOVED Requirements

### Requirement: ListTop returns at most the limit of offered artists

**Reason**: Artist.ListTop returns every artist with an upcoming concert, so that one read answers calls of any limit.

**Migration**: ArtistUseCase.ListTop leaves out the artists not offered to fans and returns at most the limit (`components/usecase/artist/list-top`, "ListTop returns the artists with upcoming concerts that are offered to fans").
