## RENAMED Requirements

- FROM: `### Requirement: Page header provides consistent visual styling`
- TO: `### Requirement: The page header looks the same on every screen`

## REMOVED Requirements

### Requirement: Auth Status UI Redesign

**Reason**: No screen shows authentication status in the header.

**Migration**: None.

### Requirement: Page header renders i18n title

**Reason**: Its subject is a custom element and its binding.

**Migration**: What a fan sees of the title is in "Page identity follows the displayed route" and "A screen has one English title".

### Requirement: Page header supports trailing actions via slot

**Reason**: A slot is not something a fan sees.

**Migration**: Discovery's onboarding progress in the header is in route/discovery, "Onboarding progress in the page header".

### Requirement: Page header participates in route grid layout

**Reason**: Layout wiring a fan cannot observe.

**Migration**: design.md, "How the header is built"; the grid areas are also in global/bottom-nav-bar.

### Requirement: Page header is globally registered

**Reason**: A code convention a fan cannot observe.

**Migration**: design.md, "How the header is built".

### Requirement: Page header is a single shell-hosted instance bound to the displayed route

**Reason**: Its subject is a component instance.

**Migration**: Its behaviour is in "Page identity follows the displayed route"; the single instance is in design.md.

## MODIFIED Requirements

### Requirement: The page header looks the same on every screen

Every screen with a page header SHALL show it in one style: 64 px tall, not counting the top safe area, as Material 3's small app bar (`md.comp.app-bar.small.container.height`), with a 1 px bottom line inside those 64 px, one background and the title in the headline-small style.

#### Scenario: Visual consistency across routes
- **WHEN** a fan looks at the page header on My Artists, Settings and Tickets
- **THEN** all three headers share identical height (64 px), block padding (8 px), a 1 px bottom line in the `outline-variant` role drawn inside those 64 px, background (a gradient from the `surface-container` color role on the left to the brand primary at 8% opacity on the right), and title typography (the headline-small style)

#### Scenario: Header height

- **WHEN** a signed-in fan opens the Timetable on a phone without a top safe area
- **THEN** the page header, with the notification bell in it, is 64 px tall

#### Scenario: Higher contrast

- **WHEN** the system asks for more contrast
- **THEN** the header's bottom border takes the higher-contrast `outline-variant` value

### Requirement: Page identity follows the displayed route

The page header title and the active navigation tab SHALL always name the screen that is shown. A navigation that fails or is cancelled SHALL leave the previous screen shown, with its title and tab unchanged. The header SHALL stay in place from one screen to the next, without fading with the screen, and a screen's title SHALL NOT change while the screen is shown.

#### Scenario: A failed navigation leaves identity unchanged

- **WHEN** a navigation fails or is cancelled and the previous route remains
  displayed
- **THEN** the page header title and the active tab SHALL still be those of the
  previous route
- **AND** at no point SHALL they have shown the failed target

#### Scenario: Redirects and the fallback route are reflected

- **WHEN** a navigation resolves to a different route than the one requested
  (a redirect, or the not-found fallback)
- **THEN** the page header title and the active tab SHALL be those of the route
  actually displayed

#### Scenario: The header stays while its title changes
- **WHEN** a fan moves between two screens that have a page header
- **THEN** the page header SHALL stay in place, without fading with the screen
- **AND** its title SHALL change to the new screen's

#### Scenario: A screen keeps its title while shown
- **WHEN** a screen with a page header is shown
- **THEN** the header SHALL show that screen's own title
- **AND** the title SHALL NOT change until another screen is shown

### Requirement: The header shows a notification bell with the unread count

While a fan is signed in, the page header SHALL show a bell that opens the notification center (`/notifications`). The bell SHALL show the number of unread notifications among the 50 the notification center lists, as a badge, and no badge when there is none; the count is refreshed when the app starts, when it returns to the foreground, and after the fan marks a notification read. A guest SHALL see no bell.

#### Scenario: Two unread
- **WHEN** a signed-in fan has two unread notifications among their newest 50
- **THEN** the bell shows the badge 2

#### Scenario: All read
- **WHEN** every listed notification of the fan is read
- **THEN** the bell shows no badge

#### Scenario: Guest
- **WHEN** a guest opens the app
- **THEN** the header shows no bell

#### Scenario: Open the center
- **WHEN** the fan taps the bell
- **THEN** the notification center opens
