# Bootstrap owner credentials on first sign in

## Purpose

The owner of a newly created Organizer sets up a passkey from a single
invitation email and lands in the organizer console signed in to their own
Organizer, without ever typing a code; when they lose their passkeys, an
admin sends them a passkey registration link.

```mermaid
eventmodeling
tf 01 ui Admin_Organizers
tf 02 cmd OrganizerUseCase_Create
tf 03 evt Organizer_Activated
tf 04 ui Member_HostedLogin
tf 05 ui Member_Home
```

## Requirements

### Requirement: Owner bootstraps credentials on first sign-in

The owner SHALL complete first sign-in by
**clicking the "accept" link of the invitation email** (never by transcribing a code) and registering a passkey.
On completion the owner SHALL be returned to the organizer console
authenticated (the Organization's post-setup redirect targets the console, as
Organization.Provision sets it up), landing on the Home of their own Organizer.

#### Scenario: Owner completes first sign-in via init link and passkey

- **WHEN** the owner opens their invitation ("accept invite") link and starts
  first sign-in
- **THEN** they SHALL register a passkey without transcribing any code, and be
  returned to the organizer console authenticated to their own Organizer's
  Organization

### Requirement: The owner identity is created without a password in one Organization

When an admin creates an Organizer (OrganizerUseCase.Create), the provisioning
of its Organization (Organization.Provision) SHALL create the owner identity in
the Organizer's Organization with a **verified email and no password**.
Organization resolution is bound to the
owner identity by the invitation itself — the owner cannot be routed to a
different Organization by supplying a different email (no cross-Organization
access).

#### Scenario: Owner is routed to their Organization by org-pinned entry

- **WHEN** the owner signs in (first-time via the invitation, or thereafter
  with their passkey)
- **THEN** the Organization SHALL be resolved from the owner's own identity and
  token — the invitation binds the owner identity to exactly one Organization —
  never by raw email domain
- **AND** supplying a different email SHALL NOT route them into a different
  Organization (no cross-Organization access)

### Requirement: Provisioning onboards the owner with one branded invitation email

When an admin creates an Organizer (OrganizerUseCase.Create), the provisioning
of its Organization (Organization.Provision) SHALL
onboard the owner using the identity provider's **standard invitation flow**:
the system creates an invite code for the owner identity and has the identity
provider send **one** branded invitation email whose
"accept" link opens the identity provider's own credential-setup page with the
code already carried in the link.

#### Scenario: Provisioning sends the invitation

- **WHEN** an admin creates an Organizer with the owner email `owner@example.com`
- **THEN** the identity provider sends one branded invitation email whose "accept" link opens its credential-setup page with the invite code carried in the link

### Requirement: The invitation email is the only message and keeps the credential private

The invitation email SHALL be the **only** message the owner must act on for
first sign-in (no separate "transport" email, and no second code email under the
normal single-entry flow). The credential (invite/verification code) SHALL
remain on the identity-provider surface and SHALL NOT be exposed in a
console/application URL.

#### Scenario: The invitation credential is never placed in a console URL

- **WHEN** the invitation email and its link are generated
- **THEN** the invite/verification code SHALL appear only on the identity
  provider surface and SHALL NOT appear in any console/application URL

### Requirement: Recovery from lost passkeys is started by an admin

Recovery from lost passkeys SHALL be **admin-initiated**: after verifying the
person through a channel that does not depend on their mailbox, an admin
removes the lost passkeys at the identity provider and has it send a passkey
registration link to the owner's verified email, consistent with the
Organization's passkey-primary policy that Organization.Provision sets up. The
product offers no screen or RPC for this.

#### Scenario: Recovery is an admin's registration link

- **WHEN** the owner cannot sign in because every passkey is lost
- **THEN** after verifying the owner, an admin removes the lost passkeys and
  a passkey registration link is sent to the owner's verified email, with no
  password or self-registration lane
