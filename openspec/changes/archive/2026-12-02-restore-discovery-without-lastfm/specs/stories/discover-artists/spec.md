## REMOVED Requirements

### Requirement: A discovered artist is registered and enriched

**Reason**: ArtistUseCase.ListTop no longer registers artists (it lists registered artists with upcoming concerts), so the scenario "Artist first found in a chart" no longer holds.
**Migration**: "A discovered artist is registered and enriched by search and similar artists".

### Requirement: Discovery offers verified artists whose activity has not ended, and lets a fan choose among ambiguous namesakes

**Reason**: ListTop no longer reads a chart, so the scenario "Dissolved group in the chart" is replaced by "Dissolved group with upcoming concerts".
**Migration**: "Discovery offers verified artists whose activity has not ended, and lets a fan choose among their namesakes".

## ADDED Requirements

### Requirement: A discovered artist is registered and enriched by search and similar artists
When ArtistUseCase.Search or ArtistUseCase.ListSimilar finds an artist that was not registered before, the artist SHALL be registered at once and announced as created. Each of them SHALL register it Unverified, so neither returns it on the call that registers it. The announcement SHALL run ArtistUseCase.VerifyMBID and ArtistImageSyncUseCase.SyncArtistImage for it, so that the artist then carries a verified MBID, the catalog's canonical name, whether its activity has ended, and its images. ArtistUseCase.ListTop lists only registered artists and registers none.

#### Scenario: Newly discovered artist
- **WHEN** a fan searches for a name and a result with no namesake in the catalog was not registered before
- **THEN** the result is registered Unverified and not returned; after the announcement is handled it is Verified with the catalog's canonical name and activity status and has its images, and the next search for the name returns it

#### Scenario: Already registered artist
- **WHEN** the similar-artist list names an artist that is already registered
- **THEN** the registered artist is returned when it is offered to fans, and no announcement is made for it

#### Scenario: Artist first found among similar artists
- **WHEN** the similar-artist list names an artist that was not registered before
- **THEN** it is registered Unverified and not returned, and once its announcement is handled and it is Verified, the next ListSimilar call for the same seed made more than 6 hours later returns it

### Requirement: Discovery offers verified artists whose activity has not ended, and lets a fan choose among their namesakes
ArtistUseCase.ListTop and ArtistUseCase.ListSimilar SHALL return only artists whose mbid_status is Verified and whose activity_ended is false, and ArtistUseCase.Search SHALL return those and also the Ambiguous artists with recorded namesakes, so every artist a fan follows is one concert search looks for and whose MBID was checked against its namesakes. Following an Ambiguous artist SHALL let the fan choose among its well-known namesakes (ArtistUseCase.ChooseNamesake), and the chosen artist is followed. The admin console's Artist MBIDs screen still lists the Ambiguous artists, so an admin can set an MBID the namesakes do not include with ArtistUseCase.CorrectMBID. ArtistUseCase.VerifyMBID SHALL read an artist's activity status when the artist is registered, and ArtistUseCase.Refresh SHALL read it again at least once every 30 days, whether or not anyone follows it, to keep activity_ended in line with the music catalog. A hiatus is not an ended activity: an artist on hiatus is still offered.

#### Scenario: Dissolved group with upcoming concerts
- **WHEN** a dissolved group whose activity_ended is true still has an upcoming concert in Japan
- **THEN** the artists returned by ArtistUseCase.ListTop for Japan do not include it

#### Scenario: Name search for a dissolved group
- **WHEN** a fan searches for the name of a group whose activity_ended is true
- **THEN** ArtistUseCase.Search does not return the group

#### Scenario: Group dissolves after it was registered
- **WHEN** a registered group that nobody follows is marked as dissolved in the catalog
- **THEN** within 30 days a daily run sets its activity_ended to true, and ArtistUseCase.Search, ArtistUseCase.ListTop and ArtistUseCase.ListSimilar leave it out from then on

#### Scenario: Ended artist found for the first time
- **WHEN** ArtistUseCase.Search finds an artist not registered before whose activity the catalog marks as ended
- **THEN** that call does not return it, and after its announcement is handled it is Verified with activity_ended true and still not returned

#### Scenario: Artist whose MBID is ambiguous
- **WHEN** a fan searches for a name that two well-known catalog artists share, and the result was not registered before
- **THEN** the search does not return it; after its announcement is handled it is Ambiguous with both namesakes recorded, no error is logged, the next search returns it, and following it lets the fan choose one of the two, which is followed

#### Scenario: Admin resolves an ambiguous artist
- **WHEN** an admin chooses one of an Ambiguous artist's namesakes on the Artist MBIDs screen
- **THEN** the artist is Verified with that MBID and the next search for its name returns it
