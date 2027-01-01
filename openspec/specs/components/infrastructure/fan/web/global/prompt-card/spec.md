# components/infrastructure/fan/web/global/prompt-card Specification

## Purpose
The prompt card is the one card at the top of the My Artists list that asks the fan for the next step that makes the app more useful: a guest is asked to sign up, a signed-in fan whose app is not on the home screen is asked to add it. It scrolls with the list, so it never covers a control, and the fan can close it. The Timetable has no prompt card; its quest tickets (quest-ticket) invite the fan there.

## Requirements

### Requirement: One prompt card at the top of the list

The Timetable and My Artists SHALL show at most one prompt card, as the first item of their scrolling list: on the Timetable above the first date row, on My Artists above the hype header legend. The card SHALL scroll with the list and SHALL NOT be fixed to the screen.

#### Scenario: Guest on the Timetable after onboarding
- **WHEN** a guest who completed onboarding opens the Timetable
- **THEN** the sign-up card is the first item above the first date row, and scrolling the timetable moves it out of view with the rows

#### Scenario: The card is back after the Tier view
- **WHEN** a guest on My Artists with the sign-up card switches to the Tier view and back to the list
- **THEN** the card is again the first item, above the hype header legend

#### Scenario: The card stays in its own list
- **WHEN** a guest opens the Timetable and then My Artists
- **THEN** the card on My Artists is inside the screen, above the hype header legend

#### Scenario: Edit mode on My Artists
- **WHEN** a signed-in fan in edit mode on My Artists scrolls to the end of the list
- **THEN** the install card and the Done bar never overlap, and a tap at the centre of the Done button reaches the Done button

### Requirement: The fan's state decides which prompt card is shown

Which prompt card is shown SHALL follow from the fan's state, unless a requirement below says that none is shown:

- a guest SHALL be shown the sign-up card, on the Timetable once onboarding is completed and on My Artists in any onboarding state once the artist list has loaded and holds at least one artist, in the list view only;
- a signed-in fan who is offered installing (home-screen-install, "Who is offered installing") SHALL be shown the install card;
- any other fan SHALL be shown no card.

#### Scenario: Guest during onboarding on the Timetable
- **WHEN** a guest at an onboarding step before COMPLETED views the Timetable
- **THEN** no prompt card is shown

#### Scenario: Guest on My Artists during onboarding
- **WHEN** a guest in the My Artists onboarding step opens My Artists and the list has loaded
- **THEN** the sign-up card is the first item of the list, above the hype header legend

#### Scenario: Signed-in fan without the app installed
- **WHEN** a signed-in fan who is offered installing opens the Timetable or My Artists
- **THEN** the install card is the first item of the list

### Requirement: A closed prompt card returns after a follow or a hype change

A prompt card the fan closed SHALL NOT be shown again until the fan next follows an artist or changes a hype level, on any screen.

#### Scenario: Closed card comes back after a follow
- **WHEN** the fan closes the card, opens the Timetable again later the same day, then follows an artist on Discovery and opens the Timetable
- **THEN** the second visit shows no card and the visit after the follow shows the card again

#### Scenario: Closed card comes back after a hype change
- **WHEN** a guest closes the sign-up card on My Artists and then changes an artist's hype level
- **THEN** the sign-up card is shown again on My Artists and on the Timetable

### Requirement: Signing up or installing removes its prompt card for good

Signing up SHALL remove the sign-up card, and installing the app SHALL remove the install card, for good.

#### Scenario: Signed-in fan with the app installed
- **WHEN** a signed-in fan opens the app from the home screen
- **THEN** neither the Timetable nor My Artists shows a prompt card

### Requirement: No prompt card while the home-area prompt or post-signup dialog is up

While the home-area prompt asks for the fan's home area on the screen, no prompt card SHALL be shown there. While the post-signup dialog is open, no prompt card SHALL be shown, because the dialog has its own install step.

