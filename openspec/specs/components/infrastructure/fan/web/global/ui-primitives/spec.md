# UI Primitives

## Purpose

The small shared building blocks every screen uses: the loading indicator, buttons, cards, list rows, dialogs, skeletons and what an empty or failed screen shows.

## Requirements

### Requirement: SVG Icon Component
The system SHALL provide a centralized `<svg-icon>` custom element as the single source of truth for all SVG icon definitions, eliminating inline SVG duplication across templates.

#### Scenario: Icon rendering by name
- **WHEN** `<svg-icon name="home">` is rendered
- **THEN** the component SHALL display the SVG icon matching the given name
- **AND** only the matched icon SHALL be present in the DOM (via Aurelia `switch.bind`)
- **AND** unrecognized names SHALL render nothing (default-case fallback)

#### Scenario: Default size follows the text
- **WHEN** `<svg-icon>` is rendered with no `size` attribute and no size from a stylesheet
- **THEN** it SHALL be as wide and as tall as the font size of the text around it (`1em`)

#### Scenario: Size variants
- **WHEN** `<svg-icon>` is rendered with a `size` attribute
- **THEN** the host element SHALL set `data-size` to the given value
- **AND** the component SHALL support sizes: sm (16 px), md (20 px), lg (24 px), xl (40 px)
- **AND** an icon that stands on its own, such as in a list item, a navigation bar or a floating button, SHALL use lg

#### Scenario: Size from a stylesheet
- **WHEN** a stylesheet gives an `<svg-icon>` element a size
- **THEN** the drawn icon SHALL take that size

#### Scenario: Icon set coverage
- **WHEN** the icon component is registered
- **THEN** it SHALL include at minimum these icons: home, search, discovery, music, my-artists, ticket, settings, check, alert-triangle, warning, info, x-circle, x, chevron-right, arrow-left, trash, plus, map-pin, calendar, link, clock, globe, bell, lock, mail, qr-code, list, grid

#### Scenario: Color inheritance
- **WHEN** `<svg-icon>` is placed inside a colored container
- **THEN** stroke-based icons SHALL use `stroke="currentColor"` to inherit the parent's text color
- **AND** fill-based icons (warning, x-circle) SHALL use `fill="currentColor"`

### Requirement: State Placeholder Component
The system SHALL provide a `<state-placeholder>` custom element for displaying empty, error, and informational states with a consistent centered layout.

#### Scenario: Rendering with icon only
- **WHEN** `<state-placeholder icon="music">` is rendered with slotted content
- **THEN** the component SHALL display an xl-sized svg-icon
- **AND** the slotted content SHALL be projected via `<au-slot>` below the icon
- **AND** the content SHALL be vertically and horizontally centered

#### Scenario: No icon
- **WHEN** `<state-placeholder>` is rendered without an `icon` attribute
- **THEN** no svg-icon SHALL be rendered
- **AND** only the slotted content SHALL be displayed

#### Scenario: Custom content via slot
- **WHEN** child content is placed inside `<state-placeholder>`
- **THEN** the content SHALL be projected via `<au-slot>`
- **AND** this SHALL allow pages to provide titles, descriptions, buttons, links, or `<circular-progress>` elements

### Requirement: Circular Progress Indicator

The system SHALL provide a `<circular-progress>` custom element, shared by the fan app and the organizer console, that shows an indeterminate Material 3 circular progress indicator: an arc that grows, shrinks and rotates on a circular track. It SHALL come in two sizes, 48 px (default) and 24 px for use inside a button, with a 4 px stroke at 48 px and a 3 px stroke at 24 px. The arc SHALL use the `primary` color role of the surrounding app unless the parent sets another color.

#### Scenario: Inside a button

- **WHEN** `<circular-progress size="small">` is placed inside a pending button
- **THEN** a 24 px indicator with a 3 px arc in the button's content color is shown, and the button keeps its size

#### Scenario: Identity verification in progress

