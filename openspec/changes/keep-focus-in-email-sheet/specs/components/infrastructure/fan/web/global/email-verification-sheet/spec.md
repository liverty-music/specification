## ADDED Requirements

### Requirement: The focus goes to the field the fan types in next

When a tap opens the address step, sends a code, or reads the fan's step again after a failed read, the sheet SHALL move the focus to the field of the step it then shows: the address field or the code field. Opening the sheet SHALL focus neither field, so that no keyboard covers what the sheet says.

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

- **WHEN** the sheet could not read the fan's step, and the fan taps 「再試行」 and it now succeeds with a code in progress
- **THEN** the code step is shown and the code field has the focus

#### Scenario: Sheet opened

- **WHEN** the sheet opens in the code step
- **THEN** the code field does not have the focus
