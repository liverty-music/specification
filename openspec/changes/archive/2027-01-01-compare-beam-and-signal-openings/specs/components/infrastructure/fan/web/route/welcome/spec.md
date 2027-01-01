# Spec Delta

## ADDED Requirements

### Requirement: Each device sees either Beam or Signal

When the address names no film, the film of the opening SHALL be Beam or Signal. On the first visit the app SHALL assign one of the two to the device at random, each with a probability of 50%, without waiting for any answer from a server, and SHALL keep the assignment on the device. Every later visit on that device SHALL have the assigned film. A device that cannot keep the assignment SHALL have the same film until the app is loaded again, and SHALL then be assigned one anew.

#### Scenario: First visit
- **WHEN** a guest opens `/welcome` on a device without an assignment
- **THEN** the opening's film is Beam or Signal, and the device keeps which one

#### Scenario: Equal shares
- **WHEN** 10,000 devices without an assignment open `/welcome`
- **THEN** between 4,800 and 5,200 of them are assigned Beam and the others Signal

#### Scenario: Later visit
- **WHEN** a guest on a device assigned to Signal opens `/welcome` again a day later
- **THEN** the opening's film is Signal

#### Scenario: The device keeps nothing
- **GIVEN** the browser refuses to store the assignment
- **WHEN** a guest opens Welcome, leaves it for another screen and comes back without loading the app again
- **THEN** the opening's film is the same one both times, and no error is shown

### Requirement: The address can name the opening film

`/welcome?film=<name>` SHALL give that visit the named film, where the name is `horizon`, `scratch`, `beam`, `signal`, `cross` or `warp`. It SHALL neither read nor change the device's assignment. Any other value SHALL be treated as if the address named no film. The opening SHALL offer no control that switches the film.

#### Scenario: A named film
- **WHEN** a guest on a device assigned to Beam opens `/welcome?film=warp`
- **THEN** Warp plays
- **AND** the opening's film is Beam when the guest opens `/welcome` afterwards

#### Scenario: A named film on a new device
- **WHEN** a guest opens `/welcome?film=signal` on a device without an assignment
- **THEN** the opening's film is Signal, and the device still has no assignment

#### Scenario: An unknown name
- **WHEN** a guest opens `/welcome?film=disco` on a device assigned to Beam
- **THEN** the opening's film is Beam

### Requirement: Beam and Signal wait for the visitor's tap

On every visit, an opening whose film is Beam or Signal SHALL first show that film's waiting picture, without the name: for Beam a turning record with a needle that sinks towards it and rises again, for Signal a ring of light that tears now and then. A tap on the picture, or its activation by keyboard, SHALL start the film from its start; Signal SHALL start 0.3 seconds after the tap, once the ripple of the tap has gone. The other four films SHALL play by themselves.

#### Scenario: The waiting picture
- **WHEN** a guest opens `/welcome` on a device assigned to Beam and does nothing for a minute
- **THEN** the record turns and the needle sinks and rises for that minute, and no film plays

#### Scenario: A tap starts Beam
- **WHEN** the visitor taps the waiting picture of Beam and its sound is ready
- **THEN** Beam plays from its start at once

#### Scenario: A tap starts Signal
- **WHEN** the visitor taps the waiting picture of Signal and its sound is ready
- **THEN** Signal plays from its start 0.3 seconds later, and nothing of the ring or the ripple is left behind LIVE

#### Scenario: A swipe is no tap
- **WHEN** the visitor swipes over the waiting picture to Screen 1 and comes back
- **THEN** no film has played, and the waiting picture goes on

#### Scenario: The waiting picture rests out of sight
- **WHEN** the visitor scrolls to Screen 1 without a tap and stays there for 30 seconds
- **THEN** nothing is drawn for the opening in that time

#### Scenario: Keyboard
- **WHEN** the visitor moves the focus to the picture and presses Enter
- **THEN** the film starts, and once the name is complete the next Tab reaches the scroll control

#### Scenario: A film that plays by itself
- **WHEN** a guest opens `/welcome?film=warp`
- **THEN** Warp plays without a tap

### Requirement: The waiting picture says what a tap does

When the visitor has not tapped 4 seconds after the waiting picture appeared, the opening SHALL fade in the words "Tap to play", thin and dimmed, below Beam's record or inside Signal's ring, and with them the scroll control. The words SHALL be the same in every language and SHALL go with the tap. The name of the picture for assistive technology SHALL begin with these words and go on in the visitor's language, from the first moment.

