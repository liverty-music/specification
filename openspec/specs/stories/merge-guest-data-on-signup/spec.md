# Merge guest data on signup

## Purpose

Ensures artist follows, hype levels, and region preferences a guest accumulates before creating an account are stored locally, then merged into the new account on successful sign-up and cleared afterward, with reconciliation if a merge was interrupted.

## Requirements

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
  authenticated entity, and clear its own guest localStorage for those fields
- **AND** no post-creation event SHALL be required to migrate home or language

#### Scenario: Follows migrate after a guest authenticates
- **WHEN** a guest authenticates (sign-up OR returning sign-in)
- **THEN** a `GuestMigrationRequested` event SHALL be published on every
  successful authentication (not gated on sign-up), so guest follows are not
  lost when a returning user signs in
- **AND** the follow store SHALL migrate guest follows and hype to the backend
  using idempotent calls now that a user id exists (a no-op when the queue is
  empty; the per-account receipt guards against double-migration)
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

### Requirement: Boot Reconciliation of Unmerged Guest Data

Each store SHALL reconcile leftover guest data at application start to heal
partial-migration failures, without in-flight retry coordination. A successful
migration SHALL write a persistent per-account **guest-merge receipt**; the
receipt — not the mere presence of guest data — SHALL decide whether a
reconcile migrates, so reverted state is never resurrected.

#### Scenario: Leftover guest data migrated on first authenticated boot
- **WHEN** the application starts
- **AND** the user is authenticated
- **AND** no guest-merge receipt exists for the account
- **AND** a store finds leftover guest data in localStorage
- **THEN** the store SHALL run its idempotent migration, then write the
  per-account receipt (e.g. `guestMerged:<userId>`), then clear the
  leftover guest data

#### Scenario: Reconciliation does not resurrect reverted state
- **WHEN** the application starts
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

### Requirement: Guest Data Storage

The system SHALL store guest session data in LocalStorage under namespaced keys during the onboarding tutorial. Guest follows SHALL be stored as `FollowedArtist[]` including hype level and who set it (default or fan), under a single key.

#### Scenario: Followed artists stored locally with hype

- **WHEN** a guest user taps an artist bubble during Artist Discovery
- **THEN** the system SHALL append `{ artist, hype: DEFAULT_HYPE, hypeSetBy: 'default' }` to a JSON array in LocalStorage under `guest.followedArtists`

#### Scenario: Hype update stored inline in follow entry

- **WHEN** a guest user changes a hype level for a followed artist
- **THEN** the system SHALL update the `hype` field of the matching entry in `guest.followedArtists` and set its `hypeSetBy` to `'fan'`, including when the chosen level is `DEFAULT_HYPE`

#### Scenario: Legacy data read with hype fallback

- **WHEN** `guest.followedArtists` contains entries in the old `GuestFollow` format (missing `hype` field)
- **THEN** the system SHALL accept those entries and assign `DEFAULT_HYPE` as the hype value
- **AND** an entry without `hypeSetBy` SHALL count as set by the fan when its hype differs from `DEFAULT_HYPE`, and as set by default otherwise
- **AND** the system SHALL NOT throw or discard those entries

#### Scenario: Home area selection stored locally

- **WHEN** a guest user selects a home area during Step 3 (Timetable)
- **THEN** the system SHALL store the selected value in LocalStorage under `guest.home`, so the existing per-store cleanup covers it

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
- **AND** hype merge SHALL occur after artist follow calls complete

#### Scenario: Successful data merge

- **WHEN** authentication completes successfully for a guest who has onboarding data
- **THEN** the system SHALL call `UserService.Create` with the
  user's email, home, and preferred language (home/language read from the
  guest's stored preferences); for a returning sign-in `Create` returns the
  existing account unchanged
- **AND** on sign-up the system SHALL switch to the authenticated entity and
  clear its own guest home/language localStorage
- **AND** on a returning sign-in the system SHALL also switch to the
  authenticated entity and clear its own guest home/language localStorage — guest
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
follow store SHALL clear `guest.followedArtists` as part of this cleanup. Partial failures SHALL be healed by boot reconciliation (see the
`entity-store-layer` capability), not by an in-flight retry barrier.

#### Scenario: Hype merge failure is non-blocking

- **WHEN** a `FollowService.SetHype` call fails during merge
- **THEN** the system SHALL log the error
- **AND** the system SHALL continue with remaining hype calls (best-effort)
- **AND** the artist whose hype failed SHALL stay in `guest.followedArtists`, so
  boot reconciliation retries it on the next authenticated start and the hype
  is not lost

#### Scenario: Guest data cleared after merge

