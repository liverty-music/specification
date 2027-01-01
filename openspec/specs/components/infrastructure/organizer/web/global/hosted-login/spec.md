# Hosted Login

## Purpose

The static Zitadel platform scaffolding for one Organization per Organizer:
a shared, actor-named `organizer-console` project (roles + apps) owned by the
product org, a dedicated provisioner machine user, and the login policy that
every Organizer's Organization, provisioned at runtime, must receive. Per-Organizer orgs,
the domain entity, the console, and the API server are separate changes.

## Requirements

### Requirement: Organizers' Organizations use a passkey-primary login policy with a designed recovery path

Every Organizer's Organization SHALL be given an **explicit** login policy — it SHALL NOT inherit the instance default (admin Google-IdP-only) policy. The policy SHALL make **passkeys the primary credential**. A **recovery path MUST exist** — passkey-only with **no** recovery is prohibited. The policy SHALL NOT rely on a hard `allowLocalAuthentication=false` lockdown.

#### Scenario: A provisioned Organization has the passkey-primary policy

- **WHEN** an Organizer's Organization is provisioned
- **THEN** it SHALL have an explicitly set login policy, not the inherited admin default
- **AND** the policy SHALL be passkey-primary with **local authentication enabled** (`passwordlessType=PASSWORDLESS_TYPE_ALLOWED`, `allowUsernamePassword=true`, `allowRegister=false`) and every identity SHALL be created with no password
- **AND** `allowExternalIDP` SHALL be enabled, `ignoreUnknownUsernames` SHALL be disabled and login with email SHALL be enabled
- **AND** `hidePasswordReset` SHALL be enabled, and every check lifetime SHALL be the instance default (240h, 240h, 720h, 18h, 12h), never 0, on a new policy and when an existing policy is converged on re-provisioning

### Requirement: The login policy makes the passkey the first credential

The login policy SHALL set:

- `passwordlessType = PASSWORDLESS_TYPE_ALLOWED` — passkeys enabled and primary; the Organizer's members enroll a passkey on first sign-in.
- `disableLoginWithEmail = false` — people sign in by typing their email; their user name is never typed.

Passkey-primary / "no passwords" is expressed by `passwordlessType=ALLOWED` **plus never setting a password on an identity**, NOT by disabling local authentication.

#### Scenario: Owner completes first login by enrolling a passkey

- **WHEN** Liverty Music creates a no-password identity and the person opens the invitation and enrolls a passkey
- **THEN** the person SHALL complete first sign-in by enrolling a passkey via the invitation flow
- **AND** on later sign-ins they SHALL type their email and use that passkey

### Requirement: The login policy keeps local authentication enabled

The login policy SHALL set `allowUsernamePassword = true` — **local authentication is enabled.** Despite its name, this field gates ALL local authentication (user name or email plus **passkey** OR password), not only passwords: with it disabled, the hosted login renders no entry form and, with no external IdP configured, the invited person is left with an empty login card.

#### Scenario: The policy renders a usable login and returns the member to the console

- **WHEN** an invited person reaches the Organization's hosted login
- **THEN** local authentication SHALL be available (no empty login card)
- **AND** after the person completes passkey setup via the invitation flow, the identity provider SHALL redirect them to the organizer console (`defaultRedirectUri`)

### Requirement: The login policy returns the invited person to the console

The login policy SHALL set `defaultRedirectUri = <organizer console origin>/?org_id=<Organization id>` — after the invited person completes credential setup via the invitation flow (which runs outside any in-flight OIDC request), the identity provider SHALL redirect them to the organizer console, from which the console completes sign-in.

#### Scenario: Credential setup finished

- **WHEN** an invited person completes credential setup via the invitation flow
- **THEN** the identity provider redirects them to the organizer console with the `org_id` of their Organization

### Requirement: The hosted login offers no registration and no password reset

The login policy SHALL set:

- `allowRegister = false` — no open self-registration; identities are created by Liverty Music for vetted Organizers only.
- `hidePasswordReset = true` — the hosted login offers no password reset, its only self-service path to set a password while local authentication must stay enabled for passkeys.

#### Scenario: Self-service on the hosted login

- **WHEN** a person opens the hosted login of an Organizer's Organization
- **THEN** it offers neither registration nor a password reset

### Requirement: An Organizer may federate its own identity provider

The login policy SHALL set:

- `allowExternalIDP = true` — permit OIDC federation so an Organizer that already has a workspace IdP can federate.

#### Scenario: Organizer with a workspace IdP

- **WHEN** an Organizer that already has a workspace IdP wants its members to sign in with it
- **THEN** its Organization's login policy permits the federation over OIDC

### Requirement: An email unknown to the Organization is reported as unknown

The login policy SHALL set `ignoreUnknownUsernames = false` — an email that names no identity in this Organization is reported as unknown. With it on, the hosted login passes the typed email, not the identity's user name, to the passkey step, and the identity provider cannot match an email to a user name of the form `<email> (<short name>)`, so a passkey sign-in typed by email fails (verified in production on 2026-10-15).