#### Scenario: The words appear
- **WHEN** 4 seconds have passed since the waiting picture appeared without a tap
- **THEN** "Tap to play" and the scroll control fade in

#### Scenario: A tap before the words
- **WHEN** the visitor taps the waiting picture after 2 seconds
- **THEN** the film starts, and "Tap to play" is never shown

#### Scenario: The picture's name
- **WHEN** a screen reader of a visitor with Japanese as language reaches the waiting picture
- **THEN** it reads a button whose name begins with "Tap to play" and says in Japanese that the film plays

### Requirement: The opening film plays with its sound

Beam and Signal SHALL each have a sound of their own, which SHALL start with the film the visitor's tap starts and SHALL follow the volume of Sound Effects. The film SHALL wait at most 1 second for a sound that is not ready; after that it SHALL start in silence, and the sound SHALL join at the moment the film has reached. The other four films SHALL have no sound, and while Sound Effects are off every film SHALL play in silence. The opening SHALL show no control for sound or pause.

#### Scenario: Film and sound start together
- **WHEN** the visitor taps the waiting picture of Beam
- **THEN** Beam plays, and its sound is heard from its start

#### Scenario: The sound is not ready yet
- **WHEN** the visitor taps the waiting picture and the sound is ready 2 seconds later
- **THEN** the film starts in silence 1 second after the tap, and its sound joins 1 second into the film

#### Scenario: The sound cannot be loaded
- **WHEN** the visitor taps the waiting picture and the app cannot load or make the sound, for example because the device is offline
- **THEN** the film plays to its complete name without sound, and no error is shown

#### Scenario: Sound Effects off
- **WHEN** a guest who turned Sound Effects off opens `/welcome` and taps the waiting picture
- **THEN** the film plays, and nothing is heard

### Requirement: The page holds still while the visitor's film plays

While a film plays that the visitor started, from the tap until the name is complete, the page SHALL NOT scroll; a scroll already under way at the tap SHALL end on the opening. The page SHALL scroll again as soon as the name is complete or the film cannot go on. The waiting picture and a film that plays by itself SHALL NOT hold the page.

#### Scenario: A swipe during the film
- **WHEN** the visitor swipes 1 second after the tap that started the film
- **THEN** the opening stays in place and the film goes on

#### Scenario: The name is complete
- **WHEN** the name is complete and the visitor swipes
- **THEN** the page scrolls to Screen 1

#### Scenario: A lost film releases the page
- **WHEN** the browser takes the drawing away while the film plays
- **THEN** the page can be scrolled

#### Scenario: A tap while the page still scrolls
- **WHEN** the visitor scrolls a little, and taps the waiting picture before the page has come to rest
- **THEN** the page comes to rest on the opening, and the film plays to its complete name

### Requirement: The opening changes into Screen 1 with the scroll

The opening and Screen 1 SHALL stay in place while one changes into the other as far as the visitor has scrolled, forwards and backwards. Beam's finished name SHALL come closer until the visitor passes through the light in its letters, and its waiting record until the grooves fill the screen. Signal's picture SHALL shrink to a line of light that opens as Screen 1. The other films, a still picture and the name as text SHALL fade into Screen 1.

#### Scenario: Through the letters of Beam
- **WHEN** the visitor scrolls slowly from Beam's finished name to Screen 1
- **THEN** the letters grow past the edges of the screen, Screen 1 appears through them, and the headline then stands alone

#### Scenario: Into the record without a tap
- **WHEN** the visitor scrolls from the waiting picture of Beam to Screen 1 without a tap
- **THEN** the record grows until its grooves fill the screen, and they give way to Screen 1

#### Scenario: Signal's line
- **WHEN** the visitor scrolls slowly from Signal's finished name to Screen 1
- **THEN** the picture shrinks to a line, and the line opens as Screen 1

#### Scenario: Back again
- **WHEN** the visitor stops halfway and scrolls back
- **THEN** the change runs backwards to the opening

#### Scenario: Reduced motion fades
- **WHEN** the device asks for reduced motion and the visitor scrolls to Screen 1
- **THEN** the opening fades into Screen 1, and nothing grows, shrinks or moves

### Requirement: Only the screen in view can be reached

