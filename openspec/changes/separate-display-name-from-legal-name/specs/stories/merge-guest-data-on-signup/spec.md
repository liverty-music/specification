## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Guest data is removed after a merge and at sign-out, never on Welcome

The app SHALL remove a guest's follows, home area and display name from the device once they are
merged into an account, and whatever is left of them at sign-out, or when another account signs in over a lapsed session. Opening Welcome, tapping [Get Started] and starting
sign-up or sign-in SHALL NOT remove any guest data: the guest who signs in from
Welcome keeps their follows, which are merged into the account.

#### Scenario: Cleanup after successful migration

- **WHEN** a guest's follows, home area and display name have been merged into an account
- **THEN** the device holds none of the merged follows, the home area and the display name
- **AND** the language last applied on the device is kept

#### Scenario: Cleanup on sign-out

- **WHEN** the user signs out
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

### Requirement: Guest data accumulates until a sign-up or sign-in merges it

Guest state SHALL be a simple data bag of what a guest chose before signing in (followed artists, home area and display name). It has no named states, only data mutations: it accumulates until a sign-up or a sign-in, and is then cleared as "Guest data is removed after a merge and at sign-out, never on Welcome" states. Following an artist as a guest SHALL be idempotent: following an artist a second time is a no-op.

#### Scenario: guest/follow is idempotent

- **WHEN** following an artist already present in the follows list
- **THEN** the list SHALL be unchanged (no duplicate entry)

#### Scenario: All guest data cleared after a merge

- **WHEN** a sign-up or a sign-in has merged every guest follow into the account
- **THEN** follows SHALL be reset to `[]`, and home and display name to `null`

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
| Clear all guest data   | Reset follows to `[]`, and home and display name to `null` | the merge of a sign-up or a sign-in, or sign-out |

### Requirement: Boot Reconciliation of Unmerged Guest Data

Each store SHALL reconcile leftover guest data, except the home area and the
display name (each has its own requirement), at application start to heal partial-migration failures, without in-flight retry coordination. A successful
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
