# Search New Concerts

## Purpose

SearchNewConcerts records one Artist's search as pending and starts it in the background, without waiting. The background search looks for the Artist's newly announced concerts in external sources, in attempts that retry a busy service for up to 20 hours; it keeps only the events not already in the catalog, pending review or settled by an admin (the same listing as a RejectedConcert), and a known event that shares its date with a new one, hands them on to ConcertCreationUseCase.CreateFromDiscovered once per search, and reports its outcome. It serves any caller, a daily schedule runs it for the followed Artists, the longest overdue first, until 40 searches have started, and SearchNewConcertsOnFirstFollow runs it for an Artist followed for the first time.

```mermaid
sequenceDiagram
autonumber
participant UC as ConcertUseCase.SearchNewConcerts
participant Follow
participant ConcertSearch
participant Concert
participant RejectedConcert
participant DiscoveredSeries
Note over UC: also run by any caller and by SearchNewConcertsOnFirstFollow
Note over UC: a schedule runs it every day at 18.00 JST
Follow-->>UC: ListAll (each followed Artist, one at a time, the longest overdue first)
Note over UC: the daily run ends once 40 searches have started, or after 3 Artists fail in a row
break activity ended or represented by an active Organizer
  Note over UC: return that no search started
end
break ConcertSearch fresh, recently discovered or in progress
  Note over UC: return that no search started
end
break Artist has no name or no MBID
  Note over UC: fail with Internal
end
UC->>ConcertSearch: Upsert "pending"
break cannot be recorded
  Note over UC: fail without searching
end
Note over UC: start the background search and return that it started, without waiting
break cannot be started
  Note over UC: fail
end
loop each attempt, at most 8 starting in a minute, until Search answers or fails for good
  break the search was replaced
    Note over UC: end without a status change and without a signal
  end
  break activity ended or represented by an active Organizer
    Note over UC: the ConcertSearch becomes completed without a find, and Search is not called
  end
  UC->>Concert: ListUpcomingByArtist
  UC->>RejectedConcert: ListByArtist
  Note over UC: a read failing with Unavailable or DeadlineExceeded is tried again before Search is called
  UC->>Concert: Search "from the current date"
  Note over UC: Unavailable or DeadlineExceeded: the next attempt starts after 1 minute, doubling up to 1 hour
end
break a permanent error in a read or in Search, or no attempt may start within 20 hours of the search time
  Note over UC: the search ends as failed and hands nothing on: the status is set, and one completed signal is sent when Search was called
end
Note over UC: drop events that are pending review as a ConcertCandidate or the same listing as a RejectedConcert
UC->>DiscoveredSeries: FilterNewSeries "last"
alt at least one event remains
  Note over UC: start ConcertCreationUseCase.CreateFromDiscovered once, which records the find when its batch completes
else none remains
  Note over UC: start nothing
end
Note over UC: set the status and send one concert search completed signal
```

## Requirements

### Requirement: Daily run over followed artists

Every day at 18:00 JST, SearchNewConcerts SHALL be run for each Artist that at least one User follows (Follow.ListAll), one Artist at a time, in the order and up to the limit "A daily run starts at most 40 searches, the longest overdue first" states. A failure for one Artist SHALL NOT stop the run, but the run SHALL stop after 3 consecutive Artists fail; a success SHALL reset that count.

#### Scenario: Isolated failure
- **WHEN** the search fails for one Artist and succeeds for the next
- **THEN** the run continues through the remaining Artists

#### Scenario: Three failures in a row
- **WHEN** the search fails for 3 consecutive Artists
- **THEN** the run stops without searching the remaining Artists

### Requirement: Organizer-managed artists are not searched

SearchNewConcerts SHALL return no concerts, and SHALL perform no external search, when the Artist is represented by an active Organizer. When that check itself fails, no external search SHALL be made: a failure with Unavailable or DeadlineExceeded is tried again, and any other ends SearchNewConcerts with it. When the Artist is no longer represented, it SHALL be searched again.

#### Scenario: Represented artist
- **WHEN** the Artist is represented by an active Organizer
- **THEN** no external search is performed and no concerts are returned

#### Scenario: Representation check unavailable
- **WHEN** the representation check fails
- **THEN** no external search is performed until the check answers

### Requirement: Skip when recently searched or discovered

