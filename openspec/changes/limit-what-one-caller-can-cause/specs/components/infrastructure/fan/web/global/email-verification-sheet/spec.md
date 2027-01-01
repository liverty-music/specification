## MODIFIED Requirements

### Requirement: A new code can be sent after 60 seconds

The code step SHALL offer 「コードを再送」 once 60 seconds have passed since the EmailVerification's create time, counting down until then. It SHALL send it to the same address, also a new one, without a new sign-in. When Create fails with ResourceExhausted, the sheet SHALL say that too many codes were requested and to try again later; it SHALL name no time, because the answer does not tell which limit was reached and the fan would have to wait from 10 minutes to 24 hours. It SHALL suggest looking in the spam folder.

#### Scenario: Sent again

- **WHEN** 60 seconds have passed and the fan taps 「コードを再送」
- **THEN** a new code is sent, the countdown starts again and the earlier code no longer works

#### Scenario: New address, 6 minutes later

- **WHEN** a fan asked to change to `new@example.com`, waited 6 minutes for the email and taps 「コードを再送」
- **THEN** a new code goes to `new@example.com` and the fan is not asked to sign in

#### Scenario: Too many requests

- **WHEN** Create fails with ResourceExhausted
- **THEN** the sheet says to try again later, and a code sent earlier can still be typed
