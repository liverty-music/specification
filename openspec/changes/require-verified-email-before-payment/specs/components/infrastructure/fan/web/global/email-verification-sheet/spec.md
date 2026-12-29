## Purpose

The one sheet in which a fan confirms an email address with the code from the email, or gives another address. It opens after sign-up, before a payment and from the email row of Settings.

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

#### Scenario: Mistyped at sign-up

- **WHEN** a fan sees a mistyped address in the code step, opens the address step and sends the right one
- **THEN** the code goes to the right address and the code step names it

#### Scenario: Malformed address

- **WHEN** the fan types `not-an-address`
- **THEN** the field is marked as invalid and nothing is sent

### Requirement: Another address needs a sign-in within 5 minutes

When the fan's last sign-in is older than 5 minutes, sending from the address step SHALL first send the fan to the hosted login to sign in again, and SHALL then return them to the same screen with the sheet in the address step and the typed address in it, to send it with one tap. A sign-in as another account SHALL be refused and change nothing.

#### Scenario: Right after sign-up

- **WHEN** a fan who signed up 2 minutes ago sends another address
- **THEN** no further sign-in is asked for

#### Scenario: Signed in days ago

- **WHEN** a fan who signed in 3 days ago sends `new@example.com`
- **THEN** the hosted login asks them to sign in, and afterwards the address step shows `new@example.com`, ready to send

#### Scenario: Signed in as another account

- **WHEN** the fan signs in again as another account
- **THEN** the sheet says so and nothing is sent

### Requirement: The sign-in returns only to a screen of the app

The sign-in the address step asks for SHALL return the fan to the exact screen they left, with the ids and the query in its address. A place to return to that is not a screen of the fan app SHALL NOT be opened; the fan SHALL come back to the app's first screen instead.

#### Scenario: From a checkout

- **WHEN** a fan sends another address from the checkout of one ticket sale and signs in again
- **THEN** the checkout of that same ticket sale opens with the sheet in the address step

#### Scenario: Place outside the app

- **WHEN** the place to return to was altered to `https://example.com` or `//example.com`
- **THEN** that page is not opened and the app's first screen is

### Requirement: The sheet opens once after sign-up

After a sign-up from any screen that ends with a User whose email is not verified, the sheet SHALL open over the screen the fan returns to, with 「あとで」 to close it and a line saying that a verified address is needed for payments and for getting back into the account. It SHALL open again after a reload until the fan verifies the address or taps 「あとで」, and never after that by itself. A sign-in SHALL NOT open it.

#### Scenario: Later

- **WHEN** a fan taps 「あとで」 after sign-up and opens the app the next day
- **THEN** the sheet does not open

#### Scenario: Reloaded before answering

- **WHEN** the app is reloaded while the sheet is open after sign-up
- **THEN** the sheet opens again in the code step

#### Scenario: Returning fan signs in

- **WHEN** a fan whose email is not verified signs in on a new device
- **THEN** the sheet does not open

### Requirement: The sheet comes before a payment

When a fan whose email is not verified starts a payment, the sheet SHALL open in place of the card form and say that payment emails go to this address. Once the address is verified, the payment SHALL go on by itself with what the fan had chosen and typed. Closing the sheet SHALL return the fan to where they were, with nothing paid or lost.

#### Scenario: Verified on the way

- **WHEN** a fan whose email is not verified starts a payment and types the right code
- **THEN** the card form opens without the fan choosing anything again

#### Scenario: Closed

- **WHEN** the fan closes the sheet
- **THEN** no card is asked for and the screen is as before

#### Scenario: Verified on another device

- **WHEN** the fan verified the address on another device before starting the payment
- **THEN** the sheet does not open

### Requirement: The fan's passkeys show the new address

After a changed address was confirmed, the app SHALL tell the browser the fan's new sign-in name, so the passkeys the device's password manager keeps for the fan show the new address. Where the browser or the password manager does not support this, the passkeys SHALL keep working under the old name, and the app SHALL show no error.

#### Scenario: Supported

- **WHEN** a fan changes their address in a browser that supports it
- **THEN** the next sign-in on that device offers the passkey under the new address

#### Scenario: Not supported

- **WHEN** the browser cannot rename passkeys
- **THEN** the message says the address was changed, and the passkey still signs the fan in

### Requirement: Opening, putting off and verifying are recorded

The app SHALL record one analytics event each time the sheet opens, is closed without verifying, and verifies an address. Each SHALL state what opened the sheet (sign-up, a payment or Settings). Closing SHALL also state the step it was closed at, and verifying whether the address was a changed one. None SHALL carry an address or a code. The events SHALL obey the analytics opt-out.

#### Scenario: Put off after sign-up

- **WHEN** a fan taps 「あとで」 after sign-up
- **THEN** one event says the sheet was opened by sign-up and one that it was put off

#### Scenario: Verified before a payment

- **WHEN** a fan verifies their email in the sheet a payment opened
- **THEN** one event says an address was verified, with the payment as what opened the sheet