- **WHEN** the fan app's identity verification callback screen waits for the result
- **THEN** it shows `<circular-progress>` with the waiting message

### Requirement: The circular progress indicator is exposed as a named progressbar

`<circular-progress>` SHALL expose `role="progressbar"` with an accessible name that defaults to the localized word for loading and can be set by the page, and SHALL carry no value while indeterminate.

#### Scenario: Default rendering

- **WHEN** `<circular-progress>` is rendered without attributes
- **THEN** a 48 px indeterminate circular indicator with a 4 px arc in the `primary` color is shown, exposed as a progressbar named for loading

### Requirement: The circular progress indicator only rotates under reduced motion

Under `prefers-reduced-motion: reduce` `<circular-progress>` SHALL stop growing and shrinking and rotate at most once every 2 seconds.

#### Scenario: Reduced motion

- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the arc keeps a fixed length and turns at most once every 2 seconds

### Requirement: Dialogs and disclosures move when they open and close

A confirmation dialog SHALL fade in when it opens and fade out when it closes, over the app's short motion duration, and SHALL stay on top of the page until the fade-out ends. A disclosure (a section the fan opens to read more, such as an OSS license text) SHALL grow to its content's height when opened and shrink when closed, where the browser can animate to a content height; elsewhere it SHALL open and close at once.

#### Scenario: Confirmation dialog closes

- **WHEN** the fan answers a confirmation dialog
- **THEN** the dialog fades out and stays above the page until it is fully transparent

#### Scenario: License text opens

- **WHEN** the fan opens a license text in a browser that can animate to a content height
- **THEN** the section grows from closed to the height of the text

### Requirement: Under reduced motion dialogs fade briefly and disclosures do not animate

Under reduced motion a confirmation dialog SHALL open and close through a fade of 100 ms or less, and a disclosure SHALL open and close at once.

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and closes a confirmation dialog
- **THEN** the dialog fades out within 100 ms and does not move
- **AND** a disclosure the fan opens or closes does so at once

### Requirement: One list item

Every row of a list in the fan app that shows an icon, a label, an optional line of supporting text and an optional caret, such as the rows of Settings and of the Concerts view's filter sheet, SHALL be the same list item, in the Material 3 layout: at least 56 px tall, 16 px of space at both ends, a 24 px leading icon, the label in the body-large style and the supporting text under it in the body-medium style. A row that does something on tap SHALL be a button or a link, with a state layer.

#### Scenario: Settings row and filter row match

- **WHEN** a Settings row with an icon, a current state and a caret is compared with a Concerts view's filter row
- **THEN** both have the same height, the same space at both ends and the same text styles

#### Scenario: Row with two lines

- **WHEN** a row also has a line of supporting text in the body-medium style
- **THEN** the row grows to fit it and stays a single target

### Requirement: A setting's current state is the row's supporting text

A setting's current state (the language, the plan, the area) SHALL be the row's supporting text, so it reads as part of the row and is never set smaller than a line of description. The list item SHALL NOT have a separate value at the trailing edge: Material 3 sets that place in the label-small style, which is meant for meta text such as a count.

#### Scenario: A setting's current state

- **WHEN** a Settings row shows the fan's current language
- **THEN** the language is a line under the row's label, in the body-medium style
- **AND** no text is set at the trailing edge beside the caret

### Requirement: A row without an icon lines up with the rows that have one

A list row without an icon SHALL keep the leading place, so labels line up with those of the rows with an icon on the same screen; a list none of whose rows has an icon, on a surface where no other row has one (such as the language choices), SHALL NOT keep the place.

#### Scenario: A list with no icons

- **WHEN** the fan opens the language choices
- **THEN** each language starts 16 px from the start of its row, with no empty place before it

### Requirement: A list row's supporting text wraps unless the row asks for one line

A list row's supporting text that does not fit on one line SHALL wrap and be shown whole, except in a row that asks for one line cut with an ellipsis (rows told apart by their first words, such as the namesakes of Discovery's sheet).

