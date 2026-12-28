## MODIFIED Requirements

### Requirement: SyncArtistImage runs when an artist is newly registered
When an artist-created announcement is made, SyncArtistImage SHALL run for the announced artist id and MBID. A run that fails for the announced artist is tried again, or reported for an admin, as event-delivery "A delivery that fails for the moment is delivered again" says.

#### Scenario: Artist announced
- **WHEN** an artist-created announcement is made for an artist
- **THEN** SyncArtistImage runs for that artist

#### Scenario: Run fails
- **WHEN** Artist.ResolveImages fails with Unavailable for an announced artist
- **THEN** the run is tried again and records the images once the catalog answers

#### Scenario: Run fails for another reason
- **WHEN** SyncArtistImage fails for an announced artist with an error that is neither Unavailable nor DeadlineExceeded
- **THEN** it is not tried again, and it is reported for an admin
