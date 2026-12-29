## REMOVED Requirements

### Requirement: Inline Dot Slider

**Reason**: It describes a component, its bindings and events.

**Migration**: "A fan sets an artist's hype level with one tap" and "The marked dot shows how strong the level is"; the sizes and elements are in `design.md`.

### Requirement: Slider Track Vertical Centering

**Reason**: It names an element that does not exist.

**Migration**: "A fan sets an artist's hype level with one tap": the dots are joined by one line.

### Requirement: Slider dot positions align with header columns

**Reason**: It repeats the header's alignment scenario.

**Migration**: "Hype header legend stays above the scrolling list", scenario "Header column alignment matches artist row dot positions".

### Requirement: My Artists hype column headers render invariant English

**Reason**: It names a template and repeats the header's first scenario.

**Migration**: "Hype header legend stays above the scrolling list", scenario "Header renders with 4 columns".

### Requirement: Hype Change Persisted for Guest Users

**Reason**: It names `GuestService`, which no longer exists, and onboarding services.

**Migration**: "A guest's hype levels are kept on the device".

## ADDED Requirements

### Requirement: A fan sets an artist's hype level with one tap

Each artist row of the list SHALL show the artist's name and, on the same row, the four hype levels as dots joined by a line, under the header's columns. One tap on a dot picks that level, without opening anything. A pick that is not kept, such as one whose save fails, goes back to the level the artist had.

#### Scenario: Each row offers the four levels

- **WHEN** the list shows an artist
- **THEN** its row shows the name, cut off with an ellipsis when too long, and four dots on one line
- **AND** each dot can be tapped on an area of at least 48 px square

#### Scenario: A tap picks a level

- **WHEN** the fan taps a dot
- **THEN** that level is marked on the row and saved

#### Scenario: A pick that is not kept goes back

- **WHEN** a picked level cannot be saved
- **THEN** the level the artist had is marked again

#### Scenario: A screen reader hears the levels

- **WHEN** a screen reader reads a row
- **THEN** each dot is a choice named by the artist and the level
- **AND** the artist's current level is the chosen one from the first display on

### Requirement: The marked dot shows how strong the level is

The dot of the artist's current level SHALL be larger than the others, and SHALL look stronger the higher the level: Watch plain, Home a faint glow in the artist's colour, Nearby a brighter glow with a slow pulse, Away the strongest glow with a faster pulse. Under reduced motion nothing pulses.

#### Scenario: Each level has its own look

- **WHEN** rows stand at Watch, Home, Nearby and Away
- **THEN** each marked dot has its level's look, in the artist's colour above Watch

#### Scenario: Reduced motion stops the pulse

- **WHEN** the fan asks for reduced motion
- **THEN** the marked dot does not pulse
- **AND** keeps its border and glow

### Requirement: A guest's hype levels are kept on the device

A guest SHALL be able to change a hype level as often as they like, during onboarding and after it. Each change is kept on the device, opens no dialog and leaves onboarding where it was.

#### Scenario: A guest changes a level during onboarding

- **WHEN** a guest changes a level while onboarding
- **THEN** the level stays and onboarding does not move on

#### Scenario: A guest changes a level again

- **WHEN** a guest changes a level again, on the same artist or another
- **THEN** every change applies

#### Scenario: A guest changes a level after onboarding

- **WHEN** a guest who finished onboarding changes a level
- **THEN** the level is kept on the device, also after a reload
- **AND** no dialog opens

## MODIFIED Requirements

### Requirement: Hype header legend stays above the scrolling list

The My Artists list view SHALL display a header row showing hype tier icons and labels above the artist rows. The list SHALL scroll as one: what opens it above the header (the prompt card) scrolls away, and the header SHALL then stay at the top of the list, with no row drawn over it, except during a removed row's exit animation in a browser without nested view-transition groups. The header SHALL remain the column header of the artist table for assistive technology.

#### Scenario: Header renders with 4 columns

- **WHEN** the My Artists page renders in list view
- **THEN** the system SHALL display a header row below the page title
- **AND** the header SHALL contain 4 equally-spaced columns: 👀 Watch, 🔥 Home, 🔥🔥 Nearby, 🔥🔥🔥 Away, the same in every language
- **AND** each column SHALL vertically align with the corresponding dot stop on the artist rows

#### Scenario: Header column alignment matches artist row dot positions

- **WHEN** the header and any artist row are visible simultaneously, on a 320 px, a 375 px or a 768 px wide screen
- **THEN** the center of each header label SHALL be horizontally aligned, within 1 px, with the center of the corresponding dot in the artist row

#### Scenario: Header remains visible during scroll

- **WHEN** the user scrolls the artist list by 300 px on a 375 × 600 px screen with 40 followed artists
- **THEN** the header SHALL stay at the same position it had before the scroll
- **AND** every header label SHALL be fully visible, with no part of a row, a dot or a track line drawn over it

#### Scenario: Header takes the top once the card has scrolled away

- **WHEN** a guest with the sign-up card scrolls a long artist list
- **THEN** the card moves out of view above the header
- **AND** the header stops at the top of the list and the rows pass under it

#### Scenario: Header stays clear while a row animates out

- **WHEN** the fan removes an artist in edit mode while the list is scrolled, in a browser that supports nested view-transition groups (`view-transition-group`, CSS View Transitions 2)
- **THEN** the row's exit animation SHALL NOT draw over the header
- **WHEN** the browser does NOT support nested view-transition groups
- **THEN** rows scrolled under the header MAY be drawn over it until the exit animation ends (the flat groups of the prior behavior); once it has ended, nothing SHALL be drawn over the header

#### Scenario: Table semantics are kept

- **WHEN** a screen reader reads the artist list
- **THEN** it SHALL announce a table whose column headers are the four hype labels and whose row headers are the artist names
