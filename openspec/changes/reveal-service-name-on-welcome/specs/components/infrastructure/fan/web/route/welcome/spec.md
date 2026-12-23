# Spec Delta

## ADDED Requirements

### Requirement: The opening shows only the service name

Welcome SHALL begin with the opening, a screen that comes before Screen 1 (the hero) and Screen 2 (the demo) and fills the viewport. The opening SHALL show the service name "Liverty Music", played as an opening film, and the controls of the opening: the film tabs, the pause control and the scroll control. It SHALL show no headline, body text, language choice, `[Get Started]` or `[Log In]`; those stay on the screens below.

The scroll control SHALL be a button of at least 48×48px with a localized name, shown once the name is complete. Activating it SHALL scroll to Screen 1, smoothly by default and with a jump under reduced motion. The visitor SHALL be able to scroll at any moment, before the name is complete too.

#### Scenario: First sight of Welcome
- **WHEN** a guest opens `/welcome`
- **THEN** the opening fills the viewport and plays an opening film of the service name
- **AND** the headline, the language choice, `[Get Started]` and `[Log In]` are outside the viewport

#### Scenario: The scroll control leads to Screen 1
- **WHEN** the visitor activates the scroll control
- **THEN** Screen 1 comes into view with its headline

#### Scenario: Scrolling before the name is complete
- **WHEN** the visitor scrolls 1 second after the page opened
- **THEN** Screen 1 comes into view, and nothing holds the visitor on the opening

#### Scenario: Reduced motion jumps
- **WHEN** the device asks for reduced motion and the visitor activates the scroll control
- **THEN** Screen 1 is shown without a scroll animation

### Requirement: Six opening films build the service name

An opening film SHALL build the service name in one order: the words LIVE and LIBERTY appear, they meet and become LIVERTY, and MUSIC joins it. The complete name SHALL stand within 4 seconds of the start and stay, with a slow movement that repeats. The six films are:

| film | how the name comes together | direction of the bleed |
|---|---|---|
| Horizon | the words ride the edge of a turning record; light rises behind LIVERTY, and MUSIC rises from the record | along the record's edge; vertical while MUSIC rises and, while the name rests, in every second of three bursts |
| Scratch | the words lie on a record that is scratched back and forth | around the record, reversing with the scratch |
| Beam | two lamps turn over a record until they meet | around the record, following the light |
| Signal | a broken picture signal settles on the name | horizontal |
| Cross | LIVE drops, LIBERTY crosses it, and the column swings down | vertical, then horizontal, then along the swing |
| Warp | the letters fly in from the depth | along the rays from the centre |

Every film SHALL contain an electric bleed: for a moment the letters tear and smear in the direction its row states. In Signal, short pieces of the letters SHALL also drop out during the bleed. The letters SHALL use the brand's magenta, the brand's lime, and the white that the two make together. A tap on the finished name SHALL make the bleed burst from the tapped point, at most once per 0.6 seconds.

#### Scenario: The name is built from Live and Liberty
- **WHEN** an opening film plays from its start
- **THEN** LIVE and LIBERTY are shown, then LIVERTY, then LIVERTY MUSIC
- **AND** LIVERTY MUSIC stands complete within 4 seconds

#### Scenario: The bleed follows the movement
- **WHEN** Horizon bleeds while the words ride the record, and again while MUSIC rises
- **THEN** the first bleed runs along the record's edge and the second one runs vertically

#### Scenario: Pieces drop out in Signal only
- **WHEN** Signal bleeds
- **THEN** short pieces of its letters are missing until the bleed ends
- **WHEN** any other film bleeds
- **THEN** its letters tear and smear, and no piece of them drops out

#### Scenario: A tap on the name
- **WHEN** the visitor taps the finished name twice within 0.6 seconds
- **THEN** the bleed bursts once, from the first tapped point

### Requirement: Tabs switch the opening film

The opening SHALL show one tab per film at the bottom of the screen, in the order Horizon, Scratch, Beam, Signal, Cross, Warp, to every visitor. Horizon SHALL be selected whenever Welcome opens; the choice SHALL NOT be remembered and SHALL NOT change the page's address. Selecting a tab SHALL play its film from the start, and tapping the selected tab SHALL play the same film again. The film names SHALL be the same in every language.

Each tab SHALL be at least 48px high, SHALL state its name and whether it is selected to assistive technology, and SHALL be reachable by keyboard. When the tabs are wider than the screen, their row SHALL scroll sideways and keep the selected tab in view.

#### Scenario: Horizon plays first
- **WHEN** a visitor opens Welcome, whether or not they chose another film on an earlier visit
- **THEN** the Horizon tab is selected and Horizon plays

#### Scenario: Another film
- **WHEN** the visitor selects the Scratch tab
- **THEN** Scratch plays from its start, the Scratch tab is the selected one, and the page's address is unchanged

#### Scenario: The same film again
- **WHEN** the visitor taps the selected tab
- **THEN** its film plays again from the start

#### Scenario: A narrow phone
- **WHEN** the opening is shown at a width of 320px and the visitor selects Warp
- **THEN** the page does not scroll sideways, and the Warp tab is in view

### Requirement: The visitor can pause the opening film

The opening SHALL offer a pause control of at least 48×48px with a localized name. Pausing SHALL hold the picture as it is, and activating the control again SHALL continue from that picture. Selecting a tab SHALL end the pause. The control SHALL stay shown while the film is paused, and SHALL NOT be shown when no film plays: under reduced motion, or while the text stands in for a film that cannot play.

#### Scenario: Pause and continue
- **WHEN** the visitor pauses the film and activates the control again 10 seconds later
- **THEN** the control stayed on the screen, the picture did not change in those 10 seconds, and it continues from where it stood

