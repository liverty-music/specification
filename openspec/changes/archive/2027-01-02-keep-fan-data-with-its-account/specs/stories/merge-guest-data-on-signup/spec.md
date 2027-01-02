## MODIFIED Requirements

### Requirement: Boot Reconciliation of Unmerged Guest Data

Each store SHALL reconcile leftover guest data, except the home area and the
display name (each has its own requirement), when the User is first loaded in a session, to heal partial-migration failures, without in-flight retry coordination. A successful
migration SHALL write a persistent per-account **guest-merge receipt**; the
receipt — not the mere presence of guest data — SHALL decide whether a
reconcile migrates, so reverted state is never resurrected.

#### Scenario: Leftover guest data migrated on first authenticated boot
- **WHEN** the application starts with a signed-in fan and their User is loaded
- **AND** no guest-merge receipt exists for the account
- **AND** a store finds leftover guest data in localStorage
- **THEN** the store SHALL run its idempotent migration, then write the
  per-account receipt (e.g. `guestMerged:<userId>`), then clear the
  leftover guest data

#### Scenario: Reconciliation does not resurrect reverted state
- **WHEN** the User is first loaded in a session
- **AND** a guest-merge receipt already exists for the account
- **AND** residual guest data is still present (a prior clear failed)
- **THEN** the store SHALL clear the residual guest data WITHOUT re-running the
  migration
- **AND** state the user changed after signup SHALL NOT be resurrected

#### Scenario: Per-item drain for the follow queue
- **WHEN** the follow store migrates the guest follow queue
- **THEN** it SHALL remove from `guest.followedArtists` exactly the artists
  whose migration fully succeeded (`Follow`, and `SetHype` where the fan chose
  a level), in one write after the migration loop
- **AND** the leftover queue SHALL therefore contain only items that failed
- **AND** a subsequent reconcile SHALL retry only those failed items, never
  re-following an artist the loop migrated
- **NOTE** The one write replaces a write per artist. A migration cut short
  before the write (the page closes mid-loop) leaves the whole queue for the
  next reconcile.

### Requirement: Event-Driven Auth-Boundary Transitions

Guest→authenticated transition and sign-out SHALL be handled per-store via
domain events, with no central orchestrator and no cross-store completion
barrier. Each store SHALL clear its own guest data when its own migration
completes.

#### Scenario: Home and language migrate as Create-time inputs
- **WHEN** a guest signs up
- **THEN** the sign-up flow SHALL read home and language from the user
  store's guest view and pass them to the user-create call as inputs
- **AND** the user store SHALL persist them, switch its current user to the
  authenticated entity, and remove the guest home area from the device
- **AND** no post-creation event SHALL be required to migrate home or language

#### Scenario: Follows migrate after a guest authenticates
- **WHEN** a guest authenticates (sign-up OR returning sign-in)
- **THEN** a `GuestMigrationRequested` event SHALL be published when the User
  is first loaded after every successful authentication (not gated on sign-up),
  so guest follows are not lost when a returning user signs in
- **AND** the follow store SHALL migrate guest follows and hype to the backend
  using idempotent calls now that a user id exists (a no-op when the queue is
  empty)
- **AND** the follow store SHALL clear its own guest localStorage on success
- **AND** follow migration SHALL be best-effort (a failed item SHALL be logged
  and SHALL NOT block the remaining items)

#### Scenario: Sign-out clears each store independently
- **WHEN** the user signs out
- **THEN** a `SignedOut` event SHALL be published
- **AND** each store SHALL clear its own state independently, except that the
  follow store SHALL keep guest follows that were never merged because the User
  was never loaded
- **AND** clearing SHALL be idempotent and order-independent across stores

#### Scenario: Sign-out evicts user-specific caches
- **WHEN** the user signs out
- **THEN** any store that caches user-specific data (e.g. the follow store's
  followed-artist projections) SHALL evict that cache
- **AND** a subsequent visitor on the same browser SHALL NOT see the previous
  user's cached data
