# Admin Artist RPC

## Purpose

The artist service as the admin console reaches it: the admin console uses Search to pick an artist to associate with an Organizer, through the same calls the fan boundary offers but only for admins.

## Requirements

### Requirement: Every artist call on the admin console needs the admin role

Every artist call reached through the admin console SHALL require a signed-in caller holding the admin role. A signed-in caller without the admin role SHALL fail with PermissionDenied. A caller who is not signed in SHALL fail with Unauthenticated. Both checks come before the request is validated and before any usecase runs.

#### Scenario: Admin searches for an artist

- **WHEN** a signed-in admin calls Search with a query
- **THEN** ArtistUseCase.Search runs and the matching artists are returned

#### Scenario: Signed-in caller without the admin role

- **WHEN** a signed-in caller without the admin role calls Search
- **THEN** the call fails with PermissionDenied and no usecase runs

#### Scenario: Guest creates

- **WHEN** a caller who is not signed in calls Create
- **THEN** the call fails with Unauthenticated

### Requirement: Browsing artists on the admin console needs a sign-in too

The browsing calls that the fan boundary serves without sign-in (ListTop, ListSimilar, Search) SHALL NOT be open on the admin console: it requires sign-in and the admin role for every artist call, browsing included.

#### Scenario: Guest browses

- **WHEN** a caller who is not signed in calls ListTop
- **THEN** the call fails with Unauthenticated and no usecase runs

### Requirement: Admin artist requests are validated as on the fan boundary

After the role check, the admin boundary SHALL validate each request of a call the fan artist boundary also serves by the same rules as the fan artist boundary, and fail with InvalidArgument on the same requests.

#### Scenario: Empty query

- **WHEN** an admin calls Search with an empty query
- **THEN** it fails with InvalidArgument

### Requirement: ListByOrganizer returns an Organizer's roster

ListByOrganizer, which only the admin console offers, SHALL take an OrganizerId and fail with InvalidArgument, before any usecase runs, when it is missing or malformed. It SHALL run ArtistUseCase.ListByOrganizer for the named Organizer, whatever its status, and return the Artists it returns; errors from the usecase SHALL be returned unchanged.

#### Scenario: Admin inspects a roster

- **WHEN** an admin calls ListByOrganizer for an Organizer that represents two Artists
- **THEN** the two Artists are returned

#### Scenario: Missing OrganizerId

- **WHEN** ListByOrganizer is called without an OrganizerId
- **THEN** it fails with InvalidArgument and no usecase runs

#### Scenario: Unknown Organizer

- **WHEN** ArtistUseCase.ListByOrganizer fails with NotFound
- **THEN** ListByOrganizer fails with NotFound

#### Scenario: Non-admin reads a roster

- **WHEN** a signed-in caller without the admin role calls ListByOrganizer
- **THEN** it fails with PermissionDenied and no usecase runs

### Requirement: Get returns one Artist

Get, which only the admin console offers, SHALL take an ArtistId and fail with InvalidArgument, before any usecase runs, when it is missing or malformed. It SHALL run ArtistUseCase.Get and return the Artist; errors from the usecase SHALL be returned unchanged.

#### Scenario: Admin reads an artist

- **WHEN** a signed-in admin calls Get with the id of a registered Artist
- **THEN** that Artist is returned with its name

#### Scenario: Missing ArtistId

- **WHEN** Get is called without an ArtistId
- **THEN** it fails with InvalidArgument and no usecase runs

#### Scenario: Unknown artist

- **WHEN** ArtistUseCase.Get fails with NotFound
- **THEN** Get fails with NotFound

#### Scenario: Non-admin reads an artist

- **WHEN** a signed-in caller without the admin role calls Get
- **THEN** it fails with PermissionDenied and no usecase runs

### Requirement: ListByMbidStatus lists the artists in one MBID status

ListByMbidStatus, which only the admin console offers, SHALL take an mbid_status and fail with InvalidArgument, before any usecase runs, when it is missing or unspecified. It SHALL run ArtistUseCase.ListByMBIDStatus and return the Artists it returns, each with its name and MBID; errors from the usecase SHALL be returned unchanged.

#### Scenario: Admin lists the ambiguous artists

- **WHEN** a signed-in admin calls ListByMbidStatus with Ambiguous while two artists are Ambiguous
- **THEN** the two Artists are returned with their names and MBIDs

#### Scenario: Missing status

- **WHEN** ListByMbidStatus is called without an mbid_status
- **THEN** it fails with InvalidArgument and no usecase runs

#### Scenario: Non-admin lists artists by status

- **WHEN** a signed-in caller without the admin role calls ListByMbidStatus
- **THEN** it fails with PermissionDenied and no usecase runs

### Requirement: CorrectMbid sets the MBID an admin chose

CorrectMbid, which only the admin console offers, SHALL take an ArtistId and an MBID and fail with InvalidArgument, before any usecase runs, when either is missing or malformed. It SHALL run ArtistUseCase.CorrectMBID and return the corrected Artist; errors from the usecase SHALL be returned unchanged.

#### Scenario: Admin chooses a namesake

- **WHEN** a signed-in admin calls CorrectMbid for an Ambiguous artist with the MBID of one of its namesakes
- **THEN** the Artist is returned with that MBID and the catalog's name

#### Scenario: MBID of another artist

- **WHEN** ArtistUseCase.CorrectMBID fails with AlreadyExists
- **THEN** CorrectMbid fails with AlreadyExists

#### Scenario: Malformed MBID

- **WHEN** CorrectMbid is called with an MBID that is not 36 characters long
- **THEN** it fails with InvalidArgument and no usecase runs

#### Scenario: Non-admin corrects an MBID

- **WHEN** a signed-in caller without the admin role calls CorrectMbid
- **THEN** it fails with PermissionDenied and no usecase runs

### Requirement: Create registers an artist an admin names

Create on the admin artist service SHALL take a name and an MBID and fail with InvalidArgument, before any usecase runs, when the name is missing or empty or the MBID is not a UUID. It SHALL run ArtistUseCase.Create and return the registered Artist; errors from the usecase SHALL be returned unchanged. It is the only way to register an artist directly; the fan boundary does not offer it.

#### Scenario: Admin registers a test artist

- **WHEN** a signed-in admin calls Create with the name "E2E Test Artist" and a generated MBID
- **THEN** ArtistUseCase.Create runs and the registered Artist is returned

#### Scenario: Malformed MBID

- **WHEN** Create is called with an MBID that is not a UUID
- **THEN** it fails with InvalidArgument and no artist is created

#### Scenario: Non-admin registers an artist

- **WHEN** a signed-in caller without the admin role calls Create
- **THEN** it fails with PermissionDenied and no usecase runs
