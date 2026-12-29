# Page Header

## Purpose

Provides the reusable page header shown across routes, rendering the localized page title and optional trailing actions, switching instantly on navigation, and showing authentication status.

## Requirements

### Requirement: Auth Status UI Redesign
The system SHALL display authentication status with a cohesive, dark-themed design.

#### Scenario: Authenticated user display
- **WHEN** a user is authenticated
- **THEN** the system SHALL display the user's name in a compact format
- **AND** the sign-out control SHALL use a subtle, secondary-styled button (not a red button)
- **AND** the overall auth UI SHALL use the design system's color tokens

#### Scenario: Unauthenticated user display
- **WHEN** no user is authenticated and the navigation bar is visible
- **THEN** the system SHALL display a single "Sign In" button using the brand accent color

---

### Requirement: Page header renders i18n title
The `page-header` CE SHALL render a `<header>` element containing an `<h1>` whose text content is resolved from the `title-key` bindable via the i18n `t` binding.

#### Scenario: Title-only header (settings, tickets)
- **WHEN** `<page-header title-key="settings.title"></page-header>` is used with no slot content
- **THEN** the header renders `<h1>` with the translated text for `settings.title` and no additional child elements

#### Scenario: Title key changes dynamically
- **WHEN** the `title-key` bindable value changes at runtime
- **THEN** the `<h1>` text updates to reflect the new translation

### Requirement: Page header supports trailing actions via slot
The `page-header` CE SHALL provide a default `<au-slot>` after the `<h1>` element for optional trailing content (badges, buttons).

#### Scenario: Header with slotted actions (my-artists)
- **WHEN** `<page-header title-key="nav.myArtists"><span class="artist-count">(...)</span><button>...</button></page-header>` is used
- **THEN** the `<h1>` is followed by the slotted `<span>` and `<button>`, laid out inline via flexbox with the title taking remaining space

#### Scenario: No slot content provided
- **WHEN** `<page-header title-key="nav.tickets"></page-header>` is used without children
- **THEN** the header renders only the `<h1>` with no extra whitespace or empty wrapper

### Requirement: Page header provides consistent visual styling
The `page-header` CE SHALL encapsulate the shared header styles: height, padding, bottom border, background color, and `<h1>` typography (font-family, size, weight, letter-spacing). The header SHALL be 64 px tall, not counting the top safe area, the height of Material 3's small app bar (`md.comp.app-bar.small.container.height`).

#### Scenario: Visual consistency across routes
- **WHEN** `page-header` is rendered in my-artists, settings, and tickets routes
- **THEN** all three headers share identical height (64 px), block padding (8 px), a 1 px bottom line in the `outline-variant` role drawn inside those 64 px, background (a gradient from the `surface-container` color role on the left to the brand primary at 8% opacity on the right), and `<h1>` typography (the headline-small style)

#### Scenario: Header height

- **WHEN** a signed-in fan opens the Timetable on a phone without a top safe area
- **THEN** the page header, with the notification bell in it, is 64 px tall

#### Scenario: Higher contrast

- **WHEN** the system asks for more contrast
- **THEN** the header's bottom border takes the higher-contrast `outline-variant` value

### Requirement: Page header participates in route grid layout
The `page-header` CE host element SHALL set `grid-area: header` so it integrates with the app shell's `grid-template-areas` without additional route-level CSS.

#### Scenario: Header placed in grid area
- **WHEN** the app shell defines `grid-template-areas: "header" "viewport" "nav"`
- **THEN** the `page-header` CE SHALL occupy the `header` grid area of the shell automatically
- **AND** no route-level CSS SHALL be required to position the header

### Requirement: Page header is globally registered
The `<page-header>` custom element SHALL be registered globally so all routes can use it without per-route `<import>` statements.

#### Scenario: Usage without explicit import
- **WHEN** a route template uses `<page-header title-key="...">` without an `<import>` tag
- **THEN** the component resolves and renders correctly

### Requirement: Page identity follows the displayed route

The page header title and the active bottom-nav tab SHALL always describe the
route that is displayed. Both SHALL be taken from that route's own
configuration, so there is one source of page identity for the whole app and
no second copy of it to keep in step. A navigation that fails or is cancelled
leaves the previous route displayed, and its identity SHALL remain on screen
unchanged.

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

### Requirement: The header and navigation bar show or go before the new screen is laid out

Whether the page header and the navigation bar show at all SHALL change once
the navigation's guards have let it through and before the new screen is laid
out, so a screen is laid out once, under the header and navigation bar it
shows. A screen that sizes its content from its own height (Discovery's bubble
field) is then never laid out at one height and squeezed when the header and
navigation bar appear.

#### Scenario: A screen attaches under the chrome it shows

- **WHEN** the fan moves from a screen without the header and navigation bar
  (welcome) to one with them (Discovery), or back, or to a screen with the
  navigation bar but no header (About)
- **THEN** when the new screen is laid out, the page header SHALL already be
  present, or absent when the screen shows none
- **AND** the navigation bar SHALL already be present, or absent on a screen
  without it
- **AND** when the new screen is displayed, the page header SHALL show its
  title