#### Scenario: Long value

- **WHEN** a row's current state is too long to fit on one line
- **THEN** it wraps and is shown whole under the label

#### Scenario: Long label

- **WHEN** a row's label, such as the fan's own name, is longer than the row and the row also has a current state
- **THEN** the label wraps onto more lines and the state is shown whole

### Requirement: Content that loads shows a skeleton and fades in

While a screen or a section of it waits for data to show, it SHALL show grey placeholder shapes in the positions, and with the sizes, of the content that will replace them (a skeleton), instead of only a line of loading text or an empty area. When the content arrives it SHALL fade in over the skeleton's place, and lists and grids SHALL fade in row by row rather than all at once. Under reduced motion the skeleton SHALL be still, and the content SHALL replace it through a fade of 100 ms or less.

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and a skeleton is shown
- **THEN** the skeleton does not animate
- **AND** the content replaces it through a fade of 100 ms or less

### Requirement: A skeleton takes the same space as the loaded content

A loading skeleton SHALL take the same space as the loaded content so that the layout does not move when the content arrives; where the loaded height follows the data (the number of entries, the steps of a form), the skeleton uses the shared placeholder row sizes and a small layout move is accepted.

#### Scenario: List loads

- **WHEN** the fan opens a list screen whose data takes 600 ms to arrive
- **THEN** placeholder rows of the same height as the loaded rows are shown while the data is pending
- **AND** the loaded rows fade in row by row, with no movement of the rows below or above them

### Requirement: No skeleton is added over earlier results or a wait the fan started

While earlier results are still on screen (a search being refined), they stay and no skeleton is added. A skeleton SHALL NOT be used for a wait the fan started on purpose and for which a progress indicator already exists (a payment being confirmed, a file being sent).

#### Scenario: Refining a search and confirming a payment

- **WHEN** the fan refines a search while earlier results are on screen, or waits for a payment to be confirmed
- **THEN** no skeleton is added

### Requirement: The text field caret takes the primary colour

The caret of the shared text field SHALL take the `primary` colour role, and the `error` role while the field is invalid, as the M3 outlined text field caret tokens state.

#### Scenario: Text field caret

- **WHEN** the fan focuses a text field
- **THEN** its caret is drawn in the `primary` colour

### Requirement: A row-by-row fade ends within 400 ms

The row-by-row fade of a list or grid (see "Content that loads shows a skeleton and fades in") SHALL end within 400 ms of its first row starting to fade, however many rows the list has: rows beyond the number that fits in that time start together with the last of them, not later. The rows SHALL still start in order from the first. Under reduced motion all rows fade together in 100 ms or less.

#### Scenario: A long list

- **WHEN** a list of 20 rows arrives
- **THEN** the rows start to fade in order from the first, and the 20th row has finished fading no later than 400 ms after the first started

#### Scenario: A short list

- **WHEN** a list of 3 rows arrives
- **THEN** the rows start to fade in order from the first, one step after another

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and a list of 20 rows arrives
- **THEN** all rows fade together and finish within 100 ms

### Requirement: An image loaded from the network arrives once decoded

The images the fan app loads from the network for the concert sheet's hero, the Concert page's cover and the ticket's image on Tickets SHALL arrive the same way. While it loads, its box SHALL already have the size the image will give it and SHALL show the skeleton. Once the image has loaded and been decoded, it SHALL fade in over the skeleton in 300 ms without overshoot, and the fade SHALL run in full after the decode, not during it.

#### Scenario: Concert page cover arrives
- **WHEN** the fan opens a Concert page whose cover takes 800 ms to load
- **THEN** the cover's box shows the skeleton at its final size, and the cover fades in over it after it is decoded, with nothing below it moving

#### Scenario: Ticket image
- **WHEN** the fan opens Tickets and a ticket's image has loaded
- **THEN** the image fades in over its skeleton in 300 ms

### Requirement: A newer image replaces the one still loading