Before searching, SearchNewConcerts SHALL read the Artist's ConcertSearch and return no concerts, performing no external search, when the ConcertSearch is fresh, recently discovered (discovery window 14 days by default), or in progress (pending timeout 20 hours, the time a background search may keep retrying). An Artist never searched, whose last search failed and found nothing recently, or whose pending search started 20 hours ago or earlier, SHALL be searched.

#### Scenario: New concert found 3 days ago
- **WHEN** the last search completed 30 hours ago and the last find time is 3 days ago
- **THEN** no external search is performed

#### Scenario: Another search running
- **WHEN** a search for the Artist started 5 hours ago and is still pending
- **THEN** no external search is performed

#### Scenario: Abandoned search
- **WHEN** a search for the Artist started 21 hours ago, is still pending, and nothing was found in the last 14 days
- **THEN** the external search is performed

#### Scenario: Previous search failed
- **WHEN** the last search failed 1 minute ago and nothing was found in the last 14 days
- **THEN** the external search is performed

### Requirement: A quiet Artist's search stays fresh longer

A ConcertSearch is fresh when its last search is within the freshness window (24 hours by default, configurable per environment); for a quiet Artist, one whose last find is more than 30 days ago or that has never been found, the freshness window SHALL be 7 days instead. Both quiet numbers are defaults, configurable per environment.

#### Scenario: Searched 2 hours ago
- **WHEN** the Artist's last search completed 2 hours ago
- **THEN** no external search is performed and no concerts are returned

#### Scenario: Quiet artist searched 5 days ago
- **WHEN** the freshness window is 96 hours, the Artist's last find was 40 days ago, and its last search completed 5 days ago
- **THEN** no external search is performed

#### Scenario: Quiet artist searched 8 days ago
- **WHEN** the Artist has never been found and its last search completed 8 days ago
- **THEN** the external search is performed

#### Scenario: Artist found 20 days ago
- **WHEN** the freshness window is 96 hours, the Artist's last find was 20 days ago, and its last search completed 5 days ago
- **THEN** the external search is performed

### Requirement: The search is recorded

Before starting the background search, SearchNewConcerts SHALL restart the Artist's ConcertSearch as pending (ConcertSearch.Upsert), and SHALL fail without searching when that cannot be recorded.

#### Scenario: The pending search cannot be recorded
- **WHEN** ConcertSearch.Upsert fails when SearchNewConcerts restarts the Artist's ConcertSearch as pending
- **THEN** SearchNewConcerts fails without searching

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

### Requirement: A passing failure of a later read or of the status update is tried again

When a read an attempt makes between the check and its call to Concert.Search fails with Unavailable or DeadlineExceeded, it SHALL be tried again as long as Concert.Search may still be called, and the attempt is not a busy one. A failure of the status update with Unavailable or DeadlineExceeded SHALL be tried again until the status is written, because a ConcertSearch left pending keeps the Artist from being searched.

#### Scenario: Status write fails for a moment
- **WHEN** a background search ends and the status update fails with Unavailable once
- **THEN** the update is tried again, and one concert search completed signal is sent

#### Scenario: Read fails for a whole day
- **WHEN** the read of the Artist's upcoming Concerts fails with Unavailable on every try until 20 hours after the search time
- **THEN** the ConcertSearch is failed, and Concert.Search was not called

### Requirement: A replaced search leaves the ConcertSearch status unchanged

When a later search has replaced the Artist's ConcertSearch by the time the background search ends, it SHALL leave the status unchanged.

#### Scenario: Replaced while the last call ran
- **WHEN** a later search of the Artist is recorded while an earlier search's last call to Concert.Search is running
- **THEN** the earlier search leaves the ConcertSearch status unchanged and still reports its outcome

### Requirement: Handing on new concerts records a discovery

When new concerts are handed on, the background search SHALL record the discovery (ConcertSearch.MarkFound). A transient failure to record the discovery SHALL be tried again.

#### Scenario: Productive search
- **WHEN** the background search hands on two new concerts
- **THEN** the ConcertSearch is completed and its last find time is the time of the hand-on

#### Scenario: Nothing new
- **WHEN** the background search finds only known concerts
- **THEN** the ConcertSearch is completed and its last find time is unchanged

### Requirement: A background search that fails is reported for an admin

