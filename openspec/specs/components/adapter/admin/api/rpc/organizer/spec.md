# Admin OrganizerService RPC

## Purpose

The admin-facing Organizer service boundary: who may manage Organizers, what the boundary validates, and which OrganizerUseCase method each call runs.

## Requirements

### Requirement: Only admins manage Organizers

Every request SHALL carry a valid sign-in, or fail with Unauthenticated, and the caller SHALL hold the admin role, or the request fails with PermissionDenied and has no effect.

#### Scenario: Not signed in

- **WHEN** a request has no valid sign-in
- **THEN** it fails with Unauthenticated

#### Scenario: Non-admin cannot create an Organizer

- **WHEN** a caller without the admin role calls Create
- **THEN** it fails with PermissionDenied and no Organizer is created

#### Scenario: Non-admin cannot list Organizers

- **WHEN** a caller without the admin role calls List or Get
- **THEN** it fails with PermissionDenied

#### Scenario: Non-admin sets a rate

- **WHEN** a caller without the admin role calls SetPlatformFeeRate
- **THEN** it fails with PermissionDenied and the rate is unchanged

### Requirement: Requests are validated before a usecase runs

The boundary SHALL fail with InvalidArgument, before any usecase runs, when:
- a required OrganizerId or ArtistId is missing or malformed;
- any of SetBusinessDetails' legal name, representative name, business address, business phone number and contact email is missing;
- SetPlatformFeeRate's rate is missing.

#### Scenario: Missing OrganizerId

- **WHEN** Get, AssociateArtist, DisassociateArtist, Deactivate, SetBusinessDetails or SetPlatformFeeRate is called without an OrganizerId
- **THEN** it fails with InvalidArgument

#### Scenario: Missing rate

- **WHEN** SetPlatformFeeRate is called without a rate
- **THEN** it fails with InvalidArgument and the rate is unchanged

### Requirement: Create's name, short name and owner email are validated before a usecase runs

The boundary SHALL fail with InvalidArgument, before any usecase runs, when:
- Create's name is not 1 to 200 characters;
- Create's short name is missing or is not a valid short name in the terms of the Organizer entity;
- Create's owner email is not an email address of at most 165 characters.

#### Scenario: Name too long

- **WHEN** Create is called with a 201-character name
- **THEN** it fails with InvalidArgument and no Organizer is created

#### Scenario: Malformed short name

- **WHEN** Create is called with the short name `XX Records`
- **THEN** it fails with InvalidArgument and no Organizer is created

#### Scenario: Malformed owner email

- **WHEN** Create is called with an owner email that is not an email address
- **THEN** it fails with InvalidArgument

### Requirement: Each call runs one OrganizerUseCase method and returns the short name

Each call SHALL run one usecase method:
- Create SHALL run OrganizerUseCase.Create with the name, the short name and the owner email and return the created Organizer.
- Get and List SHALL run OrganizerUseCase.Get and OrganizerUseCase.List for any Organizer the admin names.
- AssociateArtist, DisassociateArtist, Deactivate, Delete, SetBusinessDetails and SetPlatformFeeRate SHALL run the usecase method of the same name.

An Organizer is returned with its short name.

#### Scenario: Admin deletes a deactivated Organizer

- **WHEN** an admin calls Delete for a deactivated Organizer
- **THEN** OrganizerUseCase.Delete runs and the call succeeds with an empty response

#### Scenario: Admin records business details

- **WHEN** an admin calls SetBusinessDetails with all five business details
- **THEN** OrganizerUseCase.SetBusinessDetails runs and the Organizer is returned with them

### Requirement: Errors from the OrganizerUseCase are returned unchanged

Errors from the usecase SHALL be returned unchanged.

#### Scenario: Delete refused

- **WHEN** OrganizerUseCase.Delete fails with FailedPrecondition
- **THEN** Delete fails with FailedPrecondition

#### Scenario: Short name already used

- **WHEN** OrganizerUseCase.Create fails with AlreadyExists for the short name
- **THEN** Create fails with AlreadyExists

### Requirement: What a returned Organizer carries

An Organizer SHALL be returned with its id, name, short name, status, legal name, representative name, business address, business phone number, contact email and platform fee rate. The status is one of provisioning, active and deactivated, as the Organizer entity defines it.

#### Scenario: Admin lists Organizers in every status

- **WHEN** an admin lists Organizers while a provisioning, an active and a deactivated Organizer exist
- **THEN** each is returned with its own status: provisioning, active and deactivated

#### Scenario: Admin reads any Organizer

- **WHEN** an admin calls Get for a deactivated Organizer
- **THEN** it returns that Organizer's id, name, short name, status deactivated, business details and platform fee rate

### Requirement: The artist service lists an Organizer's Artists

The admin Organizer service SHALL NOT list an Organizer's Artists; the admin artist service does (ListByOrganizer).

#### Scenario: Admin lists Organizers and inspects a roster

- **WHEN** an admin lists Organizers and then requests one Organizer's Artists
- **THEN** it returns every Organizer with its short name, and the Artists that Organizer represents come from the admin artist service's ListByOrganizer, not from the Organizer service
