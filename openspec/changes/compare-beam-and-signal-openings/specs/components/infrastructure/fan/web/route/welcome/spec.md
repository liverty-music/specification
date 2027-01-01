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
- **THEN** the film starts, and the focus is on a control of the opening

#### Scenario: A film that plays by itself
- **WHEN** a guest opens `/welcome?film=warp`
- **THEN** Warp plays without a tap

### Requirement: The waiting screen says what a tap does

When the visitor has not tapped 4 seconds after the waiting picture appeared, the opening SHALL fade in the words "Tap to play", thin and dimmed, below Beam's record or inside Signal's ring, and with them the scroll control and the pause control. The words SHALL be the same in every language and SHALL go with the tap. The name of the picture for assistive technology SHALL begin with these words and go on in the visitor's language, from the first moment.

#### Scenario: The words appear
- **WHEN** 4 seconds have passed since the waiting picture appeared without a tap
- **THEN** "Tap to play", the scroll control and the pause control fade in

#### Scenario: A tap before the words
- **WHEN** the visitor taps the waiting picture after 2 seconds
- **THEN** the film starts, and "Tap to play" is never shown

#### Scenario: The picture's name
- **WHEN** a screen reader of a visitor with Japanese as language reaches the waiting picture
- **THEN** it reads a button whose name begins with "Tap to play" and says in Japanese that the film plays

### Requirement: The opening film plays with its sound

Beam and Signal SHALL each have a sound of their own, which SHALL start with the film the visitor's tap starts and SHALL follow the volume of Sound Effects. The film SHALL wait at most 1 second for a sound that is not ready; after that it SHALL start in silence, and the sound SHALL join at the moment the film has reached. The other four films SHALL have no sound, and while Sound Effects are off every film SHALL play in silence.

#### Scenario: Film and sound start together
- **WHEN** the visitor taps the waiting picture of Beam
- **THEN** Beam plays, and its sound is heard from its start

#### Scenario: The sound is not ready yet
- **WHEN** the visitor taps the waiting picture and the sound is ready 2 seconds later
- **THEN** the film starts in silence 1 second after the tap, and its sound joins 1 second into the film

#### Scenario: The sound cannot be loaded
- **WHEN** the visitor taps the waiting picture and the app cannot load or make the sound, for example because the device is offline
- **THEN** the film plays without sound, and the sound control states that the sound is off

#### Scenario: Sound Effects off
- **WHEN** a guest who turned Sound Effects off opens `/welcome` and taps the waiting picture
- **THEN** the film plays without sound, and the opening shows no sound control

### Requirement: The visitor can silence the opening film

The opening SHALL offer a sound control of at least 48×48px with a localized name that states whether the sound is on, from the waiting picture on. The sound SHALL be on at the start of every visit. Turned off, the film SHALL play or go on in silence; turned on after the film started, it SHALL play from its start with its sound. The control SHALL be shown only for a film that can play and has a sound, while Sound Effects are on.

#### Scenario: Silence before the tap
- **WHEN** the visitor turns the sound off on the waiting screen and taps the picture
- **THEN** the film plays, and nothing is heard

#### Scenario: Turning the sound off
- **WHEN** the visitor turns the sound off 1 second into the film
- **THEN** the sound stops, and the film goes on from the same picture

#### Scenario: Turning the sound on
- **WHEN** the visitor turns the sound on again after the name is complete
- **THEN** the film plays from its start, and its sound is heard

#### Scenario: Not remembered
- **WHEN** a guest who turned the sound off opens `/welcome` again
- **THEN** the sound control states that the sound is on

#### Scenario: A film without a sound
- **WHEN** a guest opens `/welcome?film=horizon`
- **THEN** the opening shows no sound control

### Requirement: The page holds still while the visitor's film plays

While a film plays that the visitor started, from the tap until the name is complete, the page SHALL NOT scroll; a scroll already under way at the tap SHALL end on the opening. The page SHALL scroll again as soon as the name is complete, the visitor pauses the film, or the film cannot go on. The waiting picture and a film that plays by itself SHALL NOT hold the page.

#### Scenario: A swipe during the film
- **WHEN** the visitor swipes 1 second after the tap that started the film
- **THEN** the opening stays in place and the film goes on

#### Scenario: The name is complete
- **WHEN** the name is complete and the visitor swipes
- **THEN** the page scrolls to Screen 1

#### Scenario: A pause releases the page
- **WHEN** the visitor pauses the film 1 second after its start and swipes
- **THEN** the page scrolls to Screen 1

#### Scenario: A lost film releases the page
- **WHEN** the browser takes the drawing away while the film plays
- **THEN** the page can be scrolled

