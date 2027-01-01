# ArtistUseCase.ListTop

## Purpose

ArtistUseCase.ListTop returns the registered artists with upcoming concerts, the most in the fan's country first, that are offered to fans: Verified and with an activity that has not ended, so each can be followed. It reads only Liverty Music's own store, registers nothing and ignores a genre tag.

## Requirements

### Requirement: ListTop returns the artists with upcoming concerts that are offered to fans

ArtistUseCase.ListTop SHALL take a country, a tag of at most 50 characters and a limit from 0 to 100, ignore the tag, and return, of the artists Artist.ListTop lists for the country and in that order, those offered to fans (mbid_status Verified and activity_ended false) when they were read, at most the limit, counted after leaving out the others. It SHALL register no artist and call no external service. A limit of 0 means 50.

#### Scenario: Fan in Japan

- **WHEN** ListTop is called with the country "Japan" and a limit of 50
- **THEN** it returns the artists Artist.ListTop lists for Japan that are offered to fans, in that order

#### Scenario: Artists not offered to fans

- **WHEN** ListTop is called for Japan with a limit of 2, and Artist.ListTop lists an Unverified artist, an artist whose activity has ended, C and E
- **THEN** it returns C and E, in that order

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

### Requirement: ListTop reads Artist.ListTop once in 30 seconds for a country

ArtistUseCase.ListTop SHALL answer from a read of Artist.ListTop sent less than 30 seconds before, shared by the calls of a country whatever their limit, and by calls made while it is under way. Names Artist.ListTop does not recognize count as no country. A failed read SHALL NOT be reused.

#### Scenario: Second call within 30 seconds

- **WHEN** ListTop is called for Japan, and again 29 seconds later
- **THEN** the second call returns the first call's artists without reading Artist.ListTop

#### Scenario: Another limit

- **WHEN** ListTop is called for Japan with a limit of 2, and then with a limit of 0
- **THEN** Artist.ListTop is read once, and the calls return the first 2 and the first 50 of its artists that are offered to fans

#### Scenario: Countries that are not recognized

- **WHEN** ListTop is called with no country, and then with the country "Atlantis"
- **THEN** both are answered from one read with no country

#### Scenario: Many calls at once

- **WHEN** 100 calls for Japan arrive while no read is at most 30 seconds old
- **THEN** Artist.ListTop is read once, and every call returns its artists

#### Scenario: The first caller's time ends

- **WHEN** the time of the call that started a read ends while another call waits for the same read
- **THEN** the first call fails with DeadlineExceeded and the other returns the artists read

#### Scenario: Failed read

- **WHEN** a read fails with Unavailable and ListTop is called again
- **THEN** Artist.ListTop is read again
