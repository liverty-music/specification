## REMOVED Requirements

### Requirement: Consent Toggle Observable Binding

**Reason**: It describes template bindings. Nothing outside these toggles changes consent while Settings is open.

**Migration**: "Settings exposes Analytics and Session-replay opt-out toggles" states what the toggles show.

### Requirement: Settings Page Layout and Scroll

**Reason**: It describes grid tracks and CSS properties.

**Migration**: "The header and bottom navigation stay while Settings scrolls"; the layout is in `design.md`.

### Requirement: Language Selection Sheet Dismiss And Error Surfacing

**Reason**: It names error classes and an error boundary.

**Migration**: "The language sheet closes after a choice"; a failed save is in "Language preference from the account".

### Requirement: Settings Page Header Label

**Reason**: It repeats `global/page-header` "A screen has one English title" with translation keys.

**Migration**: `components/infrastructure/fan/web/global/page-header` "A screen has one English title".

## ADDED Requirements

### Requirement: The header and bottom navigation stay while Settings scrolls

On Settings the page header SHALL stay at the top and the navigation bar at the bottom while the sections scroll between them. When Settings opens, its first section is in view, not behind the header.

#### Scenario: Settings opens at its first section

- **WHEN** the fan opens Settings
- **THEN** the first section and its first row, or the hero for a guest, are in view below the page header

#### Scenario: A long Settings page scrolls

- **WHEN** the sections are longer than the screen
- **THEN** they scroll between the page header and the navigation bar
- **AND** both stay in place

### Requirement: The language sheet closes after a choice

Choosing a language in the language sheet SHALL close it, also when it is the language already in use. A change that fails unexpectedly is not shown as made: the sheet stays open and the failure is reported like any other error.

#### Scenario: Another language is chosen

- **WHEN** the fan chooses another language and the change is made
- **THEN** the sheet closes
- **AND** the Language row shows the new language

#### Scenario: The language in use is chosen

- **WHEN** the fan chooses the language already in use
- **THEN** the sheet closes and nothing is saved

#### Scenario: The change fails unexpectedly

- **WHEN** applying the choice raises an error other than a failed request
- **THEN** the sheet stays open
- **AND** the error is reported
