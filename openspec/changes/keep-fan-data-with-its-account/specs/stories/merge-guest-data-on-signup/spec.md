## MODIFIED Requirements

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

#### Scenario: Sign-out from an account that cannot be created

- **WHEN** a guest with 5 follows signs up, creating the User fails with AlreadyExists, and the fan signs out and signs in with their other account
- **THEN** the 5 follows are merged into that account