Any other failure to update the status or record the discovery SHALL end the background search with that failure. A background search that ends as failed SHALL end with that failure, which is reported for an admin.

#### Scenario: Permanent failure is reported
- **WHEN** Concert.Search fails with InvalidArgument
- **THEN** the ConcertSearch is failed and the background search is reported for an admin

### Requirement: Artist data required

SearchNewConcerts SHALL fail with Internal, before any external search, when the Artist has no name or no MBID. A missing official site SHALL NOT prevent the search.

#### Scenario: Artist without MBID
- **WHEN** the Artist has no MBID
- **THEN** SearchNewConcerts fails with Internal and no external search is performed

### Requirement: An event pending review at the same date and venue is dropped

SearchNewConcerts SHALL search from the current time (Concert.Search, which leaves out events dated before the current date at their Venue), then drop every event that has the local date and the same listed venue (see Venue, "Same listed venue") of one of the Artist's pending ConcertCandidates, whatever its start time.

#### Scenario: Pending review at another start time

- **WHEN** a found event starts at 18:00 and a ConcertCandidate for the Artist is pending at the same date and venue starting 13:00
- **THEN** the event is not handed on and the ConcertCandidate is not refreshed

### Requirement: Only new concerts are kept

After dropping the events of pending ConcertCandidates, SearchNewConcerts SHALL drop every event that is the same listing (see RejectedConcert, "Same listing") as one of the Artist's RejectedConcert entries (RejectedConcert.ListByArtist), then drop events already known among the Artist's upcoming Concerts (DiscoveredSeries.FilterNewSeries over Concert.ListUpcomingByArtist at the same time as the search). A series left with no events SHALL be dropped.

#### Scenario: Already in the catalog

- **WHEN** a found event matches an upcoming Concert of the Artist and no other event is found on its date
- **THEN** it is not handed on

#### Scenario: Previously rejected

- **WHEN** a found event is the same listing as one of the Artist's RejectedConcert entries
- **THEN** it is not handed on

#### Scenario: Rejected listing corrected

- **WHEN** a RejectedConcert entry of the Artist has no start time and a found event at its date and listed venue starts at 19:00
- **THEN** it is handed on

### Requirement: Each search reports its outcome

Every background search that calls Concert.Search SHALL send one "concert search completed" signal for product analytics when it ends (except in the cases where no signal is sent), under the trace of that search. The signal SHALL carry:
- the Artist;
- what started it (the daily run, a first follow, or by hand);
- the outcome (failed, nothing new, or new concerts found);
- the numbers of series and events it handed on.

A failure to send the signal SHALL NOT change the outcome.

#### Scenario: Nothing new
- **WHEN** the daily run searches an Artist and every event found is already known
- **THEN** one signal is sent with the outcome nothing new and 0 handed-on events

### Requirement: A failed search's signal carries the kind of error

The "concert search completed" signal of a failed search SHALL also carry the kind of error that failed it, or unknown when the error states no kind, and SHALL NOT carry the error's message. Examples of an error kind are deadline exceeded, unavailable and permission denied. A search that ended because no further attempt could start within 20 hours of the search time SHALL carry the kind of the error its last call returned.

#### Scenario: Search failed
- **WHEN** Concert.Search fails because its deadline passed and no further attempt may be made within 20 hours of the search time
- **THEN** one signal is sent with the outcome failed and the error kind deadline exceeded, and without the error's message

#### Scenario: Failure without a kind
- **WHEN** Concert.Search fails permanently with an error that states no kind
- **THEN** one signal is sent with the outcome failed and the error kind unknown

### Requirement: Retried, replaced and uncalled searches send no extra signal

Retried attempts SHALL NOT send a signal of their own. A search that finds itself replaced when an attempt starts sends no signal, also when an earlier attempt called Concert.Search; neither does a background search that fails because a check read failed. A search that ends before any call to Concert.Search sends no signal, including a search whose first attempt could only start 20 hours or more after the search time.

#### Scenario: Busy for a whole day
- **WHEN** every attempt of a search failed with Unavailable until no further attempt could start within 20 hours of the search time
- **THEN** exactly one signal is sent, with the outcome failed and the error kind unavailable

### Requirement: New concerts are handed on once per search