#### Scenario: The post-signup dialog is open
- **WHEN** a fan who is offered installing is shown the post-signup dialog over the Timetable
- **THEN** no install card is shown until the dialog has closed

#### Scenario: The home area is asked first
- **WHEN** a guest who completed onboarding without choosing a home opens the Timetable and the home-area prompt opens
- **THEN** no prompt card is shown until the prompt has closed, and no shown event is sent while it is open

### Requirement: An empty My Artists list and the Tier view show no prompt card

A My Artists list with no followed artist SHALL show its empty state and no prompt card, and the Tier view SHALL show no prompt card.

#### Scenario: My Artists with no followed artist
- **WHEN** a guest who follows no artist opens My Artists
- **THEN** the empty state is shown and no prompt card

#### Scenario: No card in the Tier view
- **WHEN** a guest on My Artists with the sign-up card switches to the Tier view
- **THEN** the Tier view shows no prompt card

### Requirement: What each prompt card says

Each card SHALL show a short label above its title, a title, one line of description, its action and a close control. The texts SHALL come from the app's translations; the friend voice of guides applies. The label, title, description and action of each prompt card SHALL be those of the prompt card text table in the scenario "Texts of each prompt card".

#### Scenario: Sign-up card in Japanese
- **WHEN** a guest sees the sign-up card with the app in Japanese
- **THEN** it reads LIVE ALERT, 「新着ライブ通知を受け取ろう！」 and 「通知を受け取るアカウントは 30 秒で簡単作成 ✅」, with the action Sign Up and a close control

#### Scenario: Texts of each prompt card
- **WHEN** a prompt card is shown
- **THEN** its label, title, description and action are as this table says:

| card | label | title (ja / en) | description (ja / en) | action |
|---|---|---|---|---|
| sign-up | LIVE ALERT | 新着ライブ通知を受け取ろう！ / Get new concert alerts! | 通知を受け取るアカウントは 30 秒で簡単作成 ✅ / Your alert account takes 30 seconds ✅ | Sign Up |
| install, iPhone and iPad | GET READY | ホーム画面に置いて、新着ライブを受け取ろう / Put it on your home screen for alerts | iPhone ではホーム画面に置くと、新しいライブの通知が届くよ / On iPhone, alerts arrive once it's on your home screen | Install |
| install, other devices | GET READY | ワンタップでタイムテーブルへ / One tap to your timetable | ホーム画面に置いておけば、アプリみたいにすぐ開けるよ / Keep it on your home screen and open it like an app | Install |

### Requirement: Off iPhone and iPad the install card does not tie installing to notifications

The install card on a device other than an iPhone or iPad SHALL NOT state that installing is needed to receive notifications, since push works there without it.

#### Scenario: Install card on Android
- **WHEN** a signed-in fan on Chrome for Android sees the install card
- **THEN** it reads 「ワンタップでタイムテーブルへ」 and says nothing about notifications needing the home screen

### Requirement: The prompt card's action

Pressing Sign Up on the sign-up card SHALL start sign-up as the story stories/sign-up-or-sign-in describes, with the Timetable prompt or the My Artists prompt as its start. Pressing Install on the install card SHALL install the app as home-screen-install "Installing by platform" describes.

#### Scenario: Sign up from the Timetable card
- **WHEN** a guest presses Sign Up on the Timetable's card
- **THEN** sign-up starts with the Timetable prompt as its start

#### Scenario: Install from the card on Android
- **WHEN** a signed-in fan on Chrome for Android, whose browser offered its install prompt, presses Install on the card
- **THEN** the browser's install dialog opens

### Requirement: Closing and removing a prompt card

When a prompt card is closed, or removed because the fan signed up or installed the app, the card SHALL fade out and move up slightly over 200 ms with the emphasized-accelerate easing while the space it held closes over 300 ms, so the rows below rise into its place without a jump; its controls SHALL stop taking focus and presses at once. Under reduced motion the card SHALL fade out over at most 100 ms and its space SHALL close at once.

