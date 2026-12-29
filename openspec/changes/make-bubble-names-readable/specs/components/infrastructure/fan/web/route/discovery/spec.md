## ADDED Requirements

### Requirement: A bubble shows the whole artist name
An artist's bubble SHALL show the artist's whole name in at most 5 centred lines that stay inside the round bubble and take at most 85% of its width, in the largest font size that fits, from 38% of the radius down to 10 px. A word SHALL be split only when the name does not fit otherwise at 10 px; Japanese text may break between any two characters, but no line SHALL start with a small kana, 「ー」 or closing punctuation. A name that still does not fit SHALL end in "…".

#### Scenario: A long name on the smallest bubble
- **WHEN** Discovery shows ASIAN KUNG-FU GENERATION on a bubble with a radius of 30 px
- **THEN** every letter of the name is shown, at 10 px or larger, and no line is wider than 85% of the bubble

#### Scenario: A long Japanese name on the smallest bubble
- **WHEN** Discovery shows 東京フィルハーモニー交響楽団 on a bubble with a radius of 30 px
- **THEN** every character of the name is shown, and no line starts with 「ィ」 or 「ー」

#### Scenario: A smaller font size keeps a word whole
- **WHEN** Discovery shows THE ORAL CIGARETTES on a bubble with a radius of 38 px, where CIGARETTES is too wide at 38% of the radius and fits at a size above 10 px
- **THEN** CIGARETTES is shown on one line, in the smaller size

#### Scenario: A short last word
- **WHEN** Discovery shows PEOPLE 1 on a bubble with a radius of 33 px
- **THEN** PEOPLE is not split, and 1 is separated from it by a space or a line break

#### Scenario: A name that cannot fit
- **WHEN** Discovery shows Aperture Science Psychoacoustics Laboratory on a bubble with a radius of 30 px
- **THEN** the name starts with "Aperture" and its last line ends in "…"
- **AND** no line runs past the bubble's edge

#### Scenario: A short name
- **WHEN** Discovery shows Ado on a bubble with a radius of 40 px
- **THEN** the name is on one line, in a font size of 38% of the radius

### Requirement: Artist bubbles are buttons for assistive technology
Assistive technology SHALL find each shown artist's bubble as a button named by the artist's whole name, also when the bubble shortens it. A ghost placeholder, a leaving bubble and an artist waiting out of sight SHALL have no button. The field SHALL be one tab stop, in which the arrow keys move the focus; the focused bubble SHALL have a visible ring. Pressing the button SHALL do what a tap on the bubble does. When the focused bubble is no longer shown, the focus SHALL move to another.

#### Scenario: Moving through the bubbles
- **WHEN** a fan reaches the bubble field with the Tab key and presses the right arrow key
- **THEN** the focus moves to the next artist's button, whose accessible name is that artist's name, and the ring is drawn around that bubble
- **AND** pressing the Tab key again leaves the bubble field

#### Scenario: A shortened name is read whole
- **WHEN** a screen reader reaches the bubble that shows "Aperture Science…"
- **THEN** the button's name is "Aperture Science Psychoacoustics Laboratory"

#### Scenario: Following with the keyboard
- **WHEN** Vaundy's bubble has the focus and the fan presses Enter
- **THEN** Vaundy is followed and the bubble bursts as after a tap
- **AND** the focus is on another artist's button, not lost to the page

#### Scenario: Following from a screen reader
- **WHEN** a screen reader activates Vaundy's button without a key press or a touch on the bubble
- **THEN** Vaundy is followed as after a tap

#### Scenario: Artists waiting out of sight
- **WHEN** the field holds 50 artists and shows 30 bubbles
- **THEN** the bubble field has 30 buttons, one for each artist shown
- **AND** when an artist waiting out of sight gets a bubble, that artist's button is added

#### Scenario: The focused bubble is pushed out of sight
- **WHEN** Vaundy's bubble has the focus and new artists push it out of sight, so that Vaundy waits in the field behind the shown bubbles
- **THEN** Vaundy's button is gone and the focus is on the button of an artist still shown

#### Scenario: Ghost placeholders
- **WHEN** a cold visit shows ghost placeholder bubbles
- **THEN** the bubble field has no button for them, and each artist's button is there once the artist's bubble has replaced its ghost
