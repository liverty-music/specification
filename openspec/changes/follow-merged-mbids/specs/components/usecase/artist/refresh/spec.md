## ADDED Requirements

### Requirement: Refresh follows a merged MBID
When Artist.GetArtist returns another MBID than the one ArtistUseCase.Refresh looked up, the catalog merged the artist's MBID into it. Refresh SHALL then, after storing the name, the known names and the activity status, give the artist the returned MBID with Artist.UpdateMergedMBID, so that a refresh that fails before it is repeated on the next day's run. It SHALL fail with the error of Artist.UpdateMergedMBID, other than AlreadyExists.

#### Scenario: MBID merged
- **WHEN** Refresh looks up MBID A and Artist.GetArtist returns the artist of B
- **THEN** the artist has mbid B and the name, known names and activity status of B

#### Scenario: MBID not merged
- **WHEN** Artist.GetArtist returns the MBID that was looked up
- **THEN** Refresh does not call Artist.UpdateMergedMBID

#### Scenario: Write before it fails
- **WHEN** Artist.GetArtist returns another MBID and Artist.UpdateActivityEnded fails with Unavailable
- **THEN** Refresh fails with Unavailable and the artist keeps its mbid

#### Scenario: Merged artist outside the day's slot
- **WHEN** the catalog merged the mbid of a Verified artist in slot 3 and the day's run is for slot 7
- **THEN** the run refreshes that artist and its mbid is the one the catalog merged it into

### Requirement: Refresh leaves two registered artists apart
When Artist.UpdateMergedMBID fails with AlreadyExists, another registered artist has the MBID the catalog merged this one into. ArtistUseCase.Refresh SHALL keep the artist's mbid, log a warning that carries the artist id and both MBIDs, and succeed, so that it does not count as a failed artist of the run.

#### Scenario: Survivor already registered
- **WHEN** the catalog merged MBID A into B, two artists are registered with A and with B, and the artist with A is refreshed
- **THEN** Refresh succeeds, a warning names the artist and the MBIDs A and B, and both artists keep their mbid and followers