#### Scenario: Closing the card
- **WHEN** the fan presses the close control
- **THEN** the card fades out, the first date row or artist row rises into the card's place within 300 ms, and the card's buttons cannot be focused from the moment it starts to go

#### Scenario: Closing under reduced motion
- **WHEN** the fan closes the card while `prefers-reduced-motion: reduce` is active
- **THEN** the card fades out over at most 100 ms and the rows below take its place without moving through it

### Requirement: The prompt card's close control is a named icon button

The close control of a prompt card SHALL be an icon button with the accessible name 「閉じる」 / "Close" and a touch target of at least 48 × 48 px.

#### Scenario: Close control on a card
- **WHEN** a fan sees a prompt card with the app in Japanese
- **THEN** its close control is an icon button named 「閉じる」 with a touch target of at least 48 × 48 px

### Requirement: The prompt card's presentation

The card SHALL be an outlined card of the shared card style (UI Primitives, "One card style"), with a 2 px brand gradient line along its top edge in place of the top of its outline, and SHALL keep the page's horizontal margins. The action SHALL be the shared filled button at its standard size, beside the description and not on a row of its own; the close control SHALL stand beside the label and the title.

#### Scenario: Card stays compact
- **WHEN** the sign-up card is shown on a screen 412 px wide in Japanese
- **THEN** its title is on one line, the card is at most 128 px tall, and the Sign Up button stands beside the description

#### Scenario: Title on two lines
- **WHEN** the sign-up card is shown on a screen 360 px wide in Japanese
- **THEN** its title takes two lines, the card is at most 160 px tall, and the Sign Up button stands beside the description

### Requirement: The prompt card's text styles stay readable on the card

The prompt card's label SHALL use the label-small style in the brand primary colour (the `primary` role does not reach 4.5:1 on the card), its title the title-large style in the brand typeface and its description the body-medium style in the `on-surface-variant` role, each at 4.5:1 or more against the card.

#### Scenario: Card text contrast
- **WHEN** a prompt card is shown
- **THEN** its label, title and description each measure at least 4.5:1 against the card

### Requirement: The prompt card fits every phone screen width

On every screen from 320 px to 412 px wide, in Japanese and English, the prompt card's title and description SHALL fit without truncation and its action and close control SHALL stay on screen.

#### Scenario: Card on a 320 px screen
- **WHEN** the sign-up card is shown on a 320 px wide screen in Japanese
- **THEN** no text of the card is cut off and the Sign Up button and the close control are fully on screen

### Requirement: Prompt cards are reported

The fan app SHALL send one usage analytics event the first time a prompt card is shown on a visit to the Timetable or My Artists, and one when the fan closes it, each stating the card (sign-up or install) and the screen. The events SHALL obey the analytics opt-out.

#### Scenario: Card shown and closed
- **WHEN** a guest opens the Timetable, sees the sign-up card and closes it
- **THEN** one shown event and one closed event are sent, each naming the sign-up card and the Timetable

#### Scenario: Scrolling does not repeat the event
- **WHEN** the fan scrolls the card out of view and back on the same visit
- **THEN** no second shown event is sent

### Requirement: One sign-up prompt on a screen

While the sign-up card is shown, it SHALL be the only prompt to sign up on the screen: no snack, other card or guide moment SHALL offer sign-up or carry a 「Sign Up」 action at the same time. An action that needs an account and leads to sign-up when a guest takes it, such as the concert sheet's 🔔 ticket sale notification button, is not a prompt and stays.

#### Scenario: A guest changes a hype level on My Artists
- **WHEN** a guest who sees the sign-up card on My Artists sets an artist to Away
- **THEN** no snack with a 「Sign Up」 action appears, and the card is the one prompt to sign up on the screen

#### Scenario: The concert sheet's notification button
- **WHEN** a guest who sees the sign-up card on the Timetable opens a concert sheet and presses 🔔
- **THEN** sign-up starts, as the concert sheet states