Of the opening, Screen 1 and Screen 2, only the one in view SHALL be reachable by keyboard and by assistive technology. When the keyboard focus is in the screen the visitor leaves, it SHALL go on to the screen that comes into view.

#### Scenario: One screen at a time
- **WHEN** Screen 1 is in view
- **THEN** the controls of Screen 1 can be reached, and those of the opening and of the demo cannot

#### Scenario: The keyboard goes along
- **WHEN** the visitor activates the scroll control with Enter, Screen 1 comes into view and they press Tab
- **THEN** the focus is on the first control of Screen 1

### Requirement: Screen 1 can be read on a low screen

When the content of Screen 1 is taller than the viewport, the visitor SHALL be able to scroll to all of it before the page moves on to the demo.

#### Scenario: A phone on its side
- **WHEN** a guest opens Welcome without preview data on a viewport of 740×320px and scrolls through Screen 1
- **THEN** the headline, `[Get Started]` and `[Log In]` can each be brought fully into the viewport

### Requirement: The sound keeps to the picture

The sound of the opening film SHALL be heard within 0.1 seconds of the movement it belongs to, allowing for the output delay the browser reports. It SHALL stop whenever the picture stands still (behind Screen 1 or Screen 2, in the background, or taken away by the browser) and SHALL go on from the same moment with the picture. The slow movement of the finished name SHALL be silent. A tap on the finished name that makes the bleed burst SHALL play the film's short tap sound.

#### Scenario: Slow headphones
- **WHEN** the browser reports an output delay of 0.2 seconds and the visitor starts the film
- **THEN** the sound starts 0.2 seconds into itself, so that what is heard matches the picture

#### Scenario: Scrolling away
- **WHEN** the visitor scrolls to Screen 1 while the sound of a tap on the finished name plays
- **THEN** the sound stops once the opening has given way to Screen 1

#### Scenario: The finished name
- **WHEN** the name has stood complete for 10 seconds
- **THEN** nothing is heard

#### Scenario: Two quick taps with sound
- **WHEN** the visitor taps the finished name twice within 0.6 seconds
- **THEN** the tap sound is heard once

### Requirement: Reduced motion shows the finished name of the film

When the device asks for reduced motion, the opening SHALL show the complete name of the film as a still picture from the first moment, without a waiting picture and without a bleed. A change of the device's setting while the page is open SHALL take effect without a reload.

#### Scenario: Still picture
- **WHEN** the device asks for reduced motion and a guest opens Welcome
- **THEN** the opening shows the finished name of Beam or Signal, nothing on it moves, and no tap is asked for

#### Scenario: A named still picture
- **WHEN** the device asks for reduced motion and a guest opens `/welcome?film=warp`
- **THEN** the opening shows the finished name of Warp without motion

### Requirement: The opening reports which film was seen, heard and left

Welcome SHALL send three events, each at most once per visit to the page and with the film's name: opening-viewed when the first picture of an opening with an assigned film, the waiting picture, is drawn; sound-played when a film first plays with its sound; hero-viewed when Screen 1 first comes into view. Opening-viewed SHALL NOT be sent for a film the address names, under reduced motion, or while the text stands in. All three SHALL follow the fan's analytics choice.

#### Scenario: Reaching Screen 1
- **WHEN** the visitor scrolls to Screen 1, returns to the opening and scrolls to Screen 1 again
- **THEN** one hero-viewed event is sent

#### Scenario: An assigned film
- **WHEN** a guest opens `/welcome` on a device assigned to Signal, and the waiting picture is drawn
- **THEN** one opening-viewed event with the film Signal is sent before any tap, and starting the film sends no second one

#### Scenario: A film named by the address
- **WHEN** a guest opens `/welcome?film=signal`
- **THEN** no opening-viewed event is sent

#### Scenario: A still picture is not counted
- **WHEN** the device asks for reduced motion and a guest opens `/welcome`
- **THEN** no opening-viewed event is sent

#### Scenario: Hearing the film
- **WHEN** the visitor starts the film with its sound and then taps the finished name
- **THEN** one sound-played event with the film's name is sent, when the film starts

#### Scenario: Analytics off
- **WHEN** a guest who turned Analytics off opens `/welcome`
- **THEN** the opening's film is Beam or Signal, and none of the three events is sent

## MODIFIED Requirements

### Requirement: The opening shows only the service name

