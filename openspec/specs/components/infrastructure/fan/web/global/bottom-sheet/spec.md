# Bottom Sheet

## Purpose

Provides the shared bottom sheet used across the app as the single overlay surface for dialogs such as artist selection and the concert sheet.

## Requirements

### Requirement: Sheet heading

A bottom sheet with a heading SHALL show it directly below the handle bar, in the title-large style with 24 px of space at both ends, and SHALL name the sheet for assistive technology with that heading. A sheet SHALL NOT draw a heading of its own. An action that applies to the whole sheet, such as 全て解除, MAY sit at the end of the heading row.

#### Scenario: Sheet with a heading

- **WHEN** the Concerts view's filter sheet opens
- **THEN** エリアと期間 is shown below the handle bar in the title-large style, and the sheet's accessible name is エリアと期間

#### Scenario: Space below the heading

- **WHEN** a sheet shows a heading above its content
- **THEN** there is 16 px of space between the heading and the content

#### Scenario: Sheet without a heading

- **WHEN** a sheet has no heading
- **THEN** its content starts directly below the handle bar area, and the sheet is still named for assistive technology

### Requirement: The sheet rises from the bottom edge on entry

A bottom sheet SHALL enter by moving up from below the bottom edge of the screen into its resting place over the `md.sys.motion.duration.medium4` duration (400 ms) with the `md.sys.motion.easing.emphasized-decelerate` easing, and SHALL NOT fade in. The close is described in "A closing sheet slides away and leaves the page usable". Under reduced motion the sheet fades in over at most 100 ms, with no movement.

#### Scenario: The sheet enters by moving, not by fading

- **WHEN** a bottom sheet opens
- **THEN** the sheet starts one sheet-height below its resting place and moves to it
- **AND** its opacity is 1 from the first frame

#### Scenario: Entry under reduced motion

- **WHEN** a bottom sheet opens while `prefers-reduced-motion: reduce` is active
- **THEN** the sheet is at its resting place in the first frame and fades in over at most 100 ms

### Requirement: A bottom sheet's backdrop on entry

The backdrop of a sheet that cannot be dismissed, and of any sheet in a browser without scroll-driven animations, SHALL fade in over the `md.sys.motion.duration.medium4` duration (400 ms); a dismissable sheet's backdrop follows the scroll position.

#### Scenario: Backdrop of a sheet that cannot be dismissed

- **WHEN** a bottom sheet with `dismissable` set to `false` opens
- **THEN** its backdrop fades in over 400 ms

### Requirement: A sheet opens at its full height

When a sheet opens, it SHALL rise to a position that shows its whole body: that position SHALL NOT be reached by an animated scroll, which can stop short and leave the sheet cut off. A swipe down on an open dismissable sheet SHALL close it, so that no unseen sheet stays over the page and takes the next tap.

#### Scenario: Whole sheet shown on open

- **WHEN** a sheet opens
- **THEN** it is scrolled to show its whole body from the first frame, without an animated scroll

### Requirement: The sheet on top is the one in use

A sheet MAY open while another is open, as the follow-limit sheet does over the concert sheet. The sheet opened last SHALL be on top, and only it SHALL take taps, focus, the Escape key and the back gesture; the sheets below and the page SHALL be inert until it closes, and then the next sheet SHALL be usable again.

#### Scenario: Sheet opened over another sheet

- **WHEN** a second sheet opens while a sheet is open
- **THEN** the controls of the second sheet work, those of the first take no focus, and Escape closes only the second

### Requirement: A sheet shows its content in a panel from the bottom

Overlay content SHALL be shown in a sheet: a panel that rises from the bottom edge, over a dimmed page, with a handle at its top and readable light text on its dark surface. It is at most 640 px wide and nine tenths of the screen high, and longer content scrolls inside it.

#### Scenario: Content in a sheet

- **WHEN** a screen opens a sheet
- **THEN** its content is shown below the handle, at the bottom of the screen

#### Scenario: Open from the start

- **WHEN** a screen is already showing its sheet when the screen first appears
- **THEN** the sheet is open

#### Scenario: The handle

- **WHEN** a sheet is open
- **THEN** a handle 32 px wide and 4 px tall is at the middle of its top

#### Scenario: Shape and size

- **WHEN** a sheet is open on a wide screen
- **THEN** it has rounded top corners, is at most 640 px wide and at most nine tenths of the screen high

#### Scenario: Readable text

- **WHEN** a sheet is open
- **THEN** its text has the light surface text colour

#### Scenario: The sheet stays put when its content changes

- **WHEN** something appears or disappears inside an open sheet
- **THEN** the sheet stays at the bottom edge

### Requirement: A fan closes a sheet by swipe, tap outside, Escape or the handle

A fan SHALL be able to close a sheet by swiping it down, tapping the dimmed area above it, pressing Escape, or using its handle. A swipe taken back before the sheet has left keeps it open.

