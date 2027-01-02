## MODIFIED Requirements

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

## ADDED Requirements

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