#### Scenario: Unknown email typed

- **WHEN** a person types an email that names no identity in the Organization
- **THEN** the hosted login reports the email as unknown

### Requirement: Reporting an unknown email reveals only one Organization's identities

What reporting an unknown email makes visible SHALL be only whether an email has an identity in this one Organization, to someone who already holds the Organization's address; the product organization keeps hiding unknown emails.

#### Scenario: Email with an identity in another Organization only

- **WHEN** a person types an email that has an identity in another Organization and none in this one
- **THEN** this Organization's hosted login reports the email as unknown

### Requirement: Check lifetimes are never omitted from the login policy

The login policy SHALL have its check lifetimes set explicitly to the identity provider's instance defaults (Zitadel v4.19.4 `cmd/defaults.yaml`): password check 240h, external login check 240h, MFA init skip 720h, second factor check 18h, multi-factor check 12h. Omitted lifetimes are stored as 0, and the identity provider's console then refuses to save the policy ("Form contains invalid value(s).").

#### Scenario: Lifetimes of an Organization's login policy

- **WHEN** an Organizer's Organization is given its login policy
- **THEN** the policy's check lifetimes are 240h for the password check, 240h for the external login check, 720h for the MFA init skip, 18h for the second factor check and 12h for the multi-factor check

### Requirement: Recovery of a lost passkey is admin-initiated

Recovery SHALL be **admin-initiated**: after out-of-band verification, an admin removes the lost passkeys and has the identity provider send a passkey registration link to the person's verified email; optionally with an email magic-link/OTP self-serve fallback; any non-passkey fallback lane SHALL be step-up protected so it is not a weaker bypass.

Synced passkeys (iCloud Keychain / Google Password Manager) survive single-device loss, so a second **hardware** authenticator is NOT mandated.

#### Scenario: A recovery path exists for a lost passkey

- **WHEN** a person loses access to their passkey(s)
- **THEN** after out-of-band verification, an admin SHALL be able to remove the lost passkeys and send the person a passkey registration link
- **AND** any non-passkey fallback lane SHALL be step-up protected

### Requirement: An address only names which Organization's sign-in to open

**The Organization is bound to the person's identity; an address only names which Organization's sign-in to open.** The single OIDC app serves all Organizers. The console SHALL name the Organization from `?org=<short name>`, `?org_id=<Organization id>` or the Organization remembered on the device, which selects that Organization's login policy and grants nothing; the token's Organization is authoritative.

#### Scenario: Email-domain discovery is a future optional enhancement

- **WHEN** a later change enables type-email-only routing for an Organizer that has a **verified** custom domain (typically alongside enterprise SSO)
- **THEN** that enhancement MAY route from the find-organizer screen by the verified domain
- **AND** it SHALL remain additive — the Organization named by the console stays the baseline
- **AND** this change neither requires nor implements domain discovery

### Requirement: The login policy leaves email-domain discovery off

The login policy SHALL leave `allowDomainDiscovery` off: email-domain discovery is **NOT required**.

#### Scenario: Domain discovery of a provisioned Organization

- **WHEN** an Organizer's Organization is provisioned
- **THEN** its login policy has `allowDomainDiscovery` off

### Requirement: A person is never routed or admitted to a different Organization

