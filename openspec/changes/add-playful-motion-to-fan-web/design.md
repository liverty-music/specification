## Context

See proposal.md "Why". Based on frontend `main` at `95f45e5d` (2026-12-14), re-checked at `85f7be3a` (2026-12-20) after `unify-fan-web-ui-with-m3` was released and archived, and the Material 3 snapshot of 2026-11-19. The motion reference is `~/.cache/fan-web-ui-explore/motion-samples.html`, sample 1 ("transform" mode), which the owner approved.

- `src/components/concert-sheet/concert-sheet.html` renders its content inside the shared `<bottom-sheet>` (`popover="manual"` dialog, swipe-down dismiss, a dismiss zone above the body). The same component opens from the Timetable (`timetable-route.html`), Discovery's Concerts view (`discovery-concerts.html`) and Welcome's demo timetable (`welcome-route.html`, without history), each from a tapped card.
- The bell is the `notification-bell` component, which app-shell places in the page header's slot and binds to `notifications.unreadCount` (`app-shell.html`).
- A My Artists row sets its artist's colour as `--_dot-color` (`artist-hype-table.html`).
- The navigation tab renders one icon name for both states (`bottom-nav-tab.html`).
- `unify-fan-web-ui-with-m3` added `IViewTransitionService`, `IAnimationPreference`, the `image-arrive` attribute on the sheet's hero, the pill state layer on the tab and the prompt card at the top of the Timetable and My Artists lists.
- `IViewTransitionService.run()` starts a View Transition at once. A newer transition makes the browser skip the one still running, whose edit of the screen is still made. The service does not look at reduced motion: a rule in `src/styles/global.css` sets `animation: none` on every `::view-transition-*` pseudo-element, and each transition that keeps a fade has its own rule after it.
- `NotificationStore.unreadCount` is 0 until the first list arrives (`state` is `loading`).

## Goals / Non-Goals

**Goals:**

