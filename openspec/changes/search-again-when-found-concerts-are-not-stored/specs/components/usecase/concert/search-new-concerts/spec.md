## REMOVED Requirements

### Requirement: Handing on new concerts records a discovery

**Reason**: a find recorded at the hand-on kept the Artist from being searched for the discovery window even when the concerts were never stored.

**Migration**: CreateFromDiscovered records the find when its batch has completed (its requirement "A completed batch records the find").

## ADDED Requirements

### Requirement: The background search records no find

The background search SHALL leave the last find time of the ConcertSearch unchanged, whether or not it hands on new concerts. An Artist whose found concerts could not be stored is therefore searched again as soon as its ConcertSearch is no longer fresh.

#### Scenario: Productive search

- **WHEN** the background search hands on two new concerts
- **THEN** the ConcertSearch is completed and its last find time is unchanged

#### Scenario: Only known concerts

- **WHEN** the background search finds only known concerts
- **THEN** the ConcertSearch is completed and its last find time is unchanged

#### Scenario: The found concerts could not be stored

- **WHEN** the freshness window is 96 hours, the Artist's last find was 20 days ago, its last search completed 5 days ago and handed on two concerts, and CreateFromDiscovered failed for them
- **THEN** SearchNewConcerts starts a new search for the Artist

## MODIFIED Requirements

### Requirement: A background search that fails is reported for an admin

Any other failure to update the status SHALL end the background search with that failure. A background search that ends as failed SHALL end with that failure, which is reported for an admin.

#### Scenario: Permanent failure is reported
- **WHEN** Concert.Search fails with InvalidArgument
- **THEN** the ConcertSearch is failed and the background search is reported for an admin