A person SHALL NOT be routed to a different Organization by supplying a different email, and a session belonging to a different Organization SHALL NOT satisfy an entry for this one (the console enforces the token's Organization — see `organizer-shell`).

#### Scenario: Organization is resolved by org-pinned entry for every member

- **WHEN** any person (consumer / free-mail such as `gmail.com`, or a custom domain) signs in, whose email may also be a fan account's
- **THEN** the Organization SHALL be the one the console named and the person's own identity confirms, never one derived from the email domain
- **AND** a person SHALL NOT be routed into a different Organization by supplying a different address, and a session belonging to a different Organization SHALL NOT satisfy an entry for this one
- **AND** no per-Organizer domain verification SHALL be required for this path

### Requirement: Every console sign-in names one Organization

The organizer console SHALL start every sign-in tied to exactly one Organizer's Organization and SHALL never start a sign-in that names none, because such a sign-in matches the fan account of a person whose fan and Organizer emails are the same.

#### Scenario: Owner whose email is also a fan account

- **WHEN** the owner of `xx-records`, whose fan account has the same email, opens `https://organizer.liverty-music.app/?org=xx-records` and types that email
- **THEN** they sign in with the passkey of their identity in xx-records' Organization, shown as `<email> (xx-records)`, not with the fan account

#### Scenario: Device that remembers no Organization

- **WHEN** the console is opened on a device with no remembered Organization and no Organization in its address
- **THEN** no sign-in starts and the find-organizer screen is shown

### Requirement: The console remembers the Organization of the last admitting sign-in

After a sign-in to an Organization admits the member, the console SHALL remember that Organization on the device and name it in the next sign-in there, until a later sign-in admits the member to another. An Organization named only by an address whose sign-in did not admit the member SHALL NOT be remembered and SHALL NOT replace the remembered one.

#### Scenario: Link to an Organizer that does not exist

- **WHEN** someone opens `https://organizer.liverty-music.app/?org=gone-records` on a device with no remembered Organization, the sign-in does not admit them, and they then open the console without the link
- **THEN** no sign-in starts and the find-organizer screen is shown

#### Scenario: Failed link keeps the remembered Organization

- **WHEN** an owner whose device remembers xx-records' Organization opens `https://organizer.liverty-music.app/?org=gone-records`, that sign-in does not admit them, and they then open the console without the link
- **THEN** the sign-in for xx-records' Organization starts

### Requirement: The sign-in screen asks for the email alone

The sign-in screen SHALL ask for the email alone: it SHALL show no domain or other text after the email field, since people type their whole email.

#### Scenario: Sign-in screen asks for the email alone

- **WHEN** the console opens the sign-in for `xx-records`
- **THEN** the email field shows nothing after it, such as `@xx-records.auth.liverty-music.app`, and the whole typed email signs the owner in

### Requirement: The invitation flow sets up no password

The hosted login SHALL offer no Password choice in the invitation flow or at first sign-in, and SHALL show its not-found page for any page that would set a password, also when that page's address is typed. The same hosted login serves fans, so the rules of the fan hosted login's "The hosted login offers no way to set a password" apply here unchanged.

#### Scenario: Set-password page opened by address

- **WHEN** an invited person opens the set-password page by typing its address
- **THEN** the hosted login shows its not-found page and no password is set

### Requirement: An invited person can set up a passkey as their only stored credential

An invited person SHALL be able to set up a passkey as the only credential stored with their identity in the Organizer's Organization; signing in through an identity provider the Organization federates with stays available where the Organization has one.

#### Scenario: Invited person chooses a credential

- **WHEN** an invited person opens the invitation and the hosted login asks which credential to set up
- **THEN** Passkey is offered and Password is not, and after enrolling the passkey they arrive at the organizer console
- **AND** an identity provider the Organization federates with, if any, is still offered

### Requirement: Nobody outside Liverty Music can create an Organization

Only Liverty Music SHALL create Organizations: one per Organizer when the Organizer is provisioned, and those that hold the platform's own identities. The identity provider's built-in registration form, `https://auth.liverty-music.app/ui/login/register/org`, lets anyone create an Organization and own it, so it SHALL be closed, and SHALL stay closed after an upgrade of the identity provider.

#### Scenario: Registration form opened by address

- **WHEN** anyone opens `https://auth.liverty-music.app/ui/login/register/org`
- **THEN** the identity provider answers 404 and shows no form

#### Scenario: Registration sent without the form

- **WHEN** anyone sends the registration form's data to that address without opening the form
- **THEN** the identity provider refuses the request and creates no Organization

### Requirement: An Organization proves that it owns a domain before the domain counts

A verified domain claims every user of the other Organizations whose user name ends in `@<domain>`: the identity provider renames them, and anyone can then take their old login names. The identity provider SHALL therefore keep a domain that an Organization's owner adds unverified until a DNS or HTTP check proves that the owner controls it, in every Organization, and SHALL keep doing so after an upgrade of the identity provider.

#### Scenario: Owner adds a domain they do not control

- **WHEN** the owner of an Organization adds `gmail.com` to it
- **THEN** the domain stays unverified
- **AND** a fan whose user name ends in `@gmail.com` keeps it and signs in as before

### Requirement: The domain the identity provider gives a new Organization needs no check

The domain under `auth.liverty-music.app` that the identity provider gives each new Organization SHALL need no check, because Liverty Music owns it.

#### Scenario: Organizer is provisioned while domains are checked

- **WHEN** Liverty Music provisions the Organizer `xx-records`
- **THEN** its Organization has the verified domain `xx-records.auth.liverty-music.app` without a DNS or HTTP check

### Requirement: A member's passkey carries the user name and no second name

A passkey registered at an Organization's hosted login SHALL be given the person's user name, `<email> (<short name>)`, as its name and an empty display name, whether it is registered from the invitation, added later or registered from a recovery link. The user name alone tells it apart from the same person's fan passkey.

#### Scenario: Owner sets up a passkey from the invitation
- **WHEN** the invited owner of `xx-records` with the email `rin@example.com` registers a passkey
- **THEN** the passkey's name is `rin@example.com (xx-records)` and its display name is empty

#### Scenario: Fan and owner with the same email
- **WHEN** a person has a fan passkey and an owner passkey of `xx-records`, both for `rin@example.com`
- **THEN** the two passkeys' names are `rin@example.com` and `rin@example.com (xx-records)`

### Requirement: The sign-in field asks for the email address

The hosted login's sign-in screen SHALL label its one input as the email address, in Japanese and in English.

#### Scenario: Member's sign-in field asks for the email address
- **WHEN** an Organizer's member opens the sign-in screen from the organizer console
- **THEN** the input is labelled メールアドレス in Japanese and Email in English