When a newer image replaces the one loading for the concert sheet's hero, the Concert page's cover or the ticket's image on Tickets (the fan opens another concert), the older one SHALL be dropped and SHALL NOT appear.

#### Scenario: A newer image wins
- **WHEN** the fan opens one concert's sheet and, before its hero has loaded, opens another concert's sheet
- **THEN** only the second concert's hero appears

### Requirement: An image that cannot be loaded leaves no skeleton

When the image for the concert sheet's hero, the Concert page's cover or the ticket's image on Tickets cannot be loaded, no skeleton SHALL stay and the surface SHALL show what it shows when there is no image (the Concert page its cover placeholder, the concert sheet its layout without a hero).

#### Scenario: Broken cover
- **WHEN** the Concert page's cover image cannot be loaded
- **THEN** no skeleton stays; the page shows the cover placeholder it shows for a concert without a cover

### Requirement: Under reduced motion a network image replaces a still skeleton

Under reduced motion the skeleton of the concert sheet's hero, the Concert page's cover and the ticket's image on Tickets SHALL be still and the image SHALL replace it through a fade of 100 ms or less.

#### Scenario: Reduced motion
- **WHEN** an image arrives while `prefers-reduced-motion: reduce` is active
- **THEN** the skeleton does not animate and the image replaces it through a fade of 100 ms or less

### Requirement: One card style

Every card in the fan app SHALL use one shared card style, in Material 3's outlined or filled variant, with the medium corner shape (12 px, `md.sys.shape.corner.medium`): an outlined card on the `surface` fill with a 1 px `outline-variant` border, a filled card on the `surface-container-highest` fill with no border. Brand surfaces with no Material 3 counterpart (the artist bubbles, the celebration, the virtual ticket) are not cards.

#### Scenario: Higher contrast
- **WHEN** the system asks for more contrast
- **THEN** every outlined card's border takes the higher-contrast `outline-variant` value

### Requirement: A card keeps the shared style on every screen and when pressed

A screen SHALL NOT give a card its own corner radius, border colour or fill. A tappable card SHALL acknowledge a press with the shared state layer and SHALL keep its shape (app-shell "Press is acknowledged by a state layer and shape morph").

#### Scenario: Cards on different screens
- **WHEN** the prompt card on the Timetable is compared with any card on another screen
- **THEN** both have 12 px corners and use the outlined or filled variant's fill and border

### Requirement: Text buttons share one style in four variants

Every text button in the fan app SHALL use one shared button style, in one of four variants. All four SHALL share the same corner radius (12px), padding and label weight, so that any text button reads as a button from its shape alone; the one exception is the action on a snack bar ("The action on a snack bar uses the compact button size"). Icon-only buttons are not covered by this requirement. A text button SHALL NOT be rendered as plain text without a fill or a border.

#### Scenario: Same shape in every variant
- **WHEN** a filled and an outlined text button are shown side by side
- **THEN** both have the 12px corner radius, the same padding and the same label weight

### Requirement: The action on a snack bar uses the compact button size

The one exception among text buttons is the action on a snack bar, which SHALL use the compact size, Material 3's extra-small button (32px tall, 12px from its edge to the label, the `label-large` type style), with the same radius and weight as the other text buttons, so the message keeps the width of its row. A compact button SHALL still be at least 48 × 48 px to touch.

#### Scenario: Compact button on a snack bar
- **WHEN** a snack bar shows an action
- **THEN** the action SHALL be the compact size: 32px tall, with the `label-large` type style
- **AND** it SHALL keep the shared 12px corner radius and label weight, and a touch target of at least 48 × 48 px

### Requirement: Labels on filled button variants meet 4.5:1 at every size

Every text button variant with a fill SHALL keep its label at 4.5:1 or more at every size, so that a compact label does not depend on WCAG's large-text minimum.

#### Scenario: Default variant
- **WHEN** a text button is rendered without a variant
- **THEN** it SHALL have the `primary` role's fill with its white `on-primary` label at 4.5:1 or more, and a 12px corner radius

