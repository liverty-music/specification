## MODIFIED Requirements

### Requirement: Settings sections follow a fixed order

The Settings page SHALL show its sections in this order: Account (アカウント), Name on your tickets (チケットの名義), Notifications and sound (通知とサウンド), Display and controls (表示と操作), Help improve the service (サービス改善の協力), About (このアプリについて), then the Sign Out group and the Delete account group. Notifications and sound SHALL hold, in this order, Add to home screen (while the fan is offered installing), Push Notifications, Sound Effects and its volume; Display and controls SHALL hold My Home Area, Language, Left-handed mode and Animation. For a guest, the sign-in hero SHALL come first and the sections that need an account (Account, Name on your tickets, Sign Out, Delete account, and the Push Notifications row) SHALL NOT be shown; the remaining sections keep the same relative order.

#### Scenario: Signed-in fan sees the account first

- **WHEN** a signed-in fan opens Settings
- **THEN** the section titles read, from top to bottom, アカウント, チケットの名義, 通知とサウンド, 表示と操作, サービス改善の協力, このアプリについて
- **AND** the Sign Out group and then the Delete account group follow About

#### Scenario: Guest sees the hero, then the preferences

- **WHEN** a guest opens Settings
- **THEN** the sign-in hero comes first, followed by 通知とサウンド (Sound Effects only), 表示と操作, サービス改善の協力 and このアプリについて
- **AND** no Account, Name on your tickets, Sign Out or Delete account section is shown

## ADDED Requirements

### Requirement: Add to home screen row

While the fan is offered installing (home-screen-install, "Who is offered installing"), the 通知とサウンド section SHALL begin with a row 「ホーム画面に追加」 / "Add to home screen", in the shared Settings row layout with the add-to-home-screen icon and the description 「ワンタップで開けて、新着ライブも届きやすくなるよ」 / "Open it in one tap and get alerts more reliably". Pressing the row SHALL start installing as home-screen-install "Installing by platform" describes. The row SHALL disappear once the app is installed.

#### Scenario: Fan not yet installed
- **WHEN** a signed-in fan who is offered installing opens Settings
- **THEN** 通知とサウンド begins with the 「ホーム画面に追加」 row, followed by Push Notifications

#### Scenario: App opened from the home screen
- **WHEN** a fan opens Settings in the app opened from the home screen
- **THEN** no 「ホーム画面に追加」 row is shown
