# Maintain authenticated session

## Purpose

JWT-based authentication for user-specific operations in the backend. This capability validates JWT tokens from ZITADEL using their JWKS endpoint to authenticate API requests and scope operations to individual users.

## Requirements

### Requirement: Silent token refresh strategy
The frontend SHALL refresh access tokens silently at four points: (1) at boot, if the stored access token is already expired; (2) on
**resume to the foreground** (`visibilitychange` to `visible`), if the stored
access token is expired or expires within 60 seconds; (3) before an RPC is sent
(see *Refresh before a request*); (4) reactively, when an RPC returns
`Unauthenticated`. Resume-time refresh warms
the token *before* the user's next action.

#### Scenario: Boot with valid access token
- **WHEN** the app boots and the stored access token is not expired
- **THEN** the app SHALL proceed without calling `signinSilent()`

#### Scenario: Boot with expired access token
- **WHEN** the app boots and the stored access token is expired
- **THEN** the app SHALL call `signinSilent()` once via `restoreSession()`
- **AND** if `signinSilent()` succeeds, the user session SHALL be restored transparently
- **AND** if `signinSilent()` fails, the user SHALL start the session unauthenticated

### Requirement: No proactive background renewal timer runs
The frontend SHALL
NOT run a proactive background renewal timer (`automaticSilentRenew` stays
disabled).

**Rationale**: With Zitadel refresh token rotation, a *background timer* running
concurrently with a service-worker page reload causes both the old and new page
to use the same refresh token, resulting in `RefreshTokenInvalid (400)` and
forced logout — so the timer stays off.

#### Scenario: No background timer
- **WHEN** the access token is about to expire during an active, foreground session
- **THEN** the app SHALL NOT proactively refresh the token on a timer
- **AND** the token SHALL be refreshed on the next resume event or before the
  next RPC, whichever comes first

### Requirement: The resume-time refresh is not a timer
The resume-time refresh SHALL NOT be a timer:
it SHALL fire only on an explicit foreground-resume event, at most once per resume,
through the shared single-flight guard, so it does not reintroduce the rotation
race. It closes the gap the timer cannot cover — `oidc-client-ts`
`automaticSilentRenew` abandons renewal once the access token is already expired
(issue #2012) and browsers throttle background-tab timers, so neither would
refresh a token that went cold while the tab was idle.

#### Scenario: Resume from idle with an expired access token
- **WHEN** the app returns to the foreground (`visibilitychange` to `visible`)
  after an idle period
- **AND** the stored user is authenticated but the access token is expired or
  expires within 60 seconds
- **THEN** the app SHALL perform a single silent refresh before the user's next
  RPC
- **AND** if it succeeds, subsequent RPCs SHALL use the fresh token with no
  visible interruption
- **AND** the refresh SHALL be de-duplicated with any in-flight refresh (at most
  one `signinSilent()` for concurrent triggers)

#### Scenario: Resume with a still-valid access token
- **WHEN** the app returns to the foreground and the stored access token is valid
  for more than 60 seconds
- **THEN** the app SHALL NOT trigger a resume-time refresh

### Requirement: An Unauthenticated RPC is retried once after a silent refresh
**Reactive refresh contract**: when an authenticated caller's RPC returns
`Unauthenticated`, the app SHALL perform a silent refresh and then **retry the
original request once** with the new access token. The retry is bounded to a
single attempt per request: if the retried request also returns
`Unauthenticated`, the app SHALL NOT refresh-and-retry again (no unbounded
loop) — it SHALL treat the session as unrecoverable (see *Graceful session
re-authentication*).

#### Scenario: Reactive refresh retries the original request once
- **WHEN** an authenticated caller's RPC returns `Unauthenticated`
- **THEN** the app SHALL perform a silent refresh
- **AND** if the refresh succeeds, the app SHALL retry the original request once
  with the new access token
- **AND** the retried request's result SHALL be returned to the caller (a success
  is transparent; the caller never observes the initial `Unauthenticated`)

#### Scenario: Refresh-and-retry is bounded to once per request
- **WHEN** the retried request also returns `Unauthenticated`
- **THEN** the app SHALL NOT trigger another refresh-and-retry for that request
- **AND** the session SHALL be treated as unrecoverable

### Requirement: All refresh triggers share one in-flight refresh
**Single-flight**: all four refresh points, and every concurrent trigger within
them, SHALL share **one** in-flight refresh so that at most one `signinSilent()`
runs at a time. This
single-flight guarantee is the direct antidote to the Zitadel refresh-token
rotation race the disabled background timer was avoiding.

