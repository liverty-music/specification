# components/entity/user/set-identity-email Specification

## Purpose

Gives a User's identity at the identity provider the User's email, as its address and as its sign-in name.

## Requirements

### Requirement: SetIdentityEmail sets the address and the sign-in name

SetIdentityEmail SHALL set the email and the sign-in name of the identity with the given provider user ID to the given address, together or not at all, and mark the address verified there, so the identity provider asks for no confirmation and sends no email. The identity's passkeys SHALL stay registered. Setting the same address again SHALL succeed.

#### Scenario: New address

- **WHEN** SetIdentityEmail runs with `new@example.com` for an identity whose sign-in name is `fan@example.com`
- **THEN** the fan signs in with `new@example.com` and their existing passkey, and `fan@example.com` signs in nobody

#### Scenario: Set twice

- **WHEN** SetIdentityEmail runs twice with the same address
- **THEN** both succeed

### Requirement: SetIdentityEmail reports why it could not

SetIdentityEmail SHALL fail with NotFound when no identity has the provider user ID, with AlreadyExists, changing nothing, when another identity has the sign-in name, with Unavailable when the identity provider cannot be reached, and with Internal on any other failure.

#### Scenario: Sign-in name taken

- **WHEN** another identity's sign-in name is `new@example.com`
- **THEN** SetIdentityEmail fails with AlreadyExists and the identity keeps its address and sign-in name

#### Scenario: Unknown identity

- **WHEN** no identity has the provider user ID
- **THEN** SetIdentityEmail fails with NotFound

#### Scenario: Identity provider down

- **WHEN** the identity provider cannot be reached
- **THEN** SetIdentityEmail fails with Unavailable
