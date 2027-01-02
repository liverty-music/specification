## MODIFIED Requirements

### Requirement: A failure shows copy the app owns

When a call or an action on any fan app screen fails, the screen SHALL show copy from the app's own catalog in the fan's language: the copy of the failure's cause ("The cause of a failure") and, for an action, what could not be done. A refusal that only one operation knows, such as a wrong code or a declined card, SHALL show that operation's own copy instead. So SHALL a failed payment, lottery entry or official resale application, whatever its code.

#### Scenario: Timetable fails to load

- **WHEN** loading the timetable fails with Unavailable and the message `upstream connect error or disconnect/reset before headers`
- **THEN** the page error's title is サービスの不具合で表示できません with a もう一度試す button, and the server's message appears nowhere on the screen

#### Scenario: A refusal the operation knows

- **WHEN** the fan confirms an email address with a wrong code
- **THEN** the sheet says that the code is wrong, not a cause

#### Scenario: A payment that gets no answer

- **WHEN** the payment at checkout fails with Unavailable
- **THEN** the checkout shows its own copy for a failed payment, not the copy of a cause

### Requirement: Card failures are told apart by kind, and unknown codes get the operation's copy

A card payment failure SHALL be told apart only by its kind (the card details are incomplete or invalid, the card was declined or could not be authenticated, anything else). For a payment, a lottery entry and an official resale application, an error code the screen has no copy for, and a failure that carries no error code, SHALL show the screen's copy for that operation failing.

#### Scenario: Card declined at checkout

- **WHEN** authorizing the card at checkout fails because the card issuer declined it, and the card payment form returns the message `Your card has insufficient funds.`
- **THEN** the checkout says カードを利用できませんでした。 (The card could not be used.) followed by its hint that another card can be tried, and the payment form's message is not shown

### Requirement: A failed sign-in shows fixed copy

When completing sign-in fails and the fan has no session, the sign-in callback page SHALL show a page error titled サインインできませんでした with the text ホームに戻ってもう一度お試しください。 (Could not sign in / Return home and try again.) and a link home, in the fan's language, and SHALL NOT show the error's own text.

#### Scenario: Sign-in callback fails

- **WHEN** completing sign-in fails with the error `No matching state found in storage` and the fan has no session
- **THEN** the page shows サインインできませんでした, ホームに戻ってもう一度お試しください。 and the link home, and the error's text is not shown

## ADDED Requirements

### Requirement: A failure is shown in one of two places, or not at all

Content that cannot be read SHALL be replaced by one page error in its own place; a detail that a screen's own spec leaves out, such as a badge, is left out. An action that fails SHALL be undone on the screen and told: beside the pressed button when that button is in an open sheet or form, otherwise in one error snack. Any other error SHALL show the fan nothing. The static error page of an app that cannot start is the one exception.

#### Scenario: A whole screen cannot be read

- **WHEN** everything a screen shows cannot be read
- **THEN** one page error stands in the place of the content

#### Scenario: A part of a screen cannot be read

- **WHEN** one part of a screen cannot be read and the rest can
- **THEN** the page error stands in the place of that part, and the rest can be used

#### Scenario: An action fails on a screen

- **WHEN** a fan changes a hype level on My Artists and saving fails
- **THEN** the previous level is shown again and one error snack tells it

#### Scenario: An action fails in a sheet

- **WHEN** saving fails in an open sheet
- **THEN** the sheet stays open with what the fan typed, the failure is told beside the pressed button and no snack is shown

#### Scenario: An action fails after its sheet was closed

- **WHEN** the fan closes a sheet while a change is being saved and saving then fails
- **THEN** one error snack tells it, and the sheet says nothing of it when it is opened again

#### Scenario: An error nobody expected

- **WHEN** an unhandled error occurs while a screen is shown
- **THEN** the screen stays as it is, and the error is reported to the team

### Requirement: A row of Settings is read again when the connection returns

A row of Settings whose value could not be read says so in the row. When the device reports that its connection is back, the app SHALL read the value again once.

#### Scenario: A row of Settings that could not be read

- **WHEN** the state of 本人確認 could not be read without a connection and the connection returns
- **THEN** the row shows the state without the fan leaving Settings

### Requirement: A failed action says what could not be done and why

What tells a failed action SHALL have two lines: what could not be done, such as Hype を変更できませんでした, and the title of its cause. For a failure of the service the second line SHALL be サービスに不具合が起きています (Something is wrong on our side), because that title speaks of showing content. A failure the operation knows, and one the device itself refused, such as its share sheet, SHALL have the first line alone.

