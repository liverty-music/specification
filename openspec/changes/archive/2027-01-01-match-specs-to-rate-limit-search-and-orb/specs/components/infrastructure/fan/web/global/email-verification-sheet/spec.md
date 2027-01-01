## MODIFIED Requirements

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
