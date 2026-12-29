# Organization.Provision

## Purpose

Sets up an Organizer's recorded Organization for signing in to the organizer console, with the owner identity that holds the owner role.

## Requirements

### Requirement: Provision sets up the Organization and its owner

Provision SHALL take an Organizer, its recorded Organization and the owner email. It SHALL make sure that:

- the Organization may use the organizer console;
- an identity exists in the Organization with the owner email as its email, the user name `<owner email> (<short name>)` and the owner role.

#### Scenario: Organizer is provisioned

- **WHEN** Provision runs for the Organizer `xx-records` with the owner email `band@example.com`
- **THEN** an identity with the email `band@example.com` and the user name `band@example.com (xx-records)` holds the owner role in that Organization and is invited to register a passkey

### Requirement: Provision sets up the Organization's sign-in

Provision SHALL make sure that:

- the Organization's identities sign in to the organizer console with a passkey and no password, by typing their email;
- the Organization tells a person who types an email that names no identity there that it is unknown, instead of continuing as if it existed.

#### Scenario: Sign-in of a new Organization

- **WHEN** Provision runs for an Organizer
- **THEN** its Organization's identities sign in to the organizer console with a passkey and no password by typing their email, and a person who types an email that names no identity there is told it is unknown

### Requirement: The owner is invited and other identities are unchanged

The Organization's identity with the owner email and the owner role SHALL receive an invitation email whose link lets them register a passkey. The owner email MAY already be the email of an identity in another Organization - a fan account, an admin or another Organizer's owner - and that identity is neither used nor changed.

#### Scenario: Owner email of a fan account

- **WHEN** the owner email is the email of a fan account
- **THEN** a separate identity with that email is created in the Organizer's Organization and the fan account is unchanged

### Requirement: Provision is repeatable for the Organization

Provision SHALL be keyed on the Organization: a repeated call SHALL NOT create a second owner identity, and a later call SHALL complete the steps that are missing. An Organization for which Provision succeeded SHALL always have an identity holding the owner role. When the sign-in service rejects the email or the user name, it SHALL fail with InvalidArgument. When any other step fails, it SHALL fail with Internal.

#### Scenario: Repeated call

- **WHEN** Provision runs again for an Organization it already provisioned
- **THEN** it creates nothing new

#### Scenario: Retry after a partial failure

- **WHEN** Provision failed part-way and runs again for the same Organization
- **THEN** it completes the missing steps, and the owner identity holds the owner role

#### Scenario: Email rejected by the sign-in service

- **WHEN** the sign-in service rejects the owner email
- **THEN** Provision fails with InvalidArgument and creates no identity