#### Scenario: A tab ends the pause
- **WHEN** the film is paused and the visitor selects another tab
- **THEN** that film plays from its start

### Requirement: Reduced motion shows the finished name

When the device asks for reduced motion, the opening SHALL show the complete name of the selected film as a still picture from the first moment, without a bleed, and the tabs SHALL switch between the still pictures. A change of the device's setting while the page is open SHALL take effect without a reload.

#### Scenario: Still picture
- **WHEN** the device asks for reduced motion and a guest opens Welcome
- **THEN** the opening shows the finished name of Horizon, nothing on it moves, and there is no pause control

#### Scenario: Switching still pictures
- **WHEN** the device asks for reduced motion and the visitor selects the Beam tab
- **THEN** the opening shows the finished name of Beam without motion

### Requirement: The service name is there without a film

The opening SHALL show the service name as text that fills the width of the screen until the film's first picture is drawn, and SHALL keep showing it when the film cannot start or stops for good. While the text stands in for a film that cannot play, the tabs and the pause control SHALL NOT be shown. Assistive technology SHALL read the service name once and SHALL NOT meet the film's picture.

#### Scenario: The browser cannot draw the film
- **WHEN** a guest opens Welcome in a browser that offers no 3D drawing
- **THEN** the opening shows "Liverty Music" as text and the scroll control, without tabs and without a pause control

#### Scenario: The film stops while it plays
- **WHEN** the browser takes the drawing away from the page and does not give it back
- **THEN** the opening shows "Liverty Music" as text

#### Scenario: Screen reader
- **WHEN** a screen reader reads the opening while a film plays
- **THEN** it reads "Liverty Music" once, then the controls

### Requirement: No opening film flashes

No opening film SHALL flash more than 3 times within any 1 second over more than 25% of the opening, at any moment from its start through two repeats of its slow movement, taps on the name included. A flash is a pair of opposing changes in relative luminance of 10% or more of the maximum where the darker one is below 0.80, as WCAG 2.2 success criterion 2.3.1 defines a general flash.

#### Scenario: Every film stays within the limit
- **WHEN** each of the six films is measured on a phone-shaped and on a PC-shaped screen
- **THEN** in every 1-second window at most 25% of the picture flashes more than 3 times

### Requirement: The opening film keeps time and rests out of sight

An opening film SHALL take the same time on every device. On a device that draws late, the picture SHALL lose resolution instead of slowing down. A picture that lost resolution because the starting app held it up SHALL be back at its full resolution within 5 seconds after its pictures come in time again. On a display that refreshes slowly by itself, where a lower resolution gains nothing, the picture SHALL be back at its full resolution within 5 seconds of the start and SHALL stay there. The film SHALL stand still while the opening is outside the viewport or the page is in the background, and SHALL continue from the same picture when it is seen again.

#### Scenario: A slow device
- **WHEN** a device needs 30 milliseconds to draw a picture at full resolution on a 60 Hz display
- **THEN** the picture's resolution is lowered, and LIVERTY MUSIC still stands complete within 4 seconds

#### Scenario: A busy start
- **WHEN** a 60 Hz display shows the pictures late for the first 2 seconds, while the app starts, and in time afterwards
- **THEN** the picture has its full resolution again 5 seconds later

#### Scenario: A slow display
- **WHEN** the display refreshes 40 times a second and the device draws each picture in 10 milliseconds
- **THEN** the picture has its full resolution 5 seconds after the start and keeps it

#### Scenario: Out of sight
- **WHEN** the visitor scrolls to Screen 2 and returns to the opening 30 seconds later
- **THEN** nothing was drawn for the opening in between, and the film continues from the picture it stopped at

### Requirement: The opening is measured

Welcome SHALL send a film-selected event with the film's name each time the visitor selects another film, and SHALL send a hero-viewed event with the name of the selected film the first time Screen 1 comes into view on a visit to the page. Both SHALL follow the fan's analytics choice like every other event.

#### Scenario: Selecting a film
- **WHEN** the visitor selects the Signal tab
- **THEN** one film-selected event with the film Signal is sent

#### Scenario: Playing the same film again
- **WHEN** the visitor taps the selected tab
- **THEN** no film-selected event is sent

#### Scenario: Reaching Screen 1
- **WHEN** the visitor scrolls to Screen 1, returns to the opening and scrolls to Screen 1 again
- **THEN** one hero-viewed event is sent

## MODIFIED Requirements

### Requirement: Ambient Background

The landing page SHALL render an ambient background effect behind the content of Screen 1 and Screen 2 to give the dark surface depth and reinforce the product's discovery theme. The effect SHALL use the brand's magenta and lime. The effect SHALL be decorative, SHALL NOT capture pointer input, SHALL keep foreground content legible, SHALL rest while the opening fills the viewport, and SHALL be disabled or static under reduced motion.

#### Scenario: Ambient background is decorative and non-blocking

- **WHEN** Screen 1 or Screen 2 is in view
- **THEN** the system SHALL display the ambient background behind the content
- **AND** the ambient background SHALL NOT intercept pointer interaction with the content
- **WHEN** reduced motion is preferred
- **THEN** the system SHALL disable or freeze the ambient background motion

#### Scenario: Ambient background rests behind the opening

- **WHEN** the opening fills the viewport
- **THEN** the ambient background is not seen and does not move

## REMOVED Requirements

### Requirement: Hero Kinetic Brand Treatment
**Reason**: The opening shows the service name on the whole first screen, so Screen 1 does not repeat it as a small moving wordmark.
**Migration**: "The opening shows only the service name", "Reduced motion shows the finished name" and "The service name is there without a film" cover the name, its still state and its legibility.