When at least one event remains, the background search SHALL start ConcertCreationUseCase.CreateFromDiscovered for the Artist with all remaining series, named after the Artist and the search time of its ConcertSearch, so this search starts it once. When it cannot be started, the background search SHALL end as failed. When none remains, it SHALL start nothing.

#### Scenario: Two series found
- **WHEN** a tour and a standalone show remain
- **THEN** CreateFromDiscovered is started once with both

#### Scenario: Nothing new
- **WHEN** no event remains
- **THEN** nothing is started and the ConcertSearch is completed

#### Scenario: Cannot be started
- **WHEN** two series remain and CreateFromDiscovered cannot be started
- **THEN** the background search ends as failed and the ConcertSearch is failed

### Requirement: Artists whose activity has ended are not searched

SearchNewConcerts SHALL return no concerts, and SHALL perform no external search, when the Artist's activity_ended is true. When the Artist's activity_ended becomes false again, it SHALL be searched again.

#### Scenario: Ended artist
- **WHEN** SearchNewConcerts is called for an Artist whose activity_ended is true
- **THEN** no external search is performed and no concerts are returned

#### Scenario: Ended artist in the daily run
- **WHEN** a followed Artist's activity_ended is true at the daily run
- **THEN** that Artist is not searched, and the run continues with the next Artist without counting a failure

#### Scenario: Ended artist followed for the first time
- **WHEN** a fan is the first to follow an Artist whose activity_ended is true
- **THEN** no external search is performed

### Requirement: Each attempt checks again before searching

Before calling Concert.Search, every attempt of a background search SHALL read the Artist's ConcertSearch and the Artist again:
- When the ConcertSearch is no longer pending with the search's search time, the attempt SHALL end without calling Concert.Search and without changing the ConcertSearch.

When there is no ConcertSearch, the attempt SHALL end as for a replaced one.

#### Scenario: Search replaced
- **WHEN** an attempt starts and the Artist's ConcertSearch has a later search time than the attempt's
- **THEN** the attempt does not call Concert.Search and the ConcertSearch is unchanged

### Requirement: No search is made for an ended or represented Artist

When an attempt of a background search reads the Artist again before calling Concert.Search and the Artist's activity has ended or an active Organizer represents it, the attempt SHALL end without calling Concert.Search, and the ConcertSearch SHALL become completed without a find.

#### Scenario: Represented while waiting
- **WHEN** an active Organizer comes to represent the Artist while its search waits to retry
- **THEN** the next attempt does not call Concert.Search and the ConcertSearch is completed

### Requirement: A failed check read is tried again or fails the background search

An attempt's check reads the ConcertSearch, the Artist and whether an active Organizer represents it. When one of these reads fails, other than because there is no ConcertSearch, the attempt SHALL NOT call Concert.Search. The check SHALL be tried again when the failure is Unavailable or DeadlineExceeded; any other failure SHALL fail the background search itself, leaving the ConcertSearch unchanged, for an admin to resolve.

#### Scenario: Artist read fails for good
- **WHEN** an attempt's read of the Artist fails with Internal
- **THEN** the background search fails and the ConcertSearch is unchanged

#### Scenario: Representation check fails for good
- **WHEN** an attempt's representation check fails with Internal
- **THEN** the attempt does not call Concert.Search, the background search fails and the ConcertSearch is unchanged

### Requirement: The search runs in the background, at most 8 starting a minute

At most 8 background searches SHALL start in any 1 minute across all backend processes. A search SHALL count against that limit only for 1 minute after it starts, so one that has started, calling Concert.Search or waiting to retry, delays no later search for longer than that.

#### Scenario: Eight a minute
- **WHEN** 20 background searches are ready to start at once
- **THEN** 8 start at once, 8 more a minute later and the last 4 a minute after that

#### Scenario: Waiting retries delay no one
- **WHEN** 8 background searches that started 61 seconds ago are waiting to retry after Unavailable and a ninth is ready to start
- **THEN** the ninth starts without waiting for any of the 8 to end

### Requirement: SearchNewConcerts returns without waiting for the background search

After recording the ConcertSearch as pending, SearchNewConcerts SHALL start the rest of the search (Concert.Search, the filtering, the hand-on, the status update and the completed signal) as a background search for the Artist and the search time of its ConcertSearch, and SHALL return without concerts and without waiting for it. When it cannot be started, SearchNewConcerts SHALL fail.

