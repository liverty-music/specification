# components/entity/catalog-artist/read-dump Specification

## Purpose
Reads one full dump of the music catalog and returns what Liverty Music keeps of it: every catalog artist with its names and links, and the merged MBIDs.

## Requirements

### Requirement: ReadDump returns the catalog artists and merged MBIDs of one dump
ReadDump SHALL take a dump identifier and return, from the catalog's openly licensed core data only, every catalog artist of that dump (except the special-purpose artists) with its mbid, name, country, begin, end, activity_ended, disambiguation, aliases, release_countries, whether it has a knowledge-base entry, and its official-homepage links, and every merged MBID with the MBID it was merged into.

#### Scenario: Merged MBID
- **WHEN** the dump records that MBID A was merged into MBID B
- **THEN** ReadDump returns A as merged into B, and no catalog artist with mbid A

### Requirement: ReadDump returns each alias and official-homepage link with its details
ReadDump SHALL return each catalog artist's aliases (each with its locale when the catalog gives one, its type when the catalog gives one: artist name, legal name or search hint, and whether it is the primary alias for its locale) and official-homepage links (each with its URL, its credit and whether it has ended, in the catalog's order).

#### Scenario: Artist with aliases and links
- **WHEN** the dump records ヨルシカ with the alias Yorushika (locale en, type artist name, primary for en), a knowledge-base link and one official-homepage link
- **THEN** ReadDump returns ヨルシカ with that alias, its locale, type and primary flag, a knowledge-base entry, and that link

### Requirement: ReadDump takes an artist's country from its area
An artist's country SHALL be the country that contains the area the catalog records for the artist, else the area where its activity began, and absent when neither lies in a country.

#### Scenario: Artist from a city
- **WHEN** the dump records an artist whose area is 渋谷区, which lies in 東京都 in Japan
- **THEN** ReadDump returns it with country JP

### Requirement: ReadDump leaves out the catalog's special-purpose artists
ReadDump SHALL leave out the catalog's special-purpose artists (Various Artists, [unknown], [anonymous], [no artist], [data], [traditional], [dialogue]).

#### Scenario: Special-purpose artist
- **WHEN** the dump records Various Artists
- **THEN** ReadDump does not return it

### Requirement: ReadDump refuses what it cannot trust
ReadDump SHALL fail with FailedPrecondition when the dump's format version is not the one this release reads, with Internal when a file does not match the dump's published checksum, and with Unavailable when the download site cannot be reached or stops answering.

#### Scenario: New format version
- **WHEN** the catalog publishes a dump in a format version this release does not read
- **THEN** ReadDump fails with FailedPrecondition

#### Scenario: Corrupted download
- **WHEN** a downloaded file does not match the published checksum
- **THEN** ReadDump fails with Internal

#### Scenario: Download interrupted
- **WHEN** the download site stops answering during the download
- **THEN** ReadDump fails with Unavailable
