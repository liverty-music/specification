# Discovery

## Purpose

Lets a user discover and follow new artists through an interactive physics-based bubble interface and text search, available throughout onboarding and afterward, with sound and animation feedback on each follow. A swap tile beside the orb switches to the Concerts view, which lists the concerts near the fan's area within a chosen period, including concerts of artists the fan does not follow yet.

## Requirements

### Requirement: DNA Extraction UI Concept
The system SHALL provide a gamified artist discovery interface using a "DNA Extraction" metaphor with an interactive orb (glass sphere) UI that collects user preferences, with visual differentiation per artist and onboarding guidance.

#### Scenario: Initial bubble display with Discovery Orb
- **WHEN** a guest or a signed-in fan opens the Discovery screen
- **THEN** the system SHALL display artist bubbles in the center area using physics-based animation, as many as "The bubble field's size sets how many bubbles it shows" states
- **AND** the system SHALL display a "Music Discovery Orb" (glass sphere UI) at the bottom of the screen
- **AND** the orb SHALL serve as a visual inventory for collected artists

#### Scenario: Per-artist bubble color differentiation
- **WHEN** artist bubbles are rendered
- **THEN** each bubble SHALL have a unique gradient in the artist's bubble colours (global/design-tokens "Artist colours"), derived from the artist's name alone
- **AND** the colors SHALL provide visual variety across the bubble field (not uniform purple)

#### Scenario: Onboarding guidance overlay
- **WHEN** the Discovery screen is displayed for the first time during onboarding
- **THEN** the page-help sheet for Discovery SHALL NOT open on its own
- **AND** the bubble-field guide moment SHALL guide the fan, as "The bubble field's guide moment" states
- **AND** the onboarding progress SHALL be shown in the page header, as "Onboarding progress in the page header" states

#### Scenario: Background visual depth
- **WHEN** Discovery's Artists view is displayed
- **THEN** the background SHALL include the water of "The Artists view looks like it is under water" to create depth
- **AND** the water SHALL NOT compete with the foreground bubbles and orb for attention

### Requirement: Bubble Burst On Tap
When a user taps an artist bubble, the system SHALL play a burst effect that makes the bubble visibly pop in place before the absorption-into-orb animation continues, providing tactile "pop" feedback while preserving the orb color-injection metaphor.

#### Scenario: Bubble over-inflates then ruptures
- **WHEN** a user taps an artist bubble
- **THEN** the bubble SHALL briefly over-inflate (scale up beyond its rest size) as a short anticipation before rupturing
- **AND** a bright rupture ring plus an additive light bloom SHALL flash open at the burst point so the burst reads as a pop of light
- **AND** the over-inflation SHALL replace the previous horizontal squash anticipation

#### Scenario: Burst sprays luminous droplets in the bubble's hue
- **WHEN** the bubble ruptures
- **THEN** a spray of droplet particles (on the order of 15–20) SHALL be emitted immediately at the tap point
- **AND** the droplets SHALL be tinted with the tapped bubble's own hue but rendered luminously (additive glow with a white-hot core) so they read as sparks of light rather than flat same-color dots
- **AND** the droplets SHALL travel outward with a slight downward gravity so they arc like flung liquid, then fade out

#### Scenario: Burst hands off to absorption
- **WHEN** the burst anticipation reaches its peak
- **THEN** the existing absorption animation SHALL start (shrink, comet trail, color injection, shockwave) so the artist's color still flies into the orb

#### Scenario: Reduced motion suppresses the burst
- **WHEN** the user has `prefers-reduced-motion` enabled and taps a bubble
- **THEN** the over-inflation, rupture ring, and droplet spray SHALL be suppressed
- **AND** the interaction SHALL proceed directly to absorption, consistent with the existing reduced-motion handling

---

### Requirement: Similar Artist Chain Reaction
The system SHALL generate new artist recommendations dynamically using the backend ArtistService.ListSimilar RPC with a limit parameter. Tapping an artist bubble SHALL follow the artist; the follow shows at once and does not wait for the server. New bubbles SHALL be added to the bubble field under the field's capacity and deduplication rules.

#### Scenario: Similar artist bubble spawning
- **WHEN** a user taps an artist bubble
- **THEN** the system SHALL call the backend `ArtistService.ListSimilar` RPC with the selected artist's ID and `limit=30`
- **AND** the system SHALL deduplicate the results (excluding seen and followed artists)
- **AND** the system SHALL put the results first in the bubble field, so they are shown at once; the shown bubbles they push past the number the field shows SHALL fade out and wait in the field behind them, and members past 50 SHALL leave the field from its end
- **AND** the bubbles pushed out SHALL start fading out as the new bubbles spawn, so the new bubbles do not wait for the fade
- **AND** new bubbles representing similar artists SHALL spawn from the original bubble's position
- **AND** the new bubbles SHALL appear with a "pop" emergence animation
- **AND** the new bubbles SHALL integrate into the physics-based layout

#### Scenario: Follow RPC called on bubble tap
- **WHEN** a user taps an artist bubble
- **THEN** the artist SHALL show as followed at once, before any server answer
- **AND** for a guest the follow SHALL be kept on the device and no request SHALL be sent for the follow itself
- **AND** for a signed-in fan the follow SHALL be sent to the server, and if it fails the follow SHALL be undone and the artist's bubble SHALL return to the field

#### Scenario: Similar artist spawning after search follow
- **WHEN** a user follows an artist from the search results and the absorption animation starts
- **THEN** the system SHALL request the similar artists as a direct bubble tap does, while the absorption plays
- **AND** when they arrive, the new similar artist bubbles SHALL spawn from the horizontal centre of the canvas, 17% of the canvas height from its top

#### Scenario: Similar artists push the oldest shown bubbles out of sight
- **WHEN** the field shows 30 bubbles and holds 45 members, and a tap brings 10 new similar artists
- **THEN** the 10 new artists are shown, spawning from the tapped bubble's position
- **AND** the 10 shown bubbles that entered the field earliest fade out and stay in the field behind the shown ones
- **AND** the field holds 50 members, the last 5 having left it

### Requirement: Search result item is fully tappable
Each search result item SHALL use the entire row as the interactive tap area, replacing the small follow button.

#### Scenario: Full row tap to follow
- **WHEN** the search results list is displayed
- **THEN** each result item row SHALL be tappable across its full width and height
- **AND** tapping anywhere on the row SHALL trigger the follow action for that artist
- **AND** the row SHALL NOT contain a separate follow button or + icon

#### Scenario: Visual affordance for tappable rows
- **WHEN** search result items are displayed
- **THEN** each unfollowed row SHALL display `cursor: pointer` on hover
- **AND** each row SHALL show a background color change on hover/active state
- **AND** the row SHALL have sufficient touch target size (minimum 48px height)

#### Scenario: Followed artist row is visually distinct and non-interactive
- **WHEN** a search result item represents an already-followed artist
- **THEN** the row SHALL display a ✓ (check) icon
- **AND** the row SHALL appear visually muted (reduced opacity or distinct styling)
- **AND** tapping the row SHALL have no effect (no duplicate follow, no animation)

---

### Requirement: Physics-Based Bubble Animation
The system SHALL implement smooth, natural bubble movement using physics simulation.

#### Scenario: Realistic bubble physics
- **WHEN** artist bubbles are displayed
- **THEN** the system SHALL use a physics engine (e.g., Matter.js, D3.js force simulation)
- **AND** bubbles SHALL float, bounce, and interact naturally
- **AND** performance SHALL be optimized for mobile devices using component optimization or Canvas/WebGL rendering

#### Scenario: Bubbles at rest stay where they are
- **WHEN** the bubbles have come to rest and the fan does not touch the field
- **THEN** no bubble's resting place moves until the field changes or the canvas is resized
- **AND** any movement the fan still sees is the drift around that place ("Bubbles at rest drift")

#### Scenario: Field change wakes the bubbles at rest
- **WHEN** a bubble is removed from or added to a field whose bubbles are at rest
- **THEN** the remaining bubbles move again under gravity, and none stays floating where the removed bubble held it up

#### Scenario: Bubbles that come back to a full field come to rest apart
- **WHEN** the answers for a follow's similar artists push bubbles out of the field and a later answer brings some of them back, so they enter a field where other bubbles already rest
- **THEN** once the field is at rest no bubble rests on top of another: no two bubbles overlap by a third of the smaller radius or more

### Requirement: An untouched field of 50 bubbles keeps its frame intervals
With a field showing 50 bubbles on the frame reference setup, the bubble field SHALL keep a median frame interval of at most 17 ms and a 95th-percentile frame interval of at most 34 ms while the fan does not touch it, each as the median of about 5 runs.

#### Scenario: Idle field of 50 bubbles
- **WHEN** a guest's field of 50 bubbles is shown about 5 times on the frame reference setup and the fan does not touch it
- **THEN** the median over those runs of the median frame interval is at most 17 ms
- **AND** the median over those runs of the 95th-percentile frame interval is at most 34 ms

### Requirement: A tap on a bubble in a field of 50 stays within its frame bounds
With a field showing 50 bubbles on the frame reference setup, in the 2.5 s after a tap on a bubble no frame SHALL take longer than 200 ms and at most 5 frames SHALL take longer than 50 ms, each as the median of about 5 runs.

#### Scenario: Tap on a bubble in a field of 50
- **WHEN** the fan taps an artist bubble in a field of 50, about 5 times on the frame reference setup, and each time similar artists arrive and enter the field
- **THEN** the median over those runs of the longest frame in the 2.5 s after the tap is at most 200 ms
- **AND** the median over those runs of the number of frames longer than 50 ms in that window is at most 5

### Requirement: The bubble field's frame bounds hold on the frame reference setup with motion
The bubble field's frame bounds SHALL be measured on the frame reference setup. The frame reference setup is desktop Chrome with GPU rendering, device emulation at a 412 × 1,200 px viewport (where the field shows 50 bubbles) and 4x CPU throttling, on a guest's field of 50 artists, on a computer on mains power. The bounds hold with motion enabled; decorative animations elsewhere on the screen count toward them.

#### Scenario: Frame bounds measured with decorative animations running
- **WHEN** the bubble field's frame bounds are measured on a guest's field of 50 artists, with motion enabled and decorative animations running elsewhere on the screen
- **THEN** the measurement uses desktop Chrome with GPU rendering, a 412 × 1,200 px viewport and 4x CPU throttling on a computer on mains power
- **AND** the frames those animations slow count toward the bounds

### Requirement: Bubble pool initialization based on followed-artist count
The system SHALL initialize the bubble pool differently based on whether the user follows any artists. On page load, the system SHALL hydrate the follow state from the persisted store before initializing the pool. The pool SHALL be loaded the same way at every screen size: it holds up to 50 artists, the field shows the leading ones up to the number its size allows, and the rest wait in the pool to enter the field later.

#### Scenario: No followed artists (Step 1-a)
- **WHEN** the discovery page loads
- **AND** the user follows zero artists (including after checking persisted guest state)
- **THEN** the system SHALL detect the user's country via browser timezone detection
- **AND** the system SHALL call `ArtistService.ListTop` with `limit=50` and the detected country
- **AND** if country detection returns empty, the system SHALL pass an empty country (global chart fallback)
- **AND** the system SHALL populate the bubble pool with the response artists

#### Scenario: User has followed artists (Step 1-b)
- **WHEN** the discovery page loads
- **AND** the user follows one or more artists (including artists restored from persisted guest state)
- **THEN** the system SHALL randomly select up to 5 followed artists as seeds
- **AND** the system SHALL call `ArtistService.ListSimilar` for each seed in parallel with the limit evenly distributed to fill 50 bubbles (e.g., 5 seeds × limit=10, 2 seeds × limit=25), whatever the screen size
- **AND** the pool SHALL order the seeds' artists in turn, one from each seed before the second from any seed, so that the bubbles the field shows come from every seed

#### Scenario: A small screen shows artists of every seed
- **WHEN** the initial load takes the similar-seed path with 5 seeds and the field shows 17 bubbles
- **THEN** the 17 bubbles shown include artists similar to each of the 5 seeds
- **AND** the remaining artists stay in the pool, outside the field

#### Scenario: Seed results are revealed as each seed answers
- **WHEN** the initial load takes the similar-seed path on a cold visit
- **AND** one seed's `ListSimilar` response arrives while other seeds are still pending
- **THEN** that seed's artists SHALL replace ghost placeholder bubbles without waiting for the other seeds
- **AND** the field shown at that moment SHALL already exclude followed artists and duplicates
- **AND** the remaining ghost placeholder bubbles SHALL stay until later responses replace them or the load completes

#### Scenario: Progressive reveal converges to the all-at-once field
- **WHEN** every seed has answered (or failed) and any sparse top-up has been applied
- **THEN** the set of artists in the final field SHALL equal the set produced by applying the field invariants to all seed results and the top-up at once
- **AND** no ghost placeholder bubble SHALL remain

#### Scenario: A failed seed does not hold back the others
- **WHEN** one seed's `ListSimilar` call fails while the others succeed
- **THEN** the succeeding seeds' artists SHALL be revealed as they arrive
- **AND** the failed seed SHALL contribute no artists

#### Scenario: Seed selection with fewer than 5 followed artists
- **WHEN** the user follows fewer than 5 artists
- **THEN** the system SHALL use all followed artists as seeds
- **AND** the limit per seed SHALL be `floor(50 / followedCount)`

#### Scenario: Follow state hydration on page reload
- **WHEN** a guest opens the app on Discovery, during onboarding or after it
- **AND** previously followed artists exist in persisted guest storage
- **THEN** the system SHALL restore the followed-artist state from persisted storage before initializing the bubble pool
- **AND** the restored followed-artist IDs SHALL be used for deduplication when loading the initial bubble pool
- **AND** the restored followed artists SHALL be passed as input when initializing the bubble pool