- **AND** cache-only stores holding only non-user-specific public resources
  (e.g. a top-artists list) MAY retain their cache

### Requirement: Data Merge on Authentication

The system SHALL sync locally stored guest data to the backend after
successful authentication, using a per-store, event-driven transition with no
central orchestrator. Home and language SHALL be migrated as Create-time
inputs; follows and hype SHALL be migrated by the follow store after the user
exists, reading hype and who set it from the unified `guest.followedArtists` entries.

#### Scenario: Guest hype merged from follow entries

- **WHEN** Passkey authentication completes successfully
- **AND** `guest.followedArtists` contains entries whose hype the guest set (`hypeSetBy === 'fan'`)
- **THEN** the system SHALL call `FollowService.SetHype` for each such artist as part of the merge sequence, including an entry the guest set to `DEFAULT_HYPE`
- **AND** an artist's hype call SHALL occur after that artist's follow call succeeds

#### Scenario: Successful data merge

- **WHEN** authentication completes successfully for a guest who has onboarding data
- **THEN** the system SHALL call `UserService.Get` and, when there is no
  account, `UserService.Create` with the user's email, home, and preferred
  language (home/language read from the guest's stored preferences)
- **AND** on sign-up the system SHALL switch to the authenticated entity and
  remove the guest home area from the device
- **AND** on a returning sign-in the system SHALL also switch to the
  authenticated entity and remove the guest home area from the device — guest
  preferences are discarded, the existing account's saved values win
- **AND** on **every** successful authentication (sign-up AND returning sign-in)
  the system SHALL publish a `GuestMigrationRequested` event once the User is
  loaded
- **AND** the follow store SHALL call `FollowService.Follow` (and `FollowService.SetHype` for
  a hype the guest set) for each artist in `guest.followedArtists`, then clear its
  own guest follow localStorage on success

#### Scenario: Identity already has an account

- **WHEN** a guest signs in with an identity that already has an account
- **THEN** `UserService.Get` finds that account, `UserService.Create` is not
  called, and the follow migration continues
- **AND** the guest-chosen home and preferred language SHALL NOT be applied to
  the pre-existing account — the returning user's saved account preferences win
  (only follows merge, as they are additive)

#### Scenario: Guest follow at the default level does not overwrite the account's level

- **WHEN** the account already follows an artist at Away and the guest followed
  the same artist at the default Nearby without choosing a level
- **THEN** after the merge the account still follows the artist at Away
- **AND** follows the account stored before the default became Nearby keep
  their stored level

#### Scenario: Guest's chosen Nearby is kept as the fan's choice

- **WHEN** a guest set an artist to Nearby on My Artists and signs up
- **THEN** after the merge the account follows the artist at Nearby, set by the fan

#### Scenario: Merge progress indication

- **WHEN** sign-up is in progress
- **THEN** the system SHALL display a loading indicator on the sign-in callback
  screen
- **AND** the system SHALL NOT navigate away until **user creation** completes
  (the awaited Create call)
- **AND** the system SHALL NOT block navigation on follow migration, which runs
  in the background via `GuestMigrationRequested` (best-effort); failed items are
  taken up again when the User is first loaded in the next session, not retried
  in-flight

### Requirement: Guest data is removed after a merge and at sign-out, never on Welcome

The app SHALL remove a guest's follows, home area and display name from the device once they are
merged into an account, and whatever is left of them at sign-out, or when another account signs in over a lapsed session. At a sign-out of a fan whose User was never loaded, the follows SHALL stay. Opening Welcome, tapping [Get Started] and starting
sign-up or sign-in SHALL NOT remove any guest data: the guest who signs in from
Welcome keeps their follows, which are merged into the account.

#### Scenario: Cleanup after successful migration

- **WHEN** a guest's follows, home area and display name have been merged into an account
- **THEN** the device holds none of the merged follows, the home area and the display name
- **AND** the language last applied on the device is kept

#### Scenario: Cleanup on sign-out

- **WHEN** a user whose account was loaded signs out
- **THEN** the device holds no guest follows, no guest home area and no guest display name

#### Scenario: Account switch over a lapsed session drops the guest data

- **WHEN** the device holds guest follows, a guest home area and a guest display name, and an account signs in over the lapsed session of another account
- **THEN** all three are removed, and none reaches the account that signed in

#### Scenario: Home area left by a failed sign-in is gone after sign-out

- **WHEN** a guest with a home area signs in, their account cannot be loaded, and
  they sign out
- **THEN** the next visitor on this device has no home area

#### Scenario: Get Started keeps the guest data

- **WHEN** a guest who follows artists, chose a home area and set a display name opens Welcome and taps [Get Started]
- **THEN** their follows, hype levels, home area and display name are still stored

#### Scenario: Log In on Welcome keeps the guest data for the merge

- **WHEN** a guest who follows artists, chose a home area and set a display name taps [Log In] on Welcome
- **THEN** their follows, hype levels, home area and display name are still stored when hosted login opens

#### Scenario: Sign-out from an account that cannot be created

- **WHEN** a guest with 5 follows signs up, creating the User fails with AlreadyExists, and the fan signs out and signs in with their other account
- **THEN** the 5 follows are merged into that account

### Requirement: Each guest data action has a defined effect and origin

Each action on guest state SHALL have the effect, and come from the origin, that the table of guest data actions names.

#### Scenario: guest/follow appends a new artist

- **WHEN** a new artist is followed from the discovery page
- **THEN** `{ artist, hype, hypeSetBy }` SHALL be appended to the follows list

#### Scenario: guest/unfollow removes an entry

- **WHEN** an artist present in the list is unfollowed
- **THEN** the matching entry SHALL be removed by `artistId`

#### Scenario: guest/setUserHome sets the home code

- **WHEN** the home area is set from the area selector
- **THEN** the guest home SHALL be set to the given ISO-3166-2 code

#### Scenario: The table of guest data actions

- **WHEN** an action on guest state is taken from its origin
- **THEN** the guest state changes as this table says:

| Action                 | Effect                                                  | Origin                 |
|------------------------|-----------------------------------------------------------|-------------------------|
| Follow an artist       | Append `{ artist, hype, hypeSetBy }` to follows (skip if exists) | the discovery page or a concert page |
| Unfollow an artist     | Remove entry by artistId                                | the followed-artists page |
| Set home area          | Set home ISO-3166-2 code                                | the area selector, also in Settings |
| Set display name       | Set the display name, or `null` when it is removed      | the display name sheet  |
| Clear the guest follows | Remove the merged follows at a merge; otherwise reset follows to `[]` | the merge of a sign-up or a sign-in, sign-out of a fan whose User was loaded, or another account signing in over a lapsed session |
| Clear the guest home area and display name | Set home and display name to `null` | the merge of a sign-up or a sign-in, every sign-out, or another account signing in over a lapsed session |

## ADDED Requirements

### Requirement: The merge starts when the account is first loaded

The guest's follows SHALL be merged when the User is first loaded after the sign-in, whichever part of the app loaded it, so a failed load right after hosted login only delays the merge. The guest's home area and display name SHALL be kept until then.

#### Scenario: Account loaded at the second try

- **WHEN** a guest with 5 follows signs up, loading the User fails right after hosted login and works a minute later
- **THEN** the 5 follows are merged then, without a new start of the app

#### Scenario: Loaded again later

- **WHEN** the User is read again later in the session
- **THEN** no second merge starts

### Requirement: Tabs of one guest keep each other's follows

A change of a guest's follows in one tab SHALL keep the follows and hype levels saved by other tabs since that tab was opened, and every open tab SHALL show them.

#### Scenario: Two tabs follow

- **WHEN** a guest opens the app in two tabs, follows artist A in the first and artist B in the second
- **THEN** both follows are saved and both tabs show them

#### Scenario: Merged in the meantime

- **WHEN** a guest signs up in one tab, the follows are merged, and an older tab is still open
- **THEN** the older tab does not save the merged follows as a guest's again
