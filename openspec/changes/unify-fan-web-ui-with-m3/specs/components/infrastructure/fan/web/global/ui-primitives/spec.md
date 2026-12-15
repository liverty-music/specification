## MODIFIED Requirements

### Requirement: Content that loads shows a skeleton and fades in

While a screen or a section of it waits for data to show, it SHALL show grey placeholder shapes in the positions, and with the sizes, of the content that will replace them (a skeleton), instead of only a line of loading text or an empty area. The skeleton SHALL take the same space as the loaded content so that the layout does not move when the content arrives; where the loaded height follows the data (the number of entries, the steps of a form), the skeleton uses the shared placeholder row sizes and a small layout move is accepted. While earlier results are still on screen (a search being refined), they stay and no skeleton is added. When the content arrives it SHALL fade in over the skeleton's place in 300 ms without overshoot (Material 3's slow effects curve, the curve for opacity), and lists and grids SHALL fade in row by row rather than all at once. A skeleton SHALL NOT be used for a wait the fan started on purpose and for which a progress indicator already exists (a payment being confirmed, a file being sent). Under reduced motion the skeleton SHALL be still, and the content SHALL replace it through a fade of 100 ms or less.

#### Scenario: List loads

- **WHEN** the fan opens a list screen whose data takes 600 ms to arrive
- **THEN** placeholder rows of the same height as the loaded rows are shown while the data is pending
- **AND** the loaded rows fade in row by row, with no movement of the rows below or above them

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and a skeleton is shown
- **THEN** the skeleton does not animate
- **AND** the content replaces it through a fade of 100 ms or less

### Requirement: One list item

Every row of a list in the fan app that shows an icon, a label, an optional line of supporting text and an optional caret, such as the rows of Settings and of the Concerts view's filter sheet, SHALL be the same list item, in the Material 3 layout: at least 56 px tall, 16 px of space at both ends, a 24 px leading icon, the label in the body-large style and the supporting text under it in the body-medium style. A setting's current state (the language, the plan, the area) SHALL be the row's supporting text, so it reads as part of the row and is never set smaller than a line of description. The list item SHALL NOT have a separate value at the trailing edge: Material 3 sets that place in the label-small style, which is meant for meta text such as a count. A row without an icon SHALL keep the leading place, so labels line up with those of the rows with an icon on the same screen; a list none of whose rows has an icon, on a surface where no other row has one (such as the language choices), SHALL NOT keep the place. Supporting text that does not fit on one line SHALL wrap and be shown whole, except in a row that asks for one line cut with an ellipsis (rows told apart by their first words, such as the namesakes of Discovery's sheet). A row that does something on tap SHALL be a button or a link, with a state layer.

#### Scenario: Settings row and filter row match

- **WHEN** a Settings row with an icon, a current state and a caret is compared with a Concerts view's filter row
- **THEN** both have the same height, the same space at both ends and the same text styles

#### Scenario: A setting's current state

- **WHEN** a Settings row shows the fan's current language
- **THEN** the language is a line under the row's label, in the body-medium style
- **AND** no text is set at the trailing edge beside the caret

#### Scenario: Long value

- **WHEN** a row's current state is too long to fit on one line
- **THEN** it wraps and is shown whole under the label

#### Scenario: Long label

- **WHEN** a row's label, such as the fan's own name, is longer than the row and the row also has a current state
- **THEN** the label wraps onto more lines and the state is shown whole

#### Scenario: Row with two lines

- **WHEN** a row also has a line of supporting text in the body-medium style
- **THEN** the row grows to fit it and stays a single target

#### Scenario: A list with no icons

- **WHEN** the fan opens the language choices
- **THEN** each language starts 16 px from the start of its row, with no empty place before it

## ADDED Requirements

### Requirement: An image loaded from the network arrives once decoded

