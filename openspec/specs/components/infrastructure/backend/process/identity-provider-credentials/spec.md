# components/infrastructure/backend/process/identity-provider-credentials Specification

## Purpose
Keeps every credential that can change identities at the identity provider in one backend process, the identity service, which takes no requests from outside the cluster and serves each calling process only the operations it uses. A compromise of an API server then cannot take over fan accounts or Organizers' Organizations through the identity provider. The workflow worker, which also processes external data, may delete a fan identity so that an account removal can be completed.

## Requirements

### Requirement: Only the identity service holds an identity-provider credential

The identity service SHALL be the only backend process that holds a credential for the identity provider's management API. No other process SHALL have such a credential mounted or readable, including through a shared secret; this includes the fan, organizer, reception and admin console API servers, the series image process and the workflow worker.

#### Scenario: API server deployment

- **WHEN** the fan, organizer, reception or admin console API, the series image process or the workflow worker is deployed
- **THEN** no identity-provider management credential is mounted in it or readable by it

### Requirement: The identity service makes every change to an identity

The identity service SHALL make every change to an identity at the identity provider, on a request from:
- from the workflow worker: verification codes, passkey registration links, deleting a removed account's identity, and finding and deleting an Organizer's Organization;
- from the fan API: confirming an email address with the code from a verification email, and nothing else;
- from the admin console API: creating, provisioning and deactivating an Organizer's Organization.

#### Scenario: Fan requests a verification resend

- **WHEN** a signed-in fan requests a verification resend through the fan API
- **THEN** the fan API starts the request, the workflow worker asks the identity service for a new code, and the workflow worker emails the code to the address

#### Scenario: Fan confirms an email address

- **WHEN** a fan confirms their address from the email verification screen
- **THEN** the fan API asks the identity service to confirm it with the code, and the identity service confirms it

#### Scenario: Fan deletes their account

- **WHEN** a fan deletes their own account through the fan API
- **THEN** the workflow worker asks the identity service to delete that fan's identity, and the identity service deletes it

#### Scenario: Admin deletes a fan

- **WHEN** an admin deletes a fan through the admin console API
- **THEN** the workflow worker asks the identity service to delete the fan's identity

### Requirement: The identity service takes only the requests each calling process uses

The identity service SHALL take no requests from outside the cluster. Each calling process SHALL reach only the identity-service operations it uses, and every other process SHALL reach none. A request for an operation outside the caller's set SHALL be refused and SHALL change nothing.

#### Scenario: Operation outside the caller's set

- **WHEN** the fan API or the admin console API asks the identity service to delete a fan identity
- **THEN** the request is refused and the identity is unchanged

#### Scenario: Fan API asks for another operation

- **WHEN** the fan API asks the identity service to send a verification email or to create an Organizer's Organization
- **THEN** the request is refused and nothing changes

#### Scenario: Process with no access

- **WHEN** any process other than the workflow worker, the admin console API and the fan API sends a request to the identity service
- **THEN** the request does not reach the identity service

#### Scenario: Request from outside the cluster

- **WHEN** a request from the internet is aimed at the identity service
- **THEN** it does not reach the identity service

### Requirement: API servers check sign-in tokens with a credential of their own

The fan, organizer and admin console API servers SHALL each hold a credential of their own that only lets them ask the identity provider whether a sign-in token is valid; it can neither read nor change identities through the management API. No other process SHALL have another process's such credential.

#### Scenario: Signed-in calls keep working

- **WHEN** a caller calls a signed-in procedure of the fan, organizer or admin console API with a valid token
- **THEN** the server checks the token with its own token-checking credential, without any management credential

### Requirement: Only the workflow worker has an Organizer's Organization deleted

The identity service SHALL find and delete the Organization of an Organizer that is being deleted on a request from the workflow worker, and SHALL refuse that request from every other process.

#### Scenario: Admin deletes an Organizer

- **WHEN** an admin deletes a deactivated Organizer through the admin console API
- **THEN** the workflow worker asks the identity service to delete its Organization

#### Scenario: Admin console API asks to delete an Organization

- **WHEN** the admin console API asks the identity service to delete an Organization
- **THEN** the request is refused and the Organization remains
