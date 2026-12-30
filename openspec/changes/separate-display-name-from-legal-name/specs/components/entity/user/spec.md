## ADDED Requirements

### Requirement: Display name

A User's display name, when present, SHALL be 1 to 20 characters, counted as Unicode code points. Its first character SHALL be a letter, a number, a punctuation mark, a symbol or not yet assigned in Unicode, and its last SHALL NOT be white space. It SHALL contain no control character, no line or paragraph separator, no character that changes the writing direction and no blank letter or symbol (U+115F, U+1160, U+2800, U+3164, U+FFA0). Two Users MAY have the same display name.

#### Scenario: Japanese name with an emoji
- **WHEN** a display name is `りん🎸`, `miku❤️` or `ライブ 大好き`
- **THEN** it is valid

#### Scenario: Emoji newer than the server
- **WHEN** a display name is one emoji that the server's version of Unicode does not have yet
- **THEN** it is valid

#### Scenario: Too long
- **WHEN** a display name has 21 characters
- **THEN** it is invalid

#### Scenario: White space at an end
- **WHEN** a display name is ` りん`, `りん ` or a single full-width space
- **THEN** it is invalid

#### Scenario: Line break or direction change
- **WHEN** a display name contains a line break or U+202E
- **THEN** it is invalid

#### Scenario: Invisible characters only
- **WHEN** a display name consists of U+200D alone or of U+3164 alone
- **THEN** it is invalid

#### Scenario: Same name as another User
- **WHEN** two Users both have the display name `りん`
- **THEN** both are valid

### Requirement: A display name comes only from the User

A User SHALL have a display name only when the User chose one. It SHALL NOT be derived from the User's full name, email address or anything the identity provider holds; a User who chose none has none.

#### Scenario: Never chosen
- **WHEN** a User has the full name 山田 花子 and the email `hanako@example.com` and never chose a display name
- **THEN** the User has no display name

## MODIFIED Requirements

### Requirement: A new User gets a fresh identifier

A new User SHALL receive a fresh id when it is created, distinct from every other User's id, and SHALL keep the provider user ID, email and preferred language it was created with, and the display name when it was created with one.

#### Scenario: New User

- **WHEN** a User is created for provider user ID `abc`, email `fan@example.com` and preferred language `ja`
- **THEN** it has a fresh id, provider user ID `abc`, email `fan@example.com` and preferred language `ja`