- The four motions are Material 3 patterns or tokens where Material 3 has one (container transform, spatial and effects springs), and brand moments where it has none (the bell's swing, the hype burst), with every value from `shared/styles/m3-sys.css`.
- Each motion stops under reduced motion as design-tokens "Reduced motion keeps a short fade" requires.

**Non-Goals:**

- The Concert page (`/concerts/:id`) of a first-party concert keeps its route and its screen change; only the discovered concert's sheet changes.
- The bottom sheets other than the concert sheet keep their presentation.

## Decisions

### D1. Full screen, not a dialog

The owner asked (explore round 2) whether a dialog card would be the Material 3 practice once the sheet opens by container transform. It is not: Material 3 uses dialogs to interrupt for a decision ("Use dialogs to make sure users act on information"; "Don't use dialogs for low- or medium-priority information", m3.material.io components/dialogs, Usage), and every container transform from a card or list item in its guidance expands to a full-screen view (styles/motion/transitions, Container transform: an album card into a full player, a carousel tile to full screen, a list item to a full-screen detail). The owner compared full screen, a floating large card and the current sheet in sample 1 and chose full screen on 2026-12-14.

### D2. Container transform with the View Transitions API

`IViewTransitionService.run()` wraps opening and closing. The tapped card and the sheet's surface share `view-transition-name: sheet-container` for the transition only; the name is `<bottom-sheet>`'s, because the transform is a behaviour of the full-screen sheet (below) and not of the concert. `::view-transition-group(sheet-container)` runs 500 ms with the standard easing (`md.sys.motion.easing.emphasized` resolves to `standard` on the web, `tokens/md-sys-motion.md`); the old snapshot fades out over 150 ms and the new one fades in over 300 ms with the slow effects spring (`--md-sys-motion-spring-effects-slow`, added by unify-fan-web-ui-with-m3) after a 150 ms delay, so the two are never both opaque. Closing runs 400 ms; Material 3's sample shrinks back in about 383 ms (Container transform video, segment 2). When the card is not in the DOM (a deep link, or the row was virtualised away), the sheet opens and closes as a full-screen sheet. Under reduced motion the rule in `global.css` already stops the transform; the sheet then opens through the bottom sheet's own entry fade, and a rule for `sheet-container` after the global one fades it out on closing, both over `--md-sys-motion-duration-reduced-fade` (100 ms; `short2` drops to 0 ms under reduced motion in `m3-sys.css`), as `area-step` and `discovery-view` do.

The concert sheet stays a `<bottom-sheet>`, which gains a `fullscreen` attribute and an `origin`, the element it opens from (bottom-sheet "A sheet may cover the whole screen"). bottom-sheet is the app's single overlay primitive ("Bottom Sheet Custom Element"); a concert sheet of its own would duplicate its swipe and back handling, focus trap, inert page, `owns-history` and stacking, and leave `owns-history` with no user. The full-screen sheet drops the handle and the dimmed backdrop. The dismiss zone stays in the DOM, clear and off screen, because it is the scroll range of the drag down. Letting go after a pull of more than 100 px closes the sheet at once: the scroll snap that decides for the other sheets would ask for half the screen. The 100 px are for a finger that rests before it leaves: a flick of 60 px can also close the sheet, because the browser's scroll snap carries its speed on, as on the other sheets. That check reads the distance when the touch ends, for a full-screen sheet only, and is not the scroll-ratio rule that bottom-sheet "Early close on pointerup at dismiss threshold" removed; the concert sheet adds a top bar with the close button only; the artist name and its Follow button stay in the sheet's head below the hero, in the order concert-sheet "The ticket section follows the venue and holds the official site button" gives, with the Follow button of bottom-sheet "Follow CTA in Concert Sheet". The same sheet opens from the Timetable, the Concerts view and Welcome's demo timetable, so all three grow from their card.

A View Transition waits for Aurelia's queue with `tasksSettled()`. `IViewTransitionService` used `runTasks()`, which throws when the writes take over 100 ms and drops the ones still queued: closing the sheet on a busy machine then showed the error banner instead of the transform (8 of 10 E2E runs). Every `runTasks()` in the fan app was replaced for the same reason (the tab switch, Passkeys, Welcome's demo).

While the sheet opens (500 ms) the page takes no touch; while it closes, the page below is usable at once. The difference is deliberate. CSS View Transitions 1 says that elements captured in a transition "do not respond to hit-testing (as if they had `pointer-events: none`)", so no rule lets a touch reach the opening sheet. Measured on 2026-12-20 in Chromium with `::view-transition { pointer-events: none }` on opening too: a tap on the close button and a second tap on the card hit `<html>` and did nothing, as without the rule, and a swipe down scrolled the sheet off the screen while it stayed open with its URL.

Alternative considered: animating the sheet's box with `FLIP` by hand. More code, and the View Transitions API is supported by every browser the app supports (AGENTS.md "Supported browsers").

### D3. The name "concert sheet" stays

The surface keeps the name concert sheet in specs, code and translations. "Sheet" in this app names a surface laid over the screen that the fan drags down to close, which the full-screen surface still is; Material 3's "bottom sheet" is the narrower term, and the requirement says the sheet is full screen. Renaming it to "concert detail" would also collide with `concert-details`, the component the sheet shares with the Concert page.

### D4. Bell swing and badge pop

`NotificationStore.arrivals` counts the refreshes that brought new notifications: the unread count rose, and an unread notification is one the last list did not hold. `notification-bell` sets `data-ring` for one animation each time `arrivals` changes. The store decides because the count alone does not tell an arrival from a failed `markRead`, which puts a notification back to unread and raises the count too. The swing is a keyframe of `rotate` around the bell's top on `--md-sys-motion-spring-spatial-slow`; the badge scales with the fast spatial spring. Nothing runs for the first count after the app starts, because the first list is no arrival, and a header that a screen change builds again only binds the number it finds.

