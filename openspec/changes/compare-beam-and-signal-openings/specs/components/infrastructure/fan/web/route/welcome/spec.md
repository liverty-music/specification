# Spec Delta

## ADDED Requirements

### Requirement: Each device sees either Beam or Signal

When the address names no film, the opening SHALL play Beam or Signal. On the first visit the app SHALL assign one of the two to the device at random, each with a probability of 50%, without waiting for any answer from a server, and SHALL keep the assignment on the device. Every later visit on that device SHALL play the assigned film. A device that cannot keep the assignment SHALL play the same film until the app is loaded again, and SHALL then be assigned a film anew.

#### Scenario: First visit
- **WHEN** a guest opens `/welcome` on a device without an assignment
- **THEN** Beam or Signal plays, and the device keeps which one

#### Scenario: Equal shares
- **WHEN** 10,000 devices without an assignment open `/welcome`
- **THEN** between 4,800 and 5,200 of them are assigned Beam and the others Signal

#### Scenario: Later visit
- **WHEN** a guest on a device assigned to Signal opens `/welcome` again a day later
- **THEN** Signal plays

#### Scenario: The device keeps nothing
- **GIVEN** the browser refuses to store the assignment
- **WHEN** a guest opens Welcome, leaves it for another screen and comes back without loading the app again
- **THEN** Beam or Signal plays, the same one both times, and no error is shown

### Requirement: The address can name the opening film

`/welcome?film=<name>` SHALL play the named film for that visit, where the name is `horizon`, `scratch`, `beam`, `signal`, `cross` or `warp`. It SHALL neither read nor change the device's assignment. Any other value SHALL be treated as if the address named no film. The opening SHALL offer no control that switches the film.

#### Scenario: A named film
- **WHEN** a guest on a device assigned to Beam opens `/welcome?film=warp`
- **THEN** Warp plays
- **AND** Beam plays when the guest opens `/welcome` afterwards

#### Scenario: A named film on a new device
- **WHEN** a guest opens `/welcome?film=signal` on a device without an assignment
- **THEN** Signal plays, and the device still has no assignment

#### Scenario: An unknown name
- **WHEN** a guest opens `/welcome?film=disco` on a device assigned to Beam
- **THEN** Beam plays

### Requirement: The visitor can turn on the sound of the opening film

Beam and Signal SHALL each have a sound of their own. The opening SHALL start silent on every visit and SHALL offer a sound control of at least 48×48px with a localized name that states whether the sound is on. Turning it on SHALL play the film from its start with its sound; turning it off SHALL silence the film and let it go on. The sound SHALL follow the volume of Sound Effects. The control SHALL NOT be shown for the other four films, while Sound Effects are off, or when no film plays.

#### Scenario: Welcome opens silently
- **WHEN** a guest opens `/welcome`, also after turning the sound on during an earlier visit
- **THEN** the film plays without sound, and the sound control states that the sound is off

#### Scenario: Turning the sound on
- **WHEN** the visitor turns the sound on
- **THEN** the film plays from its start, and its sound is heard

#### Scenario: The sound is not ready yet
- **WHEN** the visitor turns the sound on and the app is still loading or making it
- **THEN** the film goes on without sound, the sound control states that the sound is off, and the film starts over with its sound once it is ready

#### Scenario: Turning the sound off
- **WHEN** the visitor turns the sound off 1 second into the film
- **THEN** the sound stops, and the film goes on from the same picture

#### Scenario: A film without a sound
- **WHEN** a guest opens `/welcome?film=horizon`
- **THEN** the opening shows no sound control

#### Scenario: Sound Effects off
- **WHEN** a guest who turned Sound Effects off opens `/welcome`
- **THEN** the opening shows no sound control

#### Scenario: The sound cannot be loaded
- **WHEN** the visitor turns the sound on and the app cannot load or make it, for example because the device is offline
- **THEN** the film goes on without sound, and the sound control states that the sound is off

### Requirement: The sound keeps to the picture

While the sound is on, it SHALL be heard within 0.1 seconds of the movement it belongs to, allowing for the output delay the browser reports. It SHALL stop whenever the picture stands still (paused, outside the viewport, in the background, or taken away by the browser) and SHALL go on from the same moment with the picture. The slow movement of the finished name SHALL be silent. A tap on the finished name that makes the bleed burst SHALL play the film's short tap sound.

#### Scenario: Pause and continue with sound
- **WHEN** the visitor pauses the film 1 second after its start with the sound on, and continues 10 seconds later
- **THEN** nothing is heard during the pause, and the sound goes on from 1 second

#### Scenario: Slow headphones
- **WHEN** the browser reports an output delay of 0.2 seconds and the visitor turns the sound on
- **THEN** the sound starts 0.2 seconds into itself, so that what is heard matches the picture

#### Scenario: Scrolling away
- **WHEN** the visitor scrolls to Screen 1 while the sound plays
- **THEN** the sound stops once the opening is outside the viewport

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

