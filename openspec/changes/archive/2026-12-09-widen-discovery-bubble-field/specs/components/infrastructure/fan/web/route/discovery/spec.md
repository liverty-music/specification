## ADDED Requirements

### Requirement: Onboarding progress in the page header
While the fan is onboarding, the Discovery screen SHALL show, at the trailing end of the page header, how close the fan's timetable is to ready, so that it takes no height from the bubble field. Its value SHALL be (followed artists without a found concert) / 5 + (followed artists with a found concert) / 3, capped at 1, where a concert is found for an artist when the catalog lookup after its follow returns at least one concert. Below 1 it SHALL show a ring filled to the value in the same gradient the onboarding progress bar used, the text 「完成まで」 and the value in percent; the ring SHALL move to a new value with a short animation (none with a reduced-motion preference). At 1 it SHALL become a button labelled 「完成しました！」 that opens the Timetable, with an icon of the finished timetable that invites the tap in place of an arrow; its accessible name also says where it leads (「タイムテーブルを見る」). It SHALL expose its value to assistive technology as a progress value from 0 to 100 percent, labelled 「タイムテーブル完成まで」. It SHALL be shown only on Discovery's artist bubbles: hidden in search mode and on the Concerts view, and not shown once onboarding is complete. When the notification bell also shows in the header, the progress SHALL sit before the bell.

#### Scenario: Follow without a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns no concert
- **THEN** the header progress shows 20 percent

#### Scenario: Follow with a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns 2 concerts
- **THEN** the header progress first shows 20 percent after the follow, and 33 percent once the lookup returns

#### Scenario: Every follow advances the progress
- **WHEN** an onboarding fan follows 2 artists with found concerts and then 1 artist without a found concert
- **THEN** the header progress moves from 67 percent to 87 percent

#### Scenario: Ready by follows alone
- **WHEN** an onboarding fan follows 5 artists and no lookup finds a concert
- **THEN** the header progress becomes the 「完成しました！」 button

#### Scenario: Ready by found concerts
- **WHEN** an onboarding fan follows 3 artists and each lookup finds at least one concert
- **THEN** the header progress becomes the 「完成しました！」 button

#### Scenario: Button opens the Timetable
- **WHEN** the fan taps the 「完成しました！」 button
- **THEN** the Timetable opens

#### Scenario: Already ready when Discovery opens
- **WHEN** an onboarding guest whose stored follows already reach a value of 1 opens Discovery
- **THEN** the button is shown as soon as the follows and their lookups are restored, without a further follow

#### Scenario: The progress takes no height from the bubble field
- **WHEN** the header progress is shown on a 375 px wide screen
- **THEN** the bubble field starts directly under the search bar, and the page header keeps the height it has without the progress
- **AND** the page title, the progress and the 「完成しました！」 button are each shown in full on one line

#### Scenario: Search mode hides the progress
- **WHEN** the fan types in the search bar
- **THEN** the header progress is hidden, and returns when search mode ends

#### Scenario: Onboarding complete
- **WHEN** a fan whose onboarding is complete opens Discovery
- **THEN** no onboarding progress is shown in the page header

#### Scenario: Screen reader
- **WHEN** assistive technology reads the header progress at 40 percent
- **THEN** it announces the label 「タイムテーブル完成まで」 and a progress value of 40 percent

### Requirement: The bubble field's size sets how many bubbles it shows

The bubble field SHALL take every height between the search bar and the bottom navigation bar. Its floor (the line no bubble crosses) SHALL stay in one place for a visit, set as the artist-bubbles surface states; while the swap tile is shown, the floor SHALL stay at least 12 px above the tile's top, and SHALL move only when the field itself changes size. The number of bubbles the field shows at once SHALL be 75 % of the field's area above its floor divided by 4,480 px² (the mean area of a bubble), rounded down, and at least 15 and at most 50. It SHALL be worked out from the field's measured size, at every screen width alike, and again whenever the field changes size; a follow, the orb's growth and the arrival of artists SHALL NOT change it. Every bubble SHALL keep its size whatever the count. The field SHALL fade out at its top edge, so that bubbles dissolve toward the search bar rather than being cut off.