Welcome SHALL begin with the opening, a screen that comes before Screen 1 (the hero) and Screen 2 (the demo) and fills the viewport. The opening SHALL show the service name "Liverty Music", played as an opening film, and before it the waiting picture of Beam or Signal. Besides the waiting picture itself, which takes the tap, its only control SHALL be the scroll control. It SHALL show no headline, body text, language choice, `[Get Started]` or `[Log In]`; those stay on the screens below.

#### Scenario: First sight of Welcome
- **WHEN** a guest opens `/welcome`
- **THEN** the opening fills the viewport with the waiting picture of its film
- **AND** the headline, the language choice, `[Get Started]` and `[Log In]` are neither seen nor reachable by keyboard

### Requirement: The opening's scroll control leads to Screen 1

The scroll control of the opening SHALL be a button of at least 48×48px with a localized name, shown 4 seconds after the waiting picture appeared, hidden while the film plays, and shown once the name is complete or stands as text for a film that cannot play. Activating it SHALL scroll to Screen 1, smoothly by default and with a jump under reduced motion. The visitor SHALL be able to scroll at any moment but while a film they started plays.

#### Scenario: The scroll control leads to Screen 1
- **WHEN** the visitor activates the scroll control
- **THEN** Screen 1 comes into view with its headline

#### Scenario: Scrolling before the name is complete
- **WHEN** the visitor scrolls 1 second after the page opened, without having tapped
- **THEN** Screen 1 comes into view, and nothing holds the visitor on the opening

#### Scenario: Reduced motion jumps
- **WHEN** the device asks for reduced motion and the visitor activates the scroll control
- **THEN** Screen 1 is shown without a scroll animation

### Requirement: The service name is there without a film

The opening SHALL show the service name as text that fills the width of the screen when its first picture takes longer than 1 second, until that picture is drawn, and whenever the film cannot start or stops for good. Assistive technology SHALL read the service name once and SHALL NOT meet the film's picture.

#### Scenario: The first picture comes quickly
- **WHEN** the waiting picture is drawn 0.5 seconds after the opening appeared
- **THEN** the opening is dark until then, and the text is never seen

#### Scenario: The first picture comes late
- **WHEN** the waiting picture is drawn 3 seconds after the opening appeared
- **THEN** the text fades in after 1 second and gives way to the picture

#### Scenario: The browser cannot draw the film
- **WHEN** a guest opens Welcome in a browser that offers no 3D drawing
- **THEN** the opening shows "Liverty Music" as text and the scroll control

#### Scenario: The film stops while it plays
- **WHEN** the browser takes the drawing away from the page and does not give it back
- **THEN** the opening shows "Liverty Music" as text

#### Scenario: Screen reader
- **WHEN** a screen reader reads the opening while a film plays
- **THEN** it reads "Liverty Music" once, then the scroll control

### Requirement: Guided Product Demo Sequence

When preview data is available, the landing page SHALL present a single guided product-demo sequence below the hero that replays the product's core journey — new-concert notification, auto-collected timetable, and ticket/goods detail — as one connected flow. Screen 1 SHALL draw back and the notification SHALL come up from below as far as the visitor has scrolled. The sequence SHALL begin when it scrolls into view. It SHALL communicate all three value pillars.

#### Scenario: Demo begins on scroll entry

- **WHEN** an unauthenticated user with preview data available scrolls the demo into view
- **THEN** the system SHALL start the sequence by presenting a mock new-concert push notification
- **AND** the notification SHALL tilt up into place with the scroll to draw attention, indicating new activity, and a hint below it SHALL invite the visitor to advance

#### Scenario: Notification advances to the timetable

- **WHEN** the user taps the mock notification
- **THEN** the system SHALL transition the notification into the concert timetable
- **WHEN** the user does not interact within a short interval
- **THEN** the system SHALL auto-advance to the timetable so the sequence always completes

#### Scenario: Notification transitions into the timetable

- **WHEN** the sequence advances from the notification to the timetable and reduced motion is not preferred
- **THEN** the system SHALL play a sequential transition — the notification is dismissed, and only after it has fully left does the timetable appear — so the two views never overlap
- **WHEN** reduced motion is preferred
- **THEN** the system SHALL present the timetable directly without transition motion

### Requirement: The opening film keeps time and rests out of sight

An opening film SHALL take the same time on every device: the complete name SHALL stand within 4 seconds of the start and stay, with a slow movement that repeats. On a device that draws late, the picture SHALL lose resolution instead of slowing down. The film SHALL stand still while Screen 1 or Screen 2 has taken the place of the opening or the page is in the background, and SHALL continue from the same picture when it is seen again.

