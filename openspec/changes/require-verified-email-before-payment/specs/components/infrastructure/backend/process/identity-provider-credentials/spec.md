## MODIFIED Requirements

### Requirement: The identity service makes every change to an identity

The identity service SHALL make every change to an identity at the identity provider, on a request from:
- from the workflow worker: a changed email address, passkey registration links, deleting a removed account's identity, and finding and deleting an Organizer's Organization;
- from the admin console API: creating, provisioning and deactivating an Organizer's Organization.

#### Scenario: Fan requests a verification resend

- **WHEN** a signed-in fan requests a verification resend through the fan API
- **THEN** the workflow worker emails a new code to the address, and the identity service is not asked

#### Scenario: Fan confirms an email address

- **WHEN** a fan confirms a new address
- **THEN** the workflow worker asks the identity service to give it to the fan's identity, and the fan API asks it nothing

#### Scenario: Fan deletes their account

- **WHEN** a fan deletes their own account through the fan API
- **THEN** the workflow worker asks the identity service to delete that fan's identity, and the identity service deletes it

#### Scenario: Admin deletes a fan

- **WHEN** an admin deletes a fan through the admin console API
- **THEN** the workflow worker asks the identity service to delete the fan's identity

### Requirement: The identity service takes only the requests each calling process uses

The identity service SHALL take no requests from outside the cluster. Each calling process SHALL reach only the identity-service operations it uses, and every other process SHALL reach none. A request for an operation outside the caller's set SHALL be refused and SHALL change nothing.

#### Scenario: Operation outside the caller's set

- **WHEN** the admin console API asks the identity service to delete a fan identity
- **THEN** the request is refused and the identity is unchanged

#### Scenario: Fan API asks for another operation

- **WHEN** the fan API sends any request to the identity service
- **THEN** it does not reach the identity service and nothing changes

#### Scenario: Process with no access

- **WHEN** any process other than the workflow worker and the admin console API sends a request to the identity service
- **THEN** the request does not reach the identity service

#### Scenario: Request from outside the cluster

- **WHEN** a request from the internet is aimed at the identity service
- **THEN** it does not reach the identity service
