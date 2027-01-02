# components/infrastructure/fan/web/global/email-verification-sheet Specification

## Purpose

The one sheet in which a fan confirms an email address with the code from the email, or gives another address. It opens from the email row of Settings.

## Requirements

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

The code step SHALL say that a 6-digit code was sent and to which address, and that it works for 1 hour. It SHALL have one field that opens the number keyboard, takes a pasted code and offers a code the device suggests. Once 6 digits are in, it SHALL confirm them (EmailVerificationService.Confirm) without another tap and accept no input until the answer. On success the sheet SHALL show that the address is verified.

#### Scenario: Pasted code

- **WHEN** the fan pastes `123456` copied from the email's subject
- **THEN** the code is confirmed at once and the sheet shows the address as verified

#### Scenario: Pasted with spaces

- **WHEN** the fan pastes ` 123 456 `
- **THEN** the code confirmed is `123456`

### Requirement: The sheet shows that the code is being checked

While the code is checked, the sheet SHALL show a changing shape and 「確認しています」 in place of the code step, and SHALL keep the focus in the code field.

#### Scenario: Code being checked

- **WHEN** 6 digits are in and Confirm has not answered
- **THEN** the sheet shows the shape and 「確認しています」, and the code field keeps the focus

### Requirement: The sheet shows that the address is verified

On success the sheet SHALL show a check mark, 「メールアドレスを確認しました」 and the address, announced to screen readers, and SHALL close on its own about 2 seconds later. It SHALL do the same when asking for a code, the first or a new one, finds the address already verified. When the sheet was closed before the answer, a message SHALL say it instead. With reduced motion nothing SHALL grow, be drawn or fly.

#### Scenario: Verified

- **WHEN** Confirm succeeds for the typed code
- **THEN** the sheet shows a check mark, 「メールアドレスを確認しました」 and the address, and then closes on its own

#### Scenario: Verified on another device

- **WHEN** the fan taps 「コードを再送」 for an address that was verified meanwhile on another device
- **THEN** the sheet shows the address as verified and then closes

#### Scenario: Verified on another device before the first code

- **WHEN** the fan opens the sheet for an unverified email, and the address is verified on another device before the sheet asks for the first code
- **THEN** the sheet shows the address as verified and then closes

#### Scenario: Closed while the code is checked

- **WHEN** the fan closes the sheet before Confirm answers, and it succeeds
- **THEN** a message says 「メールアドレスを確認しました」

#### Scenario: Reduced motion

- **WHEN** a fan whose device asks for reduced motion confirms a code
- **THEN** the check mark appears without growing, drawing or flying shapes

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

The code step SHALL offer 「コードを再送」 once 60 seconds have passed since the EmailVerification's create time, counting down until then. It SHALL send it to the same address, also a new one, without a new sign-in. When Create fails with ResourceExhausted, the sheet SHALL say that too many codes were requested and to try again later, without naming a time. It SHALL suggest looking in the spam folder.

#### Scenario: Sent again

- **WHEN** 60 seconds have passed and the fan taps 「コードを再送」
- **THEN** a new code is sent, the countdown starts again and the earlier code no longer works

#### Scenario: New address, 6 minutes later

- **WHEN** a fan asked to change to `new@example.com`, waited 6 minutes for the email and taps 「コードを再送」
- **THEN** a new code goes to `new@example.com` and the fan is not asked to sign in

#### Scenario: Too many requests

- **WHEN** Create fails with ResourceExhausted
- **THEN** the sheet says to try again later, and a code sent earlier can still be typed

### Requirement: The address step takes another address

The code step SHALL offer 「別のメールアドレスにする」, which opens the address step. The address step SHALL take one address, mark a malformed one and send nothing for it, and say that the current address stays in use until the new one is confirmed. Sending SHALL call EmailVerificationService.Create with the address and show the code step. The sheet SHALL NOT say whether another account has the address.

#### Scenario: Another address instead

- **WHEN** a fan in the code step for `new@exmaple.com` opens the address step and sends `new@example.com`
- **THEN** the code goes to `new@example.com` and the code step names it

#### Scenario: Malformed address

- **WHEN** the fan types `not-an-address`
- **THEN** the field is marked as invalid and nothing is sent

### Requirement: Another address needs a sign-in within 5 minutes

When the fan's last sign-in, or sign-up, is older than 5 minutes or its time is not known, sending from the address step SHALL first send the fan to the hosted login to sign in again, and SHALL then return them with the sheet in the address step and the typed address in it, to send it with one tap. A sign-in as another account SHALL be refused and change nothing.

#### Scenario: Just signed in

- **WHEN** a fan whose sign-in token says they signed in 2 minutes ago sends another address
- **THEN** no further sign-in is asked for

#### Scenario: Sign-in time not known

- **WHEN** a fan whose sign-in token does not say when they signed in sends another address
- **THEN** the hosted login asks them to sign in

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

The app SHALL record one analytics event each time the sheet opens, is closed without verifying, and verifies an address. Closing SHALL state the step it was closed at, and verifying whether the address was a changed one. Closing while the verified address is shown SHALL NOT count as closing without verifying. None SHALL carry an address or a code. The events SHALL obey the analytics opt-out.

#### Scenario: Closed at the code

- **WHEN** a fan opens the sheet and closes it in the code step
- **THEN** one event says the sheet was opened and one that it was closed at the code step

#### Scenario: Changed address verified

- **WHEN** a fan confirms a new address
- **THEN** one event says an address was verified and that it was a changed one

### Requirement: The sheet offers a retry when it cannot show the fan's step

When Get, or the Create that sends the first code on opening, cannot reach the server, the sheet SHALL stay open, say that it could not load, announced to screen readers, and offer 「再試行」. 「再試行」 SHALL read the EmailVerification again and go on as on opening.

#### Scenario: Step cannot be read

- **WHEN** the sheet opens and EmailVerificationService.Get cannot reach the server
- **THEN** the sheet says that it could not load and offers 「再試行」

#### Scenario: First code cannot be sent

- **WHEN** the sheet opens for a fan whose email is not verified and who was sent no code, and Create cannot reach the server
- **THEN** the sheet says that it could not load and offers 「再試行」

### Requirement: The focus goes to the field the fan types in next

When a tap opens the address step, sends a code, or reads the fan's step again with 「再試行」, the sheet SHALL move the focus to the field of the step it then shows: the address field or the code field. Opening the sheet SHALL focus neither field, so that no keyboard covers what the sheet says.

#### Scenario: Address step opened

- **WHEN** the fan taps 「別のメールアドレスにする」 in the code step
- **THEN** the address field has the focus

#### Scenario: Code sent to another address

- **WHEN** the fan sends another address and the code goes out
- **THEN** the code field has the focus

#### Scenario: Code sent again

- **WHEN** the fan taps 「コードを再送」 and the code goes out
- **THEN** the code field has the focus

#### Scenario: Step read again

- **WHEN** the sheet could not read the fan's EmailVerification, the fan taps 「再試行」, and the read now returns one
- **THEN** the code step is shown and the code field has the focus

#### Scenario: Sheet opened

- **WHEN** the sheet opens in the code step
- **THEN** the code field does not have the focus