The orb SHALL sit at the bottom centre of the field on one baseline at every screen width: the FAB in the navigation bar's notch covers the orb's bottom edge by 12 px, and the orb grows upward from that baseline.

#### Scenario: A tall phone shows about 30 bubbles
- **WHEN** a guest opens Discovery and the bubble field is 412 px wide and 578 px tall (a Pixel-class phone in a browser)
- **THEN** the field shows 30 bubbles
- **AND** no bubble is drawn on top of another at rest

#### Scenario: A short field keeps its bubbles clear of the swap tile
- **WHEN** a signed-in fan opens Discovery and the bubble field is 375 px wide and 330 px tall, where the floor over the 3-follow orb would lie 99 px above the field's bottom edge
- **THEN** the floor lies 12 px above the swap tile's top, 118 px above the bottom edge, and no bubble at rest is drawn under the tile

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

#### Scenario: The FAB overlaps the orb's bottom edge
- **WHEN** Discovery shows the artist bubbles at any screen width
- **THEN** the FAB covers the bottom 12 px of the orb, and the orb's bottom stays at the same place as the orb grows

#### Scenario: Bubble area top edge fades gracefully
- **WHEN** artist bubbles are rendered near the top boundary of the Discovery canvas
- **THEN** the bubble area SHALL apply a fade-out at its top edge so that bubbles dissolve toward the search bar rather than being hard-clipped at the boundary

## MODIFIED Requirements

### Requirement: DNA Extraction UI Concept
The system SHALL provide a gamified artist discovery interface using a "DNA Extraction" metaphor with an interactive orb (glass sphere) UI that collects user preferences, with visual differentiation per artist and onboarding guidance.

#### Scenario: Initial bubble display with Discovery Orb
- **WHEN** a guest or a signed-in fan opens the Discovery screen
- **THEN** the system SHALL display artist bubbles in the center area using physics-based animation, as many as "The bubble field's size sets how many bubbles it shows" states
- **AND** the system SHALL display a "Music Discovery Orb" (glass sphere UI) at the bottom of the screen
- **AND** the orb SHALL serve as a visual inventory for collected artists

#### Scenario: Per-artist bubble color differentiation
- **WHEN** artist bubbles are rendered
- **THEN** each bubble SHALL have a unique gradient color derived from the artist's name using a deterministic HSL-based algorithm
- **AND** the colors SHALL provide visual variety across the bubble field (not uniform purple)

#### Scenario: Onboarding guidance overlay
- **WHEN** the Discovery screen is displayed for the first time during onboarding
- **THEN** the page-help sheet for Discovery SHALL NOT open on its own
- **AND** the bubble-field guide moment SHALL guide the fan, as "The bubble field's guide moment" states
- **AND** the onboarding progress SHALL be shown in the page header, as "Onboarding progress in the page header" states

#### Scenario: Background visual depth
- **WHEN** the Artist Discovery screen is displayed
- **THEN** the background SHALL include subtle visual elements (e.g., particle field, starfield, or animated gradient) to create depth
- **AND** these elements SHALL NOT compete with the foreground bubbles and orb for attention

### Requirement: Physics-Based Bubble Animation
The system SHALL implement smooth, natural bubble movement using physics simulation. With a field showing 50 bubbles on the frame reference setup, the bubble field SHALL keep a median frame interval of at most 17 ms and a 95th-percentile frame interval of at most 34 ms while the fan does not touch it, and in the 2.5 s after a tap on a bubble no frame SHALL take longer than 200 ms and at most 5 frames SHALL take longer than 50 ms, each as the median of about 5 runs. The frame reference setup is desktop Chrome with GPU rendering, device emulation at a 412 × 1,200 px viewport (where the bubble field is about 1,011 px tall and shows 50 bubbles), and 4x CPU throttling, on a guest's field of 50 artists. The bounds hold with motion enabled; decorative animations elsewhere on the screen count toward them.

