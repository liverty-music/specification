## MODIFIED Requirements

### Requirement: The sheet offers a retry when it cannot show the fan's step

When Get, or the Create that sends the first code on opening, cannot reach the server, the sheet SHALL stay open, say why it could not load (`components/infrastructure/fan/web/global/error-messages`), announced to screen readers, and offer 「もう一度試す」. 「もう一度試す」 SHALL read the EmailVerification again and go on as on opening.

#### Scenario: Step cannot be read

- **WHEN** the sheet opens and EmailVerificationService.Get cannot reach the server
- **THEN** the sheet says why it could not load and offers 「もう一度試す」

#### Scenario: First code cannot be sent

- **WHEN** the sheet opens for a fan whose email is not verified and who was sent no code, and Create cannot reach the server
- **THEN** the sheet says why it could not load and offers 「もう一度試す」

### Requirement: The focus goes to the field the fan types in next

When a tap opens the address step, sends a code, or reads the fan's step again with 「もう一度試す」, the sheet SHALL move the focus to the field of the step it then shows: the address field or the code field. Opening the sheet SHALL focus neither field, so that no keyboard covers what the sheet says.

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

- **WHEN** the sheet could not read the fan's EmailVerification, the fan taps 「もう一度試す」, and the read now returns one
- **THEN** the code step is shown and the code field has the focus

#### Scenario: Sheet opened

- **WHEN** the sheet opens in the code step
- **THEN** the code field does not have the focus
