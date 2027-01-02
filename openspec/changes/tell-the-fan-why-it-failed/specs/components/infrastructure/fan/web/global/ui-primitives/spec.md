## MODIFIED Requirements

### Requirement: A screen that fails to load shows one page error

When a screen of the fan app cannot load what it shows, it SHALL show one page error in that content's place, centred in the free area in one column: an illustration, a title, supporting text with one sentence on each line, and at most one button. Its text SHALL be announced as an alert, and it SHALL NOT show the error's own text. An error that belongs to one control or one form stays beside that control and is not a page error.

#### Scenario: A screen that fails to load

- **WHEN** a screen's content fails to load
- **THEN** its illustration, title, text and button are centred in one column, the button below the text
- **AND** the column is centred between the header, or the Timetable's lane names, and the navigation bar

#### Scenario: What a screen reader says

- **WHEN** a page error appears
- **THEN** its title and text are announced, and the button is not part of the announcement

## ADDED Requirements

### Requirement: The illustration says the cause without words

Each cause (`components/infrastructure/fan/web/global/error-messages`) SHALL have its own illustration, 144 × 112 px, still and hidden from screen readers: offline an unplugged cable, too many a level meter, no answer signal bars, service an unlit stage light, an account that cannot be used, whether its address is taken or it was deleted, one staff pass with a cross. It SHALL be drawn in blue, and in red only for an account that cannot be used. The title SHALL always stand below it.

#### Scenario: Without a connection

- **WHEN** a page error shows the cause "offline"
- **THEN** its illustration is the unplugged cable in blue, above the title

#### Scenario: An account that cannot be used

- **WHEN** a page error shows an account that cannot be used
- **THEN** its illustration is the staff pass in red

### Requirement: A part that cannot be read shows a smaller page error

Where only a part of a screen cannot be read, its page error SHALL be a card with an outline: the illustration at 88 × 68 px on the left, and the title, the text and the button on its right.

#### Scenario: A section of Settings

- **WHEN** the Account section cannot be read on a 360 px wide screen
- **THEN** the card stands in its place, as wide as the section, without cutting any text

### Requirement: Trying again keeps the page error in place

While a read that the fan asked for again runs, the page error SHALL stay, with its button busy and as wide as before. When the read fails again, at least 0.5 s after the tap, a line below the button SHALL say when it was tried, such as 21:04 に試しました。まだ読み込めません。 (Tried at 21:04. Still can't load.), announced without moving the focus. When it succeeds, the content SHALL be shown at once.

#### Scenario: It fails again

- **WHEN** the fan taps もう一度試す and the read fails after 0.1 s
- **THEN** the button is busy for 0.5 s, then the line with the time is shown and the button is where it was

#### Scenario: It fails for another reason

- **WHEN** the read fails again with another cause
- **THEN** the page error shows the new cause's illustration and copy

#### Scenario: It succeeds

- **WHEN** the fan taps もう一度試す and the read succeeds
- **THEN** the content replaces the page error without an added wait

### Requirement: A page error reads again when the connection returns

When the device reports that its connection is back while a page error of the cause "offline" or "no answer" is shown, the app SHALL read the content again once. Reading again SHALL renew an expired access token first, so that the fan is not taken for a guest. It SHALL NOT read again by itself at any other time.

#### Scenario: The connection returns after a long time

- **WHEN** a signed-in fan's Timetable shows a page error, the access token expires without a connection, and the connection returns
- **THEN** the session is renewed and the fan's own concerts are shown, and while it cannot be renewed the page error stays

#### Scenario: The connection returns

- **WHEN** My Artists shows the page error "offline" and the connection returns
- **THEN** the artists are read again and shown without a tap

#### Scenario: Still no answer

- **WHEN** that read fails too
- **THEN** the page error stays and the app does not try again by itself

### Requirement: A page error comes and goes by fading

The skeleton SHALL fade out over 150 ms before the page error fades in over 250 ms, and the page error SHALL give way to the content the same way; under reduced motion each fade SHALL take at most 100 ms. Nothing SHALL move, shake or flash.

#### Scenario: A load fails

- **WHEN** a screen that shows its skeleton fails to load
- **THEN** the skeleton fades out, then the page error fades in, and nothing moves

#### Scenario: Reduced motion

- **WHEN** the same happens under `prefers-reduced-motion: reduce`
- **THEN** each fade takes at most 100 ms

### Requirement: A busy button turns slowly under reduced motion

The progress mark of a busy button SHALL keep turning under `prefers-reduced-motion: reduce`, at one turn in 6 seconds.

#### Scenario: Busy under reduced motion

- **WHEN** a button is busy while `prefers-reduced-motion: reduce` is active
- **THEN** its mark turns once in 6 seconds

### Requirement: Trying again has one label

A button of the fan app that reads something again SHALL be labelled もう一度試す (Try again).

#### Scenario: Any screen that cannot be read

- **WHEN** Notifications, Tickets or the email verification sheet cannot be read
- **THEN** its button is labelled もう一度試す
