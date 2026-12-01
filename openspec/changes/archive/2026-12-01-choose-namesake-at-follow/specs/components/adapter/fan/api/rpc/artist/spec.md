## ADDED Requirements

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