The opening SHALL offer a pause control of at least 48×48px with a localized name. Pausing SHALL hold the picture as it is, and activating the control again SHALL continue from that picture. Turning the sound on SHALL end the pause. The control SHALL stay shown while the film is paused, and SHALL NOT be shown when no film plays: under reduced motion, or while the text stands in for a film that cannot play.

#### Scenario: Pause and continue
- **WHEN** the visitor pauses the film and activates the control again 10 seconds later
- **THEN** the control stayed on the screen, the picture did not change in those 10 seconds, and it continues from where it stood

#### Scenario: The sound ends the pause
- **WHEN** the film is paused and the visitor turns the sound on
- **THEN** the film plays from its start with its sound

### Requirement: Reduced motion shows the finished name of the film

When the device asks for reduced motion, the opening SHALL show the complete name of the film as a still picture from the first moment, without a bleed. A change of the device's setting while the page is open SHALL take effect without a reload.

#### Scenario: Still picture
- **WHEN** the device asks for reduced motion and a guest opens Welcome
- **THEN** the opening shows the finished name of Beam or Signal, nothing on it moves, and there is neither a pause control nor a sound control

#### Scenario: A named still picture
- **WHEN** the device asks for reduced motion and a guest opens `/welcome?film=warp`
- **THEN** the opening shows the finished name of Warp without motion

### Requirement: The opening reports which film was seen, heard and left

Welcome SHALL send three events, each at most once per visit to the page and each with the film's name: opening-viewed when the first picture of an assigned film is drawn, sound-played when a film first plays with its sound, and hero-viewed when Screen 1 first comes into view. The opening-viewed event SHALL NOT be sent for a film the address names, under reduced motion, or while the text stands in for the film. All three SHALL follow the fan's analytics choice like every other event.

#### Scenario: Reaching Screen 1
- **WHEN** the visitor scrolls to Screen 1, returns to the opening and scrolls to Screen 1 again
- **THEN** one hero-viewed event is sent

#### Scenario: An assigned film
- **WHEN** a guest opens `/welcome` on a device assigned to Signal, and the film's first picture is drawn
- **THEN** one opening-viewed event with the film Signal is sent, and playing the film again sends no second one

#### Scenario: A film named by the address
- **WHEN** a guest opens `/welcome?film=signal`
- **THEN** no opening-viewed event is sent

#### Scenario: A still picture is not counted
- **WHEN** the device asks for reduced motion and a guest opens `/welcome`
- **THEN** no opening-viewed event is sent

#### Scenario: Hearing the film
- **WHEN** the visitor turns the sound on, off and on again
- **THEN** one sound-played event with the film's name is sent

#### Scenario: Analytics off
- **WHEN** a guest who turned Analytics off opens `/welcome`
- **THEN** Beam or Signal plays, and none of the three events is sent

## MODIFIED Requirements

### Requirement: The opening shows only the service name

Welcome SHALL begin with the opening, a screen that comes before Screen 1 (the hero) and Screen 2 (the demo) and fills the viewport. The opening SHALL show the service name "Liverty Music", played as an opening film, and the controls of the opening: the sound, pause and scroll controls. It SHALL show no headline, body text, language choice, `[Get Started]` or `[Log In]`; those stay on the screens below.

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

### Requirement: The service name is there without a film

The opening SHALL show the service name as text that fills the width of the screen until the film's first picture is drawn, and SHALL keep showing it when the film cannot start or stops for good. While the text stands in for a film that cannot play, the pause and sound controls SHALL NOT be shown. Assistive technology SHALL read the service name once and SHALL NOT meet the film's picture.

#### Scenario: The browser cannot draw the film
- **WHEN** a guest opens Welcome in a browser that offers no 3D drawing
- **THEN** the opening shows "Liverty Music" as text and the scroll control, without a pause control and without a sound control

#### Scenario: The film stops while it plays
- **WHEN** the browser takes the drawing away from the page and does not give it back
- **THEN** the opening shows "Liverty Music" as text

#### Scenario: Screen reader
- **WHEN** a screen reader reads the opening while a film plays
- **THEN** it reads "Liverty Music" once, then the controls

## REMOVED Requirements

### Requirement: Tabs switch the opening film
**Reason**: Welcome compares Beam with Signal. A visitor who tries several films no longer belongs to one of them, and the tabs drew attention away from the way on to Screen 1.
**Migration**: `/welcome?film=<name>` plays any of the six films ("The address can name the opening film").

### Requirement: The visitor can pause the opening film
**Reason**: Without tabs, no tab ends a pause; turning the sound on does.
**Migration**: "The visitor can pause and continue the opening film" keeps the rest of the requirement.

### Requirement: Reduced motion shows the finished name
**Reason**: There are no tabs to switch between still pictures, and Horizon is no longer the film a visitor sees first.
**Migration**: "Reduced motion shows the finished name of the film" keeps the rest of the requirement.

### Requirement: The opening is measured
**Reason**: No visitor selects a film any more, so the film-selected event ends. The comparison needs an event for the film a visitor saw.
**Migration**: "The opening reports which film was seen, heard and left" keeps the hero-viewed event and adds the opening-viewed and sound-played events.
