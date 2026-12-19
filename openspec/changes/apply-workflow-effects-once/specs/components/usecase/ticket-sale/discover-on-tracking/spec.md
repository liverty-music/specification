# Spec Delta

## MODIFIED Requirements

### Requirement: A failure is retried without affecting the journey

When the concert cannot be read, or DiscoverForArtist fails for an artist, DiscoverOnTracking SHALL fail, so the announced status change is processed again; on the retry DiscoverForArtist does not search again a series whose search was already recorded. A search that fails with Unavailable or DeadlineExceeded SHALL fail with Internal and the text of that failure. The journey has already been stored and answered, and no failure here SHALL change it.

#### Scenario: Search fails
- **WHEN** the search for the tracked event's artist fails with Unavailable
- **THEN** DiscoverOnTracking fails with Internal and the text of the failure, the fan's journey stays Tracking, and the status change is not delivered again after a minute

#### Scenario: Concert cannot be read
- **WHEN** the tracked event's concert cannot be read because the database is unavailable
- **THEN** DiscoverOnTracking fails with Unavailable, so the status change is delivered again after a minute

#### Scenario: Retry after a recorded search
- **WHEN** a status change is processed again after the series' search was recorded
- **THEN** the series is not searched a second time
