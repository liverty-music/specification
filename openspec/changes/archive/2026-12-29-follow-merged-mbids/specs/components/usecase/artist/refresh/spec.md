## MODIFIED Requirements

### Requirement: Refresh runs daily over a 30-day rotation
Once a day at 05:00 Japan time, Refresh SHALL run, one artist at a time, for the artists returned by Artist.ListRefreshDue with a slot count of 30 and the slot equal to the number of whole days from 1970-01-01 to the run's date in Japan time, modulo 30, whose mbid_status is Verified. The run SHALL stop after 3 consecutive failed artists and SHALL stop when it is asked to shut down; a failed artist does not stop the run otherwise.

#### Scenario: Run picks today's slot
- **WHEN** the run starts on 2026-11-10 in Japan time, 20,767 days after 1970-01-01
- **THEN** it refreshes the Verified artists in slot 7 of 30, and those of other slots whose MBID the catalog merged

#### Scenario: Every artist within 30 days
- **WHEN** the run succeeds on 30 consecutive days
- **THEN** every artist registered before the first of those runs and Verified throughout has been refreshed at least once

#### Scenario: Consecutive failures
- **WHEN** the catalog is unreachable for 3 artists in a row
- **THEN** the run stops and those artists keep their current name and activity_ended

#### Scenario: Unverified artist in the slot
- **WHEN** today's slot holds an artist whose mbid_status is Unverified or Ambiguous
- **THEN** the run does not read it, and its name stays the one it was registered or chosen under

## ADDED Requirements

### Requirement: Refresh skips an artist whose MBID is not verified
The daily run SHALL skip an artist whose mbid_status is Unverified or Ambiguous, also when the catalog merged its MBID. That MBID may name a namesake, whose name would replace the one the artist's namesakes are looked up by (ArtistUseCase.VerifyMBID, or an admin on the Artist MBIDs screen), and the artist is not offered to fans.

#### Scenario: Ambiguous artist with a merged MBID
- **WHEN** the catalog merged the mbid of an Ambiguous artist and the daily run starts
- **THEN** the run does not read the artist, and its mbid and name stay

### Requirement: Refresh reads a failed artist again
An artist whose refresh failed SHALL be read again on the next run for which Artist.ListRefreshDue returns it: its slot's next day, 30 days later, or, while the catalog has merged its MBID, the next day.

#### Scenario: Failed artist
- **WHEN** the refresh of an artist whose MBID is not merged fails in the run for its slot
- **THEN** the runs of the next 29 days do not read it, and the run 30 days later does

#### Scenario: Failed artist with a merged MBID
- **WHEN** the refresh of an artist whose MBID the catalog merged fails
- **THEN** the next day's run reads it again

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
