## REMOVED Requirements

### Requirement: Settings Async Status Live Region
**Reason**: Its scenario announces a resend button that Settings no longer has.
**Migration**: Replaced by "A changed verification badge is announced"; the sheet announces its own states.

## MODIFIED Requirements

### Requirement: Guest-Adaptive Account Section

The system SHALL adapt the Settings page to authentication state. For guests, the system SHALL present the sign-in / sign-up call to action as a visually emphasized hero placed at the TOP of the Settings page (before the preferences content), and SHALL hide account-bound controls (email address, email verification status, sign-out). For authenticated users, the system SHALL NOT render the guest hero, and the ACCOUNT section, first on the page, SHALL present the existing account controls.

#### Scenario: Guest sees a prominent sign-in hero at the top

- **WHEN** an unauthenticated user views the Settings page
- **THEN** the system SHALL render a guest call-to-action hero at the top of the page, above the preferences content
- **AND** the hero SHALL be visually distinct from the standard list cards (e.g. brand-tinted background and a filled primary action)
- **AND** the hero SHALL offer a primary "ログイン" action and a secondary "新規登録" action that initiate the OIDC sign-in / sign-up flow
- **AND** the email address row, its verification badge and its action SHALL NOT be rendered

#### Scenario: Authenticated user sees account controls and no guest hero

- **WHEN** an authenticated user views the Settings page
- **THEN** the system SHALL NOT render the guest hero
- **AND** the ACCOUNT section, first on the page, SHALL render the email address, its verification badge and its action
- **AND** the Sign Out control SHALL be rendered in its own group near the bottom of the page

### Requirement: The verification badge shows the current state

For a signed-in fan, the email verification badge SHALL reflect whether the User's email is verified, read again each time Settings opens and each time the fan returns to its tab, not only at sign-in. In Japanese the badge SHALL read 確認済み for a verified address and 未確認 for an address that is not verified. When the address has been verified since sign-in, on this device or another, the badge SHALL show 確認済み. When the state cannot be read, the badge SHALL keep the last known state.

#### Scenario: Verified on another device

- **WHEN** a fan signed in on a laptop before verifying, verifies from their phone, and returns to Settings on the laptop
- **THEN** the badge shows 確認済み and the row's action is 「変更」

#### Scenario: Not yet verified

- **WHEN** a fan whose address is not verified opens Settings in Japanese
- **THEN** the badge shows 未確認 and the row's action is 「確認する」

#### Scenario: State cannot be read

- **WHEN** reading the current state fails
- **THEN** the badge keeps showing the last known state

## ADDED Requirements

### Requirement: The email row opens the email verification sheet

For a signed-in fan, the email row SHALL show the User's email and one action that opens the email verification sheet: 「確認する」 for an address that is not verified, and 「変更」 for a verified one. After the sheet verified an address, the row SHALL show it as 確認済み without a reload.

#### Scenario: Not verified

- **WHEN** a fan whose email is not verified taps 「確認する」
- **THEN** the sheet opens in the code step

#### Scenario: Verified

- **WHEN** a fan whose email is verified, and who has no EmailVerification, taps 「変更」
- **THEN** the sheet opens in the address step

#### Scenario: Change already asked for

- **WHEN** a fan whose email is verified asked to change to `new@example.com`, closed the sheet and taps 「変更」 again
- **THEN** the sheet opens in the code step for `new@example.com` and nothing is sent

#### Scenario: Changed

- **WHEN** the fan confirms `new@example.com` in the sheet
- **THEN** the row shows `new@example.com` as 確認済み

### Requirement: A changed verification badge is announced

Asynchronous status changes on the Settings page SHALL be announced to assistive technology politely, without moving the focus.

#### Scenario: Badge turns verified

- **WHEN** the email verification badge changes from 未確認 to 確認済み
- **THEN** a screen reader announces it politely
