## REMOVED Requirements

### Requirement: Guest Data Cleanup

**Reason**: Its scenario "Cleanup on fresh tutorial start" clears guest data on [Get Started], which route/welcome "Get Started initiates onboarding without clearing guest data" forbids.

**Migration**: "Guest data is removed after a merge and at sign-out, never on Welcome" keeps the other two scenarios and states that Welcome clears nothing.

### Requirement: Guest data accumulates before signup and clears after merge

**Reason**: Its scenario "guest/clearAll resets on merge or welcome" clears guest data from the welcome page, which stories/sign-up-or-sign-in "Guest logs in from the landing page and keeps their follows" forbids.

**Migration**: "Guest data accumulates until a sign-up or sign-in merges it" keeps the idempotent follow and clears guest data only after a merge.

## MODIFIED Requirements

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
| Clear all guest data   | Reset follows to `[]` and home to `null`                | the merge of a sign-up or a sign-in, or sign-out |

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
- **THEN** a `GuestMigrationRequested` event SHALL be published on every
  successful authentication (not gated on sign-up), so guest follows are not
  lost when a returning user signs in
- **AND** the follow store SHALL migrate guest follows and hype to the backend
  using idempotent calls now that a user id exists (a no-op when the queue is
  empty)
- **AND** the follow store SHALL clear its own guest localStorage on success
- **AND** follow migration SHALL be best-effort (a failed item SHALL be logged
  and SHALL NOT block the remaining items)

#### Scenario: Sign-out clears each store independently
- **WHEN** the user signs out
- **THEN** a `SignedOut` event SHALL be published
- **AND** each store SHALL clear its own state independently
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
  the system SHALL publish a `GuestMigrationRequested` event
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
  healed by boot reconciliation rather than retried in-flight

### Requirement: Each store clears its guest data, and boot reconciliation heals failures

Each
store SHALL clear its own guest data when its own migration completes; the
follow store SHALL clear `guest.followedArtists` as part of this cleanup. Partial failures SHALL be healed by boot reconciliation (see
"Boot Reconciliation of Unmerged Guest Data"), not by an in-flight retry barrier.

#### Scenario: Hype merge failure is non-blocking

- **WHEN** a `FollowService.SetHype` call fails during merge
- **THEN** the system SHALL log the error
- **AND** the system SHALL continue with remaining hype calls (best-effort)
- **AND** the artist whose hype failed SHALL stay in `guest.followedArtists`, so
  boot reconciliation retries it on the next authenticated start and the hype
  is not lost

#### Scenario: Guest data cleared after merge

- **WHEN** the data merge completes
- **THEN** the guest follows on the device SHALL hold no artist that was merged

#### Scenario: Follow call fails during merge

- **WHEN** any `FollowService.Follow` or `FollowService.SetHype` call fails during migration
- **THEN** the system SHALL log the error
- **AND** the system SHALL continue with remaining calls (best-effort)
- **AND** the system SHALL still mark onboarding complete (`onboardingComplete`)
- **AND** the artists whose migration fully succeeded SHALL be removed from
  `guest.followedArtists` in one write after the loop, so only the failed items
  (not those "Guest follows beyond the account's limit are not carried over"
  drops) remain in localStorage for boot reconciliation to retry idempotently on the
  next authenticated start

## ADDED Requirements

### Requirement: Guest data is removed after a merge and at sign-out, never on Welcome

The app SHALL remove a guest's follows and home area from the device once they are
merged into an account, and whatever is left of them at sign-out, or when another account signs in over a lapsed session. Opening Welcome, tapping [Get Started] and starting
sign-up or sign-in SHALL NOT remove any guest data: the guest who signs in from
Welcome keeps their follows, which are merged into the account.

#### Scenario: Cleanup after successful migration

- **WHEN** a guest's follows and home area have been merged into an account
- **THEN** the device holds neither the merged follows nor the home area
- **AND** the language last applied on the device is kept

#### Scenario: Cleanup on sign-out

- **WHEN** the user signs out
- **THEN** the device holds no guest follows and no guest home area

#### Scenario: Home area left by a failed sign-in is gone after sign-out

- **WHEN** a guest with a home area signs in, their account cannot be loaded, and
  they sign out
- **THEN** the next visitor on this device has no home area

#### Scenario: Get Started keeps the guest data

- **WHEN** a guest who follows artists and chose a home area opens Welcome and taps [Get Started]
- **THEN** their follows, hype levels and home area are still stored

#### Scenario: Log In on Welcome keeps the guest data for the merge

- **WHEN** a guest who follows artists and chose a home area taps [Log In] on Welcome
- **THEN** their follows, hype levels and home area are still stored when hosted login opens

### Requirement: Guest data accumulates until a sign-up or sign-in merges it

Guest state SHALL be a simple data bag of what a guest chose before signing in (followed artists and home area). It has no named states, only data mutations: it accumulates until a sign-up or a sign-in, and is then cleared as "Guest data is removed after a merge and at sign-out, never on Welcome" states. Following an artist as a guest SHALL be idempotent: following an artist a second time is a no-op.

#### Scenario: guest/follow is idempotent

- **WHEN** following an artist already present in the follows list
- **THEN** the list SHALL be unchanged (no duplicate entry)

#### Scenario: All guest data cleared after a merge

- **WHEN** a sign-up or a sign-in has merged every guest follow into the account
- **THEN** follows SHALL be reset to `[]` and home to `null`

### Requirement: A home area left by a failed sign-in is settled at the next start

When a fan is signed in and the device still holds the home area they chose as a guest, the next start of the app SHALL create a missing account with that home area and SHALL leave the home area of an existing account unchanged. Once the account is loaded, the app SHALL remove the home area from the device. No guest-merge receipt decides this.

#### Scenario: Account created at the next start

- **WHEN** a guest who chose home JP-13 signs up, creating the account fails, and the app starts again
- **THEN** the account is created with home JP-13 and the device holds no guest home area

#### Scenario: Existing account keeps its home area

- **WHEN** a guest who chose home JP-13 signs in to an account with home JP-27, loading it fails, and the app starts again
- **THEN** the account's home is still JP-27 and the device holds no guest home area