- **WHEN** the data merge completes
- **THEN** the system SHALL remove `guest.followedArtists` from localStorage as part of the standard guest data cleanup

#### Scenario: Follow call fails during merge

- **WHEN** any `FollowService.Follow` or `FollowService.SetHype` call fails during migration
- **THEN** the system SHALL log the error
- **AND** the system SHALL continue with remaining calls (best-effort)
- **AND** the system SHALL still mark onboarding complete (`onboardingComplete`)
- **AND** the artists whose migration fully succeeded SHALL be removed from
  `guest.followedArtists` in one write after the loop, so only the failed items
  remain in localStorage for boot reconciliation to retry idempotently on the
  next authenticated start

### Requirement: Guest Data Cleanup

The system SHALL remove guest data from LocalStorage after a successful
migration or when the user starts a fresh tutorial. Each store SHALL clear its
own guest data; sign-out clearing SHALL be triggered by the `SignedOut` event
and SHALL be idempotent and order-independent across stores.

#### Scenario: Cleanup after successful migration

- **WHEN** a store's migration completes successfully
- **THEN** that store SHALL remove its own guest keys from LocalStorage
  (the user store: `guest.home` and the anonymous-period `language` key;
  the follow store: `guest.followedArtists`)

#### Scenario: Cleanup on sign-out

- **WHEN** the user signs out
- **THEN** a `SignedOut` event SHALL be published
- **AND** each store SHALL clear its own state idempotently, independent of order

#### Scenario: Cleanup on fresh tutorial start

- **WHEN** a user taps [Get Started] on the LP to begin the tutorial
- **AND** stale guest keys exist in LocalStorage
- **THEN** the system SHALL clear those keys before starting Step 1

### Requirement: Guest data accumulates before signup and clears after merge

Guest state SHALL be a simple data bag tracking ephemeral data accumulated before the user creates an account (followed artists and home location). On signup the data is merged into the backend, then cleared. There are no discrete named states, only data mutations. The key invariant is that following an artist as a guest is idempotent — following an artist a second time is a no-op.

#### Scenario: guest/follow is idempotent

- **WHEN** following an artist already present in the follows list
- **THEN** the list SHALL be unchanged (no duplicate entry)

#### Scenario: guest/clearAll resets on merge or welcome

- **WHEN** all guest data is cleared (from the welcome page or after a signup merge)
- **THEN** follows SHALL be reset to `[]` and home to `null`

### Requirement: Each guest data action has a defined effect and origin

Each action on guest state SHALL have the effect, and come from the origin, that the table of guest data actions names.

#### Scenario: guest/follow appends a new artist

- **WHEN** a new artist is followed from the discovery page
- **THEN** `{ artistId, name }` SHALL be appended to the follows list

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
| Follow an artist       | Append `{ artistId, name }` to follows (skip if exists) | the discovery page      |
| Unfollow an artist     | Remove entry by artistId                                | the followed-artists page |
| Set home area          | Set home ISO-3166-2 code                                | the area selector (modal) |
| Clear all guest data   | Reset follows to `[]` and home to `null`                | the welcome page, or after a signup merge |

### Requirement: The merge reports how many follows it carried over

When the merge of a guest's data into the new account finishes, the fan app SHALL send one usage analytics event under the new account with the number of artist follows the merge carried over, including zero.

#### Scenario: Guest with five follows signs up
- **WHEN** a guest who follows 5 artists signs up and the merge finishes
- **THEN** one event is sent for the new account with a count of 5

### Requirement: Guest follows beyond the account's limit are not carried over

When the merge follows a guest's artist and the account refuses it because it is at the limit of its plan, the merge SHALL drop that artist from the guest data instead of keeping it for boot reconciliation, so it is never tried again, and SHALL continue with the rest. After the merge, when any artist was dropped this way, the fan app SHALL say 「フォローの上限に達したため、{n}組は引き継げませんでした」. A follow refused for the daily cap SHALL stay in the guest data and be retried on a later authenticated start.

#### Scenario: Returning account already at 25

- **WHEN** a guest who follows 10 other artists signs in to a LIVE HOUSE account that follows 25 artists
- **THEN** 5 of the guest's artists are followed, 5 are dropped from the guest data, and a message says 5組は引き継げませんでした

#### Scenario: Daily cap during the merge

- **WHEN** the account has newly followed 45 artists today and the guest follows 10 others
- **THEN** 5 are followed and the other 5 stay in the guest data for a later start

#### Scenario: Merge finished while the app starts

- **WHEN** follows left over from an earlier merge are refused for the account's limit while the app is starting, before any screen is shown
- **THEN** the message that they were not carried over is shown once the screen is
