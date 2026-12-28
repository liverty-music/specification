## MODIFIED Requirements

### Requirement: VerifyMBID runs when an artist is registered and daily for unverified artists
When an artist is announced as created (Artist.Created), VerifyMBID SHALL run for it; a run that fails is tried again, or reported for an admin, as event-delivery "A delivery that fails for the moment is delivered again" says. An ambiguous result is not a failure and is not retried. Once a day at 05:00 Japan time, after the daily refresh of ArtistUseCase.Refresh, VerifyMBID SHALL run, one artist at a time, for every artist that Artist.ListByMBIDStatus returns as Unverified, oldest first; the run SHALL stop after 3 consecutive failed artists, and an artist that failed stays Unverified for the next day. When the run is asked to shut down while it verifies, it SHALL stop there and end without an error; the artists it did not reach stay Unverified for the next day.

#### Scenario: Artist announced
- **WHEN** an artist is announced as created with mbid_status Unverified
- **THEN** VerifyMBID runs for it

#### Scenario: Artist announced already verified
- **WHEN** an artist an admin registered with ArtistUseCase.Create, with mbid_status Verified, is announced as created
- **THEN** VerifyMBID runs for it and changes nothing

#### Scenario: Announcement retries exhausted
- **WHEN** VerifyMBID failed for an announced artist on every try
- **THEN** the artist stays Unverified and the next daily run verifies it

#### Scenario: Refresh slot first
- **WHEN** the daily run starts with artists in its refresh slot and Unverified artists
- **THEN** it refreshes the slot's artists before it verifies any Unverified artist

#### Scenario: Run stopped while verifying
- **WHEN** the daily run is asked to shut down while it verifies an Unverified artist
- **THEN** it stops, ends without an error, and that artist and the ones after it stay Unverified

#### Scenario: Consecutive failures in the daily run
- **WHEN** the catalog is unreachable for 3 Unverified artists in a row
- **THEN** the daily run stops verifying and those artists stay Unverified
