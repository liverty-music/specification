# Artist RPC

## Purpose

The fan-facing artist service boundary: which artist calls need a signed-in caller, and which requests the boundary rejects before ArtistUseCase runs.

## Requirements

### Requirement: Browsing artists needs no sign-in; listing needs it

ListTop, ListSimilar and Search SHALL be callable without sign-in. List SHALL require a signed-in caller and SHALL fail with Unauthenticated, before any usecase runs, when the caller is not signed in. None of these calls acts for a particular fan, so no account is looked up.

#### Scenario: Guest searches

- **WHEN** a caller who is not signed in calls Search
- **THEN** ArtistUseCase.Search runs and its result is returned

#### Scenario: Guest lists artists

- **WHEN** a caller who is not signed in calls List
- **THEN** the call fails with Unauthenticated and no usecase runs

### Requirement: Fan artist requests are validated at the boundary
The boundary SHALL fail with InvalidArgument, before any usecase runs, when:
- Search has an empty query;
- ListSimilar has no artist id, an artist id that is not a UUID, or a limit outside 0 to 50;
- ListTop has a tag longer than 50 characters or a limit outside 0 to 100.

#### Scenario: Empty search query
- **WHEN** Search is called with an empty query
- **THEN** it fails with InvalidArgument and no catalog lookup is made

#### Scenario: Limit too large
- **WHEN** ListTop is called with a limit of 101
- **THEN** it fails with InvalidArgument

#### Scenario: Similar-artist limit too large
- **WHEN** ListSimilar is called with a limit of 51
- **THEN** it fails with InvalidArgument and no usecase runs

### Requirement: ChooseNamesake returns the artist of a fan's chosen namesake
ArtistService.ChooseNamesake SHALL be callable without sign-in, as discovery is, and SHALL fail with InvalidArgument, before any usecase runs, when the artist id or the MBID is missing or not a UUID. It SHALL run ArtistUseCase.ChooseNamesake and return the Artist it returns; errors from the usecase SHALL be returned unchanged.

#### Scenario: Guest chooses a namesake
- **WHEN** a caller who is not signed in calls ChooseNamesake with an Ambiguous artist's id and one of its recorded MBIDs
- **THEN** ArtistUseCase.ChooseNamesake runs and the chosen artist is returned

#### Scenario: Malformed MBID
- **WHEN** ChooseNamesake is called with an MBID of 10 characters
- **THEN** it fails with InvalidArgument and no usecase runs

### Requirement: An artist carries its MBID status
Every Artist the fan API returns (in search results, charts, similar artists and a fan's followed artists) SHALL carry its mbid_status, so the fan app knows when following it, or a follow of it, needs a choice among namesakes.

#### Scenario: Ambiguous search result
- **WHEN** Search returns an artist whose mbid_status is Ambiguous
- **THEN** the returned Artist carries mbid_status Ambiguous

### Requirement: An artist carries its hero
Every Artist the fan API returns (in search results, charts, similar artists, a fan's followed artists and the artist of a concert) SHALL carry its hero when the artist has one: one entry for each image of the hero, narrowest first, each with the address the image is served at and its offered width (640, 960, 1280 or 1920 px; the pixel width of a copy made from a narrower original is lower).

#### Scenario: Artist with a hero
- **WHEN** the fan API returns an artist whose hero has images 640, 960, 1280 and 1920 px wide
- **THEN** the returned Artist carries four hero entries in that order, each with its address and width

#### Scenario: Hero without catalog images
- **WHEN** the fan API returns an artist that has a hero but whose cached fanart has no images
- **THEN** the returned Artist carries a fanart holding only the hero

### Requirement: An artist without a hero carries none
An artist without a hero SHALL carry none, and the fan API SHALL NOT then offer the image catalog's own address of a background image as a replacement for the hero.

#### Scenario: Artist without a hero
- **WHEN** the fan API returns an artist that has a background image but no hero yet
- **THEN** the returned Artist carries no hero
