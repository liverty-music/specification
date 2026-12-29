# components/infrastructure/organizer/web/global/design-tokens Specification

## Purpose
The organizer console's visual foundation: color roles with light and dark values, the fixed type scale and fonts, and where the brand color may appear, so that the console reads as a calm work tool on a PC and on a phone.

## Requirements

### Requirement: Light by default, dark when the system is dark

The console SHALL render with light colors, and SHALL render with dark colors when the operating system asks for a dark appearance. Every color the console shows SHALL come from a named color role (the same role names the fan app uses, such as `surface`, `on-surface`, `primary`, `on-primary`, `outline`, `error`), each with a light and a dark value; the console's values are its own and do not change the fan app's colors.

#### Scenario: Office PC in light mode

- **WHEN** a member opens the console on a PC whose system appearance is light
- **THEN** the console shows a light surface with dark text

#### Scenario: Phone in dark mode

- **WHEN** a member opens the console on a phone whose system appearance is dark
- **THEN** the console shows a dark surface with light text, and form controls and scrollbars are dark too

### Requirement: Colors switch without a reload when the system setting changes

The console SHALL switch between light and dark colors without a reload when the system setting changes.

#### Scenario: System switches while the console is open

- **WHEN** the system appearance changes from light to dark while a console page is open
- **THEN** the page changes to dark colors without reloading

### Requirement: Text and controls meet contrast targets

In both light and dark, body text SHALL have a contrast ratio of at least 4.5:1 against its background, and text of at least 24 px, icons and control boundaries SHALL have at least 3:1.

#### Scenario: Secondary text on a card

- **WHEN** a card shows a secondary line such as a venue name
- **THEN** that text has a contrast ratio of at least 4.5:1 against the card in light and in dark

### Requirement: Readable on every screen in both appearances

Every console screen, as rendered with all its components, SHALL meet the contrast targets of this spec in light and in dark, on a phone and on a PC, including the text inside buttons, the options of an open selection list and the text of status labels. A style written for one screen SHALL never change the appearance of a component placed on it.

#### Scenario: Button on Settings

- **WHEN** Settings shows 登録を続ける in dark mode
- **THEN** the button's label has a contrast ratio of at least 4.5:1 against the button

#### Scenario: Open selection list in dark mode

- **WHEN** a member opens the verification requirement list on the Sales tab in dark mode
- **THEN** every option and the highlighted option have a contrast ratio of at least 4.5:1 against the list

### Requirement: The brand color marks only the primary action, focus and the logo

The brand magenta SHALL be used only for the primary action of a page, the keyboard focus indicator and the logo. Status (published, draft, on sale, error) SHALL never be shown by color alone: every status color SHALL be accompanied by its text label.

#### Scenario: One primary action

- **WHEN** the Concerts page offers 公演をつくる (create a concert) as its main action and lists concerts that each open their page
- **THEN** only 公演をつくる uses the brand color

#### Scenario: Status with label

- **WHEN** an event is published
- **THEN** its badge shows the text 公開中 together with its color

### Requirement: A fixed type scale in Noto Sans JP

Text SHALL use the fixed Material 3 type styles shared with the fan app, which do not grow or shrink with the window: body-medium (14 px) by default, label-large for buttons and tabs, and headline-small (24 px) for page titles, on the line heights of "Japanese text takes the medium language height". Every type style SHALL use Noto Sans JP, the fan app's text typeface, so that the console looks the same on every device.

#### Scenario: Same size on PC and phone

- **WHEN** the same event page is opened on a 1440 px wide PC window and on a 390 px wide phone
- **THEN** the body text is 14 px and the page title is 24 px on both

#### Scenario: Same typeface on Windows and on a Mac

- **WHEN** the same console screen is opened on a Windows PC and on a Mac with network access
- **THEN** its Japanese and Latin text is drawn in Noto Sans JP on both, including page titles

### Requirement: The type scale grows with the browser's text size setting

Sizes are stated at the browser's default text size of 16 px and SHALL scale with the text size the user sets in the browser.

#### Scenario: Body text with a larger browser text size

- **WHEN** the user sets the browser's default text size to 20 px
- **THEN** body-medium text is 17.5 px

### Requirement: Text falls back to the device's Japanese system font

If the font cannot be loaded, text SHALL show in the device's Japanese system font (Hiragino Sans or Yu Gothic UI, falling back to the system UI font).

#### Scenario: Font cannot be loaded

- **WHEN** a console screen opens and the font cannot be loaded
- **THEN** text shows in the device's Japanese system font and the layout is usable

### Requirement: Numbers in counts, prices, dates and times use tabular figures

Numbers in counts, prices, dates and times SHALL use tabular (equal-width) figures so columns of numbers line up.

#### Scenario: Counts line up

- **WHEN** a sales table shows 412 entries in one row and 1,380 requested tickets in another
- **THEN** the digits of both numbers have equal widths and line up at the right edge

### Requirement: Material 3 type styles shared with the fan app

Text SHALL take its size, line height, weight and tracking from one of the Material 3 type styles in this requirement's type style table, or from that style's emphasized version, which is the same style one step heavier (400 becomes 500, 500 becomes 600).

#### Scenario: Type style table

- **WHEN** the console draws text in a Material 3 type style
- **THEN** its size, line height, medium line height, weight and tracking are as this table says:

| Style | Size / line height (px) | Medium line height (px) | Weight | Tracking (px) |
|---|---|---|---|---|
| display-large | 57 / 64 | 73 | 400 | -0.25 |
| display-medium | 45 / 52 | 56 | 400 | 0 |
| display-small | 36 / 44 | 47 | 400 | 0 |
| headline-large | 32 / 40 | 42 | 400 | 0 |
| headline-medium | 28 / 36 | 38 | 400 | 0 |
| headline-small | 24 / 32 | 35 | 400 | 0 |
| title-large | 22 / 28 | 31 | 400 | 0 |
| title-medium | 16 / 24 | 27 | 500 | 0.15 |
| title-small | 14 / 20 | 23 | 500 | 0.1 |
| body-large | 16 / 24 | 27 | 400 | 0.5 |
| body-medium | 14 / 20 | 23 | 400 | 0.25 |
| body-small | 12 / 16 | 18 | 400 | 0.4 |
| label-large | 14 / 20 | 23 | 500 | 0.1 |
| label-medium | 12 / 16 | 18 | 500 | 0.5 |
| label-small | 11 / 16 | 18 | 500 | 0.5 |

#### Scenario: Emphasized style is one step heavier

- **WHEN** a label in the emphasized label-large style is rendered next to one in the label-large style
- **THEN** the two have the same size and line height, and the emphasized one has weight 600 where the other has 500

### Requirement: Type sizes are fixed and scale with the browser's text size

The sizes of the Material 3 type styles SHALL be fixed: they SHALL NOT change with the width of the window or of a container, and they SHALL scale with the text size the user sets in the browser. Sizes are stated at the browser's default text size of 16 px.

#### Scenario: Title at any window width

- **WHEN** a heading in the title-large style is rendered in a 360 px wide window and in a 1280 px wide window
- **THEN** it is 22 px on a 28 px line in both

#### Scenario: Larger browser text size

- **WHEN** the user sets the browser's default text size to 20 px
- **THEN** text in the body-large style is 20 px

### Requirement: Japanese text takes the medium language height

The line heights in the "Size / line height" column of the type style table are the small language height, used for Latin text. While the console's language is Japanese, text SHALL use the medium language height of its style, given in the "Medium line height" column, as in the fan app.

#### Scenario: Japanese text takes the medium line height

- **WHEN** a heading in the display-large style is shown with the console language set to Japanese, and again with it set to English
- **THEN** it is on a 73 px line in Japanese and on a 64 px line in English

### Requirement: A fixed spacing scale

Space between and inside elements SHALL come from one fixed scale: 4, 8, 12, 16, 24, 32 and 48 px. The values SHALL NOT change with the width of the window. Only a value the scale cannot express, such as an offset derived from another element's size, MAY differ.

#### Scenario: Same spacing on any width

- **WHEN** the same console screen is rendered in a 360 px wide window and in a 1280 px wide window
- **THEN** the space between its elements is the same in both

### Requirement: Elevation levels

A shadow SHALL come from one of the Material 3 elevation levels: level 0 (none), and levels 1 to 5 at 1, 3, 6, 8 and 12 dp. A glow in a brand or artist colour is not elevation and MAY be used where a surface's own spec describes it.

#### Scenario: A floating surface at a named level

- **WHEN** a menu or a floating button casts a shadow
- **THEN** the shadow is the one defined for its elevation level, and two surfaces at the same level cast the same shadow

### Requirement: One keyboard focus ring

An element focused from the keyboard SHALL show one ring, the same in every console screen: 3 px thick, 2 px outside the element, with a contrast ratio of at least 3:1 against the surface behind it. A pointer click SHALL NOT show the ring. Where a focused control sits inside a field that shows the focus for it, the field SHALL show the ring in place of the control.

#### Scenario: Tabbing through a console screen

- **WHEN** a member moves through a console screen with the Tab key
- **THEN** each focused element shows the 3 px ring at a 2 px offset

#### Scenario: Pointer click

- **WHEN** a member clicks a button with a pointer
- **THEN** the button shows no focus ring

### Requirement: Edge-to-edge elements draw the focus ring just inside their edge

An element that spans its container from edge to edge (a list row, a menu item, a scrolling region) SHALL draw the keyboard focus ring just inside its edge instead, where a neighbour or the container's clipping would cover a ring drawn outside.

#### Scenario: Focused list row spanning its container

- **WHEN** a member moves keyboard focus to a list row that spans its container from edge to edge, where the container's clipping would cover a ring drawn outside
- **THEN** the ring is drawn just inside the row's edge

### Requirement: Layout breakpoints

A layout that changes with the width of the window SHALL change at the Material 3 breakpoints: compact below 600 px, medium from 600 px, expanded from 840 px, large from 1200 px and extra-large from 1600 px. A component that adapts to its own container MAY use other widths.

#### Scenario: Window width crosses a breakpoint

- **WHEN** a window narrows from 900 px to 700 px wide and a screen's layout changes on the way
- **THEN** the change happens when the width passes 840 px

### Requirement: Higher contrast when the system asks for it

When the operating system asks for more contrast, body text SHALL have a contrast ratio of at least 7:1 against its background, and control boundaries and icons SHALL have at least 4.5:1.

#### Scenario: Secondary text with more contrast

- **WHEN** a screen with secondary text is opened on a device set to increase contrast
- **THEN** that text has a contrast ratio of at least 7:1 against its background

#### Scenario: Regular contrast is unchanged

- **WHEN** the same screen is opened on a device with the default contrast setting
- **THEN** the colours are the regular ones
