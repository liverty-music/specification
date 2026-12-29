# Discover Artists

## Purpose

A fan finds artists to follow by searching by name, browsing the artists with upcoming concerts near them or exploring artists similar to one they know; every artist found is a registered artist whose MBID was checked against its namesakes in the music catalog, that shows the catalog's canonical name and soon its community images, and discovery offers verified artists whose activity has not ended. An artist whose name several well-known artists share is Ambiguous: search returns it, and the fan who follows it chooses which namesake they mean. An admin can still correct an artist's MBID on the admin console.

```mermaid
eventmodeling
tf 01 ui Fan_Discovery
tf 02 cmd ArtistUseCase_Search
tf 03 rmo CatalogArtistUseCase_ListByArtist
tf 04 cmd ArtistUseCase_ChooseNamesake
rf 05 cmd ArtistUseCase_ListTop ->> 01
rf 06 cmd ArtistUseCase_ListSimilar ->> 01
rf 07 ui Admin_Organizers
tf 08 cmd ArtistUseCase_Create
rf 09 evt Artist_Created ->> 02 ->> 04 ->> 06 ->> 08
tf 10 cmd ArtistUseCase_VerifyMBID
rf 11 cmd ArtistImageSyncUseCase_SyncArtistImage ->> 09
rf 12 pcr Schedule_DailyArtistRefresh
tf 13 cmd ArtistUseCase_VerifyMBID
tf 14 cmd ArtistUseCase_Refresh
rf 15 pcr Schedule_DailyArtistImageSync
tf 16 cmd ArtistImageSyncUseCase_SyncArtistImage
rf 17 ui Admin_ArtistMbids
tf 18 rmo ArtistUseCase_ListByMBIDStatus
tf 19 rmo CatalogArtistUseCase_ListByArtist
tf 20 cmd ArtistUseCase_CorrectMBID
rf 21 pcr Schedule_DailySimilarArtistImport
tf 22 cmd ArtistUseCase_ImportSimilar
```

## Requirements

### Requirement: Artist images are kept current
An artist's images SHALL be checked again by the daily image run once its last check is more than 7 days old, while at least one fan follows the artist. An artist that nobody follows SHALL keep the images of its last check. An artist registered through ArtistUseCase.Create is announced by Artist.Create like any other registered artist, so its first image check follows that announcement.

#### Scenario: Stale images
- **WHEN** a followed artist's images were last checked 8 days ago
- **THEN** the next daily image run checks them again and records the result

#### Scenario: Artist nobody follows
- **WHEN** an artist found by a search had its images checked when it was registered, more than 7 days ago, and nobody follows it
- **THEN** the daily image run does not check its images again

#### Scenario: Artist followed later
- **WHEN** a fan follows an artist whose images were last checked 30 days ago
- **THEN** the next daily image run checks them again and records the result

#### Scenario: Artist registered directly
- **WHEN** an artist is registered through ArtistUseCase.Create
- **THEN** its images are first checked once its announcement is handled

### Requirement: A discovered artist is registered and enriched by search and similar artists
When ArtistUseCase.Search or ArtistUseCase.ListSimilar finds an artist that was not registered before, the artist SHALL be registered at once and announced as created. Each of them SHALL register it Unverified, so neither returns it on the call that registers it. ArtistUseCase.ListTop lists only registered artists and registers none.

#### Scenario: Already registered artist
- **WHEN** the similar-artist list names an artist that is already registered
- **THEN** the registered artist is returned when it is offered to fans, and no announcement is made for it

#### Scenario: Artist first found among similar artists
- **WHEN** the similar-artist list names an artist that was not registered before
- **THEN** it is registered Unverified and not returned, and once its announcement is handled and it is Verified, the next ListSimilar call for the same seed returns it

### Requirement: The created announcement verifies the artist and fetches its images
The announcement of an artist that ArtistUseCase.Search or ArtistUseCase.ListSimilar registers as created SHALL run ArtistUseCase.VerifyMBID and ArtistImageSyncUseCase.SyncArtistImage for it, so that the artist then carries a verified MBID, the catalog's canonical name, whether its activity has ended, and its images.

#### Scenario: Newly discovered artist
- **WHEN** a fan searches for a name and a result with no namesake in the catalog was not registered before
- **THEN** the result is registered Unverified and not returned; after the announcement is handled it is Verified with the catalog's canonical name and activity status and has its images, and the next search for the name returns it