#### Scenario: Daily run starts searches and ends
- **WHEN** the daily run reaches 30 followed Artists that are due for a search
- **THEN** each of them has a pending ConcertSearch and a queued background search, and the run ends without waiting for any of them

#### Scenario: Same search started twice
- **WHEN** the background search of one Artist and search time is started twice
- **THEN** it runs once

#### Scenario: Cannot be started
- **WHEN** the ConcertSearch is recorded as pending and the background search cannot be started
- **THEN** SearchNewConcerts fails

### Requirement: A busy Concert.Search is tried again at doubling waits

The background search SHALL call Concert.Search in attempts:
- Each attempt SHALL call Concert.Search once.
- When Concert.Search fails with Unavailable or DeadlineExceeded, the next attempt SHALL start after a wait of 1 minute for the first retry, doubling with each further retry up to at most 1 hour, provided that it would start less than 20 hours after the search time. Otherwise no further attempt SHALL start.

#### Scenario: Service busy for 3 hours
- **WHEN** Concert.Search fails with Unavailable on every attempt in the first 3 hours after the search time and then succeeds
- **THEN** the search continues from that result, the ConcertSearch becomes completed, and one concert search completed signal is sent

### Requirement: No attempt calls Concert.Search 20 hours after the search time

No attempt of a background search SHALL call Concert.Search 20 hours or more after the search time. The search then SHALL end as failed (see "The background search records how it ended").

#### Scenario: Queued until late
- **WHEN** an attempt is first able to call Concert.Search 20 hours and 5 minutes after the search time
- **THEN** it does not call Concert.Search and the search ends as failed

### Requirement: Events under review do not count as new

SearchNewConcerts SHALL apply DiscoveredSeries.FilterNewSeries last, after dropping the events of pending ConcertCandidates and RejectedConcert entries, because it keeps a known event when a new one shares its date, and an event already waiting for review is not new.

#### Scenario: Known show listed with one under review

- **WHEN** the search lists 17:00, an upcoming Concert, and 19:00, a pending ConcertCandidate, on one date
- **THEN** neither is handed on

### Requirement: A daily run starts at most 40 searches, the longest overdue first

The daily run SHALL take the followed Artists by the time since when a search is due, the earliest first: for an Artist searched before, the time its ConcertSearch is due since; for one never searched, the create time of its oldest present Follow (Follow.ListAll). It SHALL end once it has started 40 searches; an Artist that is skipped does not count. The number is a default, configurable per environment.

#### Scenario: More Artists due than fit

- **WHEN** 60 Artists are due today and no other Artist becomes due tomorrow
- **THEN** the 40 that became due first are searched today and the other 20 tomorrow

#### Scenario: Many Artists followed for the first time

- **WHEN** an Artist has been due for 2 days and fans follow 50 never-searched Artists today without a search starting
- **THEN** today's run searches the Artist due for 2 days before any of the 50

#### Scenario: Quiet Artist and active Artist

- **WHEN** the freshness window is 96 hours, and a quiet Artist and an Artist found 20 days ago were both searched 8 days ago
- **THEN** the Artist found 20 days ago, due for 4 days, is searched before the quiet one, due for 1 day

#### Scenario: Fewer Artists due

- **WHEN** 15 Artists are due for a search
- **THEN** all 15 are searched

### Requirement: SearchNewConcerts tells whether it started a search

SearchNewConcerts SHALL tell its caller whether it started a background search. When it starts none because nothing is due or the Artist is not to be searched, it SHALL succeed and say so; that is no failure.

#### Scenario: Fresh ConcertSearch

- **WHEN** SearchNewConcerts runs for an Artist whose ConcertSearch is fresh
- **THEN** it succeeds and says that no search started, and the daily run does not count the Artist

#### Scenario: Search started

- **WHEN** the background search was started
- **THEN** it says so, and the daily run counts it

### Requirement: A daily run that leaves Artists for later says so

When a daily run reaches the limit with Artists that are due, it SHALL log how many are left and for how many days the first of them has been due, so an admin sees by how much the searches of an Artist are further apart than intended. The run SHALL count as successful.

#### Scenario: Artists left

- **WHEN** a run ends after 40 searches and 20 Artists are still due, the first of them for 3 days
- **THEN** its log says that 20 are left and that the first has been due for 3 days, and the run is recorded as successful