#### Scenario: Realistic bubble physics
- **WHEN** artist bubbles are displayed
- **THEN** the system SHALL use a physics engine (e.g., Matter.js, D3.js force simulation)
- **AND** bubbles SHALL float, bounce, and interact naturally
- **AND** performance SHALL be optimized for mobile devices using component optimization or Canvas/WebGL rendering

#### Scenario: Idle field of 50 bubbles
- **WHEN** a guest's field of 50 bubbles is shown about 5 times on the frame reference setup and the fan does not touch it
- **THEN** the median over those runs of the median frame interval is at most 17 ms
- **AND** the median over those runs of the 95th-percentile frame interval is at most 34 ms

#### Scenario: Tap on a bubble in a field of 50
- **WHEN** the fan taps an artist bubble in a field of 50, about 5 times on the frame reference setup, and each time similar artists arrive and enter the field
- **THEN** the median over those runs of the longest frame in the 2.5 s after the tap is at most 200 ms
- **AND** the median over those runs of the number of frames longer than 50 ms in that window is at most 5

#### Scenario: Bubbles at rest stay where they are
- **WHEN** the bubbles have come to rest and the fan does not touch the field
- **THEN** no bubble moves until the field changes or the canvas is resized

#### Scenario: Field change wakes the bubbles at rest
- **WHEN** a bubble is removed from or added to a field whose bubbles are at rest
- **THEN** the remaining bubbles move again under gravity, and none stays floating where the removed bubble held it up

#### Scenario: Bubbles that come back to a full field come to rest apart
- **WHEN** the answers for a follow's similar artists push bubbles out of the field and a later answer brings some of them back, so they enter a field where other bubbles already rest
- **THEN** once the field is at rest no bubble rests on top of another: no two bubbles overlap by a third of the smaller radius or more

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
- **WHEN** the discovery page loads during onboarding
- **AND** previously followed artists exist in persisted guest storage
- **THEN** the system SHALL restore the followed-artist state from persisted storage before initializing the bubble pool
- **AND** the restored followed-artist IDs SHALL be used for deduplication when loading the initial bubble pool
- **AND** the restored followed artists SHALL be passed as input when initializing the bubble pool

### Requirement: Similar Artist Chain Reaction
The system SHALL generate new artist recommendations dynamically using the backend ArtistService.ListSimilar RPC with a limit parameter. Tapping an artist bubble SHALL follow the artist; the follow shows at once and does not wait for the server. New bubbles SHALL be added to the bubble field under the field's capacity and deduplication rules.

#### Scenario: Similar artist bubble spawning
- **WHEN** a user taps an artist bubble
- **THEN** the system SHALL call the backend `ArtistService.ListSimilar` RPC with the selected artist's ID and `limit=30`
- **AND** the system SHALL deduplicate the results (excluding seen and followed artists)
- **AND** the system SHALL put the results first in the bubble field, so they are shown at once; the shown bubbles they push past the number the field shows SHALL fade out and wait in the field behind them, and members past 50 SHALL leave the field from its end
- **AND** bubbles pushed out SHALL be faded out before new bubbles spawn
- **AND** new bubbles representing similar artists SHALL spawn from the original bubble's position
- **AND** the new bubbles SHALL appear with a "pop" emergence animation
- **AND** the new bubbles SHALL integrate into the physics-based layout

#### Scenario: Follow RPC called on bubble tap
- **WHEN** a user taps an artist bubble
- **THEN** the artist SHALL show as followed at once, before any server answer
- **AND** for a guest the follow SHALL be kept on the device and no request SHALL be sent for the follow itself
- **AND** for a signed-in fan the follow SHALL be sent to the server, and if it fails the follow SHALL be undone and the artist's bubble SHALL return to the field

#### Scenario: Similar artist spawning after search follow
- **WHEN** a user follows an artist from the search results and the absorption animation completes
- **THEN** the system SHALL trigger the same similar artist loading as a direct bubble tap
- **AND** new similar artist bubbles SHALL spawn from the horizontal centre of the canvas, 17% of the canvas height from its top

