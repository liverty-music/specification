## ADDED Requirements

### Requirement: The Account section holds the display name

For a signed-in fan the first row of the Account section SHALL be 「ニックネーム」 (EN "Nickname"), the display name. It SHALL show the fan's display name, or 「未設定」 when there is none, and tapping it SHALL open the display name sheet (global/display-name-sheet). The Name on your tickets (チケットの名義) section SHALL stay the only place on Settings that shows the full name.

#### Scenario: Fan with both names
- **WHEN** a fan with the display name `りん` and the full name 山田 花子 opens Settings
- **THEN** the row ニックネーム shows `りん`, and 山田 花子 is shown only under チケットの名義

#### Scenario: Not set
- **WHEN** a signed-in fan without a display name opens Settings
- **THEN** the row ニックネーム shows 「未設定」

#### Scenario: Guest
- **WHEN** a guest opens Settings
- **THEN** the row ニックネーム is not shown
