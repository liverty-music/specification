# components/usecase/artist/refresh Specification

## Purpose
ArtistUseCase.Refresh reads an artist again from the music catalog and keeps the catalog's canonical name, the names the artist is found by (its known names), whether the artist's activity has ended and, when the catalog merged the artist's MBID into another, that MBID (Artist.UpdateMergedMBID), so every artist shows the catalog's name, charts and similar artists stop suggesting artists whose activity has ended, and the same performer is not registered twice. It runs daily for the Verified artists among one thirtieth of all artists and among those whose MBID the catalog merged; an artist whose MBID is not Verified keeps its name until its MBID is checked or corrected, and a newly registered artist is read by ArtistUseCase.VerifyMBID instead.

```mermaid
sequenceDiagram
autonumber
participant UC as ArtistUseCase.Refresh
participant Artist
Note over UC: daily at 05:00 Japan time, one artist at a time
UC->>Artist: ListRefreshDue "30 slots, today's slot"
loop each Verified artist returned
  UC->>Artist: GetArtist "the artist's MBID"
  break the catalog does not know the MBID
    Note over UC: change nothing
  end
  opt the catalog's name differs from the current name
    UC->>Artist: UpdateName "the MBID it looked up"
  end
  UC->>Artist: UpdateKnownNames "the catalog's names and the artist's name,<br/>also when the name did not change"
  UC->>Artist: UpdateActivityEnded "the activity status the catalog returned"
  opt the catalog returned another MBID, having merged the artist's into it
    UC->>Artist: UpdateMergedMBID "the MBID it looked up and the returned one"
    opt another registered artist has the returned MBID
      Note over UC: keep the MBID and log a warning
    end
  end
end
Note over UC: stop after 3 consecutive failed artists
```

## Requirements

### Requirement: Refresh adopts the catalog's name and activity status
ArtistUseCase.Refresh SHALL take an artist id, MBID and the artist's current name and look the MBID up with Artist.GetArtist. When the catalog's name is not empty and differs from the current name, it SHALL set it with Artist.UpdateName; when the catalog's name is empty or equal to the current name, the name SHALL not change. It SHALL then set the artist's activity_ended to the returned activity status with Artist.UpdateActivityEnded.

#### Scenario: Catalog name differs
- **WHEN** the current name is "the band" and the catalog's name is "The Band"
- **THEN** the artist's name becomes "The Band"

#### Scenario: Catalog name equal
- **WHEN** the catalog's name equals the current name
- **THEN** the name is not updated

#### Scenario: Catalog name empty
- **WHEN** the catalog returns an empty name
- **THEN** the name is not updated and Refresh does not fail

#### Scenario: Catalog marks the activity as ended
- **WHEN** the artist's activity_ended is false and Artist.GetArtist returns activity ended true
- **THEN** the artist's activity_ended becomes true

#### Scenario: Catalog no longer marks the activity as ended
- **WHEN** the artist's activity_ended is true and Artist.GetArtist returns activity ended false
- **THEN** the artist's activity_ended becomes false

### Requirement: Refresh changes nothing for an MBID the catalog does not know
When Artist.GetArtist fails with NotFound (the catalog has no artist for the MBID), ArtistUseCase.Refresh SHALL change nothing and succeed.

#### Scenario: MBID unknown to the catalog
- **WHEN** Artist.GetArtist fails with NotFound
- **THEN** Refresh succeeds and neither the name nor activity_ended changes

### Requirement: Refresh reports failures
ArtistUseCase.Refresh SHALL fail with the error of Artist.GetArtist, other than NotFound, without changing the name or activity_ended, and SHALL fail with the error of Artist.UpdateName or Artist.UpdateActivityEnded.

#### Scenario: Catalog unavailable
- **WHEN** Artist.GetArtist fails with Unavailable
- **THEN** Refresh fails with Unavailable and the name and activity_ended are unchanged

#### Scenario: Artist gone
- **WHEN** Artist.UpdateActivityEnded fails with NotFound
- **THEN** Refresh fails with NotFound

#### Scenario: Name update fails
- **WHEN** the catalog's name differs and Artist.UpdateName fails with NotFound
- **THEN** Refresh fails with NotFound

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

### Requirement: Refresh keeps the known names
When Artist.GetArtist returns the artist, ArtistUseCase.Refresh SHALL, after adopting the name, set the artist's known names with Artist.UpdateKnownNames, naming the MBID it looked up, to the returned known names and the artist's name, also when the name did not change. It SHALL fail with the error of Artist.UpdateKnownNames. When Artist.GetArtist fails, the known names SHALL not change.

#### Scenario: Alias added in the catalog
- **WHEN** the catalog's name equals the current name and the catalog now lists a new alias
- **THEN** the artist is found by the new alias

#### Scenario: Catalog unavailable
- **WHEN** Artist.GetArtist fails with Unavailable
- **THEN** the known names are unchanged

#### Scenario: Names cannot be stored
- **WHEN** Artist.UpdateKnownNames fails with NotFound
- **THEN** Refresh fails with NotFound

### Requirement: Refresh writes only to the MBID it read
ArtistUseCase.Refresh SHALL give Artist.UpdateName and Artist.UpdateActivityEnded the MBID it looked up, so a refresh that read an MBID replaced in the meantime changes nothing.

#### Scenario: MBID corrected during a refresh
- **WHEN** an admin corrects an artist's MBID after Refresh read the earlier MBID from the catalog and before Refresh writes
- **THEN** the artist keeps the corrected name and activity status, and Refresh succeeds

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
