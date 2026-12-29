## Purpose

The one sheet in which a fan confirms an email address with the code from the email, or gives another address. It opens from the email row of Settings.

## ADDED Requirements

### Requirement: The sheet shows the step the fan is at

On opening, the sheet SHALL read the fan's EmailVerification (EmailVerificationService.Get). When there is one, it SHALL show the code step for its address and send nothing. When there is none, it SHALL ask for a code (EmailVerificationService.Create) and show the code step for an unverified email, and show the address step for a verified one. After a reload or on another device the sheet therefore continues where the fan was.

#### Scenario: Unverified email

- **WHEN** the sheet opens for a fan whose email is not verified and who was sent no code
- **THEN** a code is sent to the fan's email and the code step names that address

#### Scenario: Back from the mail app after a reload

- **WHEN** a fan left the app to read the email, the app was reloaded, and the sheet opens again 5 minutes later
- **THEN** the code step is shown for the same address and no second email is sent

#### Scenario: Verified email

- **WHEN** a fan with a verified email and no EmailVerification opens the sheet from Settings
- **THEN** the address step is shown and nothing is sent

### Requirement: The code step takes the code in one field

The code step SHALL say that a 6-digit code was sent and to which address, and that it works for 1 hour. It SHALL have one field that opens the number keyboard, takes a pasted code and offers a code the device suggests. Once 6 digits are in, it SHALL confirm them (EmailVerificationService.Confirm) without another tap and accept no input until the answer. On success the sheet SHALL close and a message SHALL say 「メールアドレスを確認しました」.

#### Scenario: Pasted code

- **WHEN** the fan pastes `123456` copied from the email's subject
- **THEN** the code is confirmed at once and the sheet closes

#### Scenario: Pasted with spaces

- **WHEN** the fan pastes ` 123 456 `
- **THEN** the code confirmed is `123456`

### Requirement: A refused code is explained in the sheet

When Confirm fails, the sheet SHALL stay open and say why, next to the field and announced to screen readers: InvalidArgument, the code is wrong; FailedPrecondition, it no longer works; ResourceExhausted, too many codes were tried; AlreadyExists, the address cannot be used. For the last three it SHALL offer the way on, a new code or another address. For any other failure it SHALL keep the code and offer to try again.

#### Scenario: Wrong code

- **WHEN** Confirm fails with InvalidArgument
- **THEN** the field is emptied and focused, and the sheet says the code is wrong

#### Scenario: Code no longer works

- **WHEN** Confirm fails with FailedPrecondition or ResourceExhausted
- **THEN** the sheet says so and offers a new code

#### Scenario: Address taken

- **WHEN** Confirm fails with AlreadyExists
- **THEN** the sheet says the address cannot be used and offers another address

#### Scenario: Network failure

- **WHEN** Confirm cannot reach the server
- **THEN** the typed code stays and the sheet offers to try again

### Requirement: A new code can be sent after 60 seconds

The code step SHALL offer 「コードを再送」 once 60 seconds have passed since the EmailVerification's create time, counting down until then. It SHALL send it to the same address, also a new one, without a new sign-in. When Create fails with ResourceExhausted, the sheet SHALL say that too many codes were requested and to try again in 10 minutes. It SHALL suggest looking in the spam folder.

#### Scenario: Sent again

- **WHEN** 60 seconds have passed and the fan taps 「コードを再送」
- **THEN** a new code is sent, the countdown starts again and the earlier code no longer works

#### Scenario: New address, 6 minutes later

- **WHEN** a fan asked to change to `new@example.com`, waited 6 minutes for the email and taps 「コードを再送」
- **THEN** a new code goes to `new@example.com` and the fan is not asked to sign in

#### Scenario: Too many requests

- **WHEN** Create fails with ResourceExhausted
- **THEN** the sheet says to try again in 10 minutes, and a code sent earlier can still be typed

### Requirement: The address step takes another address

The code step SHALL offer 「別のメールアドレスにする」, which opens the address step. The address step SHALL take one address, mark a malformed one and send nothing for it, and say that the current address stays in use until the new one is confirmed. Sending SHALL call EmailVerificationService.Create with the address and show the code step. The sheet SHALL NOT say whether another account has the address.

#### Scenario: Another address instead

- **WHEN** a fan in the code step for `new@exmaple.com` opens the address step and sends `new@example.com`
- **THEN** the code goes to `new@example.com` and the code step names it

#### Scenario: Malformed address

- **WHEN** the fan types `not-an-address`
- **THEN** the field is marked as invalid and nothing is sent

### Requirement: Another address needs a sign-in within 5 minutes

When the fan's last sign-in is older than 5 minutes, sending from the address step SHALL first send the fan to the hosted login to sign in again, and SHALL then return them with the sheet in the address step and the typed address in it, to send it with one tap. A sign-in as another account SHALL be refused and change nothing.

#### Scenario: Just signed in

- **WHEN** a fan who signed in 2 minutes ago sends another address
- **THEN** no further sign-in is asked for

#### Scenario: Signed in days ago

- **WHEN** a fan who signed in 3 days ago sends `new@example.com`
- **THEN** the hosted login asks them to sign in, and afterwards the address step shows `new@example.com`, ready to send

#### Scenario: Signed in as another account

- **WHEN** the fan signs in again as another account
- **THEN** the sheet says so and nothing is sent

### Requirement: The sign-in returns to Settings

The sign-in the address step asks for SHALL return the fan to Settings with the sheet open.

#### Scenario: Back in Settings

- **WHEN** a fan sends another address from Settings and signs in again
- **THEN** Settings opens with the sheet in the address step

### Requirement: Opening, closing and verifying are recorded

The app SHALL record one analytics event each time the sheet opens, is closed without verifying, and verifies an address. Closing SHALL state the step it was closed at, and verifying whether the address was a changed one. None SHALL carry an address or a code. The events SHALL obey the analytics opt-out.

#### Scenario: Closed at the code

- **WHEN** a fan opens the sheet and closes it in the code step
- **THEN** one event says the sheet was opened and one that it was closed at the code step

#### Scenario: Changed address verified

- **WHEN** a fan confirms a new address
- **THEN** one event says an address was verified and that it was a changed one

### Requirement: A payment with an unverified email leads to Settings

When a fan whose email is not verified starts to pay for a plan, a checkout, a lottery entry or a resale application, the app SHALL ask for no card, SHALL say that the email address has to be verified first, and SHALL offer to open Settings, where the sheet verifies it.

#### Scenario: Plan chosen before verifying

- **WHEN** a fan whose email is not verified chooses HALL
- **THEN** no card is asked for, and the app says that the address has to be verified and offers Settings

#### Scenario: Checkout before verifying

- **WHEN** a fan whose email is not verified reaches the card step of a checkout
- **THEN** the app says that the address has to be verified, not that the sale has ended
