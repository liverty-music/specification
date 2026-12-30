# Spec Delta

## ADDED Requirements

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