### Requirement: The filled and outlined button variants

The filled and outlined variants of the shared button style SHALL be as follows:

- **filled** (the default): a solid fill in the `primary` colour role (brand-primary's hue and chroma) with its white `on-primary` label, for the main action on a screen and the action on a prompt card.
- **outlined**: a transparent fill with a visible border, for secondary and dismissive actions (cancel, later, back).

#### Scenario: Secondary and dismissive actions are outlined
- **WHEN** a screen offers a cancel, later or back action next to its main action
- **THEN** that action SHALL be rendered in the outlined variant with a visible border

#### Scenario: Filled button on a prompt card
- **WHEN** the sign-up card or the install card shows its action
- **THEN** the action SHALL be the filled variant at the standard size, with the shared 12px corner radius and label weight

### Requirement: The danger and on-container button variants

The danger and on-container variants of the shared button style SHALL be as follows:

- **danger**: a solid red fill with white text, for destructive actions.
- **on-container**: a translucent white fill with a white border, for a button placed on a coloured surface such as a snack bar.

#### Scenario: Destructive action
- **WHEN** a button cancels an entry or deletes data
- **THEN** it SHALL be rendered in the danger variant

#### Scenario: Button on a coloured surface
- **WHEN** a button is placed on a snack bar with a coloured or gradient fill
- **THEN** it SHALL be rendered in the on-container variant with a translucent white fill and a white border at least 1.5px wide

#### Scenario: Catalog matches the specification
- **WHEN** the button catalog shows all four variants side by side
- **THEN** each variant SHALL render as described above, and any change to their look SHALL be detected by comparing the catalog with its approved screenshot

### Requirement: A screen that fails to load shows one page error

When a screen of the fan app cannot load what it shows, it SHALL show one page error in that content's place: centred, on the state placeholder, with an information icon, the screen's message (and its title, where the screen has one) and at most one action, such as retrying or going back. It SHALL be announced as an alert and SHALL NOT show the error's own text. An error that belongs to one control or one form, such as a refused payment card, stays beside that control and is not a page error.

#### Scenario: A screen that fails to load

- **WHEN** a screen's content fails to load
- **THEN** its title, message and action are centred in one column, the action below the text

### Requirement: Every page has one side gutter and one centred column

A fan page that is not a full-bleed surface (a list of rows, the Timetable's grid, Discovery's bubble field) SHALL keep 16 px between its content and each side of the screen, and SHALL centre its content in a column that stops growing at 36rem. A page of long text (the licences, the terms, the privacy policy and the commercial-transactions notice) SHALL have the same gutter and be centred in a column of 70 characters.

#### Scenario: A page on a phone

- **WHEN** a page is shown on a 320 px wide screen
- **THEN** its content starts 16 px from the left edge and ends 16 px from the right edge

#### Scenario: A page on a wide screen

- **WHEN** a page is shown on a screen wider than 36rem plus its gutters
- **THEN** its content is a column 36rem wide, centred on the screen

#### Scenario: A page of long text is centred

- **WHEN** the licences, the terms, the privacy policy or the commercial-transactions notice is shown on a screen wider than 70 characters plus its gutters
- **THEN** its text is a column of 70 characters, centred on the screen, with the same 16 px gutter as other pages

### Requirement: A sheet's actions are stacked at its full width

The actions of a bottom sheet in the fan app SHALL be stacked in one column at the full width of the sheet's content, 8 px apart, with the main action first. A sheet with one action draws it the same way. A centred dialog is not a sheet and keeps Material 3's row of actions at its end.

#### Scenario: A sheet with two actions

- **WHEN** a sheet shows a main action and a second action
- **THEN** the two buttons are one above the other, both as wide as the sheet's content, 8 px apart, the main action on top

#### Scenario: A sheet with one action

- **WHEN** a sheet shows one action
- **THEN** the button is as wide as the sheet's content
