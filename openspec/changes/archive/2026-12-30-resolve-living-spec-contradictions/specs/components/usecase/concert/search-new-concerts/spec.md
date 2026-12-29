## MODIFIED Requirements

### Requirement: The background search records how it ended

The background search SHALL set the status when it ends, unless a failed check read or a replaced search ends it:
- **failed** when Concert.Search, or a read an attempt makes after its check and before that call, fails with an error other than Unavailable or DeadlineExceeded; when CreateFromDiscovered cannot be started; or when no further attempt may call Concert.Search within 20 hours of the search time because it keeps failing with those or was not called;
- **completed** otherwise.

#### Scenario: External search fails
- **WHEN** Concert.Search fails with a permanent error
- **THEN** the ConcertSearch is failed and no further attempt starts

#### Scenario: Service busy for a whole day
- **WHEN** Concert.Search still fails with Unavailable on the last attempt it may make within 20 hours of the search time
- **THEN** the ConcertSearch is failed and no further attempt starts

### Requirement: A failed check read is tried again or fails the background search

An attempt's check reads the ConcertSearch, the Artist and whether an active Organizer represents it. When one of these reads fails, other than because there is no ConcertSearch, the attempt SHALL NOT call Concert.Search. The check SHALL be tried again when the failure is Unavailable or DeadlineExceeded; any other failure SHALL fail the background search itself, leaving the ConcertSearch unchanged, for an admin to resolve.

#### Scenario: Artist read fails for good
- **WHEN** an attempt's read of the Artist fails with Internal
- **THEN** the background search fails and the ConcertSearch is unchanged

#### Scenario: Representation check fails for good
- **WHEN** an attempt's representation check fails with Internal
- **THEN** the attempt does not call Concert.Search, the background search fails and the ConcertSearch is unchanged
