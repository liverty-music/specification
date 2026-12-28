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
ArtistUseCase.Refresh SHALL take an artist id, MBID and the artist's current name and look the MBID up with Artist.GetArtist. When the catalog's name is not empty and differs from the current name, it SHALL set it with Artist.UpdateName; when the catalog's name is empty or equal to the current name, the name SHALL not change. It SHALL then set the artist's activity_ended to the returned activity status with Artist.UpdateActivityEnded. When Artist.GetArtist fails with NotFound (the catalog has no artist for the MBID), Refresh SHALL change nothing and succeed.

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
Once a day at 05:00 Japan time, Refresh SHALL run, one artist at a time, for the artists returned by Artist.ListRefreshDue with a slot count of 30 and the slot equal to the number of whole days from 1970-01-01 to the run's date in Japan time, modulo 30, whose mbid_status is Verified. An artist whose mbid_status is Unverified or Ambiguous SHALL be skipped: its MBID may name a namesake, whose name would replace the one its namesakes are looked up by (VerifyMBID, or an admin on the Artist MBIDs screen), and it is not offered to fans. The run SHALL stop after 3 consecutive failed artists and SHALL stop when it is asked to shut down; a failed artist does not stop the run otherwise, and it is read again on its slot's next day, 30 days later.

#### Scenario: Run picks today's slot
- **WHEN** the run starts on 2026-11-10 in Japan time, 20,767 days after 1970-01-01
- **THEN** it refreshes the Verified artists in slot 7 of 30

#### Scenario: Every artist within 30 days
- **WHEN** the run succeeds on 30 consecutive days
- **THEN** every artist registered before the first of those runs and Verified throughout has been refreshed once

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
