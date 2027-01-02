# ArtistUseCase.Search

## Purpose

ArtistUseCase.Search finds artists whose names match a fan's query in the music catalog's search and returns the registered ones offered to fans: Verified, with an activity that has not ended, so any result can be followed. A match not registered before is registered Unverified without reading the music catalog and is not returned; its announcement verifies its MBID, and a later search returns it. A result reused from an earlier search is filtered again with the artists' current status.

```mermaid
sequenceDiagram
autonumber
participant UC as ArtistUseCase.Search
participant Artist
break the same query was answered within the last 6 hours
  UC->>Artist: ListByMBIDs "the artists of the earlier result"
  Note over UC: return the ones offered in name search now
end
UC->>Artist: Search
UC->>Artist: FilterArtistsByMBID
break no match has an MBID
  Note over UC: NotFound
end
UC->>Artist: ListByMBIDs "their MBIDs"
opt some are not registered
  UC->>Artist: CountRegisteredSince "60 minutes ago"
  alt fewer than 1,500
    UC->>Artist: Create "the others, Unverified"
  else 1,500 or more
    Note over UC: register none, and tell an admin
  end
end
Note over UC: keep the result for 6 hours, unless new matches were left unregistered
Note over UC: return the ones offered in name search, in the order of the matches
```

## Requirements

### Requirement: Search returns the catalog's matches as registered artists
ArtistUseCase.Search SHALL return one registered artist per match in the catalog's order, listing an artist once when several matches resolve to it, and only the artists offered in name search (Verified with an activity that has not ended, or Ambiguous with recorded namesakes, among which the fan chooses), so a match registered by this call is not returned until it is decided.

#### Scenario: Two matches of one artist
- **WHEN** the catalog matches MBIDs A and B of one registered artist
- **THEN** Search returns that artist once

#### Scenario: Registered artist not yet verified
- **WHEN** the catalog matches a registered artist whose mbid_status is Unverified
- **THEN** Search does not return it and does not verify it

#### Scenario: Ended artist
- **WHEN** the catalog matches a registered Verified artist whose activity_ended is true
- **THEN** Search does not return it

#### Scenario: Ambiguous artist
- **WHEN** the catalog matches a registered artist whose mbid_status is Ambiguous and that has two mbid_candidates
- **THEN** Search returns it

### Requirement: Search registers the matches that are not registered yet
ArtistUseCase.Search SHALL look the query up with Artist.Search, reduce the matches with Artist.FilterArtistsByMBID, find the ones already registered with Artist.ListByMBIDs (under their mbid or listening_mbid), and register the rest with Artist.Create with the match's MBID as both its listening MBID and its MBID and mbid_status Unverified, without reading the music catalog: Artist.Create announces each new artist, and the announcement runs ArtistUseCase.VerifyMBID for it.

#### Scenario: Known and new matches
- **WHEN** the catalog matches a registered Verified artist and an unregistered artist, in that order
- **THEN** Search registers only the unregistered one, Unverified and without reading the catalog, and returns only the registered Verified artist

#### Scenario: Match without MBID
- **WHEN** the catalog matches an artist without an MBID
- **THEN** that match is neither registered nor returned

#### Scenario: No match with an MBID
- **WHEN** no catalog match has an MBID
- **THEN** Search fails with NotFound and registers nothing

#### Scenario: Match under a replaced MBID
- **WHEN** the catalog matches MBID A and a registered artist has listening_mbid A and mbid B
- **THEN** Search returns that artist and registers nothing

### Requirement: Search reuses a recent result
ArtistUseCase.Search SHALL return the earlier result, without consulting the catalog or registering anything, when the same query was answered within the last 6 hours.

#### Scenario: Repeated query
- **WHEN** Search is called twice with the same query 10 minutes apart
- **THEN** the second call returns the first call's result without a catalog lookup

#### Scenario: Result older than 6 hours
- **WHEN** Search is called with the same query more than 6 hours after the last such call
- **THEN** the catalog is consulted again

### Requirement: A reused result holds only the artists offered at the time of the call
The earlier result that ArtistUseCase.Search returns again SHALL include every registered artist its matches resolved to, also the ones it did not return because they were not offered in name search then (registered by that call or earlier), and SHALL leave out the artists not offered in name search at the time of this call: Search SHALL read the current mbid_status, activity_ended and mbid_candidates of the earlier result's artists with one Artist.ListByMBIDs call.

#### Scenario: Match registered by the earlier call and Verified since
- **WHEN** Search registered a new match Unverified 1 hour ago, and its announcement has made it Verified since
- **THEN** a second call with the same query returns it, without a catalog lookup

#### Scenario: Artist marked ended after the result was reused
- **WHEN** Search answered a query 1 hour ago, and an artist in that answer has had activity_ended true since then
- **THEN** a second call with the same query returns the earlier result without that artist and without a catalog lookup

### Requirement: Search reports failures
ArtistUseCase.Search SHALL return the errors of Artist.Search, Artist.ListByMBIDs, and Artist.Create unchanged, preserving each port's failure code rather than replacing it with Internal. 

#### Scenario: Catalog unavailable
- **WHEN** Artist.Search fails with Unavailable
- **THEN** Search fails with Unavailable

#### Scenario: Catalog rate-limited
- **WHEN** Artist.Search fails with ResourceExhausted
- **THEN** Search fails with ResourceExhausted

#### Scenario: Catalog request timed out
- **WHEN** Artist.Search fails with DeadlineExceeded
- **THEN** Search fails with DeadlineExceeded

### Requirement: Search registers a new match under its name
ArtistUseCase.Search SHALL register each new match with the match's name as its only known name. The music catalog's names are stored when ArtistUseCase.VerifyMBID verifies the registered artist.

#### Scenario: New match registered under its name
- **WHEN** Search registers a new match
- **THEN** the registered artist's only known name is the match's name

### Requirement: No artist is registered after 1,500 new ones in 60 minutes

When 1,500 or more Artists were registered in the last 60 minutes (Artist.CountRegisteredSince), ArtistUseCase.Search SHALL register no new match, return the registered matches as usual, not reuse this result for a later call, and tell an admin, because fans then cannot find artists that are new to the product. ArtistUseCase.ListSimilar has the same limit.

#### Scenario: Many new artists already

- **WHEN** 1,500 Artists were registered in the last 60 minutes and the catalog matches a registered Verified artist and an unregistered one
- **THEN** Search returns the registered one, registers nothing, and an admin is told

#### Scenario: Room again

- **WHEN** the same query is made 60 minutes later
- **THEN** the catalog is consulted and the unregistered match is registered
