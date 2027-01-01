# ArtistUseCase.ListTop

## Purpose

ArtistUseCase.ListTop returns the registered artists with upcoming concerts, the most in the fan's country first, that are offered to fans: Verified and with an activity that has not ended, so each can be followed. It reads only Liverty Music's own store, registers nothing and ignores a genre tag.

## Requirements

### Requirement: ListTop returns the artists with upcoming concerts that are offered to fans

ArtistUseCase.ListTop SHALL take a country, a tag of at most 50 characters and a limit from 0 to 100, ignore the tag, and return the artists Artist.ListTop lists for the country and the limit, in that order: the artists offered to fans at the time of the call (mbid_status Verified and activity_ended false). It SHALL register no artist and call no external service. A limit of 0 means 50.

#### Scenario: Fan in Japan

- **WHEN** ListTop is called with the country "Japan" and a limit of 50
- **THEN** it returns the artists Artist.ListTop lists for Japan that are offered to fans, in that order

#### Scenario: Tag given

- **WHEN** ListTop is called with the country "Japan" and the tag "rock"
- **THEN** it returns the same artists as with no tag

#### Scenario: New concert found

- **WHEN** a Verified artist's first upcoming concert in Japan is found, and ListTop for Japan is called a minute later
- **THEN** that artist is among the artists returned

### Requirement: ListTop passes on store failures

ArtistUseCase.ListTop SHALL return the errors of Artist.ListTop unchanged.

#### Scenario: Store unreachable

- **WHEN** Artist.ListTop fails with Unavailable
- **THEN** ListTop fails with Unavailable
