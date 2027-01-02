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

### Requirement: Guest data accumulates until a sign-up or sign-in merges it

Guest state SHALL be a simple data bag of what a guest chose before signing in (followed artists, home area and display name). It has no named states, only data mutations: it accumulates until a sign-up or a sign-in, and is then cleared as "Guest data is removed after a merge and at sign-out, never on Welcome" states. Following an artist as a guest SHALL be idempotent: following an artist a second time is a no-op.

#### Scenario: guest/follow is idempotent

- **WHEN** following an artist already present in the follows list
- **THEN** the list SHALL be unchanged (no duplicate entry)

#### Scenario: All guest data cleared after a merge

- **WHEN** a sign-up or a sign-in has merged every guest follow into the account
- **THEN** follows SHALL be reset to `[]`, and home and display name to `null`

### Requirement: A home area left by a failed sign-in is settled at the next start

When a fan is signed in and the device still holds the home area they chose as a guest, the next start of the app SHALL create a missing account with that home area and SHALL leave the home area of an existing account unchanged. Once the account is loaded, the app SHALL remove the home area from the device. No guest-merge receipt decides this.

#### Scenario: Account created at the next start

- **WHEN** a guest who chose home JP-13 signs up, creating the account fails, and the app starts again
- **THEN** the account is created with home JP-13 and the device holds no guest home area

#### Scenario: Existing account keeps its home area

- **WHEN** a guest who chose home JP-13 signs in to an account with home JP-27, loading it fails, and the app starts again
- **THEN** the account's home is still JP-27 and the device holds no guest home area

### Requirement: A signed-in choice wins over waiting guest data

When an unfollow or a hype level is saved for a signed-in fan, the app SHALL remove that artist from the guest follows still on the device, also while the merge is running. No later step of the merge and no later start SHALL follow that artist again or set the guest's level for it.

#### Scenario: Unfollowed artist is not merged again

- **WHEN** the merge followed Vaundy but could not set the guest's level, so Vaundy stays in the guest follows, and the signed-in fan unfollows Vaundy
- **THEN** the next start sends nothing for Vaundy and the account does not follow Vaundy

#### Scenario: Newer level is not overwritten

- **WHEN** the merge followed Vaundy but could not set the guest's Away, and the signed-in fan then sets Vaundy to Home
- **THEN** the next start sends nothing for Vaundy and the account keeps Home

#### Scenario: Unfollow while the merge runs

- **WHEN** the account already follows Vaundy, the merge has not reached the guest's Vaundy yet, and the fan unfollows Vaundy
- **THEN** the merge skips Vaundy and the account does not follow Vaundy

### Requirement: Merged artists show without another read

An artist the merge has followed for the account SHALL be among the fan's follows on every screen from then on, at the guest's level when the merge set one, also when the follow list was read before the merge reached that artist.

#### Scenario: List read before the merge finished

- **WHEN** a guest with 5 follows signs in to an account without follows, and the follow list is read before the merge has followed any of them
- **THEN** My Artists lists the 5 artists once the merge has finished, without reading the list again

### Requirement: The merge ends at sign-out

When the fan signs out while the merge is running, the app SHALL send no further call of that merge and SHALL write no guest-merge receipt for it.

#### Scenario: Sign-out in the middle of the merge

- **WHEN** the merge has followed 2 of a guest's 5 artists and the fan signs out
- **THEN** the other 3 are not sent and the device holds no guest-merge receipt

### Requirement: A guest's display name moves to the new account

When a guest signs up, the display name kept on the device SHALL be given to the user-create call, also when the account is created only at the next start of the app, and SHALL be removed from the device once the account is loaded. When the guest signs in to an account that already exists, that account SHALL stay as it is and the guest's display name SHALL be removed from the device. A kept value that breaks the User's display name rule SHALL count as none, so that it never stops a sign-up.

#### Scenario: Sign-up
- **WHEN** a guest with the display name `りん` signs up
- **THEN** the new account has the display name `りん`, and the device keeps none

#### Scenario: Account created at the next start
- **WHEN** a guest with the display name `りん` signs up, creating the account fails, and the app starts again
- **THEN** the account is created with the display name `りん`, and the device keeps none

#### Scenario: Sign-in to an existing account
- **WHEN** a guest with the display name `りん` signs in to an account whose display name is `Rin`
- **THEN** the account's display name stays `Rin`, and the device keeps none

#### Scenario: Unusable value on the device
- **WHEN** the value kept on the device has 21 characters and the guest signs up
- **THEN** the account is created without a display name

### Requirement: A display name never stays on the device for the next person

The display name of a signed-in fan SHALL NOT be kept in the device's guest data, and a guest display name that an interrupted sign-up left there SHALL be removed at the next start that loads the account, at sign-out, and when another account signs in over a lapsed session.

#### Scenario: Next person on a shared browser
- **WHEN** a fan with the display name `りん` signs out, and another person then opens the Tier view as a guest on that browser
- **THEN** the tier list image carries no display name

#### Scenario: Sign-up interrupted before the cleanup
- **WHEN** the page closed after the account was created and before the device's `りん` was removed, and the fan later signs out
- **THEN** the device keeps no display name

#### Scenario: Leftover removed at the next start
- **WHEN** the page closed after the account was created and before the device's `りん` was removed, and the app starts again with the fan still signed in
- **THEN** the account's display name is unchanged, and once the account is loaded the device keeps no display name

#### Scenario: Another account over a lapsed session
- **WHEN** the device still holds `りん` from an interrupted sign-up, the fan's session has lapsed, and another person signs in to their own account on that browser
- **THEN** that account's display name is unchanged and the device keeps no display name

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
