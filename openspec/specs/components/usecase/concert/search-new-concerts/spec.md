# Search New Concerts

## Purpose

SearchNewConcerts searches external sources for one Artist's newly announced concerts, keeps only those not already in the catalog, pending review or settled by an admin (the same listing as a RejectedConcert), hands them on to ConcertCreationUseCase.CreateFromDiscovered once per search, and returns them as previews. It serves any caller, a daily schedule runs it for every followed Artist, and SearchNewConcertsOnFirstFollow runs it for an Artist followed for the first time.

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
Follow-->>UC: ListAll (each followed Artist, one at a time)
Note over UC: the daily run stops after 3 Artists fail in a row
break activity ended or represented by an active Organizer
  Note over UC: return no concerts
end
break ConcertSearch fresh, recently discovered or in progress
  Note over UC: return no concerts
end
break Artist has no name or no MBID
  Note over UC: fail with Internal
end
UC->>ConcertSearch: Upsert "pending"
break cannot be recorded
  Note over UC: fail without searching
end
UC->>Concert: Search "from the current date"
UC->>Concert: ListUpcomingByArtist
UC->>DiscoveredSeries: FilterNewSeries
Note over UC: drop events pending review as a ConcertCandidate
UC->>RejectedConcert: ListByArtist
Note over UC: drop events that are the same listing as one of them
alt at least one event remains
  Note over UC: start ConcertCreationUseCase.CreateFromDiscovered once
  UC->>ConcertSearch: MarkFound
  Note over UC: return the previews
else none remains
  Note over UC: return no concerts