#### Scenario: Similar artists push the oldest shown bubbles out of sight
- **WHEN** the field shows 30 bubbles and holds 45 members, and a tap brings 10 new similar artists
- **THEN** the 10 new artists are shown, spawning from the tapped bubble's position
- **AND** the 10 shown bubbles that entered the field earliest fade out and stay in the field behind the shown ones
- **AND** the field holds 50 members, the last 5 having left it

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

### Requirement: Bubble Field Consistency and Capacity Enforcement

The discovery page SHALL manage the current display field (`Artist[]`) as the
single source of truth for which artist bubbles are shown, and every other
representation — the physics bodies, any cache — SHALL be a derived
projection of that field. The bubbles shown are the field's leading members,
up to the number the bubble field's size allows; the members after them wait
in the field to be shown. Pool state and physics state SHALL be synchronized
such that, at rest, the rendered physics-body count equals the number of field
members shown, including after a background refresh replaces the field. No
representation other than the field SHALL hold authoritative membership. The
discovery page SHALL enforce a 50-bubble capacity limit on the field by
coordinating pool eviction with physics fade-out in a single atomic operation.

#### Scenario: Adding bubbles synchronizes pool and physics
- **WHEN** new artist bubbles are added to the field
- **THEN** the discovery page SHALL update the field AND the physics projection SHALL reconcile to it
- **AND** the physics body count SHALL equal the number of field members shown after the operation

#### Scenario: Removing a bubble synchronizes pool and physics
- **WHEN** an artist bubble is removed from the field (e.g., followed)
- **THEN** the discovery page SHALL remove it from the field AND the physics projection SHALL remove the body
- **AND** the next field member waiting to be shown, if any, SHALL enter the field
- **AND** no orphaned physics bodies SHALL remain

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

### Requirement: Physics layer is a pure projection of the field
The physics/canvas layer SHALL render the leading members of the field it is given, up to the number of bubbles the bubble field's size allows, and SHALL NOT own any other bubble policy. It SHALL NOT apply the 50-bubble capacity cap, deduplication, or followed-artist exclusion; those are guaranteed upstream by the field owner. The physics layer SHALL expose a reconcile operation that diffs its current bodies against a target `Artist[]` and applies only the additions and removals needed to match it. As a safety net it SHALL never hold more than 50 active bodies; an addition beyond 50 SHALL be skipped and logged, never dropped silently and never thrown.

#### Scenario: Reconcile to a target list
- **WHEN** the physics layer is asked to reconcile to a target field
- **THEN** it SHALL keep bodies whose artist is still among the members shown, remove bodies no longer among them, and add bodies for new artists among them
- **AND** the resulting body set SHALL equal the target's members shown

#### Scenario: Fading-out bodies do not block replacements
- **WHEN** bodies are fading out while new artists are being added in the same reconcile
- **THEN** the fading-out bodies SHALL NOT count against capacity such that new artists are dropped
- **AND** every artist among the target's members shown SHALL receive a body

#### Scenario: Physics never silently drops a target member
- **WHEN** a reconcile target is applied
- **THEN** the physics layer SHALL NOT silently discard any target artist due to a capacity check
- **AND** if the 50-body safety cap is ever hit, the skipped additions SHALL be logged rather than dropped silently

#### Scenario: Stale bodies removed on artist set replacement
- **WHEN** the canvas receives a new set of real (non-ghost) artists
- **AND** the physics engine already holds bodies from a previous artist set
- **THEN** bodies whose artist is not in the new set SHALL be faded out and removed
- **AND** the total active body count SHALL remain within 50 throughout the transition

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

### Requirement: A guest's follows and the ready timetable are reported

While the fan is a guest, each follow that takes effect SHALL send one usage analytics event with the artist and the number of artists the guest now follows; a signed-in fan's follow is reported by the server. When the onboarding progress in the page header is shown as the link to the Timetable (it is hidden while search results are shown), the page SHALL send one usage analytics event with the number of followed artists and of artists with concerts at that moment, at most once per visit to Discovery.

#### Scenario: Guest follows a fifth artist
- **WHEN** a guest who follows 4 artists follows another
- **THEN** one guest-follow event is sent with that artist and a count of 5