#### Scenario: Routes without a page header

- **WHEN** the displayed route is one that shows no page header (welcome, About,
  the concert page, consent, the legal documents, the sign-in, passkeys and
  identity verification callbacks, not-found)
- **THEN** no page header SHALL be rendered
- **AND** the browser tab SHALL still show the route's title

### Requirement: The header title changes with the active tab once the new screen is displayed

The header title SHALL change together with the active
tab, when the new screen is displayed: a screen may take longer than 1 s to
load, and the screen transition then stops holding its picture of the old
screen, which stays in view until the new one is ready; a title changed earlier
would name a screen that is not shown.

#### Scenario: Header title and active tab match the route shown

- **WHEN** the fan taps a bottom-nav tab and the target route is displayed
- **THEN** the page header SHALL show that route's title
- **AND** the bottom-nav highlight SHALL be on that route's tab

### Requirement: A fast screen's change is seen at once and a slow screen's header shows early

When the new screen loads within 1 s, the fan sees the whole change of the
page header, the navigation bar, the header title and the active tab at once,
when the screen transition shows the new screen. When it takes longer, the
page header and the navigation bar of the new screen SHALL show, or go, over the
screen still shown until the new one is displayed; a page header that appears
this way shows no title until then, so it never names a screen that is not
shown.

#### Scenario: A slow screen keeps the shown screen's title

- **WHEN** the fan moves from one screen with a page header to another, and the
  new screen takes longer than 1 s to load
- **THEN** until the new screen is displayed, the page header SHALL show the
  title of the screen still shown, and the active tab SHALL be that screen's
- **AND** once the new screen is displayed, both SHALL be the new screen's
- **AND** when the move is from a screen without a page header to one with it,
  the page header that appears before the new screen is displayed SHALL show
  no title

### Requirement: Page header is a single shell-hosted instance bound to the displayed route
The `page-header` CE SHALL be rendered as a single persistent instance owned by the app shell (not one instance per route), and its title SHALL be bound to the displayed route's configured title rather than authored per route. As the displayed route changes, the header SHALL update in place without being unmounted and remounted across route changes.

#### Scenario: Single shell-hosted instance across route changes
- **WHEN** the user navigates between routes that show the navigation bar
- **THEN** the same `page-header` instance SHALL remain mounted in the shell
- **AND** its `<h1>` text SHALL update to the displayed route's title without the element being destroyed and recreated

#### Scenario: Title bound to the displayed route, not per-route markup
- **WHEN** a route becomes active
- **THEN** the header title SHALL be sourced from that route's configuration
- **AND** no route template SHALL author its own `<page-header>` element to supply the title
- **AND** no route SHALL change the header title while it is displayed

### Requirement: The header shows a notification bell with the unread count

While a fan is signed in, the shell-hosted page header SHALL show a bell that opens the notification center (`/notifications`). The bell SHALL show the number of unread notifications among the 50 the notification center lists, as a badge, and no badge when there is none; the count is refreshed when the app starts, when it returns to the foreground, and after the fan marks a notification read. A guest SHALL see no bell.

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

### Requirement: A screen has one English title

Each fan screen SHALL have one title: its navigation tab label or its screen title in the brand expression registry (`components/infrastructure/fan/web/global/i18n`), in English in every language the app offers. The page header, where the screen has one, and the browser tab SHALL both show that title. A Discovery view or a sheet opened on a screen SHALL NOT change the screen's title.

#### Scenario: Japanese display keeps the English title
- **WHEN** a fan using the app in Japanese opens checkout
- **THEN** the page header and the browser tab both show "Checkout"

#### Scenario: A sheet does not change the title
- **WHEN** a fan opens `/timetable?concert=<id>`
- **THEN** the browser tab shows "Timetable"

### Requirement: The bell swings when a notification arrives

When a refresh of the notification list while the app is open (on return to the foreground, or after a push) raises the unread count and brings an unread notification the previous list did not hold, the bell SHALL swing from its top like a struck bell, about 14 degrees each way and dying out, with Material 3's slow spatial spring (650 ms), and its badge SHALL pop in from nothing with the fast spatial spring (350 ms), overshooting slightly.

#### Scenario: A new notification while the app is open
- **WHEN** the unread count goes from 1 to 2 after the app returns to the foreground
- **THEN** the bell swings once and the badge pops in showing 2

### Requirement: Cases in which the bell does not move

The bell SHALL NOT move when the count stays the same or falls, when a notification goes back to unread because marking it read failed, on a screen change, or for the first list read after the app starts.

#### Scenario: No change
- **WHEN** the fan moves between tabs and the unread count stays 2
- **THEN** the bell does not move

#### Scenario: Opening the app with unread notifications
- **WHEN** the fan opens the app and the first count the bell shows is 3
- **THEN** the bell does not swing and the badge shows 3

### Requirement: The bell stays still under reduced motion

Under reduced motion the bell SHALL stay still and the badge SHALL fade in over at most 100 ms.

#### Scenario: Reduced motion
- **WHEN** the unread count rises while `prefers-reduced-motion: reduce` is active
- **THEN** the bell does not swing and the badge fades in over at most 100 ms