#### Scenario: Swipe down

- **WHEN** the fan swipes a sheet down until it leaves the screen
- **THEN** the sheet closes

#### Scenario: Tap outside

- **WHEN** the fan taps the dimmed area above a sheet
- **THEN** the sheet closes

#### Scenario: Escape

- **WHEN** the fan presses Escape
- **THEN** the sheet closes

#### Scenario: The handle closes it

- **WHEN** the fan activates the handle of a sheet that can be dismissed
- **THEN** the sheet closes

#### Scenario: A swipe taken back

- **WHEN** the fan swipes a sheet part of the way down and back up
- **THEN** the sheet stays open

### Requirement: A sheet does not close by itself

A sheet SHALL stay open until the fan or the screen closes it. Opening it, the browser's own scrolling while it settles, do not close it. Where a finger is lifted does not by itself close it: it closes only once it has left the screen.

#### Scenario: Just opened

- **WHEN** a sheet has just opened and the fan has not touched it
- **THEN** it stays open

#### Scenario: The browser's own scrolling

- **WHEN** the browser scrolls the sheet while it opens
- **THEN** it stays open

#### Scenario: Released part of the way

- **WHEN** the fan drags a sheet part of the way down, lifts the finger and the sheet settles back
- **THEN** it stays open

### Requirement: A sheet that must be answered stays

A sheet that must be answered SHALL not be closed by a tap outside, Escape, a swipe or the back gesture. Only the screen closes it.

#### Scenario: No way to dismiss it

- **WHEN** the fan taps outside or presses Escape
- **THEN** the sheet stays and the page behind stays unusable

#### Scenario: A long swipe on it

- **WHEN** the fan swipes it down as far as it goes
- **THEN** it stays open

#### Scenario: Closed by the screen

- **WHEN** the screen closes a sheet that must be answered
- **THEN** it slides out and the page can be used

### Requirement: While a sheet is open the page behind cannot be used

While a sheet is open the page behind SHALL not take taps, focus or screen reader reading, except a snack and a confirmation shown over the sheet. Focus moves into the sheet, stays there while the fan tabs, and returns where it was when the sheet closes. A screen that is left takes its sheet with it.

#### Scenario: The page behind

- **WHEN** a sheet is open
- **THEN** the controls behind it take no taps and no focus

#### Scenario: A snack or a confirmation over a sheet

- **WHEN** a snack or a confirmation is shown while a sheet is open
- **THEN** its buttons work

#### Scenario: Focus goes in and comes back

- **WHEN** a sheet opens and later closes
- **THEN** focus moves into the sheet and then back to where it was

#### Scenario: Leaving the screen

- **WHEN** the screen is left while its sheet is open
- **THEN** the sheet is gone and the page can be used

### Requirement: A closing sheet slides away and leaves the page usable

A closing sheet SHALL slide down off the screen, or go at once with reduced motion. While it slides, the page behind SHALL already take taps and focus, and a touch on it ends the slide at once. A closed sheet does not come back when the page is scrolled.

#### Scenario: It slides out

- **WHEN** a sheet is closed
- **THEN** it slides down until it is off the screen and only then is gone

#### Scenario: The page clears with the swipe

- **WHEN** the fan swipes a dismissable sheet down, in a browser with scroll-driven animations
- **THEN** the dimming fades with it

#### Scenario: Smooth unless motion is reduced

- **WHEN** a sheet is closed with reduced motion
- **THEN** it is gone at once

#### Scenario: A tap while it closes

- **WHEN** the fan taps the page while a sheet is sliding away
- **THEN** the tap reaches what is under it

#### Scenario: Opened again while closing

- **WHEN** the fan or the screen opens a sheet again while it is sliding away
- **THEN** the sheet opens

#### Scenario: A touch ends the slide

- **WHEN** the fan touches the page while a sheet is sliding away
- **THEN** the sheet is gone at once

#### Scenario: It does not come back

- **WHEN** a sheet has closed and the fan scrolls the page up
- **THEN** the sheet does not reappear

### Requirement: A sheet answers the back gesture

Where the browser offers Android's back gesture to the page, it SHALL close the sheet on top and leave the fan on the same page. A sheet that keeps its own address closes by going back instead.

#### Scenario: Back closes the sheet

- **WHEN** the fan makes the back gesture over an open sheet
- **THEN** the sheet closes and the page stays

#### Scenario: Back over two sheets

- **WHEN** a sheet is open over another and the fan goes back once
- **THEN** only the sheet on top closes

#### Scenario: Back on a sheet that must be answered

- **WHEN** the fan goes back
- **THEN** the sheet and the page stay

#### Scenario: Back on a sheet with its own address

- **WHEN** the fan goes back from a sheet that put its address in the history
- **THEN** the sheet closes and the address is the one before it