### D5. Tab icon hop and fill

Each tab gets a filled form of its outlined icon, drawn in the app's own icon set (`svg-icon`, named `<icon>-filled`); `bottom-nav-tab` switches on `active`. The hop is a `translate` keyframe on the fast spatial spring, started by a `data-hop` flag on the icon that `bottom-nav-bar` sets only for the tab the fan tapped, so route changes from links and app start show no hop. Translation, not scale, because app-shell "Press is acknowledged by a state layer and shape morph" allows no press scale.

### D6. Hype burst

The hype control dispatches its change after the optimistic update; the row draws a radial burst in `--_dot-color` (already set inline per AGENTS.md "Inline styles") on an element of its own beside the dot, which scales and fades on the effects spring for 500 ms and is removed on `animationend`. A pseudo-element of the dot would take the dot's 40 % opacity at Home and its pulse at Nearby and Away. The burst is 48 px, the dot's cell, because the next row paints over anything larger. A revert after a failed save shows no burst. A hype change also brings back a prompt card the fan closed (prompt-card "One prompt card at the top of the list"), which moves the whole list down; the burst is drawn inside the row, so it moves with it.

### D7. Copy

The texts are in i18n "Empty screens speak in the friend voice". They follow AGENTS.md "Brand expression and copy voice": friend voice on guide-like surfaces, and none of the screens is a purchase, refusal, money or settings screen.

### D8. Analytics

No new event (proposal "Impact"): opening the sheet and changing a hype level keep their events; the bell, the tab hop and the copy are not fan actions.

### D9. Preview and approval

- **Preview: yes.** Opening a concert's details is a main flow of the Timetable, and its gestures (drag to close, back) need a real phone. The owner checks it on `https://preview.liverty-music.app` on Android before promotion.
- **Approval before archive: yes**, because the change alters the UI; an approval on the preview counts.

**The owner's first check (2026-12-20, v1.206.0) was not an approval.** Opening the Tickets and Timetable tabs moved the screen. Measured per frame on a phone profile, on v1.205.0 and v1.206.0, from each tab to each tab: the header, the navigation bar and the scroll containers keep their boxes, and the two versions behave alike. The Tickets event moved (top edge 224, 96, then 291 px on a second device), because the saved list was shown as "no connection" while its live read was only under way and the device check landed later. The Timetable, left at its top, opened 145 px down, past its prompt card. Both are fixed and became requirements of `route/tickets` and `route/timetable`. The owner also found the closing transform of the concert sheet janky; whether the sheet goes back to a bottom sheet is the owner's decision.

## Risks / Trade-offs

- [A long timetable virtualises a card away while its sheet is open] → closing it closes as a full-screen sheet instead of shrinking (concert-sheet scenario "Opened from a link").
- [`share-tier-list-and-live-lineup` modifies celebration-overlay "Two-Tier Celebration Overlay" too] → this change's block is built on that change's version (the home-area prompt), so either archive order keeps both edits; the second archive re-checks the block against the living spec.
- [`share-tier-list-and-live-lineup` modifies route/welcome "Live Timetable Preview on Welcome Page", which this change removes] → the replacement requirement carries that change's rule (only concerts on or after today in Japan, with its scenario), so archiving it first loses nothing; if this change archives first, that change's delta must target the replacement requirement instead.
- [Two View Transitions at once (a tab change during the transform)] → the newer one makes the browser skip the transform, and the sheet is open or closed as the fan asked, without the rest of the animation. The `sheet-container` name is cleared through the service's `TransitionMarks.clear()`, which also runs for a skipped transition, so no card keeps it.
- [The hero image arrives during the transform] → `image-arrive` fades it in after the transform's snapshot, inside the live sheet, so the snapshot never holds a half-loaded image.

## Migration Plan

Frontend PRs, then a pre-release to the preview hostname, the owner's check on Android, then promotion. Rollback: revert the release; nothing is stored.
