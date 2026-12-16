## ADDED Requirements

### Requirement: The swap turns the whole view

When the fan switches between the list and the Tier view with the swap tile, the view SHALL turn over as one piece: no row or artist SHALL be animated on its own while it turns. The swap tile SHALL stay where it is.

#### Scenario: Nothing leaves the turning view
- **WHEN** the fan taps the swap tile, on either view
- **THEN** every row and artist turns with the view, none drawn flat over it

## MODIFIED Requirements

### Requirement: Inline Dot Slider

Each artist row in the My Artists list view SHALL include a 4-stop discrete dot slider for hype level selection, enabling 1-tap changes without opening a bottom sheet.

The artist row SHALL be a presentation component with no business logic of its own. It SHALL take the artist and render the active dot from the artist's current hype level, and SHALL tell the page which artist and level the fan picked with a bubbling `hype-changed` event. The row SHALL NOT contain authentication, onboarding or persistence logic.

The slider SHALL use native HTML `<fieldset>` with a visually hidden `<legend>` as the group container. Each hype stop SHALL be a `<label>` wrapping a native `<input type="radio">` (visually hidden) and a visual dot `<span>`. Each radio input SHALL carry its level as its model (`model.bind`). When the user taps a dot, the radio's native `change` event bubbles through the light DOM and the row reports the pick to the page in a `hype-changed` event; the page decides whether to accept or revert the change, and the radio of the artist's current level is the checked one afterwards.

#### Scenario: Slider renders on each artist row

- **WHEN** an artist row renders in list view
- **THEN** the row SHALL display the artist name (left-aligned, truncated with ellipsis) and the dot slider (right-aligned) on the same row
- **AND** the slider SHALL display 4 dot stops connected by a 2px track line
- **AND** the active dot SHALL be 14px diameter; inactive dots SHALL be 8px diameter
- **AND** each dot SHALL have a minimum 48x48px transparent tap target area

#### Scenario: User taps a dot

- **WHEN** a user taps any dot on a slider
- **THEN** the tapped radio SHALL be the checked one of its group
- **AND** the native `change` event SHALL bubble through the custom element boundary, and the row SHALL tell the page which artist and level were picked with a bubbling `hype-changed` event
- **AND** the page SHALL handle that event to apply business logic

#### Scenario: Parent accepts hype selection

- **WHEN** the parent does NOT revert the bound property after a `change` event
- **THEN** the slider SHALL remain at the new position: the picked radio stays checked and its dot is the active one

#### Scenario: Parent reverts hype selection

- **WHEN** the parent reverts the bound property (e.g., `artist.hype = prevValue`) after a `change` event
- **THEN** the slider SHALL return to the previous dot position: the previous level's radio is the checked one and its dot the active one
- **AND** the programmatic update SHALL NOT trigger another `change` event (native DOM behavior)

#### Scenario: Active dot reflects hype tier CSS effects

- **WHEN** the slider renders with a specific hype level selected
- **THEN** the active dot SHALL apply CSS glow effects based on the `HypeType` enum value:
  - WATCH: `1px solid` `outline-variant` border, no glow
  - HOME: `1px solid` artist-color border, the dot at 40% opacity, `box-shadow: 0 0 8px` at 30% opacity
  - NEARBY: artist-color `2px solid` border, `box-shadow: 0 0 16px` at 50% opacity, gentle pulse animation
  - AWAY: artist-color `2px solid` border, layered glow (`0 0 24px` at 60% + `0 0 48px` at 20%), strong pulse animation
- **AND** the CSS `data-level` attribute SHALL be the level's name (`watch`, `home`, `nearby`, `away`)
- **AND** the artist color SHALL be derived from the existing deterministic color generator

#### Scenario: Reduced motion preference

- **WHEN** the user has `prefers-reduced-motion: reduce` enabled
- **THEN** all pulse animations on active dots SHALL be disabled
- **AND** static border and glow styles SHALL remain visible

#### Scenario: Native radio input semantics

- **WHEN** the artist table renders
- **THEN** the entire table SHALL be wrapped in a `<fieldset>` with a visually hidden `<legend>` (the page title serves as label)
- **AND** each hype stop within a row SHALL be a `<label>` containing a visually hidden `<input type="radio">` and a visual dot `<span>`
- **AND** all radio inputs for one artist SHALL share a `name` attribute scoped to the artist (e.g., `hype-{artistId}`)
- **AND** each radio SHALL carry its level as its model (`model.bind`), and the radio of the artist's current level SHALL be the checked one from the first display on, so assistive technology announces it

### Requirement: Hype Change Persisted for Guest Users

The system SHALL persist hype changes made by guest users to localStorage without reverting them, and SHALL keep hype editing fully decoupled from onboarding state. Changing a hype level SHALL NOT advance, complete, or otherwise mutate onboarding state, and a repeated hype change (second tap onward) SHALL always apply.

#### Scenario: Guest user changes hype during onboarding

- **WHEN** a guest user changes a hype level while `OnboardingService.isOnboarding` is `true`
- **AND** the user is not authenticated
- **THEN** the system SHALL persist the hype value in the artist's entry of `guest.followedArtists`
- **AND** the system SHALL NOT revert the hype change in the UI
- **AND** the system SHALL NOT mutate onboarding state (no step advance, no completion)
- **AND** the sign-up card SHALL be shown at the top of the list, including when the guest had closed it (global/prompt-card "One prompt card at the top of the list")

#### Scenario: Repeated hype change applies every time

- **WHEN** a guest user changes a hype level
- **AND** then changes a hype level a second (or subsequent) time on the same or another artist
- **THEN** every change SHALL apply and persist
- **AND** no change SHALL be reverted due to onboarding state

#### Scenario: Guest user changes hype after onboarding completion

- **WHEN** a guest user (onboarding completed) changes a hype level on the My Artists page
- **THEN** the system SHALL persist the hype value in `GuestService`
- **AND** the system SHALL NOT show a modal dialog
- **AND** the sign-up card SHALL be shown at the top of the list, including when the guest had closed it

## REMOVED Requirements

### Requirement: Signup Banner on My Artists
**Reason**: The fixed sign-up banner is replaced by the sign-up card at the top of the My Artists list.
**Migration**: global/prompt-card "One prompt card at the top of the list" states when My Artists shows the sign-up card.