#### Scenario: A tap while the page still scrolls
- **WHEN** the visitor scrolls a little, and taps the waiting picture before the page has come to rest
- **THEN** the page comes to rest on the opening, and the film plays to its complete name

### Requirement: The opening changes into Screen 1 with the scroll

The opening and Screen 1 SHALL stay in place while one changes into the other as far as the visitor has scrolled, forwards and backwards. Beam's picture, waiting or finished, SHALL come closer until the visitor passes through the light in its letters. Signal's SHALL shrink to a line of light that opens as Screen 1. The other films, a still picture and the name as text SHALL fade into Screen 1.

#### Scenario: Through the letters of Beam
- **WHEN** the visitor scrolls slowly from Beam's finished name to Screen 1
- **THEN** the letters grow past the edges of the screen, Screen 1 appears through them, and the headline then stands alone

#### Scenario: Signal's line
- **WHEN** the visitor scrolls slowly from Signal's finished name to Screen 1
- **THEN** the picture shrinks to a line, and the line opens as Screen 1

#### Scenario: Back again
- **WHEN** the visitor stops halfway and scrolls back
- **THEN** the change runs backwards to the opening

#### Scenario: Reduced motion fades
- **WHEN** the device asks for reduced motion and the visitor scrolls to Screen 1
- **THEN** the opening fades into Screen 1, and nothing grows, shrinks or moves

### Requirement: Screen 1 can be read on a low screen

When the content of Screen 1 is taller than the viewport, the visitor SHALL be able to scroll to all of it before the page moves on to the demo.

#### Scenario: A phone on its side
- **WHEN** a guest opens Welcome without preview data on a viewport of 740×320px and scrolls through Screen 1
- **THEN** the headline, `[Get Started]` and `[Log In]` can each be brought fully into the viewport

### Requirement: The sound keeps to the picture

While the sound is on, it SHALL be heard within 0.1 seconds of the movement it belongs to, allowing for the output delay the browser reports. It SHALL stop whenever the picture stands still (paused, behind Screen 1 or Screen 2, in the background, or taken away by the browser) and SHALL go on from the same moment with the picture. The slow movement of the finished name SHALL be silent. A tap on the finished name that makes the bleed burst SHALL play the film's short tap sound.

#### Scenario: Pause and continue with sound
- **WHEN** the visitor pauses the film 1 second after its start with the sound on, and continues 10 seconds later
- **THEN** nothing is heard during the pause, and the sound goes on from 1 second

#### Scenario: Slow headphones
- **WHEN** the browser reports an output delay of 0.2 seconds and the visitor starts the film
- **THEN** the sound starts 0.2 seconds into itself, so that what is heard matches the picture

#### Scenario: Scrolling away
- **WHEN** the visitor scrolls to Screen 1 while the sound of a tap on the finished name plays
- **THEN** the sound stops once the opening has given way to Screen 1

#### Scenario: The finished name
- **WHEN** the name has stood complete for 10 seconds with the sound on
- **THEN** nothing is heard

#### Scenario: Two quick taps with sound
- **WHEN** the visitor taps the finished name twice within 0.6 seconds with the sound on
- **THEN** the tap sound is heard once

#### Scenario: Taps without sound
- **WHEN** the visitor taps the finished name while the sound is off
- **THEN** the bleed bursts, and nothing is heard

### Requirement: The visitor can pause and continue the opening film

The opening SHALL offer a pause control of at least 48×48px with a localized name once a film has started and, after 4 seconds, on the waiting screen. Pausing SHALL hold everything that moves on the opening, and activating the control again SHALL continue from that picture. Starting the film and turning the sound on SHALL end the pause. The control SHALL NOT be shown under reduced motion or while the text stands in for a film that cannot play.

#### Scenario: Pause and continue
- **WHEN** the visitor pauses the film and activates the control again 10 seconds later
- **THEN** the control stayed on the screen, the picture did not change in those 10 seconds, and it continues from where it stood

#### Scenario: Pausing the waiting picture
- **WHEN** the visitor pauses the waiting picture
- **THEN** the picture and "Tap to play" stand still, and a tap on the picture starts the film

#### Scenario: The sound ends the pause
- **WHEN** the film is paused and the visitor turns the sound on
- **THEN** the film plays from its start with its sound

### Requirement: Reduced motion shows the finished name of the film

When the device asks for reduced motion, the opening SHALL show the complete name of the film as a still picture from the first moment, without a waiting picture and without a bleed. A change of the device's setting while the page is open SHALL take effect without a reload.

#### Scenario: Still picture
- **WHEN** the device asks for reduced motion and a guest opens Welcome
- **THEN** the opening shows the finished name of Beam or Signal, nothing on it moves, and there is neither a pause control nor a sound control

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
- **WHEN** the visitor starts the film with its sound, turns the sound off and on again
- **THEN** one sound-played event with the film's name is sent, at the first start