### Requirement: Tap-to-refill flow
The system SHALL fetch similar artists on each bubble tap and manage the bubble pool's lifecycle accordingly.

#### Scenario: Successful tap and refill (Steps 3-4)
- **WHEN** a user taps an artist bubble
- **THEN** the system SHALL follow the tapped artist
- **AND** the system SHALL call `ArtistService.ListSimilar` with `limit=30` for the tapped artist
- **AND** the system SHALL put the deduplicated results first in the field, as "Similar Artist Chain Reaction" states, so they are shown at once
- **AND** the cycle SHALL repeat for subsequent taps (Step 6)

#### Scenario: No similar artists found
- **WHEN** the `ListSimilar` response leaves no new artist after deduplication
- **THEN** the system SHALL first refill from the top artists, as "Canvas replenishes bubbles when similar artists are exhausted" states
- **AND** the top artists' new artists SHALL enter the field first, in the same way as similar artists
- **AND** only when the top artists also leave no new artist SHALL the system display an informational snack 「{{name}}の類似アーティストはこれ以上ありません」, and then no bubble SHALL leave the screen or the field

#### Scenario: ListSimilar RPC failure
- **WHEN** the `ListSimilar` call fails
- **THEN** no bubble SHALL leave the screen or the field
- **AND** the system SHALL display a warning snack to the user

### Requirement: Canvas replenishes bubbles when similar artists are exhausted
When a user follows an artist and the similar-artist lookup returns no new (unseen) artists, the system SHALL automatically fetch replacement bubbles from the top-artist pool to keep the canvas populated.

#### Scenario: Similar artists fully deduplicated
- **WHEN** user taps a bubble AND the similar-artist lookup returns zero new bubbles after deduplication
- **THEN** the system SHALL fetch fresh artists from the top-artist pool as replacements
- **AND** any unseen artists SHALL be spawned as new bubbles near the absorption point

#### Scenario: Top artist pool also exhausted
- **WHEN** user taps a bubble AND both similar artists and replacement bubbles return zero new artists
- **THEN** the system SHALL keep the remaining bubbles without an error
- **AND** the system SHALL display the informational snack 「{{name}}の類似アーティストはこれ以上ありません」

#### Scenario: Replacement bubbles partially available
- **WHEN** user taps a bubble AND similar artists are exhausted but 5 of 50 top artists are unseen
- **THEN** the system SHALL spawn only the 5 unseen artists as new bubbles
- **AND** the previously seen artists SHALL NOT reappear on the canvas

### Requirement: The display field is the single source of truth for the artist bubbles

The discovery page SHALL manage the current display field (`Artist[]`) as the
single source of truth for which artist bubbles are shown, and every other
representation — the physics bodies, any cache — SHALL be a derived
projection of that field. The bubbles shown are the field's leading members,
up to the number the bubble field's size allows; the members after them wait
in the field to be shown. No representation other than the field SHALL hold authoritative membership.

#### Scenario: Removing a bubble synchronizes pool and physics
- **WHEN** an artist bubble is removed from the field (e.g., followed)
- **THEN** the discovery page SHALL remove it from the field AND the physics projection SHALL remove the body
- **AND** the next field member waiting to be shown, if any, SHALL enter the field
- **AND** no orphaned physics bodies SHALL remain

### Requirement: Bubble Field Consistency and Capacity Enforcement

Pool state and physics state SHALL be synchronized
such that, at rest, the rendered physics-body count equals the number of field
members shown, including after a background refresh replaces the field. The
discovery page SHALL enforce a 50-bubble capacity limit on the field by
coordinating pool eviction with physics fade-out in a single atomic operation.

#### Scenario: Adding bubbles synchronizes pool and physics
- **WHEN** new artist bubbles are added to the field
- **THEN** the discovery page SHALL update the field AND the physics projection SHALL reconcile to it
- **AND** the physics body count SHALL equal the number of field members shown after the operation

#### Scenario: Eviction synchronizes pool and physics
- **WHEN** new members put first in the field push shown bubbles past the number the field shows, or members past 50 leave the field
- **THEN** the physics bodies of the bubbles no longer shown SHALL fade out
- **AND** the members past 50 SHALL be removed from the field
- **AND** the physics body count SHALL equal the number of field members shown after eviction completes

#### Scenario: Background refresh preserves render parity
- **WHEN** a background load produces a new field that differs from the currently rendered set
- **THEN** the physics projection SHALL converge to exactly the new field's members shown
- **AND** the rendered body count SHALL equal the number of the new field's members shown at rest
- **AND** no field member SHALL be dropped from rendering because fading-out bodies temporarily occupied capacity

#### Scenario: Adding bubbles within capacity
- **WHEN** new bubbles are added and current count plus new count does not exceed 50
- **THEN** the discovery page SHALL add all new bubbles to the front of the field, and no member SHALL leave the field (shown bubbles they push past the number the field shows wait behind them)

#### Scenario: Adding bubbles exceeding capacity
- **WHEN** new bubbles are added and current count plus new count exceeds 50
- **THEN** the discovery page SHALL first fade out the physics bodies of the shown bubbles the new ones push out of sight
- **AND** SHALL remove the members past 50 from the end of the field
- **AND** SHALL then add the new bubbles to the front of the field and to physics
- **AND** the total count SHALL NOT exceed 50

### Requirement: Bubble canvas reads deferred until element is visible
The system SHALL NOT read canvas dimensions while the canvas element has `display: none` or zero-size layout.

#### Scenario: Canvas rect read when visible
- **WHEN** the system needs canvas dimensions and the canvas element is visible
- **THEN** the system SHALL return accurate width and height values

#### Scenario: Canvas rect read when hidden
- **WHEN** the system needs canvas dimensions and the canvas element is hidden (e.g., during search mode)
- **THEN** the system SHALL defer the read until the element becomes visible (via `requestAnimationFrame`)
- **AND** SHALL NOT spawn bubbles at position (0, 0)

### Requirement: Bubble field reset restores global top artists
The system SHALL provide a reset operation that discards the current bubble field and re-seeds it with the top artists, the artists `ArtistService.ListTop` returns for the fan's country (the artists with upcoming concerts there first), keeping pool state and physics state synchronized. The reset SHALL be independent of the user's followed artists and SHALL NOT use the follow-seeded similar-artist path.

#### Scenario: Reset replaces the pool with global top artists
- **WHEN** the reset operation is invoked
- **THEN** the system SHALL fetch the top artists for the user's country, up to 50 artists
- **AND** SHALL exclude followed artists from the result
- **AND** SHALL replace the entire pool with the deduplicated result capped at the 50-bubble limit

#### Scenario: Reset clears accumulated discovery state
- **WHEN** the reset operation is invoked after similar-artist bubbles have accumulated
- **THEN** the system SHALL clear the deduplication seen-sets and re-track only the newly seeded artists
- **AND** SHALL discard prior eviction history so the new field is a clean baseline

#### Scenario: Reset re-synchronizes physics state
- **WHEN** the reset operation completes
- **THEN** the canvas SHALL be reloaded so the rendered physics bodies match the new pool
- **AND** the pool count and physics body count SHALL be equal after reset completes

### Requirement: Initial load tops up a sparse discovery field
When the user already follows artists, the initial load seeds bubbles from those artists' similar artists. Because the similar lists shrink as follow count grows (seeds are capped, the per-seed limit shrinks, and deduplication removes followed and overlapping artists), the system SHALL top up the field with global top artists whenever the deduplicated seed-similar results fall below 30 bubbles.

#### Scenario: Empty seed-similar still fills the field
- **WHEN** the similar lookups resolve to nothing (no matches, errors, or all results deduped away)
- **THEN** the system SHALL fill the field with global top artists rather than leaving it empty

#### Scenario: Sparse seed-similar results are topped up
- **WHEN** the initial load takes the similar-seed path and the deduplicated similar results are below 30 bubbles
- **THEN** the system SHALL append global top artists (deduplicated against followed and already-included artists) up to the bubble cap
- **AND** the similar artists SHALL retain priority order ahead of the top-artist fillers

### Requirement: Only the 30-bubble rule decides the top-up, and similar artists keep priority
Similar artists SHALL keep priority. Whether global top artists are appended SHALL be decided only by the 30-bubble rule, independent of when they were requested. The top-up with global top artists guarantees the field is never empty and stays reasonably full regardless of how many artists the user follows.

#### Scenario: Sufficient seed-similar results are not diluted
- **WHEN** the deduplicated similar results meet or exceed 30 bubbles
- **THEN** the system SHALL NOT append top artists to the field, even if they were already fetched

#### Scenario: Top-up does not wait for a second round trip
- **WHEN** the deduplicated similar results are below 30 bubbles once every seed has answered
- **THEN** the top-up SHALL be applied without starting a new `ArtistService.ListTop` call after the seed lookups finish

### Requirement: Physics layer is a pure projection of the field
The physics/canvas layer SHALL render the leading members of the field it is given, up to the number of bubbles the bubble field's size allows, and SHALL NOT own any other bubble policy. It SHALL NOT apply the 50-bubble capacity cap, deduplication, or followed-artist exclusion; those are guaranteed upstream by the field owner.

#### Scenario: Reconcile to a target list
- **WHEN** the physics layer is asked to reconcile to a target field
- **THEN** it SHALL keep bodies whose artist is still among the members shown, remove bodies no longer among them, and add bodies for new artists among them
- **AND** the resulting body set SHALL equal the target's members shown

### Requirement: The physics layer reconciles its bodies to a target list
The physics layer SHALL expose a reconcile operation that diffs its current bodies against a target `Artist[]` and applies only the additions and removals needed to match it.

#### Scenario: Fading-out bodies do not block replacements
- **WHEN** bodies are fading out while new artists are being added in the same reconcile
- **THEN** the fading-out bodies SHALL NOT count against capacity such that new artists are dropped
- **AND** every artist among the target's members shown SHALL receive a body

#### Scenario: Stale bodies removed on artist set replacement
- **WHEN** the canvas receives a new set of real (non-ghost) artists
- **AND** the physics engine already holds bodies from a previous artist set
- **THEN** bodies whose artist is not in the new set SHALL be faded out and removed
- **AND** the total active body count SHALL remain within 50 throughout the transition

### Requirement: The physics layer never holds more than 50 active bodies
As a safety net the physics layer SHALL never hold more than 50 active bodies; an addition beyond 50 SHALL be skipped and logged, never dropped silently and never thrown.

#### Scenario: Physics never silently drops a target member
- **WHEN** a reconcile target is applied
- **THEN** the physics layer SHALL NOT silently discard any target artist due to a capacity check
- **AND** if the 50-body safety cap is ever hit, the skipped additions SHALL be logged rather than dropped silently

### Requirement: Bubble invariants are applied once at the field boundary
The invariants — exclude followed artists, deduplicate by name/id/mbid, and enforce the 50-bubble capacity — SHALL be applied exactly once, when the field owner produces or updates the field. Downstream consumers (router hooks, reset/search flows, the physics layer) SHALL NOT re-apply these invariants independently.

#### Scenario: Followed exclusion happens once
- **WHEN** the field is produced or updated from any source (initial load, cache re-entry, reset, similar top-up)
- **THEN** followed-artist exclusion SHALL be applied by the field owner as part of producing the field
- **AND** no consumer SHALL re-filter followed artists after the field is produced

#### Scenario: Capacity enforced once
- **WHEN** the field is produced or updated
- **THEN** the 50-bubble capacity SHALL be enforced by the field owner
- **AND** the physics layer SHALL receive a field already within capacity and SHALL NOT re-cap it

### Requirement: Manual search on Discovery tab
The system SHALL provide a text search for targeted artist discovery.

#### Scenario: Search bar display
- **WHEN** the Discovery tab is opened
- **THEN** a search bar SHALL be displayed at the top of the screen

#### Scenario: Entering search mode
- **WHEN** a user taps the search bar and begins typing
- **THEN** the Artists view SHALL be hidden
- **AND** search results SHALL appear as a vertical list below the search bar

#### Scenario: Search results
- **WHEN** search results are displayed
- **THEN** each result SHALL be a row tappable across its full area, as "Search result item is fully tappable" states
- **AND** tapping an unfollowed row SHALL follow the artist and trigger the Discovery Orb absorption effect
- **AND** already-followed artists SHALL show a ✓ and SHALL NOT respond to a tap

#### Scenario: Exiting search mode
- **WHEN** a user clears the search text or taps the clear button
- **THEN** the search results SHALL be hidden
- **AND** the Artists view SHALL be restored

### Requirement: Search bar icon explicit sizing
The search bar SVG icons SHALL have explicit intrinsic dimensions to prevent layout overflow.

#### Scenario: Search icon renders at fixed size
- **WHEN** the discover page renders
- **THEN** the `.search-icon` SVG SHALL have explicit `inline-size` and `block-size` values
- **AND** the icon SHALL have `flex-shrink: 0` to prevent compression by the flex container
- **AND** the search bar SHALL maintain a compact single-line height regardless of viewport width

#### Scenario: Clear button renders at fixed size
- **WHEN** a search query is entered and the clear button appears
- **THEN** the `.clear-button` SHALL have explicit `inline-size` and `block-size` values
- **AND** the button SHALL have `flex-shrink: 0` to prevent compression
- **AND** the button's SVG child SHALL be constrained to the button's dimensions

---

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
- **THEN** the bubble field SHALL be drawn again from the cached field, as "Discovery bubble pool caching on re-entry" states

### Requirement: Discovery bubble pool caching on re-entry
The system SHALL cache the last successfully generated bubble field (`Artist[]`) in a single app-lifetime store so that discovery page re-entries can paint real artists immediately without waiting on network RPCs. There SHALL be exactly one authoritative bubble-field cache; the raw `listTop` SWR cache and the display-field cache SHALL NOT be maintained as two independent snapshots of the same field.