#### Scenario: Timetable becomes ready
- **WHEN** an onboarding fan's follows make the header progress ready
- **THEN** one timetable-ready event is sent with the two counts

#### Scenario: Ready while searching
- **WHEN** an onboarding fan's follow from search results makes the header progress ready
- **THEN** no timetable-ready event is sent until the search is closed and the header progress is shown

### Requirement: Following artists on Discovery

The system SHALL provide an engaging, gamified interface for users to discover and follow artists from the catalog's artist listings. A guest's follows are kept on the device and not sent to the server; a signed-in fan's follows are sent to the server. After each follow the system SHALL look up the artist's concerts already in the catalog and count the followed artists that have upcoming concerts; it SHALL NOT start a concert search itself (a first follow starts one on the server, as the story stories/follow-an-artist describes). A follow SHALL show at once; following an artist that is already followed SHALL change nothing; when a signed-in fan's follow fails, it SHALL be undone, the artist's bubble returns and an error snack is shown. While the fan is onboarding, the onboarding progress in the page header SHALL show how close the timetable is to ready and SHALL turn into a button to the Timetable when ready. Navigation to the Timetable is never forced — the Timetable is always reachable from the Timetable tab of the bottom navigation at the fan's own pace.

#### Scenario: Guest user follows artist via bubble tap

- **WHEN** a guest user (in onboarding) taps an artist bubble
- **THEN** the system SHALL trigger the absorption animation
- **AND** the system SHALL keep the follow on the device
- **AND** the system SHALL look up the artist's concerts already in the catalog
- **AND** the system SHALL NOT call any backend RPC for the follow operation itself

#### Scenario: Guest follow default hype level

- **WHEN** a guest follows an artist
- **THEN** the follow is kept on the device at hype level Nearby

#### Scenario: Ready timetable is offered without a spotlight

- **WHEN** an onboarding fan's follows reach the ready value of the onboarding progress
- **THEN** the header progress becomes the 「完成しました！」 button
- **AND** no spotlight or coach mark is shown on the bottom navigation
- **AND** the fan MAY open the Timetable from the Timetable tab at any time, ready or not

#### Scenario: Pre-seeded follows on page reload

- **WHEN** the discovery page loads during onboarding
- **THEN** the system SHALL restore the follows kept on the device into the active follow list
- **AND** the system SHALL look up the catalog's concerts for every restored artist

#### Scenario: Snack notification on concert found

- **WHEN** the lookup for a followed artist finds at least one concert in the catalog
- **THEN** the system SHALL display a snack notification indicating the artist has upcoming events

#### Scenario: Following an already-followed artist

- **WHEN** a fan taps an artist they already follow
- **THEN** nothing changes and no request is sent

#### Scenario: Signed-in follow fails

- **WHEN** a signed-in fan follows an artist and the follow fails
- **THEN** the artist is no longer shown as followed and its bubble returns to the field
- **AND** an error snack tells the fan that the follow failed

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
- **WHEN** the Discovery page loads and there are pre-seeded guest follows
- **THEN** the page SHALL call `ConcertService.ListByArtist(artistId)` for each followed artist
- **AND** SHALL NOT call `SearchNewConcerts`
- **AND** each artist that has stored concerts SHALL count as having a found concert for the onboarding progress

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

## REMOVED Requirements

### Requirement: Small-screen bubble and orb density adaptation
**Reason**: The bubble count and the orb's size followed the screen width alone (30 or 50 bubbles, two orb curves split at 390 px), so a 412 px wide phone with a short bubble field got 50 bubbles and the large orb and overpacked the field.
**Migration**: "The bubble field's size sets how many bubbles it shows" replaces the width-based bubble count, the orb's baseline and the top-edge fade; the orb's radius curve is in the artist-bubbles surface's "Stage-level escalation system".

### Requirement: Onboarding progress row
**Reason**: The row under the search bar took about 52 px of height from the bubble field.
**Migration**: "Onboarding progress in the page header" shows the same value, button and accessible progress in the page header's trailing area.
