## MODIFIED Requirements

### Requirement: Revealed bubble names fade in on real time
When a bubble appears (a ghost switching to a real artist, or a new artist added to the field), its artist name SHALL fade in on elapsed real time, not slower when frames take longer. A name already prepared SHALL be readable within 300 ms, at any frame rate down to 10 frames per second. Any other name SHALL fade in as soon as it is prepared; 50 at once in a bled-in field, within 600 ms on the frame reference setup without CPU throttling. Preparing names SHALL NOT hold up the field's frames.

#### Scenario: Normal frame rate
- **WHEN** a ghost bubble switches to a real artist whose name is prepared, and frames arrive every 16 ms
- **THEN** the artist name is drawn within 300 ms of the switch

#### Scenario: Slow frames
- **WHEN** a ghost bubble switches to a real artist whose name is prepared, and frames arrive every 100 ms
- **THEN** the artist name is drawn within 300 ms of the switch, not after the longer time a 32 ms per-frame cap would imply

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** the artist name is readable no later than with motion enabled

#### Scenario: Name preparation has not finished
- **WHEN** a ghost bubble switches to a real artist before that artist's name is prepared
- **THEN** the bubble's body is drawn without the name, and the field keeps drawing frames
- **AND** the name fades in from the first frame after it is prepared, instead of appearing at full strength

#### Scenario: Fifty artists arrive at once
- **WHEN** 50 artists replace the ghosts of a guest's field at once, after the ghosts have bled in, 10 times on the frame reference setup without CPU throttling
- **THEN** the median over those runs of the time until all 50 names are readable is at most 600 ms

### Requirement: The first bubble field bleeds in

When Discovery draws a field for the first time on a visit (the ghost bubbles of a cold load, or the artists when they arrive before any ghost is drawn), each bubble SHALL bleed into the field: a soft glow in the bubble's colour SHALL spread from its centre first, then the bubble's body SHALL fade in over 700 ms without overshoot while it rises about 10 px into place and grows from 82% to its full size with a slight overshoot, over 900 ms. Bubbles SHALL start in a scattered order, all within 650 ms of the first. The artist name keeps its own timing ("Revealed bubble names fade in on real time"). Re-entry that paints the cached field SHALL show the bubbles in place with no entrance, and bubbles that join a field already on screen keep their own entrance. In the first 2.2 s the 95th-percentile frame interval SHALL be at most 34 ms on the frame reference setup without CPU throttling. Under reduced motion each bubble SHALL fade in over at most 100 ms without moving or growing.

#### Scenario: Cold visit
- **WHEN** a guest opens Discovery with no cached field
- **THEN** each bubble's glow appears before its body, the bodies fade in and rise into place over about 700 to 900 ms, and the bubbles do not all start in the same frame
- **AND** every bubble has started within 650 ms of the first

#### Scenario: First field starts with artists
- **WHEN** the page is opened on Discovery and the artists arrive before any ghost bubble is drawn
- **THEN** the artist bubbles bleed in as the ghosts of a cold visit do

#### Scenario: Re-entry
- **WHEN** the fan returns to Discovery within the session and the cached field is painted
- **THEN** the bubbles are shown in place with no entrance

#### Scenario: Frame budget holds
- **WHEN** a guest's field of 50 ghosts bleeds in and its artists arrive 300 ms after the first ghost, 10 times on the frame reference setup without CPU throttling
- **THEN** the median over those runs of the 95th-percentile frame interval in the first 2.2 s after the first bubble is drawn is at most 34 ms

#### Scenario: Reduced motion
- **WHEN** the fan has asked for reduced motion and opens Discovery with no cached field
- **THEN** each bubble fades in over at most 100 ms, without moving or growing

## ADDED Requirements

### Requirement: The entrance's frames are reported
The frame-timing event of a visit ("Discovery frame timings are reported") SHALL also carry, when the first bubble field bled in on that visit, the figures of the first 2.2 s after the first bubble was drawn: the number of frames, the 95th-percentile frame interval and the longest frame in milliseconds. It SHALL leave them out when no field bled in, or when the visit ended or the field was paused before those 2.2 s were over.

#### Scenario: Cold visit is reported with its entrance
- **WHEN** a guest opens Discovery with no cached field, watches the bubbles for 10 s and opens another tab of the app
- **THEN** the frame-timing event carries the frame count, the 95th-percentile interval and the longest frame of the entrance, beside those of the whole visit

#### Scenario: Re-entry has no entrance to report
- **WHEN** the fan returns to Discovery within the session and later leaves it
- **THEN** the frame-timing event of that visit carries no figures of an entrance

#### Scenario: Entrance cut short
- **WHEN** a guest opens Discovery with no cached field and opens search mode 1 s after the first bubble is drawn
- **THEN** the frame-timing event of that visit carries no figures of an entrance
