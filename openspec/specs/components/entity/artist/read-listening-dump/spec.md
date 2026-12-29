# components/entity/artist/read-listening-dump Specification

## Purpose

Reads from one listening dump which artists each listener played most, over all time.

## Requirements

### Requirement: ReadListeningDump returns each listener's most played artists
ReadListeningDump SHALL take a dump identifier and return, for every listener in the dump, the MBIDs of the artists they played with the number of plays, most played first. An entry without an MBID SHALL be left out. An artist the statistics name more than once for a listener SHALL be returned once, with the sum of its plays. It SHALL read only the all-time artist statistics and SHALL store nothing about a listener.

#### Scenario: Listener with plays
- **WHEN** the dump says a listener played artist A 40 times and artist B 120 times
- **THEN** ReadListeningDump returns for that listener B with 120 and A with 40, in this order

#### Scenario: Entry without an MBID
- **WHEN** a listener's statistics name an artist without an MBID
- **THEN** that entry is left out and the listener's other artists are returned

#### Scenario: Artist named twice
- **WHEN** a listener's statistics give artist B 4 plays under one name and 3 under another, and artist A 4 plays
- **THEN** ReadListeningDump returns for that listener B with 7 and A with 4, in this order

### Requirement: ReadListeningDump refuses what it cannot trust
ReadListeningDump SHALL fail with FailedPrecondition when the dump does not hold the all-time artist statistics where this release reads them or holds them in a form it does not read, statistics in which no entry names an MBID included, and with Unavailable when the download site cannot be reached or stops answering before the statistics end.

#### Scenario: Statistics in another form
- **WHEN** the all-time artist statistics are missing or a line of them is not in the known form
- **THEN** ReadListeningDump fails with FailedPrecondition

#### Scenario: Download interrupted
- **WHEN** the download stops before the end of the all-time artist statistics
- **THEN** ReadListeningDump fails with Unavailable
