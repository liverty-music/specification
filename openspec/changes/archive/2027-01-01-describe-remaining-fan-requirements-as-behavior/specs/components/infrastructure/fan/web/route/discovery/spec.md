## REMOVED Requirements

### Requirement: Concerts view uses ListByLocation

**Reason**: It names an RPC and a cache.

**Migration**: "The Concerts view keeps what it has loaded during a visit".

### Requirement: Discovery bubble pool caching on re-entry

**Reason**: It names the store, the cached type and the physics engine.

**Migration**: "Coming back to Discovery shows the bubbles at once".

## ADDED Requirements

### Requirement: The Concerts view keeps what it has loaded during a visit

While the fan stays on Discovery, the Concerts view SHALL show again, without reading them anew, the concerts of an area and period it has already loaded. Another area or period is loaded when it is first chosen. The bubble field stays as it was behind the view.

#### Scenario: Concerts view result cached independently

- **WHEN** the fan switches to the artist bubbles and back to the Concerts view
- **THEN** the same concerts are shown without being loaded again

#### Scenario: Another area or period is loaded

- **WHEN** the fan chooses an area or period not yet loaded in this visit
- **THEN** its concerts are loaded and shown

#### Scenario: The bubble field is kept while the Concerts view is shown

- **WHEN** the fan switches from the artist bubbles to the Concerts view and back
- **THEN** the bubble field shows the same artists
- **AND** no follow made before the switch is lost

### Requirement: Coming back to Discovery shows the bubbles at once

Coming back to Discovery SHALL show the artists the fan saw there, without those followed since, and without waiting for the network. They are kept while the app stays open, and within 15 minutes are not replaced as a whole. When the app opens on Discovery, loading starts at once, from the follows kept on the device when there are any.

#### Scenario: Re-entry paints cached artists instantly

- **WHEN** the fan returns to Discovery and at least one of the earlier artists is not followed
- **THEN** those artists are shown at once, without the followed ones and without ghost bubbles

#### Scenario: Re-entry with all cached artists already followed

- **WHEN** the fan has followed every earlier artist and returns
- **THEN** the field is empty, without ghost bubbles, until new artists arrive

#### Scenario: Cache excludes followed artists on re-entry

- **WHEN** the fan returns after following some of the artists
- **THEN** those artists are not bubbles

#### Scenario: Cold visit uses ghost bubbles

- **WHEN** Discovery is shown for the first time and no artists have arrived
- **THEN** ghost bubbles are shown and turn into artists as they arrive

#### Scenario: Initial load starts during start-up when the app opens on Discovery

- **WHEN** the app is opened on Discovery
- **THEN** the artists start loading before the screen is built
- **AND** artists that arrive before it is shown appear without ghost bubbles, and they are not loaded twice

#### Scenario: Seeds come from the follows kept on the device

- **WHEN** a signed-in fan whose follows were read on this device before opens the app on Discovery
- **THEN** the artists are chosen from those follows without waiting for them to be read again
- **AND** an artist followed now is not a bubble
- **AND** signing out removes them, and another account does not use them

#### Scenario: Cache is updated after each successful load

- **WHEN** new artists arrive and the fan leaves and comes back
- **THEN** the new artists are shown

## MODIFIED Requirements

### Requirement: Bubble physics pauses when Discovery tab is inactive
The system SHALL manage Artists view resources efficiently while the bubble field is not visible.

#### Scenario: Search mode pauses the simulation
- **WHEN** the user enters search mode
- **THEN** the physics simulation SHALL be paused, and it SHALL resume when search mode ends

#### Scenario: Concerts view pauses the simulation
- **WHEN** the fan switches Discovery to the Concerts view
- **THEN** the physics simulation SHALL be paused
- **AND** it SHALL resume when the fan switches back to the artist bubbles, unless search mode is on or the document is hidden

#### Scenario: Hidden document pauses the simulation
- **WHEN** the document becomes hidden (the app goes to the background or the browser tab is switched)
- **THEN** the physics simulation SHALL be paused, and it SHALL resume when the document is visible again

#### Scenario: Tab deactivation
- **WHEN** the user navigates away from the Discovery tab
- **THEN** the physics simulation SHALL be stopped and its resources released

#### Scenario: Tab reactivation
- **WHEN** the user returns to the Discovery tab
- **THEN** the bubble field SHALL be drawn again from the cached field, as "Coming back to Discovery shows the bubbles at once" states
