## MODIFIED Requirements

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
  navigation bar but no header (consent)
- **THEN** when the new screen is laid out, the page header SHALL already be
  present, or absent when the screen shows none
- **AND** the navigation bar SHALL already be present, or absent on a screen
  without it
- **AND** when the new screen is displayed, the page header SHALL show its
  title

#### Scenario: Routes without a page header

- **WHEN** the displayed route is one that shows no page header (welcome, the
  concert page, consent, the legal documents, the sign-in, passkeys and
  identity verification callbacks, not-found)
- **THEN** no page header SHALL be rendered
- **AND** the browser tab SHALL still show the route's title
