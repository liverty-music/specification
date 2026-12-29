## MODIFIED Requirements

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

## ADDED Requirements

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