Every artist or concert image the fan app loads from the network (the concert sheet's hero, the Concert page's cover and the ticket's image on Tickets) SHALL arrive the same way. While it loads, its box SHALL already have the size the image will give it and SHALL show the skeleton. Once the image has loaded and been decoded, it SHALL fade in over the skeleton in 300 ms without overshoot, and the fade SHALL run in full after the decode, not during it. When a newer image replaces the one loading (the fan opens another concert), the older one SHALL be dropped and SHALL NOT appear. When the image cannot be loaded, its box SHALL be removed and the surface SHALL show the layout it has without that image, with no skeleton left on screen. Under reduced motion the skeleton SHALL be still and the image SHALL replace it through a fade of 100 ms or less.

#### Scenario: Concert page cover arrives
- **WHEN** the fan opens a Concert page whose cover takes 800 ms to load
- **THEN** the cover's box shows the skeleton at its final size, and the cover fades in over it after it is decoded, with nothing below it moving

#### Scenario: Broken cover
- **WHEN** the Concert page's cover image cannot be loaded
- **THEN** no empty box and no skeleton stay; the page shows its layout without a cover

#### Scenario: Ticket image
- **WHEN** the fan opens Tickets and a ticket's image has loaded
- **THEN** the image fades in over its skeleton in 300 ms

#### Scenario: A newer image wins
- **WHEN** the fan opens one concert's sheet and, before its hero has loaded, opens another concert's sheet
- **THEN** only the second concert's hero appears

#### Scenario: Reduced motion
- **WHEN** an image arrives while `prefers-reduced-motion: reduce` is active
- **THEN** the skeleton does not animate and the image replaces it through a fade of 100 ms or less

### Requirement: One card style

Every card in the fan app SHALL use one shared card style, in Material 3's outlined or filled variant, with the medium corner shape (12 px, `md.sys.shape.corner.medium`): an outlined card on the `surface` fill with a 1 px `outline-variant` border, a filled card on the `surface-container-highest` fill with no border. A screen SHALL NOT give a card its own corner radius, border colour or fill. A tappable card SHALL acknowledge a press with the shared state layer and SHALL keep its shape (app-shell "Press is acknowledged by a state layer and shape morph"). Brand surfaces with no Material 3 counterpart (the artist bubbles, the celebration, the virtual ticket) are not cards.

#### Scenario: Cards on different screens
- **WHEN** the prompt card on the Timetable is compared with any card on another screen
- **THEN** both have 12 px corners and use the outlined or filled variant's fill and border

#### Scenario: Higher contrast
- **WHEN** the system asks for more contrast
- **THEN** every outlined card's border takes the higher-contrast `outline-variant` value

### Requirement: Text buttons share one style in four variants

Every text button in the fan app SHALL use one shared button style, in one of four variants. All four SHALL share the same corner radius (12px), padding and label weight, so that any text button reads as a button from its shape alone. The one exception is the action on a snack bar, which SHALL use the compact size, Material 3's extra-small button (32px tall, 12px from its edge to the label, the `label-large` type style), with the same radius and weight, so the message keeps the width of its row. A compact button SHALL still be at least 48 × 48 px to touch. Every variant with a fill SHALL keep its label at 4.5:1 or more at every size, so that a compact label does not depend on WCAG's large-text minimum. Icon-only buttons are not covered by this requirement.

- **filled** (the default): a solid fill in the `primary` colour role (brand-primary's hue and chroma) with its white `on-primary` label, for the main action on a screen and the action on a prompt card.
- **outlined**: a transparent fill with a visible border, for secondary and dismissive actions (cancel, later, back).
- **danger**: a solid red fill with white text, for destructive actions.
- **on-container**: a translucent white fill with a white border, for a button placed on a coloured surface such as a snack bar.

A text button SHALL NOT be rendered as plain text without a fill or a border.

#### Scenario: Default variant
- **WHEN** a text button is rendered without a variant
- **THEN** it SHALL have the `primary` role's fill with its white `on-primary` label at 4.5:1 or more, and a 12px corner radius

#### Scenario: Secondary and dismissive actions are outlined
- **WHEN** a screen offers a cancel, later or back action next to its main action
- **THEN** that action SHALL be rendered in the outlined variant with a visible border

#### Scenario: Destructive action
- **WHEN** a button cancels an entry or deletes data
- **THEN** it SHALL be rendered in the danger variant

#### Scenario: Button on a coloured surface
- **WHEN** a button is placed on a snack bar with a coloured or gradient fill
- **THEN** it SHALL be rendered in the on-container variant with a translucent white fill and a white border at least 1.5px wide

#### Scenario: Compact button on a snack bar
- **WHEN** a snack bar shows an action
- **THEN** the action SHALL be the compact size: 32px tall, with the `label-large` type style
- **AND** it SHALL keep the shared 12px corner radius and label weight, and a touch target of at least 48 × 48 px

#### Scenario: Filled button on a prompt card
- **WHEN** the sign-up card or the install card shows its action
- **THEN** the action SHALL be the filled variant at the standard size, with the shared 12px corner radius and label weight

#### Scenario: Catalog matches the specification
- **WHEN** the button catalog shows all four variants side by side
- **THEN** each variant SHALL render as described above, and any change to their look SHALL be detected by comparing the catalog with its approved screenshot

### Requirement: A screen that fails to load shows one page error

When a screen of the fan app cannot load what it shows, it SHALL show one page error in that content's place: centred, on the state placeholder, with an information icon, the screen's message (and its title, where the screen has one) and at most one action, such as retrying or going back. It SHALL be announced as an alert and SHALL NOT show the error's own text. An error that belongs to one control or one form, such as a refused payment card, stays beside that control and is not a page error.

#### Scenario: A screen that fails to load

- **WHEN** a screen's content fails to load
- **THEN** its title, message and action are centred in one column, the action below the text

### Requirement: Every page has one side gutter and one centred column

A fan page that is not a full-bleed surface (a list of rows, the Timetable's grid, Discovery's bubble field) SHALL keep 16 px between its content and each side of the screen (the margin of a compact window in Material 3), and SHALL centre its content in a column that stops growing at 36rem. A page of long text (the licences, the terms, the privacy policy and the commercial-transactions notice) SHALL have the same gutter and be centred in a column of 70 characters.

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

The actions of a bottom sheet or dialog in the fan app SHALL be stacked in one column at the full width of the sheet's content, 8 px apart, with the main action first. A sheet with one action draws it the same way.

#### Scenario: A sheet with two actions

- **WHEN** a sheet shows a main action and a second action
- **THEN** the two buttons are one above the other, both as wide as the sheet's content, 8 px apart, the main action on top

#### Scenario: A sheet with one action

- **WHEN** a sheet shows one action
- **THEN** the button is as wide as the sheet's content

## REMOVED Requirements

### Requirement: One button style in four variants
**Reason**: Rewritten under a new name, because scenarios that named the removed bottom banners are dropped or renamed.
**Migration**: See "Text buttons share one style in four variants" in this spec.
