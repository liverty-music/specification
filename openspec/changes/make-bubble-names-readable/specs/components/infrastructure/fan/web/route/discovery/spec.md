## ADDED Requirements

### Requirement: A bubble shows the whole artist name
An artist's bubble SHALL show the artist's whole name in at most 5 centred lines, each as wide as the round bubble allows at its height, in the largest font size that fits, from 38% of the bubble's radius down to 10 px. A word SHALL be broken over two lines only when the name does not fit otherwise at 10 px; Japanese text may break between any two characters, but no line SHALL start with a small kana, 「ー」 or closing punctuation. A name that still does not fit SHALL end in "…".

#### Scenario: A long name on the smallest bubble
- **WHEN** Discovery shows ASIAN KUNG-FU GENERATION on a bubble with a radius of 30 px
- **THEN** every letter of the name is shown, at 10 px or larger, and no line runs past the bubble's edge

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
Assistive technology SHALL find each artist's bubble as a button named by the artist's whole name, also when the bubble shows it shortened. A ghost placeholder or a bubble that is leaving SHALL NOT be a button. The bubble field SHALL be one tab stop, in which the arrow keys move the focus from bubble to bubble; the focused bubble SHALL have a visible ring. Pressing the button SHALL do what a tap on the bubble does. When the focused bubble leaves the field, the focus SHALL move to another bubble.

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

#### Scenario: Ghost placeholders
- **WHEN** a cold visit shows ghost placeholder bubbles
- **THEN** the bubble field has no button for them, and each artist's button is there once the artist's bubble has replaced its ghost
