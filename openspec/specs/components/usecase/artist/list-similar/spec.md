# ArtistUseCase.ListSimilar

## Purpose

ArtistUseCase.ListSimilar returns artists musically similar to a given artist, up to a caller-chosen number. It reads the stored similar artists of the seed, so a fan never waits for the listening service. Each result is registered as an artist (Unverified when new), and only the artists offered to fans, Verified and with an activity that has not ended, are returned, so each can be followed.

```mermaid
sequenceDiagram
autonumber
participant UC as ArtistUseCase.ListSimilar
participant Artist
UC->>Artist: Get "the seed"
break unknown seed
  Note over UC: NotFound
end
UC->>Artist: ListSimilar "up to 50"
opt some are returned without an id
  UC->>Artist: ListByMBIDs "the ones without an id"
  opt some are not registered
    UC->>Artist: CountRegisteredSince "60 minutes ago"
    alt fewer than 1,500
      UC->>Artist: Create "the others, Unverified"
    else 1,500 or more
      Note over UC: register none, and tell an admin
    end
  end
end
Note over UC: return the Verified and active ones, up to the requested number
```

## Requirements

### Requirement: ListSimilar reports failures
ArtistUseCase.ListSimilar SHALL return the errors of Artist.Get, Artist.ListSimilar, Artist.ListByMBIDs and Artist.Create unchanged.

#### Scenario: Unknown seed artist
- **WHEN** no artist has the given id
- **THEN** ListSimilar fails with NotFound

#### Scenario: Seed without similar artists
- **WHEN** no similar artists are stored for the seed's mbid
- **THEN** ListSimilar returns an empty list

#### Scenario: Similar artists unavailable
- **WHEN** Artist.ListSimilar fails with Unavailable
- **THEN** ListSimilar fails with Unavailable

### Requirement: ListSimilar returns the stored similar artists as registered artists

ArtistUseCase.ListSimilar SHALL take an artist id and a limit from 0 to 50, get the seed artist with Artist.Get, read up to 50 similar artists with Artist.ListSimilar whatever the requested limit, and register those returned without an id as "ListSimilar registers only the similar artists returned unregistered" states. It SHALL keep the order of Artist.ListSimilar and list an artist once.

#### Scenario: Known and new similar artists

- **WHEN** the similar artists are a registered Verified artist and an unregistered one
- **THEN** ListSimilar registers only the unregistered one, Unverified, and returns only the registered Verified one

#### Scenario: Result under a replaced MBID

- **WHEN** a similar artist has MBID A and a registered Verified artist has listening_mbid A and mbid B
- **THEN** ListSimilar returns that artist and registers nothing

#### Scenario: No similar artists

- **WHEN** Artist.ListSimilar returns an empty list
- **THEN** ListSimilar returns an empty list and registers nothing

### Requirement: ListSimilar offers only verified, active artists
ArtistUseCase.ListSimilar SHALL leave out every similar artist that is not offered to fans (mbid_status other than Verified, or activity_ended true), then cut the result to the requested limit; a limit of 0 returns all that remain. The seed's own mbid_status and activity_ended SHALL NOT matter.

#### Scenario: Limit given
- **WHEN** ListSimilar is called with a limit of 10 and the third of 50 similar artists, all registered and Verified, has activity_ended true
- **THEN** 10 artists are returned: the first, the second, and the fourth to the eleventh

#### Scenario: Limit of zero
- **WHEN** ListSimilar is called with a limit of 0 and 42 of the similar artists are offered to fans
- **THEN** all 42 are returned

#### Scenario: Similar artist verified since the last call
- **WHEN** an artist that a call registered a minute ago is Verified now, and ListSimilar is called again for the same seed
- **THEN** the artist is returned

#### Scenario: Seed artist whose activity has ended
- **WHEN** ListSimilar is called for an artist whose own activity_ended is true
- **THEN** it returns that artist's similar artists as for any other artist

### Requirement: ListSimilar registers only the similar artists returned unregistered

For the similar artists Artist.ListSimilar returns without an id, and only for those, ArtistUseCase.ListSimilar SHALL find the registered ones with Artist.ListByMBIDs and register the rest with Artist.Create, with the result's MBID as both listening_mbid and mbid and mbid_status Unverified.

#### Scenario: Every similar artist registered

- **WHEN** Artist.ListSimilar returns registered artists only
- **THEN** ListSimilar calls neither Artist.ListByMBIDs nor Artist.Create

### Requirement: No similar artist is registered after 1,500 new ones in 60 minutes

When 1,500 or more Artists were registered in the last 60 minutes (Artist.CountRegisteredSince), ArtistUseCase.ListSimilar SHALL register none, return the registered ones as usual, and tell an admin. ArtistUseCase.Search has the same limit.

#### Scenario: Many new artists already

- **WHEN** 1,500 Artists were registered in the last 60 minutes and 5 of the 50 similar artists are not registered
- **THEN** ListSimilar returns the offered ones of the other 45, registers nothing, and an admin is told