end
Note over UC: send one concert search completed signal
```

## Requirements

### Requirement: Daily run over followed artists

Every day at 18:00 JST, SearchNewConcerts SHALL be run for each Artist that at least one User follows (Follow.ListAll), one Artist at a time. A failure for one Artist SHALL NOT stop the run, but the run SHALL stop after 3 consecutive Artists fail; a success SHALL reset that count.

#### Scenario: Isolated failure
- **WHEN** the search fails for one Artist and succeeds for the next
- **THEN** the run continues through the remaining Artists

#### Scenario: Three failures in a row
- **WHEN** the search fails for 3 consecutive Artists
- **THEN** the run stops without searching the remaining Artists

### Requirement: Organizer-managed artists are not searched

SearchNewConcerts SHALL return no concerts, and SHALL perform no external search, when the Artist is represented by an active Organizer. When that check itself fails, the search SHALL proceed. When the Artist is no longer represented, it SHALL be searched again.

#### Scenario: Represented artist
- **WHEN** the Artist is represented by an active Organizer
- **THEN** no external search is performed and no concerts are returned

#### Scenario: Representation check unavailable
- **WHEN** the representation check fails
- **THEN** the search proceeds as for an unrepresented Artist

### Requirement: Skip when recently searched or discovered

Before searching, SearchNewConcerts SHALL read the Artist's ConcertSearch and return no concerts, performing no external search, when the ConcertSearch is fresh (freshness window 24 hours by default, configurable per environment), recently discovered (discovery window 14 days by default), or in progress (pending timeout 3 minutes). An Artist never searched, or whose last search failed and found nothing recently, SHALL be searched.

#### Scenario: Searched 2 hours ago
- **WHEN** the Artist's last search completed 2 hours ago
- **THEN** no external search is performed and no concerts are returned

#### Scenario: New concert found 3 days ago
- **WHEN** the last search completed 30 hours ago and found a new concert 3 days ago
- **THEN** no external search is performed

#### Scenario: Another search running
- **WHEN** a search for the Artist started 1 minute ago and is still pending
- **THEN** no external search is performed

#### Scenario: Previous search failed
- **WHEN** the last search failed 1 minute ago and nothing was found in the last 14 days
- **THEN** the external search is performed

### Requirement: The search is recorded

Before the external search, SearchNewConcerts SHALL restart the Artist's ConcertSearch as pending (ConcertSearch.Upsert), and SHALL fail without searching when that cannot be recorded. When the search ends with an error the status SHALL become failed; otherwise completed. When new concerts are handed on, SearchNewConcerts SHALL record the discovery (ConcertSearch.MarkFound); a failure to update the status or record the discovery SHALL NOT change the result.

#### Scenario: Productive search
- **WHEN** the search hands on two new concerts
- **THEN** the ConcertSearch is completed and its last find time is now

#### Scenario: Nothing new
- **WHEN** the search finds only known concerts
- **THEN** the ConcertSearch is completed and its last find time is unchanged

#### Scenario: External search fails
- **WHEN** the external search fails with an error
- **THEN** the ConcertSearch is failed and SearchNewConcerts fails

### Requirement: Artist data required

SearchNewConcerts SHALL fail with Internal, before any external search, when the Artist has no name or no MBID. A missing official site SHALL NOT prevent the search.

#### Scenario: Artist without MBID
- **WHEN** the Artist has no MBID
- **THEN** SearchNewConcerts fails with Internal and no external search is performed

### Requirement: Only new concerts are kept

SearchNewConcerts SHALL search from the current time (Concert.Search, which leaves out events dated before the current date at their Venue), then drop events already known among the Artist's upcoming Concerts (DiscoveredSeries.FilterNewSeries over Concert.ListUpcomingByArtist at the same time), then drop every event that has the local date and the same listed venue (see Venue, "Same listed venue") of one of the Artist's pending ConcertCandidates, whatever its start time, then drop every event that is the same listing (see RejectedConcert, "Same listing") as one of the Artist's RejectedConcert entries (RejectedConcert.ListByArtist). A series left with no events SHALL be dropped.

#### Scenario: Already in the catalog
- **WHEN** a found event matches an upcoming Concert of the Artist
- **THEN** it is not handed on

#### Scenario: Pending review at another start time
- **WHEN** a found event starts at 18:00 and a ConcertCandidate for the Artist is pending at the same date and venue starting 13:00
- **THEN** the event is not handed on and the ConcertCandidate is not refreshed

#### Scenario: Previously rejected
- **WHEN** a found event is the same listing as one of the Artist's RejectedConcert entries
- **THEN** it is not handed on

#### Scenario: Rejected listing corrected
- **WHEN** a RejectedConcert entry of the Artist has no start time and a found event at its date and listed venue starts at 19:00
- **THEN** it is handed on

### Requirement: Returned previews

SearchNewConcerts SHALL return each event it hands on as a Concert preview with the Artist as its only performer and its series' title, type and source page. A preview SHALL have no event id and no Venue, and the events of one series SHALL share one preview series id that refers to no stored Series.

#### Scenario: Tour preview
- **WHEN** a tour with two new events is handed on
- **THEN** two previews are returned sharing one series id and neither has a Venue

### Requirement: Each search reports its outcome

Every run of SearchNewConcerts that performs the external search SHALL send one "concert search completed" signal for product analytics, under the trace of that search, carrying the Artist, what started it (the daily run, a first follow, or by hand), the outcome (failed, nothing new, or new concerts found) and the numbers of series and events it handed on. A failed search SHALL also carry the kind of error that failed it (such as deadline exceeded, unavailable or permission denied), or unknown when the error states no kind, and SHALL NOT carry the error's message. A run that returns before the external search sends no signal. A failure to send it SHALL NOT change the outcome.

#### Scenario: Nothing new
- **WHEN** the daily run searches an Artist and every event found is already known
- **THEN** one signal is sent with the outcome nothing new and 0 handed-on events

#### Scenario: Search failed
- **WHEN** the external search fails because the caller's deadline passed
- **THEN** one signal is sent with the outcome failed and the error kind deadline exceeded, and without the error's message

#### Scenario: Failure without a kind
- **WHEN** the external search fails with an error that states no kind
- **THEN** one signal is sent with the outcome failed and the error kind unknown

### Requirement: New concerts are handed on once per search

When at least one event remains, SearchNewConcerts SHALL start ConcertCreationUseCase.CreateFromDiscovered for the Artist with all remaining series, named after the Artist and the search time of its ConcertSearch, so this search starts it once. When it cannot be started, SearchNewConcerts SHALL fail. When none remains, it SHALL start nothing and return no concerts without error.

#### Scenario: Two series found
- **WHEN** a tour and a standalone show remain
- **THEN** CreateFromDiscovered is started once with both

#### Scenario: Nothing new
- **WHEN** no event remains
- **THEN** nothing is started and an empty list is returned

#### Scenario: Cannot be started
- **WHEN** two series remain and CreateFromDiscovered cannot be started
- **THEN** SearchNewConcerts fails and the ConcertSearch is failed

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
