## REMOVED Requirements

### Requirement: A fan verifies their address from the email
**Reason**: The email carries a code instead of a link.
**Migration**: Replaced by "A fan verifies their address in the app".

### Requirement: An expired link leads to a fresh email
**Reason**: The email carries a code instead of a link.
**Migration**: Replaced by "A new code can be sent after 60 seconds" of the email verification sheet.

## ADDED Requirements

### Requirement: A fan verifies their address in the app

After sign-up, a fan SHALL be asked for the 6-digit code emailed to them in their preferred language, and typing it in the app SHALL verify the address. A fan who puts it off SHALL be able to use everything but payments and passkey recovery, and to verify later from Settings.

#### Scenario: Sign up and verify

- **WHEN** a fan signs up in Japanese, reads the code in the Japanese email and types it in the sheet
- **THEN** the address is verified and Settings shows 確認済み

#### Scenario: Put off, then verified from Settings

- **WHEN** a fan taps 「あとで」 after sign-up and later taps 「確認する」 in Settings and types the code
- **THEN** the address is verified

### Requirement: A mistyped address is corrected in the app

A fan who sees that the address is mistyped SHALL be able to give the right one in the same sheet, and verify that. Whoever receives the email at the mistyped address SHALL NOT be able to verify it or to get into the account.

#### Scenario: Corrected after sign-up

- **WHEN** a fan who signed up with `fan@exmaple.com` gives `fan@example.com` in the sheet and types the code sent there
- **THEN** the account's email is `fan@example.com`, verified, and the fan signs in with it from then on

#### Scenario: Stranger at the mistyped address

- **WHEN** a stranger receives the code sent to the mistyped address and asks for a passkey recovery link for it
- **THEN** the address stays unverified and no link is sent

### Requirement: A payment waits for a verified address

A fan whose address is not verified SHALL be asked for the code when they start to pay for a plan or a ticket, and SHALL pay without starting over once it is verified. The payment provider SHALL never hold an address nobody verified.

#### Scenario: First plan payment

- **WHEN** a fan who put the verification off chooses HALL, types the code and pays
- **THEN** the fan is on HALL and the payment provider writes to the verified address
