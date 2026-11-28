## REMOVED Requirements

### Requirement: Refresh runs when an artist is newly registered
**Reason**: A newly registered artist is read from the catalog by ArtistUseCase.VerifyMBID, which checks its MBID against namesakes before adopting the catalog's name and activity status; running Refresh as well would read the same MBID twice.
**Migration**: The artist-created announcement runs ArtistUseCase.VerifyMBID (components/usecase/artist/verify-mbid). The daily run of Refresh stays, for Verified artists only (the MODIFIED requirement below).

## MODIFIED Requirements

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