#### Scenario: Analytics off
- **WHEN** a guest who turned Analytics off opens `/welcome`
- **THEN** the opening's film is Beam or Signal, and none of the three events is sent

## MODIFIED Requirements

### Requirement: The opening shows only the service name

Welcome SHALL begin with the opening, a screen that comes before Screen 1 (the hero) and Screen 2 (the demo) and fills the viewport. The opening SHALL show the service name "Liverty Music", played as an opening film, before it the waiting picture of Beam or Signal, and the controls of the opening: the sound, pause and scroll controls. It SHALL show no headline, body text, language choice, `[Get Started]` or `[Log In]`; those stay on the screens below.

#### Scenario: First sight of Welcome
- **WHEN** a guest opens `/welcome`
- **THEN** the opening fills the viewport with the waiting picture of its film
- **AND** the headline, the language choice, `[Get Started]` and `[Log In]` are neither seen nor reachable by keyboard

### Requirement: The opening's scroll control leads to Screen 1

The scroll control of the opening SHALL be a button of at least 48×48px with a localized name, shown 4 seconds after the waiting picture appeared and once the name is complete, and hidden while the film plays. Activating it SHALL scroll to Screen 1, smoothly by default and with a jump under reduced motion. The visitor SHALL be able to scroll at any moment except while "The page holds still while the visitor's film plays" applies.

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

The opening SHALL show the service name as text that fills the width of the screen when its first picture takes longer than 1 second, until that picture is drawn, and whenever the film cannot start or stops for good. While the text stands in for a film that cannot play, the pause and sound controls SHALL NOT be shown. Assistive technology SHALL read the service name once and SHALL NOT meet the film's picture.

#### Scenario: The first picture comes quickly
- **WHEN** the waiting picture is drawn 0.5 seconds after the opening appeared
- **THEN** the opening is dark until then, and the text is never seen

#### Scenario: The first picture comes late
- **WHEN** the waiting picture is drawn 3 seconds after the opening appeared
- **THEN** the text fades in after 1 second and gives way to the picture

#### Scenario: The browser cannot draw the film
- **WHEN** a guest opens Welcome in a browser that offers no 3D drawing
- **THEN** the opening shows "Liverty Music" as text and the scroll control, without a pause control and without a sound control

#### Scenario: The film stops while it plays
- **WHEN** the browser takes the drawing away from the page and does not give it back
- **THEN** the opening shows "Liverty Music" as text

#### Scenario: Screen reader
- **WHEN** a screen reader reads the opening while a film plays
- **THEN** it reads "Liverty Music" once, then the controls

### Requirement: Guided Product Demo Sequence

When preview data is available, the landing page SHALL present a single guided product-demo sequence below the hero that replays the product's core journey — new-concert notification, auto-collected timetable, and ticket/goods detail — as one connected flow. Screen 1 SHALL draw back and the notification SHALL come up from below as far as the visitor has scrolled. The sequence SHALL begin when it scrolls into view. It SHALL communicate all three value pillars.

#### Scenario: Demo begins on scroll entry

- **WHEN** an unauthenticated user with preview data available scrolls the demo into view
- **THEN** the system SHALL start the sequence by presenting a mock new-concert push notification
- **AND** the notification SHALL tilt up into place with the scroll to draw attention, indicating new activity, and a pulsing hint SHALL invite the visitor to advance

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

## REMOVED Requirements

### Requirement: Tabs switch the opening film
**Reason**: Welcome compares Beam with Signal. A visitor who tries several films no longer belongs to one of them, and the tabs drew attention away from the way on to Screen 1.
**Migration**: `/welcome?film=<name>` plays any of the six films ("The address can name the opening film").

### Requirement: The film tabs can be read, reached and kept in view
**Reason**: The opening has no tabs any more.
**Migration**: As for "Tabs switch the opening film".

### Requirement: The visitor can pause the opening film
**Reason**: Without tabs, no tab ends a pause; starting the film and turning the sound on do. The waiting picture can be paused too.
**Migration**: "The visitor can pause and continue the opening film" keeps the rest of the requirement.

### Requirement: Reduced motion shows the finished name
**Reason**: There are no tabs to switch between still pictures, and Horizon is no longer the film a visitor sees first.
**Migration**: "Reduced motion shows the finished name of the film" keeps the rest of the requirement.

### Requirement: The opening is measured
**Reason**: No visitor selects a film any more, so the film-selected event ends. The comparison needs an event for the film a visitor saw.
**Migration**: "The opening reports which film was seen, heard and left" keeps the hero-viewed event and adds the opening-viewed and sound-played events.
