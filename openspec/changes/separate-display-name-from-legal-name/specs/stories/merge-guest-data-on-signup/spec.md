## ADDED Requirements

### Requirement: A guest's display name moves to the new account

When a guest signs up, the display name kept on the device SHALL be given to the user-create call, and SHALL be removed from the device once the account exists. When the guest signs in to an account that already exists, that account SHALL stay as it is and the guest's display name SHALL be removed from the device. A kept value that breaks the User's display name rule SHALL count as none, so that it never stops a sign-up.

#### Scenario: Sign-up
- **WHEN** a guest with the display name `りん` signs up
- **THEN** the new account has the display name `りん`, and the device keeps none

#### Scenario: Sign-in to an existing account
- **WHEN** a guest with the display name `りん` signs in to an account whose display name is `Rin`
- **THEN** the account's display name stays `Rin`, and the device keeps none

#### Scenario: Unusable value on the device
- **WHEN** the value kept on the device has 21 characters and the guest signs up
- **THEN** the account is created without a display name

### Requirement: A display name never stays on the device for the next person

The display name of a signed-in fan SHALL NOT be kept in the device's guest data, and signing out SHALL remove a guest display name that an interrupted sign-up left there.

#### Scenario: Next person on a shared browser
- **WHEN** a fan with the display name `りん` signs out, and another person then opens the Tier view as a guest on that browser
- **THEN** the tier list image carries no display name

#### Scenario: Sign-up interrupted before the cleanup
- **WHEN** the page closed after the account was created and before the device's `りん` was removed, and the fan later signs out
- **THEN** the device keeps no display name

### Requirement: Guest data leaves the device after a merge, not on Get Started

The system SHALL remove guest data from LocalStorage after a successful
migration. Tapping [Get Started] SHALL keep it. Each store SHALL clear its
own guest data; sign-out clearing SHALL be triggered by the `SignedOut` event
and SHALL be idempotent and order-independent across stores.

#### Scenario: Cleanup after successful migration

- **WHEN** a store's migration completes successfully
- **THEN** that store SHALL remove its own guest keys from LocalStorage
  (the user store: `guest.home`, `guest.displayName` and the anonymous-period `language` key;
  the follow store: `guest.followedArtists`)

#### Scenario: Cleanup on sign-out

- **WHEN** the user signs out
- **THEN** a `SignedOut` event SHALL be published
- **AND** each store SHALL clear its own state idempotently, independent of order

#### Scenario: Get Started keeps guest data

- **WHEN** a guest who set the display name `りん` and follows 3 artists taps [Get Started] again
- **THEN** the 3 artists are still followed and the display name is still `りん`

### Requirement: Guest state is a simple data bag until the merge

Guest state SHALL be a simple data bag tracking ephemeral data accumulated before the user creates an account (followed artists, home location and display name). On signup the data is merged into the backend, then cleared. There are no discrete named states, only data mutations. The key invariant is that following an artist as a guest is idempotent — following an artist a second time is a no-op.

#### Scenario: guest/follow is idempotent

- **WHEN** following an artist already present in the follows list
- **THEN** the list SHALL be unchanged (no duplicate entry)

#### Scenario: guest/clearAll resets on merge

- **WHEN** all guest data is cleared after a signup merge
- **THEN** follows SHALL be reset to `[]`, and home and display name to `null`

## MODIFIED Requirements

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
| Set display name       | Set the display name, or `null` when it is removed      | the display name sheet  |
| Clear all guest data   | Reset follows to `[]`, and home and display name to `null` | after a signup merge |

## REMOVED Requirements

### Requirement: Guest Data Cleanup

**Reason**: It said that [Get Started] clears guest data, which contradicts the Welcome route's "Get Started initiates onboarding without clearing guest data" and the app.
**Migration**: "Guest data leaves the device after a merge, not on Get Started" replaces it and keeps the cleanup after a migration and at sign-out.

### Requirement: Guest data accumulates before signup and clears after merge

**Reason**: Its scenario cleared guest data from the welcome page, which the app does not do, and its list of guest data lacked the display name.
**Migration**: "Guest state is a simple data bag until the merge" replaces it and keeps the idempotent follow.
