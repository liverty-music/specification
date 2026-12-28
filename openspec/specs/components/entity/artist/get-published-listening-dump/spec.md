# components/entity/artist/get-published-listening-dump Specification

## Purpose

Asks the listening service which listening dump it published last, so an import can tell whether there is anything new before it reads one. A listening dump is the service's published statistics of what each of its listeners played.

## Requirements

### Requirement: GetPublishedListeningDump names the newest complete listening dump
GetPublishedListeningDump SHALL return the identifier of the newest listening dump the listening service has published completely (the checksum of its statistics is published). An incomplete one SHALL be passed over for the one before it.

#### Scenario: New dump published
- **WHEN** the newest complete listening dump is 20261215-000003
- **THEN** GetPublishedListeningDump returns 20261215-000003

#### Scenario: Dump still being published
- **WHEN** the service lists 20270101-000003 without the checksum of its statistics, and 20261215-000003 is complete
- **THEN** GetPublishedListeningDump returns 20261215-000003

### Requirement: GetPublishedListeningDump reports failures
GetPublishedListeningDump SHALL fail with Unavailable when the service's download site cannot be reached or answers with a server error, and with NotFound when it lists no complete listening dump.

#### Scenario: Download site unreachable
- **WHEN** the download site cannot be reached
- **THEN** GetPublishedListeningDump fails with Unavailable

#### Scenario: No complete dump
- **WHEN** the download site lists no complete listening dump
- **THEN** GetPublishedListeningDump fails with NotFound