### Requirement: Discovery offers verified artists whose activity has not ended, and lets a fan choose among their namesakes
ArtistUseCase.ListTop and ArtistUseCase.ListSimilar SHALL return only artists whose mbid_status is Verified and whose activity_ended is false, and ArtistUseCase.Search SHALL return those and also the Ambiguous artists with recorded namesakes, so every artist a fan follows is one concert search looks for and whose MBID was checked against its namesakes. A hiatus is not an ended activity: an artist on hiatus is still offered. "Following an Ambiguous artist lets the fan choose among its namesakes" states how a fan chooses.

#### Scenario: Dissolved group with upcoming concerts
- **WHEN** a dissolved group whose activity_ended is true still has an upcoming concert in Japan
- **THEN** the artists returned by ArtistUseCase.ListTop for Japan do not include it

#### Scenario: Name search for a dissolved group
- **WHEN** a fan searches for the name of a group whose activity_ended is true
- **THEN** ArtistUseCase.Search does not return the group

#### Scenario: Ended artist found for the first time
- **WHEN** ArtistUseCase.Search finds an artist not registered before whose activity the catalog marks as ended
- **THEN** that call does not return it, and after its announcement is handled it is Verified with activity_ended true and still not returned

### Requirement: Following an Ambiguous artist lets the fan choose among its namesakes
Following an Ambiguous artist SHALL let the fan choose among its well-known namesakes (ArtistUseCase.ChooseNamesake), and the chosen artist is followed. The admin console's Artist MBIDs screen still lists the Ambiguous artists, so an admin can set an MBID the namesakes do not include with ArtistUseCase.CorrectMBID.

#### Scenario: Artist whose MBID is ambiguous
- **WHEN** a fan searches for a name that two well-known catalog artists share, and the result was not registered before
- **THEN** the search does not return it; after its announcement is handled it is Ambiguous with both namesakes recorded, no error is logged, the next search returns it, and following it lets the fan choose one of the two, which is followed

#### Scenario: Admin resolves an ambiguous artist
- **WHEN** an admin chooses one of an Ambiguous artist's namesakes on the Artist MBIDs screen
- **THEN** the artist is Verified with that MBID and the next search for its name returns it

### Requirement: An artist's activity status is kept in line with the music catalog
ArtistUseCase.VerifyMBID SHALL read an artist's activity status when the artist is registered, and ArtistUseCase.Refresh SHALL read it again at least once every 30 days, whether or not anyone follows it, to keep activity_ended in line with the music catalog.

#### Scenario: Group dissolves after it was registered
- **WHEN** a registered group that nobody follows is marked as dissolved in the catalog
- **THEN** within 30 days a daily run sets its activity_ended to true, and ArtistUseCase.Search, ArtistUseCase.ListTop and ArtistUseCase.ListSimilar leave it out from then on

### Requirement: Similar artists do not wait for another service
ArtistUseCase.ListSimilar SHALL answer from what ArtistUseCase.ImportSimilar stored, so a fan who opens Discovery or follows an artist there never waits for the listening service, and sees similar artists also while that service is down.

#### Scenario: Listening service down
- **WHEN** the listening service cannot be reached and a fan who follows 5 artists opens Discovery
- **THEN** the similar artists of all 5 are shown

#### Scenario: Artist few people listen to
- **WHEN** a fan follows an artist that has no similar artists stored
- **THEN** Discovery fills the field from ArtistUseCase.ListTop

### Requirement: A followed artist stays one artist when its MBID is merged
When the music catalog merges the MBID of a Verified Artist into another MBID that no other registered Artist has, the next daily run of ArtistUseCase.Refresh SHALL give the Artist the other MBID, so that ArtistUseCase.Search and ArtistUseCase.ListSimilar find the Artist its fans follow and register no second one.

#### Scenario: Followed artist merged in the catalog
- **WHEN** a fan follows an artist with MBID A, a new dump of the catalog merges A into B, and the daily refresh has run
- **THEN** a search for the artist's name returns the artist the fan follows, with the same id, and no other artist is registered for B

#### Scenario: Merged artist among similar artists
- **WHEN** a registered artist's MBID A was merged into B, the daily refresh has run, and a similar-artist list names B
- **THEN** ArtistUseCase.ListSimilar returns the registered artist and registers none for B