#### Scenario: Concurrent triggers share one refresh (single-flight)
- **WHEN** multiple refresh triggers occur close together (e.g. several RPCs
  return `Unauthenticated` at once, or a resume event coincides with an
  in-flight boot-time restore)
- **THEN** the app SHALL execute at most one `signinSilent()` call
- **AND** all waiting callers SHALL observe the result of that single refresh

### Requirement: An early Unauthenticated RPC joins the boot-time refresh
Single-flight includes the boot-time restore and the reactive interceptor:
an early RPC that 401s while boot-time restore is still in flight MUST join the
in-flight refresh rather than start a second, concurrent `signinSilent()`.

#### Scenario: Early 401 during the boot-time restore
- **WHEN** an RPC returns `Unauthenticated` while the boot-time restore is still in flight
- **THEN** it joins the in-flight refresh and no second `signinSilent()` is started

### Requirement: Refresh before a request
When an RPC is about to be sent and the stored access token is expired or expires
within 60 seconds, the frontend SHALL refresh it first and send the RPC with the
new access token. When Zitadel rejects the refresh token, the session is
unrecoverable and the RPC SHALL NOT be sent. When the connection cuts the refresh
off, the RPC SHALL be sent with the stored access token.

#### Scenario: Request with an access token about to expire
- **WHEN** the app sends several RPCs at once and the stored access token expires
  in 30 seconds
- **THEN** the app SHALL refresh the token once
- **AND** every one of the RPCs SHALL be sent with the new access token

#### Scenario: Refresh token rejected before a request
- **WHEN** a signed-in user's app sends an RPC and Zitadel rejects the refresh
  token
- **THEN** the app SHALL NOT send the RPC
- **AND** the session SHALL be treated as unrecoverable, also when the caller of
  the RPC has given up meanwhile

#### Scenario: Refresh before a request cut off by the connection
- **WHEN** the connection cuts off the refresh before an RPC, and the RPC then
  returns `Unauthenticated`
- **THEN** the app SHALL refresh once more and retry the RPC once

### Requirement: Tabs refresh one at a time
The tabs of an app share the stored session, and its refresh token works once.
Tabs SHALL refresh one after another, and a tab that waited SHALL use the session
the other tab stored instead of refreshing again.

#### Scenario: Two tabs need a new access token
- **WHEN** two tabs of the app send an RPC at the same time and the stored access
  token expires in 30 seconds
- **THEN** one tab SHALL refresh the token and the other SHALL use the result
- **AND** the user SHALL stay signed in in both tabs

### Requirement: When a session is unrecoverable
A session SHALL be unrecoverable when Zitadel rejects its refresh token, or when a
retried RPC still returns `Unauthenticated`. Whatever found it so, the app SHALL
handle it as *Graceful session re-authentication* says. When the connection cuts a
refresh off, the app SHALL keep the session, and the RPC SHALL fail as retryable.

#### Scenario: Connection cuts off the refresh
- **WHEN** one or more RPCs return `Unauthenticated` and the connection cuts off
  the refresh they share
- **THEN** each of the RPCs SHALL fail, and the user SHALL stay signed in

#### Scenario: Refresh token rejected with no RPC waiting
- **WHEN** Zitadel rejects the refresh token on return to the foreground, while no
  RPC is waiting
- **THEN** the next RPC SHALL route the user to re-authentication

#### Scenario: Page reloaded during a refresh
- **WHEN** a page reload cuts a refresh off after Zitadel has used the refresh
  token and before the app has stored the new one
- **THEN** Zitadel rejects the stored refresh token at the next refresh, and the
  user SHALL have to sign in again

### Requirement: Graceful session re-authentication
The frontend SHALL NOT surface a raw backend authentication error (for example
the literal string `invalid token: failed to validate token: "exp" not
satisfied`) to the user. When silent recovery (refresh + retry) is not possible (the refresh token
itself is expired or invalid), the app SHALL present a neutral, human-readable
state (for example "your session expired — signing you back in") and route the
user to re-authentication, rather than rendering the transport-level error text.

#### Scenario: Unrecoverable expiry shows a neutral state, not the raw error
- **WHEN** an RPC returns `Unauthenticated` and silent refresh fails (refresh
  token expired/invalid)
