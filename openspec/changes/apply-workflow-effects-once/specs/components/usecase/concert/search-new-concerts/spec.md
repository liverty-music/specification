# Spec Delta

## MODIFIED Requirements

### Requirement: Organizer-managed artists are not searched

SearchNewConcerts SHALL return no concerts, and SHALL perform no external search, when the Artist is represented by an active Organizer. When that check itself fails, no external search SHALL be made: a failure with Unavailable or DeadlineExceeded is tried again, and any other ends SearchNewConcerts with it. When the Artist is no longer represented, it SHALL be searched again.

#### Scenario: Represented artist
- **WHEN** the Artist is represented by an active Organizer
- **THEN** no external search is performed and no concerts are returned

#### Scenario: Representation check unavailable
- **WHEN** the representation check fails
- **THEN** no external search is performed until the check answers

### Requirement: The search is recorded

Before starting the background search, SearchNewConcerts SHALL restart the Artist's ConcertSearch as pending (ConcertSearch.Upsert), and SHALL fail without searching when that cannot be recorded. The background search SHALL set the status when it ends:
- **failed** when Concert.Search, or a read an attempt makes between the check and that call, fails with an error other than Unavailable or DeadlineExceeded; when CreateFromDiscovered cannot be started; or when no further attempt may call Concert.Search within 20 hours of the search time because it is still failing with Unavailable or DeadlineExceeded or has not been called yet;
- **completed** otherwise.

A read between the check and that call that fails with Unavailable or DeadlineExceeded SHALL be tried again before Concert.Search is called, and is not a busy attempt.

When a later search has replaced the Artist's ConcertSearch by the time the background search ends, it SHALL leave the status unchanged. When new concerts are handed on, the background search SHALL record the discovery (ConcertSearch.MarkFound). A transient failure (Unavailable or DeadlineExceeded) to update the status SHALL be tried again until the status is written, because a ConcertSearch left pending keeps the Artist from being searched. A transient failure to record the discovery SHALL be tried again. Any other failure to update the status or record the discovery SHALL end the background search with that failure. A background search that ends as failed SHALL end with that failure, which is reported for an admin.

#### Scenario: Productive search
- **WHEN** the background search hands on two new concerts
- **THEN** the ConcertSearch is completed and its last find time is the time of the hand-on

#### Scenario: Nothing new
- **WHEN** the background search finds only known concerts
- **THEN** the ConcertSearch is completed and its last find time is unchanged

#### Scenario: External search fails
- **WHEN** Concert.Search fails with a permanent error
- **THEN** the ConcertSearch is failed and no further attempt starts

#### Scenario: Status write fails for a moment
- **WHEN** a background search ends and the status update fails with Unavailable once
- **THEN** the update is tried again, and one concert search completed signal is sent

#### Scenario: Replaced while the last call ran
- **WHEN** a later search of the Artist is recorded while an earlier search's last call to Concert.Search is running
- **THEN** the earlier search leaves the ConcertSearch status unchanged and still reports its outcome

#### Scenario: Service busy for a whole day
- **WHEN** Concert.Search still fails with Unavailable on the last attempt it may make within 20 hours of the search time
- **THEN** the ConcertSearch is failed and no further attempt starts

#### Scenario: Permanent failure is reported
- **WHEN** Concert.Search fails with InvalidArgument
- **THEN** the ConcertSearch is failed and the background search is reported for an admin

### Requirement: Each attempt checks again before searching

Before calling Concert.Search, every attempt of a background search SHALL read the Artist's ConcertSearch and the Artist again:
- When the ConcertSearch is no longer pending with the search's search time, the attempt SHALL end without calling Concert.Search and without changing the ConcertSearch.
- When the Artist's activity has ended or an active Organizer represents it, the attempt SHALL end without calling Concert.Search, and the ConcertSearch SHALL become completed without a find.
- When the representation check itself fails, the attempt SHALL NOT call Concert.Search; it is tried again when the failure is Unavailable or DeadlineExceeded.
- When there is no ConcertSearch, the attempt SHALL end as for a replaced one. When either read fails otherwise, it SHALL be tried again if the failure is Unavailable or DeadlineExceeded; any other failure SHALL fail the background search itself, leaving the ConcertSearch unchanged, for an admin to resolve.

#### Scenario: Represented while waiting
- **WHEN** an active Organizer comes to represent the Artist while its search waits to retry
- **THEN** the next attempt does not call Concert.Search and the ConcertSearch is completed

#### Scenario: Search replaced
- **WHEN** an attempt starts and the Artist's ConcertSearch has a later search time than the attempt's
- **THEN** the attempt does not call Concert.Search and the ConcertSearch is unchanged

## ADDED Requirements

### Requirement: The search runs in the background, at most 8 starting a minute

After recording the ConcertSearch as pending, SearchNewConcerts SHALL start the rest of the search (Concert.Search, the filtering, the hand-on, the status update and the completed signal) as a background search for the Artist and the search time of its ConcertSearch, and SHALL return without concerts and without waiting for it. When it cannot be started, SearchNewConcerts SHALL fail.

The background search SHALL call Concert.Search in attempts:
- Each attempt SHALL call Concert.Search once.
- When Concert.Search fails with Unavailable or DeadlineExceeded, the next attempt SHALL start after a wait of 1 minute for the first retry, doubling with each further retry up to at most 1 hour, provided that it would start less than 20 hours after the search time. Otherwise no further attempt SHALL start.
- At most 8 background searches SHALL start in any 1 minute across all backend processes. A search SHALL count against that limit only for 1 minute after it starts, so one that has started, calling Concert.Search or waiting to retry, delays no later search for longer than that.
- No attempt SHALL call Concert.Search 20 hours or more after the search time. The search then SHALL end as failed (see "The search is recorded").

#### Scenario: Daily run starts searches and ends
- **WHEN** the daily run reaches 80 followed Artists that are due for a search
- **THEN** each of them has a pending ConcertSearch and a queued background search, and the run ends without waiting for any of them

#### Scenario: Eight a minute
- **WHEN** 20 background searches are ready to start at once
- **THEN** 8 start at once, 8 more a minute later and the last 4 a minute after that

#### Scenario: Waiting retries delay no one
- **WHEN** 8 background searches that started 61 seconds ago are waiting to retry after Unavailable and a ninth is ready to start
- **THEN** the ninth starts without waiting for any of the 8 to end

#### Scenario: Same search started twice
- **WHEN** the background search of one Artist and search time is started twice
- **THEN** it runs once

#### Scenario: Service busy for 3 hours
- **WHEN** Concert.Search fails with Unavailable on every attempt in the first 3 hours after the search time and then succeeds
- **THEN** the search continues from that result, the ConcertSearch becomes completed, and one concert search completed signal is sent

#### Scenario: Queued until late
- **WHEN** an attempt is first able to call Concert.Search 20 hours and 5 minutes after the search time
- **THEN** it does not call Concert.Search and the search ends as failed

#### Scenario: Cannot be started
- **WHEN** the ConcertSearch is recorded as pending and the background search cannot be started
- **THEN** SearchNewConcerts fails

## REMOVED Requirements

### Requirement: The search runs in the background

**Reason**: A busy Concert.Search is now tried again by the step's own retries, and the 8 is now a limit on starts in a minute, so a waiting search delays no other.

**Migration**: Replaced by "The search runs in the background, at most 8 starting a minute".
