# Artist.Create

## Purpose

Registers one or more artists by MBID and returns the registered artist for each, whether it was new or already known.

## Requirements

### Requirement: Create registers each MBID once
Create SHALL take artists, each with a name, a listening MBID (absent for an artist a fan chose among namesakes), an MBID, an mbid_status and, for a Verified artist, its activity status. It SHALL return, for each in input order, the registered artist that has either given MBID as its mbid or listening_mbid, unchanged, and SHALL register a given artist only when there is none. An MBID the catalog merged SHALL be resolved as "Create registers under the MBID a merge left" states.

#### Scenario: New MBID
- **WHEN** Create is called with an artist whose MBID is not registered
- **THEN** the artist is registered and returned

#### Scenario: Known MBID
- **WHEN** Create is called with an artist whose MBID is already registered under another name
- **THEN** the already registered artist is returned with its existing id and name, and nothing new is registered

#### Scenario: Replaced MBID
- **WHEN** Create is called with an artist whose listening MBID A is the listening_mbid of a registered artist whose mbid is B
- **THEN** that registered artist is returned and nothing new is registered or announced

#### Scenario: Corrected MBID already registered
- **WHEN** Create is called with listening MBID A, not registered, and MBID B, the mbid of a registered artist
- **THEN** that registered artist is returned and nothing new is registered or announced

#### Scenario: Registered with a verified MBID
- **WHEN** Create is called with listening MBID A, MBID B and mbid_status Verified, and neither MBID is registered
- **THEN** an artist with listening_mbid A, mbid B and mbid_status Verified is registered and returned

#### Scenario: Mixed input keeps order
- **WHEN** Create is called with a known artist followed by a new artist
- **THEN** the result lists the known artist first and the new artist second

#### Scenario: Empty input
- **WHEN** Create is called with no artists
- **THEN** it returns an empty list and registers nothing

#### Scenario: No listening MBID
- **WHEN** Create is called with an artist with MBID B and no listening MBID, and no registered artist has B
- **THEN** the artist is registered with mbid B and no listening_mbid, and returned

### Requirement: Create rejects an artist without a valid MBID
Create SHALL fail with InvalidArgument and register nothing when any given artist has no MBID, or an MBID or a listening MBID that is not 36 characters long. An artist without a listening MBID is accepted (an artist a fan chose among namesakes).

#### Scenario: Artist without MBID
- **WHEN** Create is called with two artists and one has no MBID
- **THEN** Create fails with InvalidArgument and neither artist is registered

#### Scenario: Malformed MBID
- **WHEN** Create is called with an artist whose MBID is not 36 characters long
- **THEN** Create fails with InvalidArgument and nothing is registered

#### Scenario: Malformed listening MBID
- **WHEN** Create is called with an artist whose listening MBID is not 36 characters long
- **THEN** Create fails with InvalidArgument and nothing is registered

### Requirement: Create is all or nothing
Create SHALL register all of the new artists in one call or none of them; any other failure SHALL be reported as Internal or Unavailable.

#### Scenario: Store failure
- **WHEN** the artists cannot be stored
- **THEN** Create fails and none of the new artists is registered

### Requirement: A newly registered artist is announced with its registration

For each artist that Create registers, it SHALL announce the Artist as created (Artist.Created), together with the registration: all are stored or none is. An artist whose MBID was already registered SHALL NOT be announced, also when another call registered it between the caller's lookup and this Create. When an announcement cannot be recorded, Create SHALL fail with Unavailable and register none of the new artists.

#### Scenario: New MBID

- **WHEN** Create registers an artist whose MBID was not registered
- **THEN** one artist creation is announced, carrying that Artist

#### Scenario: Known MBID

- **WHEN** Create is called with an artist whose MBID is already registered
- **THEN** the registered artist is returned and nothing is announced

#### Scenario: Registered by a concurrent call

- **WHEN** two calls of Create are given the same unregistered MBID at the same time
- **THEN** the artist is registered once and announced once

#### Scenario: Announcement cannot be recorded

- **WHEN** Create would register a new artist and the announcement cannot be recorded
- **THEN** Create fails with Unavailable and no new artist is registered

### Requirement: Create stores the known names
Create SHALL register each new artist with the known names it was given, adding its name when it is missing. An artist already registered keeps its known names.

#### Scenario: New artist with aliases
- **WHEN** Create registers an artist given with its name and an alias among its known names
- **THEN** the registered artist has both among its known names

#### Scenario: New artist without aliases
- **WHEN** Create registers an artist given with a name and no known names
- **THEN** it is registered with its name as its only known name

#### Scenario: Already registered
- **WHEN** Create is called with an artist that is already registered and different known names
- **THEN** the registered artist keeps its known names

### Requirement: Create stores a new artist as it was given
A new artist SHALL keep the id it was given, or get a fresh id when it has none, and SHALL be registered with the given listening MBID as its listening_mbid (none when none is given), the given MBID as its mbid unless the catalog merged that MBID, the given mbid_status and the given activity status.

#### Scenario: Artist given with an id
- **WHEN** Create registers a new artist given with an id, mbid_status Verified and activity ended true
- **THEN** the registered artist has that id, mbid_status Verified and activity_ended true

#### Scenario: Artist given without an id
- **WHEN** Create registers two new artists given without an id
- **THEN** each has a fresh id of its own

### Requirement: Create registers under the MBID a merge left
When none of a given artist's MBIDs is registered and Liverty Music's copy of the music catalog records its MBID as merged into another, Create SHALL return the registered artist that has that other MBID as its mbid or listening_mbid, and when there is none, register the artist with that other MBID as its mbid and the given listening MBID as its listening_mbid.

#### Scenario: Merged MBID, nothing registered
- **WHEN** the catalog merged A into B, Create is called with listening MBID A and MBID A, and neither A nor B is registered
- **THEN** an artist with mbid B and listening_mbid A is registered and returned

#### Scenario: Merged MBID, survivor registered
- **WHEN** the catalog merged A into B, a registered artist has B, and Create is called with MBID A
- **THEN** that artist is returned and nothing new is registered or announced

#### Scenario: Merged MBID itself registered
- **WHEN** the catalog merged A into B, a registered artist still has A, and Create is called with MBID A
- **THEN** the artist that has A is returned and nothing new is registered or announced

#### Scenario: Only the listening MBID merged
- **WHEN** the catalog merged A into B but not C, and Create is called with listening MBID A and MBID C, neither registered
- **THEN** an artist with mbid C and listening_mbid A is registered and returned

#### Scenario: Merged MBID and its survivor in one call
- **WHEN** the catalog merged A into B, neither is registered, and Create is called with an artist of MBID A and an artist of MBID B
- **THEN** one artist, with mbid B, is registered and announced once, and it is returned for both
