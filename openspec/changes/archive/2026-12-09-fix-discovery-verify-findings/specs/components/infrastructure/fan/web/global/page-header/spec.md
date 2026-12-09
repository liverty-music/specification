## MODIFIED Requirements

### Requirement: Page identity follows the displayed route

The page header title and the active bottom-nav tab SHALL always describe the
route that is displayed. Both SHALL be taken from that route's own
configuration, so there is one source of page identity for the whole app and
no second copy of it to keep in step. A navigation that fails or is cancelled
leaves the previous route displayed, and its identity SHALL remain on screen
unchanged.

Whether the page header and the navigation bar show at all SHALL change once
the navigation's guards have let it through and before the new screen is laid
out, so a screen is laid out once, under the header and navigation bar it
shows. A screen that sizes its content from its own height (Discovery's bubble
field) is then never laid out at one height and squeezed when the header and
navigation bar appear. The header title SHALL change together with the active
tab, when the new screen is displayed: a screen may take longer than 1 s to
load, and the screen transition then stops holding its picture of the old
screen, which stays in view until the new one is ready; a title changed earlier
would name a screen that is not shown.
When the new screen loads within 1 s, the fan sees the whole change at once,
when the screen transition shows the new screen. When it takes longer, the
page header and the navigation bar of the new screen show, or go, over the
screen still shown until the new one is displayed; a page header that appears
this way shows no title until then, so it never names a screen that is not
shown.

#### Scenario: Header title and active tab match the route shown

- **WHEN** the fan taps a bottom-nav tab and the target route is displayed
- **THEN** the page header SHALL show that route's title
- **AND** the bottom-nav highlight SHALL be on that route's tab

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

#### Scenario: A slow screen keeps the shown screen's title

- **WHEN** the fan moves from one screen with a page header to another, and the
  new screen takes longer than 1 s to load
- **THEN** until the new screen is displayed, the page header SHALL show the
  title of the screen still shown, and the active tab SHALL be that screen's
- **AND** once the new screen is displayed, both SHALL be the new screen's
- **AND** when the move is from a screen without a page header to one with it,
  the page header that appears before the new screen is displayed SHALL show
  no title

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

#### Scenario: Routes without a page header

- **WHEN** the displayed route is one that shows no page header (welcome, About,
  the concert page, consent, the legal documents, the sign-in, passkeys and
  identity verification callbacks, not-found)
- **THEN** no page header SHALL be rendered
- **AND** the browser tab SHALL still show the route's title