#### Scenario: A slow device
- **WHEN** a device needs 30 milliseconds to draw a picture at full resolution on a 60 Hz display
- **THEN** the picture's resolution is lowered, and LIVERTY MUSIC still stands complete within 4 seconds

#### Scenario: Out of sight
- **WHEN** the visitor scrolls to Screen 1 or Screen 2 and returns to the opening 30 seconds later
- **THEN** nothing was drawn for the opening in between, and the film continues from the picture it stopped at

### Requirement: No opening film flashes

No opening film and no waiting picture SHALL flash more than 3 times within any 1 second over more than 25% of the opening. A flash is a pair of opposing changes in relative luminance of 10% or more of the maximum where the darker one is below 0.80, as WCAG 2.2 success criterion 2.3.1 defines a general flash.

#### Scenario: Every film stays within the limit
- **WHEN** each of the six films is measured on a phone-shaped and on a PC-shaped screen, from its start through two repeats of its slow movement, with and without taps on the name
- **THEN** in every 1-second window at most 25% of the picture flashes more than 3 times

#### Scenario: Every waiting picture stays within the limit
- **WHEN** the waiting pictures of Beam and Signal are measured on a phone-shaped and on a PC-shaped screen, while they wait and through a tap into the film
- **THEN** in every 1-second window at most 25% of the picture flashes more than 3 times

### Requirement: Passkey Authentication CTA

The landing page SHALL offer unauthenticated users a primary `[Get Started]` CTA and a secondary `[Log In]` CTA, both as `<button>` elements, whether or not onboarding is complete. When the timetable preview is unavailable and Screen 2 is not rendered, both SHALL stand inline within Screen 1, so that there is always a way to start onboarding or sign in.

#### Scenario: Without preview data — CTAs fall back to Screen 1

- **WHEN** an unauthenticated user visits `/` and preview data is unavailable (no Screen 2)
- **THEN** the system SHALL display the `[Get Started]` and `[Log In]` buttons inline on Screen 1 below the hero copy
- **AND** the system SHALL NOT render the scroll-affordance button (since there is no Screen 2 to scroll to)
- **AND** Screen 1 SHALL fill the viewport, as it does when Screen 2 follows

#### Scenario: Get Started initiates onboarding without clearing guest data

- **WHEN** an unauthenticated user taps `[Get Started]` (on Screen 2 or the Screen 1 fallback)
- **THEN** the system SHALL navigate to `/discovery`
- **AND** the system SHALL NOT clear the artists the guest follows or the guest's home

#### Scenario: Log In initiates OAuth sign-in

- **WHEN** an unauthenticated user taps `[Log In]` (on Screen 2 or the Screen 1 fallback)
- **THEN** the system SHALL initiate the Zitadel OIDC sign-in flow

#### Scenario: No alternative auth methods displayed

- **WHEN** the landing page is displayed
- **THEN** the system SHALL NOT display email/password fields or social login buttons (Google, Spotify, etc.)
- **AND** Passkey SHALL be the sole authentication method

## REMOVED Requirements

### Requirement: Tabs switch the opening film
**Reason**: Welcome compares Beam with Signal. A visitor who tries several films no longer belongs to one of them, and the tabs drew attention away from the way on to Screen 1.
**Migration**: `/welcome?film=<name>` plays any of the six films ("The address can name the opening film").

### Requirement: The film tabs can be read, reached and kept in view
**Reason**: The opening has no tabs any more.
**Migration**: As for "Tabs switch the opening film".

### Requirement: The visitor can pause the opening film
**Reason**: A visitor starts the film with a tap, and it lasts about 3 seconds. The scroll control already takes the picture off the screen, and a pause control would stand in the way of the opening.
**Migration**: None. Reduced motion still shows a picture that does not move.

### Requirement: Reduced motion shows the finished name
**Reason**: There are no tabs to switch between still pictures, and Horizon is no longer the film a visitor sees first.
**Migration**: "Reduced motion shows the finished name of the film" keeps the rest of the requirement.

### Requirement: The opening is measured
**Reason**: No visitor selects a film any more, so the film-selected event ends. The comparison needs an event for the film a visitor saw.
**Migration**: "The opening reports which film was seen, heard and left" keeps the hero-viewed event and adds the opening-viewed and sound-played events.