#### Scenario: Re-entry paints cached artists instantly
- **WHEN** the user navigates to Discovery after a prior visit
- **AND** at least one cached artist is not yet followed
- **THEN** the bubble field SHALL be initialized from the cached field synchronously while the page loads
- **AND** followed artists SHALL be excluded as part of producing the field
- **AND** no ghost bubbles SHALL be shown
- **AND** any background refresh SHALL reconcile the field via a non-destructive delta (see "Re-entry preserves the in-session bubble field"), NOT a wholesale replacement that recomposes or shrinks the visible field

#### Scenario: Re-entry with all cached artists already followed
- **WHEN** the user navigates to Discovery after a prior visit
- **AND** every artist in the cached field has since been followed
- **THEN** producing the field SHALL exclude all of them, leaving the field empty (no stale bubbles rendered)
- **AND** the background refresh SHALL run immediately and refill the field with fresh artists
- **AND** the field SHALL remain empty until the refresh completes (ghost placeholder bubbles are NOT shown on the cached-but-filtered path, unlike a cold visit)

#### Scenario: Cache excludes followed artists on re-entry
- **WHEN** the cached bubble field contains artists that the user has since followed
- **THEN** those artists SHALL be excluded when the field is produced
- **AND** the followed artists SHALL NOT appear as bubbles in the physics engine

#### Scenario: Cold visit uses ghost bubbles
- **WHEN** Discovery is shown for the first time in the page and no field has been built yet (the initial load is still running)
- **THEN** the route SHALL initialize with ghost placeholder bubbles
- **AND** ghost bubbles SHALL switch to real artists in place as artists arrive (per seed on the similar-seed path, all at once on the top-artists path)

#### Scenario: Initial load starts during start-up when the app opens on Discovery
- **WHEN** the page is opened on Discovery
- **THEN** the initial load SHALL start during app start-up, without waiting for the route to load: once the session is known; for a signed-in fan, at once when follows are kept on the device for the account (see "Seeds come from the follows kept on the device"), otherwise after the follow list; and for a guest, during onboarding or after it, after restoring the persisted follows
- **AND** if the field is built before the route shows it, the route SHALL show those artists directly, without ghost placeholder bubbles
- **AND** the route SHALL NOT start a second initial load while the start-up load is running

#### Scenario: Seeds come from the follows kept on the device
- **WHEN** a signed-in fan's follow list has been loaded on this device before, for the same account
- **AND** the app opens on Discovery
- **THEN** the start-up initial load SHALL choose its seeds from the followed artists kept from that load, without waiting for this session's follow list
- **AND** the field SHALL still exclude the artists in the follow list current when the field is set
- **AND** signing out SHALL remove the kept follows, and another account SHALL NOT use them

#### Scenario: Cache is updated after each successful load
- **WHEN** an initial load or refresh completes successfully
- **THEN** the resulting field SHALL be persisted to the single bubble-field cache
- **AND** the next re-entry SHALL use the updated field

### Requirement: Re-entry preserves the in-session bubble field
Within a session, navigating away from Discovery and back SHALL preserve the field the user was viewing rather than re-deriving it. When the cached field is fresh (within a 15-minute cache TTL), the system SHALL reuse it and apply only a non-destructive delta; it SHALL NOT perform a wholesale replacement that recomposes the field or reduces it below the 30-bubble display floor.

#### Scenario: Fresh field is reused on re-entry
- **WHEN** the user returns to Discovery within the 15-minute cache TTL
- **THEN** the previously displayed field SHALL be reused as the starting field
- **AND** the rendered bubble count SHALL NOT drop below the count shown before leaving, except for artists the user followed while away

#### Scenario: Non-destructive delta on refresh
- **WHEN** a background refresh runs on re-entry
- **THEN** it SHALL remove only newly-followed artists and top up only if the field is below 30 bubbles
- **AND** it SHALL NOT replace the entire field with a freshly-fetched set that changes composition or shrinks the field

#### Scenario: Follow while away is reconciled without collapsing the field
- **WHEN** the user followed one or more artists on another route and returns to Discovery
- **THEN** only the newly-followed artists SHALL be removed from the field
- **AND** the remaining bubbles SHALL stay, with top-up applied only to restore the 30-bubble display floor

#### Scenario: Stale field triggers a full reload
- **WHEN** the user returns to Discovery after the 15-minute cache TTL has expired
- **THEN** the system MAY perform a full reload as on a cold visit
- **AND** the reload SHALL still converge to a field within capacity with render parity

### Requirement: Bubble Tap Sound Character

The discovery page SHALL play a single fixed two-part "pu-chu" pop sound effect when a user taps an artist bubble, synthesized procedurally via the Web Audio API (no recorded audio assets), such that the tap reads as a crisp, satisfying bubble pop rather than a retro-game tone. Every tap SHALL sound identical — there is no musical scale, no per-bubble pitch, and no combo.

#### Scenario: Tap plays a fixed pop on every tap
- **WHEN** a user taps an artist bubble and audio is unlocked and not muted
- **THEN** the system SHALL play the same fixed pop regardless of which bubble is tapped
- **AND** the pop SHALL NOT vary in pitch with the bubble's hue or with how rapidly taps occur

#### Scenario: Pop is a low "pu" thump followed by a high "chu" chirp
- **WHEN** the tap pop is synthesized
- **THEN** a low-pitched plosive "pu" thump SHALL fire first
- **AND** a higher-pitched "chu" chirp SHALL fire a short beat later (on the order of ~20ms) so the pop reads as two distinct parts
- **AND** the "chu" chirp's pitch SHALL drop quickly from above onto its target pitch (a fast downward chirp animated with a Web Audio frequency ramp, not held constant)

#### Scenario: Pop has a plosive noise breath
- **WHEN** the "pu" thump begins
- **THEN** a short low-pass-filtered noise burst SHALL be layered at its attack to provide the lippy plosive onset

#### Scenario: Pop timbre is dry and percussive
- **WHEN** the pop plays
- **THEN** each voice's amplitude SHALL rise quickly and decay to near-silence within a short interval (a short percussive tail, not a sustained tone)
- **AND** the low-pass resonance SHALL be low so the pop reads as dry and crisp rather than wet or wobbly

---

### Requirement: Landing Tone On Absorption

When a tapped bubble completes its absorption into the orb, the system SHALL play a soft, low fixed settle ("landing") tone.

#### Scenario: Absorption completion plays a settle tone
- **WHEN** a bubble finishes being absorbed into the orb
- **THEN** the system SHALL play a soft, low fixed tone that settles downward in pitch
- **AND** the tone SHALL be the same on every absorption (it does not derive from the bubble's hue) and SHALL omit the plosive noise breath

---

### Requirement: Sound Respects Mute and Volume Settings

The tap and landing sounds SHALL honor the user's existing mute and volume preferences and the browser autoplay policy.

#### Scenario: Muted user taps a bubble
- **WHEN** the user has muted sound and taps a bubble
- **THEN** no audible tap or landing tone SHALL be produced

#### Scenario: Volume preference applied
- **WHEN** the user has set a volume level
- **THEN** the tap and landing tones SHALL be scaled to that level via the master output

#### Scenario: Audio unlocked within a user gesture
- **WHEN** audio has not yet been unlocked by a user gesture
- **THEN** no sound output SHALL be started before that gesture
- **AND** sound prepared before it (global/sound-effects) SHALL stay stopped until then

### Requirement: Followed count reflects localStorage state
The count of followed artists SHALL update at once whenever the fan follows, unfollows, or clears all followed artists, so that everything that shows the count changes immediately. The orb's intensity SHALL grow with the follows made during the current visit to Discovery.

#### Scenario: Initial page load with existing guest data
- **WHEN** an onboarding guest with 3 follows kept on the device opens Discovery
- **THEN** the followed count is 3 and the onboarding progress in the page header reflects the 3 follows
- **AND** the orb starts at its resting size, since no follow has been made during this visit

#### Scenario: Follow an artist during onboarding
- **WHEN** the user taps a bubble to follow an artist
- **THEN** the orb SHALL receive a color injection with the bubble's hue
- **AND** the orb's base intensity SHALL increase per the easing curve

#### Scenario: Unfollow an artist
- **WHEN** the user unfollows a previously followed artist
- **THEN** the followed count SHALL decrement by 1 immediately
- **AND** the orb's base intensity SHALL NOT decrease (visual intensity is one-directional within a session)

### Requirement: Search available during onboarding
The search bar SHALL be visible and functional during onboarding, allowing users to find specific artists they already know.

#### Scenario: Onboarding user searches for an artist
- **WHEN** the user is in onboarding mode and types a query into the search bar
- **THEN** search results SHALL appear and the user SHALL be able to follow artists from the results
- **AND** the follow SHALL be kept the same way as a bubble-tap follow (on the device for a guest, on the server for a signed-in fan)

### Requirement: Search result follow triggers Artists view transition and absorption animation
When a user follows an artist from the search results, the system SHALL transition back to the Artists view, wait for the canvas to be visible, and play the orb absorption animation, providing the same visual feedback as a direct bubble tap.

#### Scenario: Follow from search triggers absorption
- **WHEN** a user taps a search result item for an unfollowed artist
- **THEN** the system SHALL execute the follow action (optimistic UI update)
- **AND** the system SHALL exit search mode (clear results, hide search result list)
- **AND** the system SHALL resume the bubble canvas
- **AND** the system SHALL wait for the canvas to be visible with a non-zero size
- **AND** the system SHALL spawn a temporary bubble at the horizontal centre of the canvas, 17% of the canvas height from its top
- **AND** the system SHALL immediately start the absorption animation for that bubble toward the orb
- **AND** on absorption completion, the orb SHALL absorb the bubble's hue
- **AND** the system SHALL request similar artists immediately, not after the absorption completes

#### Scenario: Search input is cleared after follow
- **WHEN** a user follows an artist from the search results
- **THEN** the search query input SHALL be cleared
- **AND** the search mode SHALL be deactivated

#### Scenario: Follow failure rolls back and stays in search mode
- **WHEN** a user taps a search result item
- **AND** the follow action fails (network error or backend error)
- **THEN** the system SHALL NOT exit search mode
- **AND** the system SHALL NOT spawn or absorb a bubble
- **AND** the system SHALL display an error snack telling the fan that the follow failed
- **AND** the search results SHALL remain visible and interactive

### Requirement: Snack announces an artist's upcoming live events
The system SHALL provide instant feedback about available live events with a snack. A live event counts as upcoming when it is on or after today's date in Japan.

#### Scenario: Live event notification on artist follow
- **WHEN** a user follows an artist
- **AND** the artist has upcoming live events in the catalog
- **THEN** the system SHALL display a snack with the message 「{{name}}の開催予定のライブが見つかりました！」
- **AND** the snack SHALL stay for the duration the snack-bar surface sets for its length, then fade out

#### Scenario: No notification for an artist with only past events
- **WHEN** a user follows an artist whose catalog lookup returns only concerts before today
- **THEN** the system SHALL NOT display a snack

#### Scenario: No notification for artists without events
- **WHEN** a user taps an artist bubble
- **AND** the artist has no upcoming live events in the database
- **THEN** the system SHALL NOT display a snack
- **AND** the bubble absorption animation SHALL proceed normally

### Requirement: Revealed bubble names fade in on real time
When a bubble appears (a ghost switching to a real artist, or a new artist added to the field), its artist name SHALL fade in on elapsed real time, not slower when frames take longer. A name already prepared SHALL be readable within 300 ms, at any frame rate down to 10 frames per second. Any other name SHALL fade in as soon as it is prepared; 50 at once in a bled-in field, within 600 ms on the frame reference setup without CPU throttling. Preparing names SHALL NOT hold up the field's frames.

#### Scenario: Normal frame rate
- **WHEN** a ghost bubble switches to a real artist whose name is prepared, and frames arrive every 16 ms
- **THEN** the artist name is drawn within 300 ms of the switch

#### Scenario: Slow frames
- **WHEN** a ghost bubble switches to a real artist whose name is prepared, and frames arrive every 100 ms
- **THEN** the artist name is drawn within 300 ms of the switch, not after the longer time a 32 ms per-frame cap would imply

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** the artist name is readable no later than with motion enabled

#### Scenario: Name preparation has not finished
- **WHEN** a ghost bubble switches to a real artist before that artist's name is prepared
- **THEN** the bubble's body is drawn without the name, and the field keeps drawing frames
- **AND** the name fades in from the first frame after it is prepared, instead of appearing at full strength

#### Scenario: Fifty artists arrive at once
- **WHEN** 50 artists replace the ghosts of a guest's field at once, after the ghosts have bled in, 10 times on the frame reference setup without CPU throttling
- **THEN** the median over those runs of the time until all 50 names are readable is at most 600 ms

### Requirement: Cold-load reveal timings are reported
On a cold visit to Discovery (the first time Discovery is shown in the page, including when the start-up load already built the field), the fan app SHALL send exactly one usage analytics event once all bubbles show artist names, carrying the time from the moment Discovery was opened to: the first bubble drawn (a ghost placeholder, or an artist when the artists arrive before any ghost is drawn), the first artist name drawn, and every bubble showing an artist name, in milliseconds.

#### Scenario: Artists arrive before a ghost is drawn
- **WHEN** a cold visit's artists arrive before the first ghost bubble is drawn
- **THEN** one event is sent, with the time to the first bubble drawn taken from the first artist bubble

### Requirement: The reveal-timing event's start, drawn names and initial-load path
The moment Discovery was opened is the start of the page load when Discovery is the first page of the visit, and the start of the in-app navigation otherwise; the cold-load reveal-timing event SHALL state which of the two applies. It SHALL also state which initial-load path ran (top artists or similar seeds) and the number of seeds. A name counts as drawn in the frame in which it is on screen.

#### Scenario: Cold visit with followed artists
- **WHEN** a fan who follows artists opens Discovery with no cached field and analytics on
- **THEN** one event is sent with the similar-seed path, the seed count, whether Discovery was the first page, and the three timings in milliseconds

#### Scenario: A name appears after its bubble
- **WHEN** an artist bubble is fully shown and its name appears on screen in a later frame
- **THEN** the first-name and all-names times are taken from the frames in which the names appeared

### Requirement: A re-entry or a paused field sends no reveal-timing event
Re-entries that paint a cached field SHALL NOT send the cold-load reveal-timing event. A visit whose bubble field is paused (search mode, the Concerts view, a hidden page) at any time before every bubble shows an artist name SHALL NOT send this event: the field draws no frame while it is paused, so the paused time would be counted as time to reveal.

#### Scenario: Re-entry
- **WHEN** the fan returns to Discovery within the session and the cached field is painted
- **THEN** no reveal-timing event is sent

#### Scenario: Leaving before the reveal completes
- **WHEN** the fan leaves Discovery before every bubble shows an artist name
- **THEN** no reveal-timing event is sent for that visit

#### Scenario: Field paused before the reveal completes
- **WHEN** a fan opens Discovery with no cached field and analytics on, and before every bubble shows an artist name the field is paused (the page is hidden because the fan switched to another app or opened Discovery in a background tab, Discovery opens on or switches to the Concerts view, or the fan enters search mode), and the fan later returns to the bubbles and every bubble shows an artist name
- **THEN** no reveal-timing event is sent for that visit

### Requirement: The reveal-timing event obeys the analytics consent setting
The cold-load reveal-timing event SHALL obey the analytics consent setting and the query-string rule of the analytics surface.

#### Scenario: Analytics off
- **WHEN** the fan has turned analytics off in Settings
- **THEN** no reveal-timing event is sent

### Requirement: Ghost placeholder bubbles ignore taps
A ghost placeholder bubble SHALL NOT respond to a tap or to keyboard selection: no follow, no similar-artist request, no sound or haptic feedback. Real artist bubbles shown next to ghost bubbles during a progressive reveal SHALL respond to taps as usual.

#### Scenario: Tap on a ghost
- **WHEN** the fan taps a ghost placeholder bubble during a cold load
- **THEN** nothing is followed, no similar artists are requested, and the ghost stays in place

#### Scenario: Tap on a revealed artist while other bubbles are still ghosts
- **WHEN** the fan taps a revealed artist bubble while other bubbles are still ghosts
- **THEN** the artist is followed and similar artists are requested once the initial load has finished, as for any tap

### Requirement: Cold load meets a time budget
On the reference setup, a cold load of Discovery SHALL draw the first artist name within 6.0 s of the start of the page load for a signed-in fan with followed artists, and within 3.0 s for a guest, each as the median of about 10 loads. The reference setup is desktop Chrome with device emulation at a 375 px viewport, DevTools' "Slow 4G" network throttling and 4x CPU throttling (the Lighthouse mobile profile), and the HTTP cache enabled, on a repeat visit (the app's code already cached).