- **THEN** the app SHALL NOT render the transport-level error string to the user
- **AND** the app SHALL present a neutral "session expired" state and route to
  re-authentication

### Requirement: Silent recovery is invisible and is not tried for a guest
When an RPC fails with `Unauthenticated`, the app SHALL
attempt silent recovery (refresh + retry) transparently; a successful recovery
SHALL be invisible to the user.

**Unauthenticated caller pass-through**: an `Unauthenticated` response for a
caller that has no session (guest / pre-authentication flows) SHALL NOT trigger a
silent refresh or a forced logout; the error SHALL propagate to the caller so the
flow can handle it locally.

#### Scenario: Recoverable expiry is invisible
- **WHEN** an RPC returns `Unauthenticated` because the access token expired
- **AND** a silent refresh succeeds and the retried RPC succeeds
- **THEN** the user SHALL NOT see any error text for that RPC

#### Scenario: Guest 401 propagates without refresh or logout
- **WHEN** an RPC returns `Unauthenticated` for a caller with no established
  session (guest / onboarding)
- **THEN** the app SHALL NOT attempt a silent refresh
- **AND** the app SHALL NOT force a logout/redirect
- **AND** the error SHALL propagate to the caller

### Requirement: A forced logout cleans up like a voluntary sign-out
**Forced-logout cleanup parity**: an involuntary logout triggered by an
unrecoverable session SHALL clear session state the same way a
voluntary sign-out does — it SHALL publish the same signed-out signal so that
user-specific caches/stores self-clear. The involuntary and voluntary logout
paths SHALL NOT diverge in what they clean up on the device (a forced logout
MUST NOT leave stale user data behind).

#### Scenario: Forced logout clears user data like a voluntary sign-out
- **WHEN** an unrecoverable session forces a logout
- **THEN** the app SHALL publish the same signed-out signal a voluntary sign-out
  publishes
- **AND** user-specific caches/stores SHALL be cleared
- **AND** no stale user data SHALL remain on the device after the forced logout
- **AND** the browser's push subscription is ended; the one stored in the
  backend stays until the next send fails, because no valid session can delete it

### Requirement: The user returns to the same place after re-authenticating
On an involuntary re-authentication, the app SHALL preserve where the user was so
that, after re-authenticating, the user returns to the same location rather than a
default landing page.

#### Scenario: User returns to where they were after involuntary re-auth
- **WHEN** the user is forced to re-authenticate mid-session from a specific
  location
- **AND** they complete re-authentication
- **THEN** the app SHALL return them to that location (not a default landing page)

### Requirement: Every end of a session clears the same data on the device

A session SHALL end in the same way for a sign-out, a forced logout, a session rejected while the app starts, a sign-in with another account and a deleted account. The app SHALL clear the fan's tickets and personal details, follows, filters, notification history, unfinished checkouts and verifications, and the analytics identity. The language, the kept referral code, what a guest may see offline and a guest's follows that were never merged SHALL stay as their own requirements say.

#### Scenario: Session rejected while the app starts

- **WHEN** the app starts with a session the identity provider rejects, and tickets of that fan are saved on the device
- **THEN** the app opens as for a guest and no ticket, name or phone number of that fan is on the device

#### Scenario: Another fan signs in afterwards

- **WHEN** fan A's session was rejected at the start and fan B signs in on the same browser while the tickets cannot be read from the server
- **THEN** the Tickets screen shows nothing of fan A

#### Scenario: Started offline

- **WHEN** the app starts offline with an expired access token
- **THEN** the session is not rejected, and the fan sees the saved tickets

#### Scenario: Unfinished checkout

- **WHEN** a fan signs out in the middle of a checkout
- **THEN** nothing of the checkout is left on the device

### Requirement: A session that ends in one tab ends in every tab

When a session ends in one tab, every other tab of the app in that browser SHALL clear the same data, save nothing of the fan any more, and show the app as for a guest, or for the account that signed in instead. A renewal of the same account's session SHALL NOT count as an end.

#### Scenario: Sign-out in another tab

- **WHEN** a fan has the Tickets screen open in two tabs and signs out in one
- **THEN** the other tab shows no ticket any more, and the tickets are not saved on the device again

#### Scenario: Another account in another tab

- **WHEN** two tabs hold the lapsed session of fan A, with A's tickets on the screen, and fan B signs in in one of them
- **THEN** B stays signed in, and the other tab shows nothing of A and continues as B
