## ADDED Requirements

### Requirement: A guest's screen reads nothing that needs an account

A device that keeps no session SHALL call no operation that needs an account, on any screen it can open, including a screen opened by its address. Tickets SHALL show its invitation. A screen that is a signed-in fan's only SHALL send the guest away before it loads: the checkout and the lottery and resale entry screens of a concert to that concert's page, the resale entries and an order to Tickets, and the identity verification return to the Timetable. A fan whose session is kept on the device SHALL NOT be treated as a guest, also while an expired token cannot be renewed, as on an offline start.

#### Scenario: A guest's screen reads nothing that needs an account

- **WHEN** a guest opens any screen by its address
- **THEN** no operation that needs an account is called

#### Scenario: A guest opens a checkout address

- **WHEN** a guest opens the address of a concert's checkout
- **THEN** the concert's page is shown

#### Scenario: An offline fan with an expired token

- **WHEN** a fan whose stored token has expired opens Tickets without a connection
- **THEN** the tickets saved on the device are shown

## MODIFIED Requirements

### Requirement: Install dialog shows what the app offers

The web app manifest SHALL give browsers that show a richer install dialog (Chrome on Android) a Japanese description and phone-sized screenshots, so that a fan deciding to install sees what the app does.

The manifest `description` SHALL read 「ホーム画面からワンタップで、好きなアーティストの新着ライブをすぐチェック。公式サイトや SNS のパトロールはもう終わり。Liverty Music が追う。あなたは行くだけ。」, at most 324 characters, and SHALL NOT state that installing is needed to receive notifications.

The manifest SHALL list exactly three screenshots, all for phones (`form_factor` `narrow`), as PNG images of one size, 824 × 1830 px, in this order and with these labels:

| # | screen | label |
|---|---|---|
| 1 | Discovery | 気になるアーティストをタップしてフォロー。好きなアーティストがどんどん見つかる |
| 2 | Timetable | 好きなアーティストのライブがタイムテーブルに集合。HOME・NEAR・AWAY で遠征もひと目でわかる |
| 3 | Notifications | 新着ライブはすぐお知らせ。もうライブは見逃さない |

The Discovery screenshot SHALL show the field a first visit shows a fan in Japan at the screenshot's width: the Artists ArtistUseCase.ListTop listed for Japan when the screenshots were taken, in its order, as many as the field holds (50 at 412 CSS px), leaving out Liverty Music Band, the test Artist of the production checks. The Timetable and Notifications screenshots SHALL show the welcome preview's artists and shows that existed for them when the screenshots were taken. No screenshot SHALL show any fan's own data. No screenshot for wide (desktop) screens SHALL be listed.

#### Scenario: Installing from the install banner on an Android phone

- **WHEN** a signed-in fan on Chrome for Android taps the install banner's Install button and the browser opens its install dialog
- **THEN** the dialog shows the three screenshots in the order Discovery, Timetable, Notifications
- **AND** the dialog shows the description 「ホーム画面からワンタップで、好きなアーティストの新着ライブをすぐチェック。…」

#### Scenario: Every screenshot meets the browser's limits

- **WHEN** the web app manifest is served
- **THEN** each of its three screenshots is a 824 × 1830 px PNG whose declared size and type match the image served, with `form_factor` `narrow` and a non-empty label
- **AND** the manifest lists no other screenshot

#### Scenario: Screenshots carry no fan's data

- **WHEN** a person looks at any of the three screenshots
- **THEN** Discovery shows a full field of the artists Liverty Music listed for a fan in Japan at the time the screenshots were taken, without Liverty Music Band
- **AND** Timetable and Notifications show only the welcome preview's artists, and their shows are real shows of theirs at that time
- **AND** no name, email address, ticket or other data of a real fan appears