#### Scenario: Signed-in fan with followed artists
- **WHEN** a signed-in fan who follows artists opens Discovery about 10 times on the reference setup
- **THEN** the median time from the start of the page load to the first artist name is at most 6.0 s
- **AND** the median times to the first bubble and from the first bubble to the first name are recorded

### Requirement: Cold-load times are measured and recorded with each release
The time to the first bubble and from the first bubble to the first name SHALL be measured and recorded with each release of this work, but are not held to a bound: drawing the ghost bubbles sooner lengthens the second without making the fan wait longer. The times, bounded and recorded, are those reported by the cold-load reveal timings (`ghosts_ms`, `first_name_ms`). A first visit, which downloads the app's code, is reported but not held to the bounds of the cold-load time budget.

#### Scenario: Guest
- **WHEN** a guest who follows no artists opens Discovery about 10 times on the reference setup
- **THEN** the median time from the start of the page load to the first artist name is at most 3.0 s
- **AND** the median times to the first bubble and from the first bubble to the first name are recorded

### Requirement: A guest's follows and the ready timetable are reported

While the fan is a guest, each follow that takes effect SHALL send one usage analytics event with the artist and the number of artists the guest now follows; a signed-in fan's follow is reported by the server. When the onboarding progress in the page header is shown as the link to the Timetable (it is hidden while search results are shown), the page SHALL send one usage analytics event with the number of followed artists and of artists with concerts at that moment.

#### Scenario: Guest follows a fifth artist
- **WHEN** a guest who follows 4 artists follows another
- **THEN** one guest-follow event is sent with that artist and a count of 5

#### Scenario: Timetable becomes ready
- **WHEN** an onboarding fan's follows make the header progress ready
- **THEN** one timetable-ready event is sent with the two counts

#### Scenario: Ready while searching
- **WHEN** an onboarding fan's follow from search results makes the header progress ready
- **THEN** no timetable-ready event is sent until the search is closed and the header progress is shown

### Requirement: The timetable-ready event is sent at most once per visit

The page SHALL send the timetable-ready usage analytics event at most once per visit to Discovery.

#### Scenario: Header progress shown again in the same visit
- **WHEN** the timetable-ready event has been sent, and the fan opens and closes search in the same visit to Discovery so that the header progress is shown again as the link to the Timetable
- **THEN** no second timetable-ready event is sent

### Requirement: Following artists on Discovery

The system SHALL provide an engaging, gamified interface for users to discover and follow artists from the catalog's artist listings. A guest's follows are kept on the device and not sent to the server; a signed-in fan's follows are sent to the server.

#### Scenario: Guest user follows artist via bubble tap

- **WHEN** a guest user (in onboarding) taps an artist bubble
- **THEN** the system SHALL trigger the absorption animation
- **AND** the system SHALL keep the follow on the device
- **AND** the system SHALL look up the artist's concerts already in the catalog
- **AND** the system SHALL NOT call any backend RPC for the follow operation itself

#### Scenario: Guest follow default hype level

- **WHEN** a guest follows an artist
- **THEN** the follow is kept on the device at hype level Nearby

### Requirement: A follow looks up the artist's concerts in the catalog

After each follow the system SHALL look up the artist's concerts already in the catalog and count the followed artists that have upcoming concerts; it SHALL NOT start a concert search itself (a first follow starts one on the server, as the story stories/follow-an-artist describes).

#### Scenario: Pre-seeded follows on page reload

- **WHEN** the discovery page loads during onboarding
- **THEN** the system SHALL restore the follows kept on the device into the active follow list
- **AND** the system SHALL look up the catalog's concerts for every restored artist

#### Scenario: Snack notification on concert found

- **WHEN** the lookup for a followed artist finds at least one concert in the catalog
- **THEN** the system SHALL display a snack notification indicating the artist has upcoming events

### Requirement: A follow shows at once and is undone when it fails

A follow SHALL show at once; following an artist that is already followed SHALL change nothing; when a signed-in fan's follow fails, it SHALL be undone, the artist's bubble returns and an error snack is shown, except for a follow that the follow limit or the daily cap of 50 newly followed artists stops. This applies to a follow from a bubble and from a search result alike.

#### Scenario: Following an already-followed artist

- **WHEN** a fan taps an artist they already follow
- **THEN** nothing changes and no request is sent

#### Scenario: Signed-in follow fails

- **WHEN** a signed-in fan follows an artist and the follow fails
- **THEN** the artist is no longer shown as followed and its bubble returns to the field
- **AND** an error snack tells the fan that the follow failed

### Requirement: A follow past the plan's limit opens the follow-limit sheet

When the fan already follows as many artists as their plan allows (a guest: 30), the follow SHALL NOT be made and the follow-limit sheet SHALL open for the tapped artist instead; when the server refuses a follow because the fan is at the limit, the follow SHALL be undone, the bubble returns and the same sheet opens, with no error snack. This applies to a follow from a bubble and from a search result alike.

#### Scenario: Signed-in fan at the limit taps a bubble

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps an artist bubble
- **THEN** no follow is made, the bubble stays in the field, and the follow-limit sheet opens

#### Scenario: Server refuses at the limit

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan is at the limit
- **THEN** the artist is no longer shown as followed, its bubble returns, the follow-limit sheet opens, and no error snack is shown

#### Scenario: Guest at 30 taps a bubble

- **WHEN** a guest who follows 30 artists taps an artist bubble
- **THEN** no follow is kept on the device and the follow-limit sheet opens with the Sign Up invitation
- **AND** the sheet stays open until the fan closes it, also when the bubble was tapped on a touch screen

### Requirement: A follow past the daily cap is undone with a snack

When the server refuses a follow because the fan has newly followed 50 artists today, the follow SHALL be undone and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」 This applies to a follow from a bubble and from a search result alike.

#### Scenario: Daily cap reached

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan has newly followed 50 artists today
- **THEN** the follow is undone and a snack says 今日フォローできるのは50組までです。明日またお試しください。

### Requirement: The onboarding progress links to the Timetable without forcing navigation

While the fan is onboarding, the onboarding progress in the page header SHALL show how close the timetable is to ready and SHALL turn into a link to the Timetable when ready. Navigation to the Timetable is never forced. While the onboarding progress is below 100%, the Timetable tab of the bottom navigation keeps the fan on Discovery (story complete-onboarding, "Onboarding is one latched state"); from 100% on, the fan opens the Timetable at their own pace.

#### Scenario: Ready timetable is offered without a spotlight

- **WHEN** an onboarding fan's follows reach the ready value of the onboarding progress
- **THEN** the header progress becomes the 「完成しました！」 link
- **AND** no guide is shown on the bottom navigation
- **AND** the fan MAY open the Timetable from the Timetable tab whenever they choose

### Requirement: Swap tile switches between the Artists view and the Concerts view

Discovery SHALL show a swap tile beside the orb to a signed-in fan, and no swap tile to a guest. A tap SHALL switch the view. The tile SHALL show no text label. Its accessible name SHALL name the view a tap leads to: 「ライブ」 on the artist bubbles and 「アーティスト」 on the Concerts view (English: "Concerts" and "Artists").

#### Scenario: A guest sees no swap tile
- **WHEN** a guest opens Discovery
- **THEN** no swap tile is shown and the bubble field has the same size it has for a signed-in fan

#### Scenario: Switching back to the artist bubbles
- **WHEN** the fan taps the swap tile on the Concerts view
- **THEN** Discovery shows the artist bubbles and the search bar again
- **AND** the tile shows the bubbles large and the ticket as the corner badge, and its accessible name is 「ライブ」

#### Scenario: Search mode
- **WHEN** the fan types in the search bar
- **THEN** the swap tile is hidden, and returns when search mode ends

#### Scenario: The action menu is open
- **WHEN** the action menu action arc is open on Discovery
- **THEN** a tap on the swap tile only closes the arc, as for any page content under the arc's scrim

### Requirement: The swap tile never covers the bubble field

The swap tile SHALL sit inside the band below the floor that bubbles never cross, so that no bubble and no part of the orb is ever drawn under the tile and the bubble field keeps the same size it has without the tile.

#### Scenario: The tile never covers the bubble field
- **WHEN** Discovery shows the artist bubbles on a 375 px wide screen for a fan whose orb has reached its largest size
- **THEN** no bubble and no part of the orb is drawn under the swap tile
- **AND** the bubble field has the same height as it would without the tile

#### Scenario: A snack bar is open
- **WHEN** a snack bar opens on Discovery, for example after a follow that finds concerts
- **THEN** the snack bar sits above the swap tile, as "Snack bars sit above the bottom navigation and any floating control" states, and the tile does not move
- **AND** the tile stays tappable

### Requirement: The swap tile sits on the dominant-hand side of the orb

