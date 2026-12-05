# components/entity/catalog-artist/get-published-dump Specification

## Purpose
Asks the music catalog which full data dump it published last, so an import can tell whether there is anything new before it downloads one.

## Requirements

### Requirement: GetPublishedDump names the newest complete dump
GetPublishedDump SHALL return the identifier of the newest full dump the music catalog has published whose files are complete (its checksum list is published). A dump whose checksum list is not yet published SHALL be passed over for the one before it.

#### Scenario: New dump published
- **WHEN** the catalog's newest complete dump is 20261202-002233
- **THEN** GetPublishedDump returns 20261202-002233

#### Scenario: Dump still being published
- **WHEN** the catalog has started publishing 20261205-002301 without its checksum list, and 20261202-002233 is complete
- **THEN** GetPublishedDump returns 20261202-002233

### Requirement: GetPublishedDump reports failures
GetPublishedDump SHALL fail with Unavailable when the catalog's download site cannot be reached or answers with a server error, and with NotFound when it lists no complete dump.

#### Scenario: Download site unreachable
- **WHEN** the catalog's download site cannot be reached
- **THEN** GetPublishedDump fails with Unavailable
