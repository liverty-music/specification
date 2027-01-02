## MODIFIED Requirements

### Requirement: Snack bars sit one step above the bottom navigation bar

While no control floats over the bottom edge of the screen, every snack bar, whatever its severity or sender, SHALL be placed at the bottom of the screen with its bottom edge one `space-s` step above the top of the bottom navigation bar and the bottom safe-area inset. The action menu stays sunk in the navigation bar in all cases (see action-menu "The action menu yields to a snack bar").

#### Scenario: No floating control
- **WHEN** a snack bar opens and the screen shows no control floating over its bottom edge
- **THEN** the gap between the snack bar's bottom edge and the navigation bar's top edge SHALL be one `space-s` step (16px)

#### Scenario: Same placement for every severity
- **WHEN** an info and an error snack bar are each shown in turn under the same conditions
- **THEN** both SHALL occupy the same vertical position

### Requirement: Snack text is readable on every severity

A snack's message and action label SHALL keep a contrast of at least 4.5:1 against every point of what is behind them, for every severity, without depending on large text. Other surfaces' brand colours do not change for this.

#### Scenario: Message contrast on every severity

- **WHEN** an info and an error snack are shown
- **THEN** the message measures at least 4.5:1 against every point of its background

#### Scenario: Action contrast on every severity

- **WHEN** a snack with an action is shown in each severity
- **THEN** the action label measures at least 4.5:1 against what is behind it at every point

### Requirement: A change that could not be saved is put back and told

When a change the screen showed at once, such as a follow, an unfollow or a hype level, cannot be saved, the screen SHALL show the saved value again and an error snack SHALL say that it was not saved and why.

#### Scenario: The screen shows the saved value again

- **WHEN** saving a change fails
- **THEN** the screen shows what is saved and an error snack says the change was not saved and why

## ADDED Requirements

### Requirement: An error snack looks unlike an info snack

An info snack SHALL have a gradient of the brand colours. An error snack, the one look of every failure, SHALL have the inverse surface colour of the theme behind text in its paired colour, with a red warning icon that measures at least 3:1 against it. Its two lines are what could not be done and why; neither its colour nor its icon is the only sign of the failure.

#### Scenario: Info

- **WHEN** an info snack is shown
- **THEN** its background is a gradient of the brand colours

#### Scenario: Error

- **WHEN** an error snack is shown
- **THEN** its background is the inverse surface colour and its icon is the red warning icon

#### Scenario: Two lines on a narrow screen

- **WHEN** an error snack says discovery could not save a follow on a 360 px wide screen
- **THEN** each line is shown in full

## REMOVED Requirements

### Requirement: Each severity has its own snack colour

**Reason**: A failure has one look, and no message is shown as a warning any more.

**Migration**: "An error snack looks unlike an info snack".