The swap tile SHALL sit on the dominant-hand side of the orb, just outside the largest size the orb can grow to: on a 375 px wide screen, right-handed, its centre is between 260 px and 300 px from the left edge. In left-handed mode (the action menu's handedness setting) it SHALL be mirrored to the left of the orb.

#### Scenario: Left-handed mode
- **WHEN** the fan has turned on left-handed mode
- **THEN** the swap tile sits to the left of the orb, mirrored

### Requirement: The swap tile's icon draws the view on screen large and the other as a badge

The swap tile's icon SHALL draw two arrows in a loop, one magenta and one cyan. The glyph of the view on screen SHALL be drawn large over the arrows, and the glyph of the other view SHALL be drawn as a small badge in the tile's bottom corner: the artist bubbles are three bubbles (purple, teal and gold) with small sparkles, and the Concerts view is a ticket marked LIVE with a white location pin.

#### Scenario: Switching to the Concerts view
- **WHEN** the fan taps the swap tile on the artist bubbles
- **THEN** Discovery shows the Concerts view: the stage header directly under the page header, and the concert list
- **AND** the tile shows the ticket glyph large and the bubbles as the corner badge, and its accessible name is 「アーティスト」

### Requirement: Switching views animates the swap tile and turns the view over

When a tap on the swap tile switches the view, the tile's arrows SHALL make a half turn, always in the same direction, while the two glyphs trade places and sizes with a spring motion, and the view SHALL turn over like a card (the old view turns edge-on, then the new one turns in); the whole motion SHALL end within 700 ms. With a reduced-motion preference the view and the icon SHALL change through a fade of at most 100 ms, without movement.

#### Scenario: Reduced motion
- **WHEN** a fan with a reduced-motion preference taps the swap tile
- **THEN** the view and the icon change through a fade of at most 100 ms, and neither the tile's arrows nor the view turns

### Requirement: Discovery's view is addressable and remembered

Discovery SHALL open on the Concerts view when its address carries `view=concerts` and the fan is signed in, at any onboarding state. Without `view=concerts` in the address, Discovery SHALL open on the view a signed-in fan used last on the same device, except while the fan is onboarding, when it SHALL open on the artist bubbles. When the device cannot keep that choice, Discovery SHALL open on the artist bubbles.

#### Scenario: Link to the Concerts view
- **WHEN** the fan opens `/discovery?view=concerts`
- **THEN** Discovery shows the Concerts view

#### Scenario: The last view is remembered
- **WHEN** a fan whose onboarding is complete leaves Discovery on the Concerts view and later opens Discovery from the bottom navigation
- **THEN** Discovery shows the Concerts view

#### Scenario: Onboarding opens on the artist bubbles
- **WHEN** a signed-in fan in onboarding who last used the Concerts view opens Discovery from the bottom navigation
- **THEN** Discovery shows the artist bubbles

#### Scenario: The device keeps nothing
- **WHEN** the device's storage is unavailable and the fan opens `/discovery`
- **THEN** Discovery shows the artist bubbles

### Requirement: A guest always gets the artist bubbles

A guest SHALL always get the artist bubbles, whatever the address carries, and the address SHALL then read `/discovery`.

#### Scenario: A guest follows a link to the Concerts view
- **WHEN** a guest opens `/discovery?view=concerts`
- **THEN** Discovery shows the artist bubbles and the address becomes `/discovery`

### Requirement: Switching views rewrites the address without a history entry

Switching views SHALL rewrite the address (`/discovery?view=concerts` or `/discovery`) without adding a history entry.

#### Scenario: Switching rewrites the address
- **WHEN** the fan switches from the artist bubbles to the Concerts view
- **THEN** the address becomes `/discovery?view=concerts`
- **AND** going back leaves Discovery as it would have without the switch

### Requirement: Concerts view uses ListByLocation

The Concerts view on Discovery SHALL call `ConcertService.ListByLocation` and keep its result for the visit, so switching away from it and back does not fetch it again.

#### Scenario: Concerts view result cached independently

- **WHEN** the user switches to the Concerts view and `ListByLocation` returns a result
- **THEN** the result SHALL be kept for the visit
- **AND** switching to the artist bubbles and back to the Concerts view SHALL reuse the kept result when the area and date range have not changed

#### Scenario: Cache invalidated on filter change

- **WHEN** the user changes the area or date preset in the Concerts view
- **THEN** the Concerts view cache SHALL be invalidated
- **AND** `ListByLocation` SHALL be called again with the new parameters

#### Scenario: The bubble field is kept while the Concerts view is shown

- **WHEN** the fan switches from the artist bubbles to the Concerts view and back
- **THEN** the bubble field SHALL show the same artists it showed before the switch
- **AND** no follow made before the switch SHALL be lost

### Requirement: Concerts view list

The Concerts view SHALL display concerts returned by `ConcertService.ListByLocation` using the same concert timetable as the timetable, with HOME and NEARBY lanes only. The list SHALL build only a window of dates around where the fan is looking and keep every group aligned with the stage header, as the timetable requirement "The timetable renders a window of dates around the fan" states for the timetable.

#### Scenario: HOME and NEARBY lanes rendered

- **WHEN** `ListByLocation` returns proximity groups
- **THEN** the concert timetable SHALL render HOME-tier concerts in the HOME lane and NEARBY-tier concerts in the NEARBY lane
- **AND** AWAY-tier concerts SHALL NOT be displayed

#### Scenario: Venue name shown for all lanes

- **WHEN** a concert card is rendered in the Concerts view's list
- **THEN** the venue name (listed or resolved) SHALL be shown regardless of the lane (HOME or NEARBY)
- **AND** this differs from the timetable, whose HOME-lane cards leave the venue out

#### Scenario: Empty state

- **WHEN** `ListByLocation` returns an empty group list
- **THEN** Discovery SHALL display an empty-state message explaining that no concerts were found for the selected area and date range
- **AND** the empty state SHALL suggest a longer period or another area, while the filter stays one tap away in the launcher

### Requirement: A card in the Concerts view opens its concert as on the timetable

Tapping a card in the Concerts view SHALL open the concert the same way as on the timetable: a first-party concert opens its Concert page, a discovered concert opens the concert sheet.

#### Scenario: First-party concert opens its concert page

- **WHEN** the fan taps the card of a concert whose Series belongs to an Organizer in the Concerts view's list
- **THEN** the app SHALL navigate to `/concerts/<id>` and SHALL NOT open the detail sheet

#### Scenario: Closing the detail sheet returns to the list

- **WHEN** the fan opens a discovered concert from the Concerts view's list and closes the detail sheet
- **THEN** Discovery SHALL still show the Concerts view with the same area, date range and scroll position

### Requirement: Concerts view cards show the timetable's matched state and journey badge

A card in the Concerts view SHALL show the matched or unmatched treatment and the journey badge by the same rules as the timetable: an artist the fan follows is matched by its hype level and the concert's lane, an artist the fan does not follow is never matched, and a concert the fan has a journey for shows its journey badge. A change of the fan's journey or hype level SHALL show on the cards without reloading the view.

#### Scenario: Followed artist matched by hype and lane

- **GIVEN** the fan follows an artist at hype level Home
- **WHEN** that artist's concerts appear in the HOME lane and the NEARBY lane of the Concerts view
- **THEN** the HOME lane card SHALL render as matched
- **AND** the NEARBY lane card SHALL render as unmatched

#### Scenario: Artist the fan does not follow is never matched

- **WHEN** a concert of an artist the fan does not follow appears in either lane
- **THEN** its card SHALL render as unmatched

#### Scenario: Guest with no follows

- **WHEN** a guest who follows no artist follows a link to the Concerts view
- **THEN** Discovery shows the artist bubbles and no concert card is rendered

#### Scenario: Fan with no follows

- **WHEN** a signed-in fan who follows no artist opens the Concerts view
- **THEN** every card SHALL render as unmatched

#### Scenario: Journey badge shown

- **GIVEN** the fan has a journey of status Tracking for a concert
- **WHEN** that concert appears in the Concerts view, including on a first visit straight to `/discovery?view=concerts`
- **THEN** its card SHALL show the same journey badge as on the timetable

#### Scenario: Journey or hype changed in the detail sheet

- **WHEN** the fan opens a discovered concert from the Concerts view, sets a journey in the detail sheet and closes it
- **THEN** the card SHALL show the new journey badge without reloading the view
- **WHEN** the fan changes a followed artist's hype level elsewhere and returns to the Concerts view
- **THEN** that artist's cards SHALL show the matched state for the new level

### Requirement: Natural Japanese Copy for the Concerts view

All user-facing Japanese strings on the Concerts view surface SHALL read as natural, native Japanese; machine-translated or awkward phrasing SHALL be corrected. Japanese and English i18n keys SHALL remain at parity.

#### Scenario: Concerts view strings are natural Japanese

- **WHEN** the swap tile's accessible names, area prompt, empty-state text, date-preset labels, and range hint are displayed in Japanese
- **THEN** each SHALL be phrased in natural Japanese
- **AND** every `discoveryConcerts.*` key present in the Japanese bundle SHALL also exist in the English bundle (and vice versa)

### Requirement: Concerts view's dates are shown in the Japanese locale

Every user-facing date and date-range in the Concerts view's filter SHALL be formatted for the Japanese locale via `Intl.DateTimeFormat('ja-JP')`; the browser's native `MM/DD/YYYY` input rendering SHALL NOT be the primary display of the selected range.

#### Scenario: Period row shows a localized range

- **WHEN** a custom range from 2026-08-12 to 2026-08-20 is applied
- **THEN** the period row of the filter sheet SHALL display the localized range `8/12〜8/20`

#### Scenario: Single-day range

- **WHEN** the applied range has `from` equal to `to`
- **THEN** the period row of the filter sheet SHALL display that single localized date (e.g. `8/10`) rather than a `〜`-joined pair

#### Scenario: Preset shows its name

- **WHEN** a quick preset (今週末 / 7日以内 / 30日以内) is applied
- **THEN** the period row of the filter sheet SHALL display that preset's name rather than a raw date range

### Requirement: The Concerts view's period is chosen in a date-range sheet and its preset is kept

The Concerts view SHALL expose its date filter as the period row of the Concerts view's filter sheet (see "Concerts view's filters open from the action launcher"); a tap on the row SHALL open one date-range bottom sheet. The last quick preset the fan applied SHALL be kept on the device and applied on the fan's next visit to the Concerts view; a custom range SHALL NOT be kept, and a visit after one starts from 7日以内.

#### Scenario: Period row opens the range sheet in one tap

- **WHEN** the user taps the period row of the filter sheet
- **THEN** a date-range bottom sheet SHALL open containing both the quick presets and editable start/end date fields

#### Scenario: A preset is kept for the next visit

- **WHEN** the fan applies 今週末, leaves Discovery, reloads the app and opens the Concerts view again
- **THEN** the view SHALL load 今週末's range, computed from the new day's date

#### Scenario: A custom range is not kept

- **WHEN** the fan applies a custom range from 2026-08-12 to 2026-08-20 and opens the Concerts view again on a later visit
- **THEN** the view SHALL load 7日以内

### Requirement: The date-range sheet offers three quick presets and an editable custom range

The date-range sheet of the Concerts view SHALL offer three quick presets (今週末, 7日以内, 30日以内) and a directly-editable custom range (start/end date fields), so a custom range is adjusted without any intermediate menu or drill-down. There is no standalone "カスタム" preset chip; custom selection is simply editing the date fields.

#### Scenario: Available quick presets

- **WHEN** the date-range sheet is displayed
- **THEN** it SHALL offer exactly three quick presets: 今週末, 7日以内, 30日以内
- **AND** it SHALL provide directly-editable start (開始) and end (終了) date fields for a custom range

#### Scenario: 今週末 preset date range

- **WHEN** the user selects 今週末
- **AND** today is Monday through Friday
- **THEN** `from` SHALL be set to the next Saturday and `to` to the next Sunday

#### Scenario: 今週末 when today is Saturday or Sunday

- **WHEN** the user selects 今週末
- **AND** today is Saturday
- **THEN** `from` SHALL be today and `to` SHALL be the next day (Sunday)
- **WHEN** the user selects 今週末
- **AND** today is Sunday
- **THEN** `from` and `to` SHALL both be today

#### Scenario: 7日以内 preset date range

- **WHEN** the user selects 7日以内
- **THEN** `from` SHALL be today and `to` SHALL be today + 6 days (inclusive 7-day window)

#### Scenario: 30日以内 preset date range

- **WHEN** the user selects 30日以内
- **THEN** `from` SHALL be today and `to` SHALL be today + 29 days (inclusive 30-day window)

#### Scenario: Quick preset applies and closes in one tap

- **WHEN** the user taps a quick preset in the sheet
- **THEN** the corresponding range SHALL be applied and the sheet SHALL close without a further confirmation tap

#### Scenario: Custom range is edited then applied

- **WHEN** the user edits the start and/or end date fields in the sheet
- **THEN** the sheet SHALL remain open for adjustment
- **AND** an apply action SHALL confirm the edited range and close the sheet

#### Scenario: Custom range validation

- **WHEN** the user edits the custom date fields
- **THEN** the UI SHALL prevent `to` from being earlier than `from`
- **AND** the UI SHALL prevent the inclusive range from exceeding 30 days
- **AND** an inline hint SHALL communicate an invalid range and block applying it

### Requirement: The kept preset is cleared at sign-in, sign-up and sign-out

The Concerts view's kept date preset SHALL be cleared at sign-in, sign-up and sign-out, with the area override. Without a kept preset the view SHALL start from 7日以内.

#### Scenario: The device keeps nothing

- **WHEN** the device's storage is unavailable and the fan opens the Concerts view
- **THEN** the view SHALL load 7日以内

### Requirement: The Concerts view's area is chosen in the filter sheet and kept on the device

The Concerts view SHALL present the current reference area as the area row of the Concerts view's filter sheet, and allow the user to override it by opening the shared `home-area-selector` from that row. The override SHALL be kept on the device, never on the user's account, and SHALL be used on the fan's next visit to the Concerts view.

#### Scenario: Area override via HomeAreaSelector

- **WHEN** the user taps the area row
- **THEN** the `home-area-selector` component SHALL open
- **AND** on selection, the view SHALL use the chosen area's code
- **AND** `ListByLocation` SHALL be called with that code as its area, and with no coordinates
- **AND** the new area SHALL NOT be saved to the user's account

#### Scenario: Area override is kept on the device

- **WHEN** the user chooses 大阪府 while their home area is 東京都, then reloads the app and opens the Concerts view
- **THEN** the area row SHALL display 大阪府 and the concerts SHALL be those near 大阪府
- **AND** the user's home area SHALL still be 東京都

#### Scenario: Area override for unauthenticated user

- **WHEN** an unauthenticated user follows a link to the Concerts view
- **THEN** Discovery shows the artist bubbles, no area selector opens and no area override is stored on the device

#### Scenario: Signed-in fan without a home area

- **WHEN** a signed-in fan whose account has no home area opens the Concerts view
- **AND** no override is stored on the device
- **THEN** the view SHALL open the `home-area-selector` as its area selector before listing any concert
- **AND** until an area is chosen, the area row of the filter sheet SHALL prompt the fan to choose one
- **AND** the chosen area SHALL be kept on the device as the override, not as the fan's home area

### Requirement: The Concerts view lists concerts by the code of the area in use

The Concerts view SHALL call `ConcertService.ListByLocation` with the code of the area in use, the override when one is kept and the fan's home area otherwise, and SHALL send no coordinates: the server finds the area's reference point, so the view keeps no table of area centres.

#### Scenario: Default area is user home

- **WHEN** the Concerts view opens for an authenticated user who has set a home area and the device keeps no override
- **THEN** the area row SHALL display the user's home area name (prefecture display name)
- **AND** `ListByLocation` SHALL be called with the home area's code (`JP-13` for 東京都) as its area, and with no coordinates

### Requirement: The area override is cleared by choosing the home area and at sign-in or out

Choosing the fan's own home area SHALL clear the Concerts view's area override, so the view follows the home area again when it changes. Signing in, signing up and signing out SHALL clear the override and the kept date preset, so no one inherits another person's filter on a shared device.

#### Scenario: Choosing the home area clears the override

- **WHEN** the user has an override of 大阪府, chooses 東京都 (their home area) and later changes their home area to 神奈川県
- **THEN** the Concerts view SHALL use 神奈川県

#### Scenario: Signing in, signing up or signing out clears the kept filter

- **WHEN** a fan who chose 大阪府 and 今週末 signs out and another fan whose home area is 東京都 signs in on the same device
- **THEN** the Concerts view SHALL use 東京都 and 7日以内, and the filter item SHALL be in its default state
- **WHEN** a fan who chose 大阪府 signs out and another fan signs in on the same device
- **THEN** the Concerts view SHALL use the second fan's home area

### Requirement: Concerts view's filters open from the action launcher

The action menu SHALL offer a filter item while the Concerts view is shown (see the action menu Menu's per-route actions), labelled 「エリアと期間を変える」 (EN "Change area and dates"); the Timetable's filter item keeps its own label. The filter item SHALL open the Concerts view's filter sheet, which holds two rows, the area and the period, each showing its current value and opening its own selector.

#### Scenario: Filter item opens the filter sheet

- **WHEN** the fan opens the launcher on the Concerts view and taps 「エリアと期間を変える」
- **THEN** the filter sheet SHALL open with an area row showing the current area and a period row showing the current period

#### Scenario: A row opens its selector

- **WHEN** the fan taps the area row of the filter sheet
- **THEN** the filter sheet SHALL close and the `home-area-selector` SHALL open, so two sheets are never open at once
- **WHEN** the fan taps the period row of the filter sheet
- **THEN** the filter sheet SHALL close and the date-range sheet SHALL open

### Requirement: The Concerts view's filters take no height from the timetable

The Concerts view SHALL show no filter control above the timetable: the stage header SHALL sit directly under the page header, as on the timetable. Changing a filter SHALL never change the timetable's height.

#### Scenario: Stage header under the page header

- **WHEN** the Concerts view is shown on a 375 px wide screen
- **THEN** the top edge of the stage header SHALL touch the bottom edge of the page header, with no row between them

#### Scenario: Timetable height is unaffected by filter interaction

- **WHEN** the fan opens the filter sheet, opens either selector, or changes any filter
- **THEN** the height of the concert timetable SHALL NOT change as a result

### Requirement: The filter item shows when a filter differs from its default

The Concerts view's filter item SHALL show its active state while the area differs from the fan's home area or the period differs from 7日以内.

#### Scenario: Filter item shows its active state

- **WHEN** the area is the fan's home area and the period is 7日以内
- **THEN** the filter item SHALL be in its default state
- **WHEN** the fan applies 今週末, or chooses an area other than their home area
- **THEN** the filter item SHALL be in its active state

### Requirement: Discovery frame timings are reported
On each visit to Discovery, the fan app SHALL send one usage analytics event about the frames of the artist bubbles when the visit ends: the fan leaves Discovery, switches to the Concerts view, or hides the page. A visit with fewer than 30 measured frames SHALL NOT send the event. The event SHALL obey the analytics consent setting and the query-string rule of the analytics surface.

#### Scenario: One event per visit
- **WHEN** the fan hides the page, comes back, and later leaves Discovery
- **THEN** exactly one frame-timing event is sent for that visit, when the page was hidden

#### Scenario: Visit too short to measure
- **WHEN** the fan leaves Discovery before 30 frames of the bubble field were measured
- **THEN** no frame-timing event is sent for that visit

#### Scenario: Analytics off
- **WHEN** the fan has turned analytics off in Settings
- **THEN** no frame-timing event is sent

### Requirement: The frame-timing event carries the frame and bubble figures of the visit
The frame-timing event of a visit to Discovery SHALL carry, over the frames in which the bubble field was shown and running: the number of frames measured, the median and 95th-percentile frame interval in milliseconds, the longest frame in milliseconds, the number of frames longer than 50 ms, and the number of bubbles shown when the visit ended. It SHALL also state whether bubble names were prepared off the main thread on this device.

#### Scenario: Fan leaves Discovery after browsing bubbles
- **WHEN** the fan, with analytics on, watches and taps the bubbles for 10 s and then opens another tab of the app
- **THEN** one frame-timing event is sent with the frame count, the median and 95th-percentile intervals, the longest frame, the count of frames over 50 ms, the bubble count, and whether names were prepared off the main thread

### Requirement: Paused time does not count in the frame timings
Time while the bubble field is paused (search mode, the Concerts view, a hidden page) SHALL NOT count in the frame-timing event.

#### Scenario: Paused time is left out
- **WHEN** the fan opens search mode for 20 s during a visit and then leaves Discovery
- **THEN** the event counts only the frames drawn while search mode was off

### Requirement: The bubble field's guide moment

While the artist bubbles are shown to a fan who follows no artist (on the device for a guest, on the account for a signed-in fan), Discovery SHALL show a guide moment once the first artist name has appeared in the bubble field: its target is the bubble field, so that the rest of the screen is dimmed and the field keeps the border and glow, without singling out any bubble and without lighting the orb, with the line 「気になるアーティストをタップしてフォローしよう！」 (EN "Tap an artist you like to follow!").

#### Scenario: A new guest opens Discovery
- **WHEN** a guest who follows no artist opens Discovery and the first artist name appears
- **THEN** the screen is dimmed except the bubble field, and 「気になるアーティストをタップしてフォローしよう！」 is shown on the tutorial screen

### Requirement: The first follow ends the bubble field's guide moment

The fan's first follow, from a bubble or from a search result, SHALL end the bubble field's guide moment and count as using it. The bubble field's guide moment SHALL NOT appear over bubbles that show no name yet, and SHALL NOT appear to a fan who follows at least one artist.

#### Scenario: Follow from search
- **WHEN** that guest follows an artist from a search result
- **THEN** the moment ends and does not appear again on this device

#### Scenario: A fan who already follows
- **WHEN** a signed-in fan who follows 20 artists opens Discovery on a new device
- **THEN** the bubble field's moment does not appear

### Requirement: The swap tile's guide moment

When a signed-in fan whose onboarding is complete and who follows at least one artist opens the artist bubbles and has never switched Discovery's view on this device, Discovery SHALL show a guide moment on the swap tile with the line 「すぐに行けるライブも見てみよう！」 (EN "There are concerts you can go to soon!"). A tap on the swap tile SHALL end it and count as using it.

#### Scenario: First visit after onboarding
- **WHEN** a signed-in fan whose onboarding is complete opens Discovery on the artist bubbles for the first time on this device
- **THEN** the screen is dimmed except the swap tile, and 「すぐに行けるライブも見てみよう！」 is shown on the tutorial screen
- **WHEN** the fan taps the swap tile
- **THEN** Discovery shows the Concerts view and the moment does not appear again on this device

#### Scenario: Fan who switched before
- **WHEN** a signed-in fan who has switched to the Concerts view on this device opens Discovery
- **THEN** the swap tile's moment does not appear

### Requirement: The swap tile's guide moment waits for onboarding and a first follow

The swap tile's guide moment SHALL NOT appear to a guest, to a fan in onboarding, or to a fan who follows no artist; for that fan the bubble field's moment comes first, and the swap tile's guide moment waits until the fan follows an artist.

#### Scenario: Fan who signed up with no follows
- **WHEN** a fan who signed up without following any artist opens Discovery on the artist bubbles
- **THEN** the bubble field's moment appears and the swap tile's moment does not
- **WHEN** the fan follows an artist and later opens Discovery on the artist bubbles again
- **THEN** the swap tile's moment appears

#### Scenario: Fan in onboarding
- **WHEN** a signed-in fan in onboarding opens Discovery
- **THEN** the swap tile's moment does not appear

### Requirement: The Concerts view's guide moment

The first time the Concerts view shows its list, or its empty state, on a device, Discovery SHALL show a guide moment on the action menu button with the line 「遠征するときはココを変更！」 (EN "Going somewhere? Change it here!"). Opening the action menu SHALL end it and count as using it.

#### Scenario: First visit to the Concerts view
- **WHEN** a signed-in fan opens the Concerts view for the first time on this device and its list shows
- **THEN** the screen is dimmed except the action menu button, and 「遠征するときはココを変更！」 is shown on the tutorial screen
- **WHEN** the fan opens the action menu
- **THEN** the moment ends and the menu offers 「エリアと期間を変える」

#### Scenario: Empty list
- **WHEN** a signed-in fan opens the Concerts view for the first time on this device and no concert is found
- **THEN** the moment is shown with the empty state

### Requirement: The search results fade in and out

The search results SHALL fade in when search starts and fade out when it ends, over the `md.sys.spring.effects` duration (200 ms) with the effects spring's curve, instead of appearing and vanishing at once. Under reduced motion they fade over at most 100 ms.

#### Scenario: Starting a search

- **WHEN** the fan starts a search
- **THEN** the results list fades in over 200 ms
- **AND** when the search ends it fades out and is then not rendered

### Requirement: The swap tile stays put while the view turns

While the swap tile switches the Discovery view, the tile SHALL stay where it is, as the control that does the switching, and SHALL NOT turn with the body of the view.

#### Scenario: Switching to the Concerts view

- **WHEN** the fan presses the swap tile and the view turns over
- **THEN** the swap tile is not part of the turning view; it keeps its place and size while the old view turns edge-on and the new one turns in

### Requirement: The search bar is 56 px tall

The search bar SHALL be 56 px tall on every phone, the M3 search bar's height (`md.comp.search-bar.container.height`), with its input's 48 px touch target inside it. It SHALL NOT shrink below its input on a small phone.

#### Scenario: The search bar is 56 px tall

- **WHEN** Discovery is shown on a 320 px wide phone
- **THEN** the search bar is 56 px tall

### Requirement: Search shows its progress and outcome
The search mode, the clear button and the restored Artists view SHALL follow the query as the fan types, without waiting for the search to be sent. While a searchable query is waiting to be sent or is being answered, the screen SHALL show the results it already has, or a loading state when it has none, and SHALL NOT show the no-results message. A search that finds no artist, including one that fails with NotFound, SHALL show the no-results message and no snack.

#### Scenario: Typing before the search is sent
- **WHEN** the fan types the first characters of a query
- **THEN** search mode and the clear button SHALL appear at once
- **AND** the screen SHALL show the loading state, not the no-results message

#### Scenario: Refining a query with results
- **WHEN** results are shown and the fan types more characters
- **THEN** the shown results SHALL stay until the new search is answered

#### Scenario: No artist found
- **WHEN** the search fails with NotFound
- **THEN** the no-results message SHALL be shown
- **AND** no snack SHALL be shown

### Requirement: A failed search clears the results and shows a warning snack
A search that fails other than with NotFound SHALL clear the results, SHALL show neither loading nor the no-results message, and SHALL show a warning snack saying the search did not complete; at most one such snack SHALL be visible or waiting at a time.

#### Scenario: Search times out
- **WHEN** the search fails with DeadlineExceeded
- **THEN** one warning snack saying the search did not complete SHALL be shown
- **AND** neither results, loading nor the no-results message SHALL be shown

#### Scenario: Searches fail one after another
- **WHEN** three searches in a row fail
- **THEN** at most one search-failure snack SHALL be visible or waiting

#### Scenario: Searching again after a failure
- **WHEN** a search has failed and the fan presses Enter on the same query
- **THEN** the query SHALL be sent again

#### Scenario: Input that keeps a failed query
- **WHEN** a search has failed and the fan only adds a space after the query, then 2000 ms pass
- **THEN** no search request SHALL be sent

### Requirement: Following an Ambiguous search result asks which namesake the fan means
When the fan follows a search result whose mbid_status is Ambiguous, Discovery SHALL first read its namesakes with CatalogArtistService.ListByArtist and open a bottom sheet titled 「{name}」は複数います。フォローするアーティストを選んでください。, listing each namesake in the returned order on one row. When exactly one namesake is returned, Discovery SHALL follow its artist without opening the sheet. An Ambiguous search result SHALL show no image.

#### Scenario: One namesake recorded
- **WHEN** the fan follows an Ambiguous search result with exactly one recorded namesake
- **THEN** no sheet opens and the artist ChooseNamesake returns for it is followed

### Requirement: Each namesake row shows its name, description, country and begin year
In the sheet that lists the namesakes of an Ambiguous search result, each namesake's row SHALL show its local_name (its name when it has none) and, on a second line, its description (its disambiguation when it has none), its country in Japanese (日本, 韓国) when known and its begin year as 「{year}〜」 when known, the second line cut with an ellipsis when it does not fit.

#### Scenario: Two namesakes
- **WHEN** the fan follows the search result "Lisa", which is Ambiguous with LiSA (日本の歌手, JP, 1987) and BLACKPINK's Lisa recorded
- **THEN** the sheet lists 「LiSA」 with 「日本の歌手 ・ 日本 ・ 1987〜」 and the second namesake, and nothing is followed yet

### Requirement: Choosing a namesake follows it, and closing or failing follows nothing
Choosing a row in the sheet of namesakes SHALL call ArtistService.ChooseNamesake and follow the artist it returns, with the follow and absorption of a search result; キャンセル or closing the sheet SHALL follow nothing. When reading the namesakes or the choice fails, Discovery SHALL follow nothing and show the snack of a failed follow.

#### Scenario: Namesake chosen
- **WHEN** the fan chooses LiSA in the sheet
- **THEN** ArtistService.ChooseNamesake is called with LiSA's MBID, the returned artist is followed and absorbed as a search result is

#### Scenario: Sheet closed
- **WHEN** the fan taps キャンセル
- **THEN** the sheet closes and nothing is followed

### Requirement: Bubble field deduplication
The system SHALL remove duplicate and already-followed artists from the bubble field. The followed artists SHALL be the fan's current follows at the moment the field is produced or updated.

#### Scenario: Deduplication on initial load (Step 2)
- **WHEN** the bubble field is populated from any source
- **THEN** the system SHALL remove artists that match any already-seen artist by name (case-insensitive), internal ID, or MBID
- **AND** the system SHALL remove artists the fan currently follows
- **AND** the system SHALL cap the field at a maximum of 50 bubbles

#### Scenario: Deduplication after tap refill (Step 5)
- **WHEN** similar artists are added to the field after a tap
- **THEN** the system SHALL apply the same deduplication rules as Step 2, against the fan's current follows
- **AND** already-seen artists from prior fetches SHALL be excluded

### Requirement: Discovery debounces search and discards stale responses
The Discovery screen SHALL send an artist search 2000 ms after the fan's last input in the search bar, or at once when the fan presses Enter (the keyboard's search key) there. An Enter that confirms an input method conversion SHALL NOT send a search.

When the query changes, the fan clears it or the fan leaves Discovery, the screen SHALL cancel the search being answered, and nothing that search returns or fails with SHALL change the screen.

#### Scenario: Search is debounced
- **WHEN** the search query changes
- **THEN** no search request SHALL be sent until 2000 ms after the last change
- **AND** exactly one request SHALL be sent then

#### Scenario: Enter searches at once
- **WHEN** the fan presses Enter in the search bar 500 ms after typing a query
- **THEN** one search request SHALL be sent at once
- **AND** no second request SHALL be sent when 2000 ms have passed since the last input

#### Scenario: Enter that confirms a conversion
- **WHEN** the fan presses Enter to confirm a Japanese conversion in the search bar
- **THEN** no search request SHALL be sent at that moment

#### Scenario: Stale search response is discarded
- **WHEN** the search query changes again before a previous search responds
- **THEN** the previous search SHALL be cancelled
- **AND** its response SHALL be discarded

#### Scenario: Stale search fails after the newer one answered
- **WHEN** a newer search has shown its results and an earlier search then fails
- **THEN** the shown results SHALL stay
- **AND** no search-failure snack SHALL be shown

#### Scenario: Cleared or left while a search is outstanding
- **WHEN** the fan clears the query or leaves Discovery while a search is waiting to be sent or is being answered
- **THEN** no results and no search-failure snack SHALL appear for it

#### Scenario: Clear search restores Artists view
- **WHEN** the fan clears the search
- **THEN** the search query SHALL be emptied and the bubble canvas SHALL resume

### Requirement: Discovery does not search an empty query or a single letter or digit
The Discovery screen SHALL search the query with leading and trailing white space removed, and SHALL NOT search an empty query or a query that is a single half-width Latin letter or digit; for such a single letter or digit it SHALL show neither results, nor loading, nor the no-results message.

#### Scenario: Single letter or digit
- **WHEN** the query is `a` or `7` and 2000 ms pass or the fan presses Enter
- **THEN** no search request SHALL be sent
- **AND** neither results, loading nor the no-results message SHALL be shown

#### Scenario: Single non-Latin character
- **WHEN** the query is `嵐` and 2000 ms pass
- **THEN** a search request for `嵐` SHALL be sent

### Requirement: One query is sent again only after a failure and on Enter
One query SHALL NOT be sent again while it is being answered or after it has been answered, until the query changes. A query whose search failed SHALL be sent again only when the fan presses Enter, until the query changes.

#### Scenario: Enter on an answered query
- **WHEN** the fan presses Enter on a query that has already been answered
- **THEN** no search request SHALL be sent

### Requirement: Artists view on the Discovery tab
The system SHALL provide the onboarding Artists view as a reusable discovery experience on the Discovery tab, with a simplified grid layout. After following an artist, the Discovery page SHALL call `ConcertService.ListByArtist` to check for existing concerts and update the onboarding progress. The page SHALL NOT call `SearchNewConcerts` directly.

#### Scenario: Default Artists view display
- **WHEN** the Discovery tab is opened
- **THEN** the system SHALL display the physics-based artist Artists view (same as onboarding)
- **AND** the Discovery Orb SHALL be displayed at the bottom
- **AND** tapping a bubble SHALL trigger the absorption animation and follow the artist (kept on the device for a guest, sent to the server for a signed-in fan)
- **AND** the page SHALL be laid out as the search bar and the bubble area filling the rest, with the onboarding progress in the page header while onboarding, with no genre filter

#### Scenario: Already-followed artists
- **WHEN** the bubble field is shown
- **THEN** no bubble SHALL represent an artist the fan already follows, as "Bubble field deduplication" states
- **AND** a bubble SHALL leave the field as soon as its artist is followed

#### Scenario: Concert check after follow uses List RPC
- **WHEN** a user follows an artist from the Discovery page (bubble tap or search follow)
- **THEN** the page SHALL call `ConcertService.ListByArtist(artistId)` to check for existing upcoming concerts
- **AND** SHALL NOT call `SearchNewConcerts`
- **AND** if concerts exist, the page SHALL show a snack notification and count the artist as having a found concert for the onboarding progress

#### Scenario: Concert check at page load uses List RPC
- **WHEN** the Discovery page loads during onboarding and there are pre-seeded guest follows
- **THEN** the page SHALL call `ConcertService.ListByArtist(artistId)` for each followed artist
- **AND** SHALL NOT call `SearchNewConcerts`
- **AND** each artist that has stored concerts SHALL count as having a found concert for the onboarding progress

### Requirement: Reset control in the search bar
The Discovery tab SHALL provide a Reset control that returns the bubble field to the top artists for the fan's country (see "Bubble field reset restores global top artists"), independent of the user's followed artists. The control SHALL be an icon-only (refresh/reset) button in the trailing slot of the search bar, where it gives its place to the Clear control while the fan types a query (see "The search bar's trailing slot"). The control SHALL expose an accessible label.

#### Scenario: Reset restores global Top 50
- **WHEN** the user activates the Reset control
- **THEN** the system SHALL replace the entire bubble pool with the top artists fetched via `ArtistService.ListTop(country, '', 50)`
- **AND** SHALL NOT use the follow-seeded similar-artist path
- **AND** the followed artists SHALL be excluded from the displayed bubbles

#### Scenario: Reset control sits in the search bar
- **WHEN** Discovery is shown with an empty query
- **THEN** the Reset control SHALL be shown in the trailing slot of the search bar, with no badge, and no other control SHALL be shown in that slot

#### Scenario: Reset control is accessible
- **WHEN** assistive technology inspects the Reset control
- **THEN** the control SHALL expose a descriptive accessible label
- **AND** SHALL be operable as a button

### Requirement: The search bar's trailing slot

The Discovery search bar SHALL hold one control in its trailing slot at a time: the Clear control while the query is not empty, and the Reset control otherwise. Focusing the search bar SHALL open nothing under it. Pressing Enter in the search bar, and the 2000 ms wait before a search is sent, are unchanged.

#### Scenario: At rest

- **WHEN** Discovery is opened
- **THEN** the search bar's trailing slot shows the Reset control, and the bubble area starts directly under the search bar

#### Scenario: Focus opens nothing

- **WHEN** the fan focuses the search bar while its query is empty
- **THEN** nothing opens under the search bar and the bubble field is not rebuilt

#### Scenario: Typing swaps Reset for Clear

- **WHEN** the fan types the first character of a query
- **THEN** the Clear control takes the trailing slot in place of Reset, and search mode begins

#### Scenario: Clearing restores Reset

- **WHEN** the fan clears the query
- **THEN** the Reset control takes the trailing slot again

### Requirement: Onboarding progress in the page header
While the fan is onboarding, the Discovery screen SHALL show, at the trailing end of the page header, how close the fan's timetable is to ready, so that it takes no height from the bubble field. This onboarding progress SHALL be shown only on Discovery's artist bubbles: hidden in search mode and on the Concerts view, and not shown once onboarding is complete. When the notification bell also shows in the header, the progress SHALL sit before the bell.

#### Scenario: The progress takes no height from the bubble field
- **WHEN** the header progress is shown on a 375 px wide screen
- **THEN** the bubble field starts directly under the search bar, and the page header keeps the height it has without the progress
- **AND** the page title, the progress and the 「完成しました！」 link are each shown in full on one line

#### Scenario: Search mode hides the progress
- **WHEN** the fan types in the search bar
- **THEN** the header progress is hidden, and returns when search mode ends

#### Scenario: Onboarding complete
- **WHEN** a fan whose onboarding is complete opens Discovery
- **THEN** no onboarding progress is shown in the page header

### Requirement: The progress value counts follows with and without a found concert
The value of the onboarding progress in the page header SHALL be (followed artists without a found concert) / 5 + (followed artists with a found concert) / 3, capped at 1, where a concert is found for an artist when the catalog lookup after its follow returns at least one concert. A concert is found only when it is on or after today's date in Japan; a lookup that returns only past concerts finds none.

#### Scenario: Follow without a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns no concert
- **THEN** the header progress shows 20 percent

#### Scenario: Every follow advances the progress
- **WHEN** an onboarding fan follows 2 artists with found concerts and then 1 artist without a found concert
- **THEN** the header progress moves from 67 percent to 87 percent

#### Scenario: Only past concerts
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns 4 concerts, all before today
- **THEN** the header progress shows 20 percent, and no snack says that concerts were found

### Requirement: Below 1 the progress is shown as a filling ring
Below 1 the onboarding progress in the page header SHALL show a ring filled to the value in the same gradient the onboarding progress bar used, the text 「完成まで」 and the value in percent; the ring SHALL move to a new value with a short animation (none with a reduced-motion preference).

#### Scenario: Follow with a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns 2 concerts
- **THEN** the header progress first shows 20 percent after the follow, and 33 percent once the lookup returns

### Requirement: At 1 the progress becomes a link to the Timetable
At a value of 1 the onboarding progress in the page header SHALL become a link labelled 「完成しました！」 that opens the Timetable, with an icon of the finished timetable that invites the tap in place of an arrow; its accessible name also says where it leads (「タイムテーブルを見る」).

#### Scenario: Ready by follows alone
- **WHEN** an onboarding fan follows 5 artists and no lookup finds a concert
- **THEN** the header progress becomes the 「完成しました！」 link

#### Scenario: Ready by found concerts
- **WHEN** an onboarding fan follows 3 artists and each lookup finds at least one concert
- **THEN** the header progress becomes the 「完成しました！」 link

#### Scenario: Button opens the Timetable
- **WHEN** the fan taps the 「完成しました！」 link
- **THEN** the Timetable opens

#### Scenario: Already ready when Discovery opens
- **WHEN** an onboarding guest whose stored follows already reach a value of 1 opens Discovery
- **THEN** the link is shown as soon as the follows and their lookups are restored, without a further follow

### Requirement: For the tier list onboarding story the link leads to the Tier view
For a fan whose onboarding story is the tier list (stories/recommend-liverty-music-to-a-friend "A friend from a tier list makes one first"), the link that the onboarding progress in the page header becomes at 1 SHALL, instead of 「完成しました！」, be labelled 「次へ」, open My Artists on the Tier view, carry the Tier view's glyph in place of the timetable icon, and its accessible name also says where it leads (「Tier 表を作る」).

#### Scenario: A friend from a tier list
- **WHEN** an onboarding guest who arrived from a shared tier list reaches a value of 1
- **THEN** the header progress becomes the 「次へ」 link, and tapping it opens My Artists on the Tier view

### Requirement: The progress is exposed to assistive technology as a progress value
The onboarding progress in the page header SHALL expose its value to assistive technology as a progress value from 0 to 100 percent, labelled 「タイムテーブル完成まで」.

#### Scenario: Screen reader
- **WHEN** assistive technology reads the header progress at 40 percent
- **THEN** it announces the label 「タイムテーブル完成まで」 and a progress value of 40 percent

### Requirement: The bubble field's size sets how many bubbles it shows

The number of bubbles the field shows at once SHALL be 75 % of the field's area above its floor divided by 4,480 px² (the mean area of a bubble), rounded down, and at least 15 and at most 50. It SHALL be worked out from the field's measured size, at every screen width alike, and again whenever the field changes size; a follow, the orb's growth and the arrival of artists SHALL NOT change it. Every bubble SHALL keep its size whatever the count.

#### Scenario: A tall phone shows about 30 bubbles
- **WHEN** a guest opens Discovery and the bubble field is 412 px wide and 578 px tall (a Pixel-class phone in a browser)
- **THEN** the field shows 30 bubbles
- **AND** no bubble is drawn on top of another at rest

#### Scenario: A short narrow phone shows fewer bubbles
- **WHEN** a guest opens Discovery and the bubble field is 375 px wide and 381 px tall
- **THEN** the field shows 17 bubbles

#### Scenario: A very small field shows 15 bubbles
- **WHEN** the bubble field is 375 px wide and 330 px tall, where the area alone would hold 14
- **THEN** the field shows 15 bubbles

#### Scenario: A large screen is capped at 50
- **WHEN** the bubble field is 412 px wide and 1,011 px tall, where the area would hold 56
- **THEN** the field shows 50 bubbles

#### Scenario: Follows do not change the count
- **WHEN** a fan follows 5 artists from the bubbles in one visit and the orb grows to its largest size
- **THEN** the number of bubbles the field shows stays the same, apart from the moments while a followed bubble leaves and a new one enters

#### Scenario: Resizing the field recomputes the count
- **WHEN** the field changes size, for example because the fan turns the phone
- **THEN** the field shows the number of bubbles its new area holds

### Requirement: The bubble field fills the space and keeps its floor for a visit

The bubble field SHALL take every height between the search bar and the bottom navigation bar. Its floor (the line no bubble crosses) SHALL stay in one place for a visit, set as the artist-bubbles surface states; while the swap tile is shown, the floor SHALL stay at least 12 px above the tile's top, and SHALL move only when the field itself changes size.

#### Scenario: A short field keeps its bubbles clear of the swap tile
- **WHEN** a signed-in fan opens Discovery and the bubble field is 375 px wide and 330 px tall, where the floor over the 3-follow orb would lie 99 px above the field's bottom edge
- **THEN** the floor lies 12 px above the swap tile's top, 118 px above the bottom edge, and no bubble at rest is drawn under the tile

### Requirement: The bubble field fades out at its top edge

The bubble field SHALL fade out at its top edge, so that bubbles dissolve toward the search bar rather than being cut off.

#### Scenario: Bubble area top edge fades gracefully
- **WHEN** artist bubbles are rendered near the top boundary of the Discovery canvas
- **THEN** the bubble area SHALL apply a fade-out at its top edge so that bubbles dissolve toward the search bar rather than being hard-clipped at the boundary

### Requirement: The orb sits on one baseline at the bottom centre of the field

The orb SHALL sit at the bottom centre of the field on one baseline at every screen width: the FAB in the navigation bar's notch covers the orb's bottom edge by 12 px, and the orb grows upward from that baseline.

#### Scenario: The FAB overlaps the orb's bottom edge
- **WHEN** Discovery shows the artist bubbles at any screen width
- **THEN** the FAB covers the bottom 12 px of the orb, and the orb's bottom stays at the same place as the orb grows

### Requirement: The first bubble field bleeds in

When Discovery draws a field for the first time on a visit (the ghost bubbles of a cold load, or the artists when they arrive before any ghost is drawn), each bubble SHALL bleed into the field: a soft glow in the bubble's colour SHALL spread from its centre first, then the bubble's body SHALL fade in over 700 ms without overshoot while it rises about 10 px into place and grows from 82% to its full size with a slight overshoot, over 900 ms.

#### Scenario: First field starts with artists
- **WHEN** the page is opened on Discovery and the artists arrive before any ghost bubble is drawn
- **THEN** the artist bubbles bleed in as the ghosts of a cold visit do

### Requirement: The first field's bubbles start in a scattered order

When Discovery draws a field for the first time on a visit, bubbles SHALL start in a scattered order, all within 650 ms of the first.

#### Scenario: Cold visit
- **WHEN** a guest opens Discovery with no cached field
- **THEN** each bubble's glow appears before its body, the bodies fade in and rise into place over about 700 to 900 ms, and the bubbles do not all start in the same frame
- **AND** every bubble has started within 650 ms of the first

### Requirement: Names, joining bubbles and a cached field keep their own entrance

Re-entry that paints the cached field SHALL show the bubbles in place with no entrance, and bubbles that join a field already on screen keep their own entrance. When the first field bleeds in, the artist name keeps its own timing ("Revealed bubble names fade in on real time").

#### Scenario: Re-entry
- **WHEN** the fan returns to Discovery within the session and the cached field is painted
- **THEN** the bubbles are shown in place with no entrance

### Requirement: The first field's entrance stays within the frame budget

When Discovery draws a field for the first time on a visit, in the first 2.2 s the 95th-percentile frame interval SHALL be at most 34 ms on the frame reference setup without CPU throttling.

#### Scenario: Frame budget holds
- **WHEN** a guest's field of 50 ghosts bleeds in and its artists arrive 300 ms after the first ghost, 10 times on the frame reference setup without CPU throttling
- **THEN** the median over those runs of the 95th-percentile frame interval in the first 2.2 s after the first bubble is drawn is at most 34 ms

### Requirement: Under reduced motion the first field fades in without moving

When Discovery draws a field for the first time on a visit, under reduced motion each bubble SHALL fade in over at most 100 ms without moving or growing.

#### Scenario: Reduced motion
- **WHEN** the fan has asked for reduced motion and opens Discovery with no cached field
- **THEN** each bubble fades in over at most 100 ms, without moving or growing

### Requirement: Artist bubbles look like soft foam

The body of an artist's bubble SHALL look like a pale, soft film: see-through at its centre, where at most 25% of the background is covered, strongest between 85% and 100% of its radius, and faded out to nothing within 10% beyond the radius. It SHALL be the same in every direction from its centre, with no highlight, no reflection and no outline. A ghost placeholder bubble SHALL have the same shape in its own violet.

#### Scenario: An artist's bubble
- **WHEN** Discovery shows Vaundy's bubble
- **THEN** the background shows through its centre, its colour is strongest near the edge, and the edge fades into the background without a line
- **AND** no part of the body is a white highlight

#### Scenario: A tapped bubble flies into the orb
- **WHEN** a fan taps Vaundy's bubble
- **THEN** the bubble that swells and then flies into the Discovery Orb has the same body as it had in the field, in the same colour, and is not a solid disc

#### Scenario: A ghost placeholder bubble
- **WHEN** a cold visit shows ghost placeholder bubbles
- **THEN** each has the same see-through centre and faded edge in violet, fainter than an artist's bubble, so its shape does not change when an artist takes its place

### Requirement: Bubbles at rest drift

While Animation is on (route/settings "The fan can stop the decorative motion"), every bubble, a ghost placeholder included, SHALL drift slowly and endlessly around its place, at most 6 px away on each axis, neighbours moving nearly together, its body stretching by at most 2%. While Animation is off, it SHALL be round and at its place. A tap SHALL act on the bubble shown under the finger, and what follows SHALL start where that bubble is shown.

#### Scenario: The fan only watches
- **WHEN** the bubbles have come to rest, Animation is on and the fan does not touch the field for 60 s
- **THEN** every bubble keeps moving, and none is ever more than 6 px from its resting place on either axis
- **AND** a bubble's width and height never differ from its resting size by more than 2%, and its name is not stretched

#### Scenario: Animation off
- **WHEN** the bubbles have come to rest and Animation is off
- **THEN** no bubble moves or stretches until the field changes or the canvas is resized

#### Scenario: Tap on a drifting bubble
- **WHEN** a bubble is shown 6 px to the right of its resting place and the fan taps it just inside its right edge
- **THEN** that artist is followed, and the burst starts where the bubble was shown

### Requirement: The Artists view looks like it is under water

Behind the search bar and the bubbles, the Artists view SHALL show faint shafts of light from above, the rippling light of a water surface, strongest at the top, and a few tiny rising air bubbles. All three SHALL move slowly while Animation is on (route/settings "The fan can stop the decorative motion"), stand still while it is off, and take no tap. The search results and the Concerts view SHALL be shown without them, so that nothing moves behind their text.

#### Scenario: The bubble field is shown
- **WHEN** the fan opens Discovery's Artists view with Animation on
- **THEN** the light shafts sway, the rippling light moves and the air bubbles rise, behind the bubbles and the search bar
- **AND** a tap on them reaches the bubble field

#### Scenario: Water with Animation off
- **WHEN** the fan opens Discovery's Artists view with Animation off
- **THEN** the light shafts, the rippling light and the air bubbles are shown and stand still

#### Scenario: Search and the Concerts view
- **WHEN** the fan searches, or switches to the Concerts view
- **THEN** the light shafts, the rippling light and the air bubbles are not shown, and they are shown again when the fan returns to the bubble field

### Requirement: The entrance's frames are reported
The frame-timing event of a visit ("Discovery frame timings are reported") SHALL also carry, when the first bubble field bled in on that visit, the figures of the first 2.2 s after the first bubble was drawn: the number of frames, the 95th-percentile frame interval and the longest frame in milliseconds. It SHALL leave them out when no field bled in, or when the visit ended or the field was paused before those 2.2 s were over.

#### Scenario: Cold visit is reported with its entrance
- **WHEN** a guest opens Discovery with no cached field, watches the bubbles for 10 s and opens another tab of the app
- **THEN** the frame-timing event carries the frame count, the 95th-percentile interval and the longest frame of the entrance, beside those of the whole visit

#### Scenario: Re-entry has no entrance to report
- **WHEN** the fan returns to Discovery within the session and later leaves it
- **THEN** the frame-timing event of that visit carries no figures of an entrance

#### Scenario: Entrance cut short
- **WHEN** a guest opens Discovery with no cached field and opens search mode 1 s after the first bubble is drawn
- **THEN** the frame-timing event of that visit carries no figures of an entrance

### Requirement: The first bubble field's entrance does not stop for sound

While the first bubble field bleeds in ("The first bubble field bleeds in"), Discovery SHALL NOT stop to prepare sound, whether or not the fan taps. A fan who tapped before arriving SHALL hear the sounds asked for during the entrance. A tap during the entrance with no sound prepared yet SHALL act as any tap, without its sound.

#### Scenario: A fan who only watches
- **WHEN** a guest opens Discovery directly and does not tap while the first bubble field bleeds in
- **THEN** no sound is prepared until the entrance is over

#### Scenario: A fan who comes from Welcome
- **WHEN** a guest taps 「アーティストをフォローする」 on Welcome and the first bubble field bleeds in on Discovery
- **THEN** no sound is prepared during the entrance
- **AND** the tutorial line's notes are heard from its first character

#### Scenario: A tap during the entrance
- **WHEN** a guest who opened Discovery directly makes their first tap on an artist bubble while the field still bleeds in
- **THEN** the artist is followed and the bubble bursts, with no sound and without the entrance stopping
- **AND** a tap after the entrance has its sound

#### Scenario: Sound Effects off
- **WHEN** a fan with Sound Effects off opens Discovery with no cached field and taps a bubble during the entrance
- **THEN** no sound is prepared and the entrance does not stop

### Requirement: A bubble shows the whole artist name
An artist's bubble SHALL show the artist's whole name in at most 5 centred lines that stay inside the round bubble and take at most 85% of its width, in the largest font size that fits, from 38% of the radius down to 10 px. A word SHALL be split only when the name does not fit otherwise at 10 px; Japanese text may break between any two characters, but no line SHALL start with a small kana, 「ー」 or closing punctuation. A name that still does not fit SHALL end in "…".

#### Scenario: A long name on the smallest bubble
- **WHEN** Discovery shows ASIAN KUNG-FU GENERATION on a bubble with a radius of 30 px
- **THEN** every letter of the name is shown, at 10 px or larger, and no line is wider than 85% of the bubble

#### Scenario: A long Japanese name on the smallest bubble
- **WHEN** Discovery shows 東京フィルハーモニー交響楽団 on a bubble with a radius of 30 px
- **THEN** every character of the name is shown, and no line starts with 「ィ」 or 「ー」

#### Scenario: A smaller font size keeps a word whole
- **WHEN** Discovery shows THE ORAL CIGARETTES on a bubble with a radius of 38 px, where CIGARETTES is too wide at 38% of the radius and fits at a size above 10 px
- **THEN** CIGARETTES is shown on one line, in the smaller size

#### Scenario: A short last word
- **WHEN** Discovery shows PEOPLE 1 on a bubble with a radius of 33 px
- **THEN** PEOPLE is not split, and 1 is separated from it by a space or a line break

#### Scenario: A name that cannot fit
- **WHEN** Discovery shows Aperture Science Psychoacoustics Laboratory on a bubble with a radius of 30 px
- **THEN** the name starts with "Aperture" and its last line ends in "…"
- **AND** no line runs past the bubble's edge

#### Scenario: A short name
- **WHEN** Discovery shows Ado on a bubble with a radius of 40 px
- **THEN** the name is on one line, in a font size of 38% of the radius

### Requirement: Artist bubbles are buttons for assistive technology
Assistive technology SHALL find each shown artist's bubble as a button named by the artist's whole name, also when the bubble shortens it. A ghost placeholder, a leaving bubble and an artist waiting out of sight SHALL have no button. The field SHALL be one tab stop, in which the arrow keys move the focus; the focused bubble SHALL have a visible ring. Pressing the button SHALL do what a tap on the bubble does. When the focused bubble is no longer shown, the focus SHALL move to another.

#### Scenario: Moving through the bubbles
- **WHEN** a fan reaches the bubble field with the Tab key and presses the right arrow key
- **THEN** the focus moves to the next artist's button, whose accessible name is that artist's name, and the ring is drawn around that bubble
- **AND** pressing the Tab key again leaves the bubble field

#### Scenario: A shortened name is read whole
- **WHEN** a screen reader reaches the bubble that shows "Aperture Science…"
- **THEN** the button's name is "Aperture Science Psychoacoustics Laboratory"

#### Scenario: Following with the keyboard
- **WHEN** Vaundy's bubble has the focus and the fan presses Enter
- **THEN** Vaundy is followed and the bubble bursts as after a tap
- **AND** the focus is on another artist's button, not lost to the page

#### Scenario: Following from a screen reader
- **WHEN** a screen reader activates Vaundy's button without a key press or a touch on the bubble
- **THEN** Vaundy is followed as after a tap

#### Scenario: Artists waiting out of sight
- **WHEN** the field holds 50 artists and shows 30 bubbles
- **THEN** the bubble field has 30 buttons, one for each artist shown
- **AND** when an artist waiting out of sight gets a bubble, that artist's button is added

#### Scenario: The focused bubble is pushed out of sight
- **WHEN** Vaundy's bubble has the focus and new artists push it out of sight, so that Vaundy waits in the field behind the shown bubbles
- **THEN** Vaundy's button is gone and the focus is on the button of an artist still shown

#### Scenario: Ghost placeholders
- **WHEN** a cold visit shows ghost placeholder bubbles
- **THEN** the bubble field has no button for them, and each artist's button is there once the artist's bubble has replaced its ghost