#### Scenario: Without a connection

- **WHEN** a fan without a connection changes a hype level
- **THEN** the snack says Hype を変更できませんでした and インターネットにつながっていません

#### Scenario: The service fails

- **WHEN** the same change fails with Internal
- **THEN** the second line is サービスに不具合が起きています

#### Scenario: The device refuses

- **WHEN** the share sheet of the device cannot be opened
- **THEN** the failure says シェアできませんでした and gives no cause

### Requirement: The cause of a failure

A failure SHALL have one cause, read in this order: ResourceExhausted is "too many"; no answer while the device says it has no connection is "offline"; no answer otherwise, or DeadlineExceeded, is "no answer"; anything else is "service". What the device says about its connection SHALL choose the copy only: it SHALL NOT disable a control or hold back a request.

#### Scenario: The device has no connection

- **WHEN** a request gets no answer and the device says it has no connection
- **THEN** the cause is "offline"

#### Scenario: The device says it is connected

- **WHEN** a request gets no answer and the device says it is connected
- **THEN** the cause is "no answer"

#### Scenario: No answer in time

- **WHEN** a request fails with DeadlineExceeded
- **THEN** the cause is "no answer"

#### Scenario: Too many calls

- **WHEN** a call fails with ResourceExhausted
- **THEN** the cause is "too many"

#### Scenario: Any other failure

- **WHEN** a call fails with Unavailable or Internal, or an answer cannot be used
- **THEN** the cause is "service"

#### Scenario: The device is wrong about its connection

- **WHEN** the device says it has no connection and the fan taps もう一度試す
- **THEN** the request is sent

### Requirement: The copy of a failure the fan can change

The copy of "offline" and of "too many" SHALL be:

- offline: インターネットにつながっていません / Wi-Fi かモバイル通信がオンになっているか確かめてください。つながると自動で読み込みます。 (You're not connected to the internet / Check that Wi-Fi or mobile data is on. This loads by itself once you're connected.)
- too many: 操作が続いたので少し止めています / 少し待ってからもう一度試してください。 (Paused after many actions in a row / Wait a moment, then try again.)

#### Scenario: Offline

- **WHEN** My Artists cannot be read without a connection
- **THEN** the page error says インターネットにつながっていません and how to check the connection

#### Scenario: Too many

- **WHEN** a read fails with ResourceExhausted
- **THEN** the page error says 操作が続いたので少し止めています

### Requirement: The copy of a failure the fan cannot change

The copy of "no answer" and of "service" SHALL be:

- no answer: うまく通信できません / 電波が弱いかサーバーが混み合っています。場所を変えるか少し待ってから試してください。 (Can't connect right now / The signal is weak or the server is busy. Move somewhere else or wait a moment, then try again.)
- service: サービスの不具合で表示できません / お使いの端末に問題はありません。少し時間を置いてから試してください。 (Something is wrong on our side / Your device is fine. Wait a while, then try again.)

#### Scenario: No answer

- **WHEN** the timetable gets no answer within 10 seconds
- **THEN** the page error says うまく通信できません and names both the signal and the server

#### Scenario: Service

- **WHEN** the timetable fails with Internal
- **THEN** the page error says サービスの不具合で表示できません and that the device is fine

### Requirement: A User that cannot be loaded is told where it is needed

While a signed-in fan's User cannot be loaded, Timetable and My Artists SHALL show one page error for the whole content, and Settings SHALL show one in the place of the Account section's rows and leave the チケットの名義 section out, since both show the User; no row SHALL say 未設定 for a value that was not read. Every other screen SHALL stay as it is. Trying again SHALL load the User and then read the screen's content.

#### Scenario: Timetable and My Artists

- **WHEN** the User cannot be loaded and the fan opens Timetable or My Artists
- **THEN** one page error with the cause stands in the place of the content

#### Scenario: Settings

- **WHEN** the User cannot be loaded and the fan opens Settings
- **THEN** アカウント shows one page error, the チケットの名義 section is not shown, no row says 未設定, and the other settings and Sign Out can be used

#### Scenario: Trying again

- **WHEN** the fan taps もう一度試す on Timetable and the User can be loaded again
- **THEN** the User is loaded and the concerts of the artists the fan follows are shown

#### Scenario: Screens that do not need it

- **WHEN** the User cannot be loaded and the fan opens Discovery or a Concert page
- **THEN** the screen shows its content

#### Scenario: Saved tickets

- **WHEN** the User cannot be loaded without a connection and the fan opens Tickets
- **THEN** the saved Tickets are shown

### Requirement: An account that cannot be used leads to sign-out and support

When creating the User fails with AlreadyExists or FailedPrecondition, the page error of "A User that cannot be loaded is told where it is needed" SHALL offer サインアウト instead of trying again, and the support address as a link that opens the fan's mail app with the address and the subject アカウントについて (About my account) filled in. The address SHALL be readable as text.

#### Scenario: The address belongs to another account

- **WHEN** creating the User fails with AlreadyExists
- **THEN** the page error says 別のアカウントで使われているメールアドレスです and offers サインアウト and support@liverty-music.app

#### Scenario: The account was deleted

- **WHEN** creating the User fails with FailedPrecondition
- **THEN** the page error says このアカウントは削除されています and offers サインアウト and support@liverty-music.app

#### Scenario: Writing to support

- **WHEN** the fan taps the address
- **THEN** the mail app opens a message to support@liverty-music.app with the subject アカウントについて

#### Scenario: Signing out

- **WHEN** a fan who followed artists as a guest taps サインアウト on it
- **THEN** the fan is signed out and the follows are still on the device

### Requirement: The copy of an account that cannot be used

The copy of the two accounts SHALL be:

- AlreadyExists: 別のアカウントで使われているメールアドレスです / 先に作ったアカウントでログインし直してください。フォローはこの端末に残ります。 (Another account uses this email address / Log in with the account you made first. Your follows stay on this device.)
- FailedPrecondition: このアカウントは削除されています / サインアウトしてもフォローはこの端末に残ります。心当たりがないときはメールでお知らせください。 (This account was deleted / Your follows stay on this device. Not you? Email us.)

#### Scenario: In English

- **WHEN** creating the User fails with AlreadyExists for a fan using English
- **THEN** the page error says Another account uses this email address

### Requirement: An expired sign-in is told

When the app ends a fan's session because it cannot be renewed, the screen the fan is then shown SHALL say ログインの期限が切れました / もう一度ログインすると続きから使えます。 (Your login expired / Log in again to pick up where you left off.) in a snack with the action ログイン (Log In). It SHALL stay, also over a reload, until the fan taps ログイン, swipes it away or signs in, SHALL give way to other snacks (`components/infrastructure/fan/web/global/snack-bar`), and SHALL NOT appear after a sign-out the fan asked for.

#### Scenario: Expired while the app is open

- **WHEN** a request finds the session expired and the app opens Welcome
- **THEN** Welcome shows the snack, and it is still there after 30 seconds

#### Scenario: A retry after the sign-in expired

- **WHEN** a page error reads again and the session can no longer be renewed
- **THEN** the app opens Welcome with the snack, and the screen does not take the fan for a guest

#### Scenario: Expired when the app starts

- **WHEN** the app starts with a session that cannot be renewed
- **THEN** the screen shown to the guest shows the snack

#### Scenario: Logging in again

- **WHEN** the fan taps ログイン on the snack that followed an expiry on My Artists and signs in
- **THEN** My Artists is shown

#### Scenario: A reload before the fan answers

- **WHEN** the fan reloads Welcome while the snack is shown
- **THEN** Welcome shows the snack again

#### Scenario: A reload after the fan swiped it away

- **WHEN** the fan swipes the snack away and reloads Welcome
- **THEN** the snack is not shown

#### Scenario: A reload after signing in

- **WHEN** the fan signs in again and reloads the screen
- **THEN** the snack is not shown

#### Scenario: A sign-out the fan asked for

- **WHEN** the fan signs out in Settings
- **THEN** the snack is not shown

### Requirement: A screen that cannot be opened leaves the fan where they were

When a screen fails to open, the app SHALL keep the fan on the screen shown before, with its own header, tell it in one error snack whose first line is 画面を開けませんでした (Couldn't open the screen), and report the error to the team with the source "navigation error". When no screen was shown before, the page error of the cause SHALL stand in the place of the screen instead of the snack, and trying again SHALL open the address again.

#### Scenario: A screen fails to open

- **WHEN** a fan on one screen opens another that fails while loading
- **THEN** the first screen stays displayed with its own header
- **AND** one error snack says 画面を開けませんでした and the cause

#### Scenario: The first screen fails to open

- **WHEN** a fan starts the app at My Artists and its code cannot be fetched
- **THEN** a page error with the cause stands in the place of the screen
- **AND** もう一度試す opens My Artists again
- **AND** no snack is shown, and the error is reported to the team with the source "navigation error"
