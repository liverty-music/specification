# Spec Delta

## ADDED Requirements

### Requirement: No prompt card while the home-area prompt is open

While the home-area prompt asks for the fan's home area on the screen, no prompt card SHALL be shown there.

#### Scenario: Right after sign-up
- **WHEN** a fan who is offered installing has just signed up and opens My Artists
- **THEN** the install card is shown without waiting for any dialog

#### Scenario: The home area is asked first
- **WHEN** a guest without a home area opens My Artists and the home-area prompt opens
- **THEN** no prompt card is shown until the prompt has closed, and no shown event is sent while it is open

### Requirement: The My Artists prompt card's action

Pressing Sign Up on the sign-up card SHALL start sign-up as the story stories/sign-up-or-sign-in describes, with the My Artists prompt as its start. Pressing Install on the install card SHALL install the app as home-screen-install "Installing by platform" describes.

#### Scenario: Sign up from the My Artists card
- **WHEN** a guest presses Sign Up on the card on My Artists
- **THEN** sign-up starts with the My Artists prompt as its start

#### Scenario: Install from the card on Android
- **WHEN** a signed-in fan on Chrome for Android, whose browser offered its install prompt, presses Install on the card
- **THEN** the browser's install dialog opens


## MODIFIED Requirements

### Requirement: One prompt card at the top of the list

My Artists SHALL show at most one prompt card, as the first item of its scrolling list, above the hype header legend. The card SHALL scroll with the list and SHALL NOT be fixed to the screen. The Timetable SHALL show no prompt card; it invites the fan with quest tickets (quest-ticket).

#### Scenario: Guest on the Timetable after onboarding
- **WHEN** a guest who completed onboarding opens the Timetable
- **THEN** no prompt card is shown, and the first date row is at the top of the list

#### Scenario: The card is back after the Tier view
- **WHEN** a guest on My Artists with the sign-up card switches to the Tier view and back to the list
- **THEN** the card is again the first item, above the hype header legend

#### Scenario: The card stays in its own list
- **WHEN** a guest opens the Timetable and then My Artists
- **THEN** the card is on My Artists only, inside the screen, above the hype header legend

#### Scenario: Edit mode on My Artists
- **WHEN** a signed-in fan in edit mode on My Artists scrolls to the end of the list
- **THEN** the install card and the Done bar never overlap, and a tap at the centre of the Done button reaches the Done button

### Requirement: The fan's state decides which prompt card is shown

Which prompt card is shown SHALL follow from the fan's state, unless a requirement below says that none is shown:

- a guest SHALL be shown the sign-up card on My Artists in any onboarding state once the artist list has loaded and holds at least one artist, in the list view only;
- a signed-in fan who is offered installing (home-screen-install, "Who is offered installing") SHALL be shown the install card;
- any other fan SHALL be shown no card.

#### Scenario: Guest during onboarding on the Timetable
- **WHEN** a guest at an onboarding step before COMPLETED views the Timetable
- **THEN** no prompt card is shown

#### Scenario: Guest on My Artists during onboarding
- **WHEN** a guest in the My Artists onboarding step opens My Artists and the list has loaded
- **THEN** the sign-up card is the first item of the list, above the hype header legend

#### Scenario: Signed-in fan without the app installed
- **WHEN** a signed-in fan who is offered installing opens My Artists
- **THEN** the install card is the first item of the list

### Requirement: A closed prompt card returns after a follow or a hype change

A prompt card the fan closed SHALL NOT be shown again until the fan next follows an artist or changes a hype level, on any screen.

#### Scenario: Closed card comes back after a follow
- **WHEN** the fan closes the card, opens My Artists again later the same day, then follows an artist on Discovery and opens My Artists
- **THEN** the second visit shows no card and the visit after the follow shows the card again

#### Scenario: Closed card comes back after a hype change
- **WHEN** a guest closes the sign-up card on My Artists and then changes an artist's hype level
- **THEN** the sign-up card is shown again on My Artists

### Requirement: Signing up or installing removes its prompt card for good

Signing up SHALL remove the sign-up card, and installing the app SHALL remove the install card, for good.

#### Scenario: Signed-in fan with the app installed
- **WHEN** a signed-in fan opens the app from the home screen
- **THEN** My Artists shows no prompt card

### Requirement: Prompt cards are reported

The fan app SHALL send one usage analytics event the first time a prompt card is shown on a visit to My Artists, and one when the fan closes it, each stating the card (sign-up or install) and the screen. The events SHALL obey the analytics opt-out.

#### Scenario: Card shown and closed
- **WHEN** a guest opens My Artists, sees the sign-up card and closes it
- **THEN** one shown event and one closed event are sent, each naming the sign-up card and My Artists

#### Scenario: Scrolling does not repeat the event
- **WHEN** the fan scrolls the card out of view and back on the same visit
- **THEN** no second shown event is sent

### Requirement: Closing and removing a prompt card

When a prompt card is closed, or removed because the fan signed up or installed the app, the card SHALL fade out and move up slightly over 200 ms with the emphasized-accelerate easing while the space it held closes over 300 ms, so the rows below rise into its place without a jump; its controls SHALL stop taking focus and presses at once. Under reduced motion the card SHALL fade out over at most 100 ms and its space SHALL close at once.

#### Scenario: Closing the card
- **WHEN** the fan presses the close control
- **THEN** the card fades out, the first artist row rises into the card's place within 300 ms, and the card's buttons cannot be focused from the moment it starts to go

#### Scenario: Closing under reduced motion
- **WHEN** the fan closes the card while `prefers-reduced-motion: reduce` is active
- **THEN** the card fades out over at most 100 ms and the rows below take its place without moving through it

### Requirement: One sign-up prompt on a screen

While the sign-up card is shown, it SHALL be the only prompt to sign up on the screen: no snack, other card or guide moment SHALL offer sign-up or carry a 「Sign Up」 action at the same time. An action that needs an account and leads to sign-up when a guest takes it, such as the concert sheet's 🔔 ticket sale notification button, is not a prompt and stays.

#### Scenario: A guest changes a hype level on My Artists
- **WHEN** a guest who sees the sign-up card on My Artists sets an artist to Away
- **THEN** no snack with a 「Sign Up」 action appears, and the card is the one prompt to sign up on the screen

#### Scenario: The concert sheet's notification button
- **WHEN** a guest who saw the sign-up card on My Artists opens a concert sheet and presses 🔔
- **THEN** sign-up starts, as the concert sheet states

## REMOVED Requirements

### Requirement: The prompt card's action
**Reason**: Its scenario named the removed Timetable card
**Migration**: Replaced by "The My Artists prompt card's action"

### Requirement: No prompt card while the home-area prompt or post-signup dialog is up
**Reason**: The post-signup dialog is gone
**Migration**: Replaced by "No prompt card while the home-area prompt is open"
