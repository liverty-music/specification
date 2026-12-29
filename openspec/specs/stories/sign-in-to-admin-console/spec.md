# Sign in to admin console

## Purpose

The developer admin console frontend foundation: an entry HTML of its own in the `frontend` repo, bundle-isolated from the consumer SPA, authenticated via Zitadel OIDC (admin org + Google Workspace IDP), with an authenticated route guard and a post-login welcome page that links to the console's screens.

## Requirements

### Requirement: Admin Console Authentication

The admin console SHALL authenticate users through Zitadel OIDC (PKCE, no client
secret) scoped to the `admin` role org, carrying the admin org id in the
`urn:zitadel:iam:org:id:<id>` scope so that Zitadel applies the admin org's
Google Workspace IDP login policy rather than the consumer product-org policy;
only accounts that can complete the Google Workspace sign-in SHALL gain access,
since authentication itself is the access boundary. Admin APIs
additionally require the admin role.

#### Scenario: Internal developer signs in

- **WHEN** an internal user with a Google Workspace account initiates sign-in on
  the admin console
- **THEN** they are redirected through the admin org's Google IDP and, on success,
  returned authenticated to the admin console

#### Scenario: Non-Workspace account cannot enter

- **WHEN** a user without an eligible Google Workspace account attempts to sign in
- **THEN** they cannot complete authentication and are not granted access to the
  admin console

#### Scenario: Org scope drives the login policy

- **WHEN** the admin console starts its OIDC sign-in flow
- **THEN** the request carries the admin org id in the
  `urn:zitadel:iam:org:id:<id>` scope so Zitadel applies the admin org login
  policy rather than the consumer product-org policy

### Requirement: Every admin console route requires sign-in except the OIDC callback

Every admin console route SHALL
require authentication by default: an unauthenticated visitor MUST be
redirected into the sign-in flow before any admin content renders, with the
OIDC callback route as the only exception, where the console completes the
OIDC code exchange and establishes the authenticated session.

#### Scenario: Unauthenticated access is redirected

- **WHEN** an unauthenticated visitor navigates to any admin console route other
  than the auth callback
- **THEN** they are redirected into the Zitadel sign-in flow and no admin content
  is shown

#### Scenario: Callback completes the session

- **WHEN** Zitadel redirects back to the admin console's `/auth/callback`
- **THEN** the console completes the OIDC code exchange and establishes the
  authenticated session

### Requirement: A welcome page opens after authentication

After successful
authentication the admin console SHALL open a welcome page that links to the
approval queue, approved concerts, Organizers and users screens.

#### Scenario: Welcome page after login

- **WHEN** an authenticated developer lands on the admin console root
- **THEN** a welcome page is shown with links to the approval queue, approved concerts, Organizers and users screens
