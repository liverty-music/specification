## Context

See proposal.md "Why". Based on frontend `main` at `95f45e5d` (2026-12-14), re-checked at `85f7be3a` (2026-12-20) after `unify-fan-web-ui-with-m3` was released and archived, and the Material 3 snapshot of 2026-11-19.

- `src/components/concert-sheet/concert-sheet.html` renders its content inside the shared `<bottom-sheet>` (`popover="manual"` dialog, swipe-down dismiss, a dismiss zone above the body). The same component opens from the Timetable (`timetable-route.html`), Discovery's Concerts view (`discovery-concerts.html`) and Welcome's demo timetable (`welcome-route.html`, without history).
- The bell is the `notification-bell` component, which app-shell places in the page header's slot and binds to `notifications.unreadCount` (`app-shell.html`).
- A My Artists row sets its artist's colour as `--_dot-color` (`artist-hype-table.html`).
- The navigation tab renders one icon name for both states (`bottom-nav-tab.html`).
- `unify-fan-web-ui-with-m3` added `IViewTransitionService`, `IAnimationPreference`, the `image-arrive` attribute on the sheet's hero, the pill state layer on the tab and the prompt card at the top of the Timetable and My Artists lists.
- `IViewTransitionService.run()` starts a View Transition at once. A newer transition makes the browser skip the one still running, whose edit of the screen is still made. The service does not look at reduced motion: a rule in `src/styles/global.css` sets `animation: none` on every `::view-transition-*` pseudo-element, and each transition that keeps a fade has its own rule after it.
- `NotificationStore.unreadCount` is 0 until the first list arrives (`state` is `loading`).

## Goals / Non-Goals

**Goals:**

- The motions use Material 3 tokens where Material 3 has one (spatial and effects springs) and are brand moments where it has none (the bell's swing, the hype burst), with every value from `shared/styles/m3-sys.css`.
- Each motion stops under reduced motion as design-tokens "Reduced motion keeps a short fade" requires.

**Non-Goals:**

- The Concert page (`/concerts/:id`) of a first-party concert keeps its route and its screen change.
- The concert sheet and every other bottom sheet keep their presentation and motion (D1).

## Decisions

### D1. The concert sheet stays a bottom sheet

The concert sheet keeps the bottom sheet it has in v1.205.0 wherever it opens: on the Timetable, on Discovery's Concerts view and on Welcome's demo timetable. The plan had it cover the screen, growing out of the tapped card and shrinking back into it (Material 3's container transform). That was built, shipped to the preview in v1.206.0 and v1.206.1, and withdrawn by the owner on 2026-12-21, for these reasons:

- Closing it was janky on the owner's Android phone.
- The full screen was chosen to fit the motion, because a container transform ends in a full-screen view. It solved no usability problem of the bottom sheet.
- A full screen hides the Timetable behind it, which the bottom sheet leaves partly in view.
- Material 3 supports the bottom sheet here: "Use bottom sheets in compact and medium breakpoints" (m3.material.io components/bottom-sheets).

The code of the full-screen presentation is removed, not kept behind an attribute, because no other sheet uses it. frontend commits `d7d5a8dd` and `02a69e8e` hold it.

### D2. A View Transition waits for Aurelia's queue

`IViewTransitionService` waits for the screen's edit with `tasksSettled()`. It used `runTasks()`, which throws when the writes take over 100 ms and drops the ones still queued; on a busy machine the fan then saw the error banner. Every `runTasks()` in the fan app was replaced for the same reason (the tab switch, Passkeys, Welcome's demo). The concert sheet showed the defect, but the other transitions had it too, so the replacement stays.

### D3. Tickets and Timetable stay in place when their tab opens

The owner's first check on the preview (2026-12-20, v1.206.0) found that opening the Tickets and Timetable tabs moved the screen. Measured per frame on a phone profile, on v1.205.0 and v1.206.0, from each tab to each tab, the header, the navigation bar and the scroll containers keep their boxes, and the two versions behave alike. Two things moved:

- **Tickets.** The event moved (top edge 224, 96, then 291 px on a second device), because the saved list was shown as "no connection" while its live read was only under way, and the device check landed later. The route now calls the fan offline only after a failed read, and shows the live list and the device check together.
- **Timetable.** Left at its top, it opened 145 px down, past its prompt card. The scroll anchor now counts back from the first date while the prompt card shows.

Both are requirements of `route/tickets` and `route/timetable`. They are in v1.206.1, and the owner confirmed on their Android phone on 2026-12-21 that both tabs are steady there.

### D4. Bell swing and badge pop

`NotificationStore.arrivals` counts the refreshes that brought new notifications: the unread count rose, and an unread notification is one the last list did not hold. `notification-bell` rings (`ringing`) once each time `arrivals` changes, until its animations end; page-header "The bell swings when a notification arrives" states the same condition. The store decides because the count alone does not tell an arrival from a failed `markRead`, which puts a notification back to unread and raises the count too. The swing is a keyframe of `rotate` around the bell's top on `--md-sys-motion-spring-spatial-slow`; the badge scales with the fast spatial spring. Nothing runs for the first count after the app starts, because the first list is no arrival, and a header that a screen change builds again only binds the number it finds.

### D5. Tab icon hop and fill

Each tab gets a filled form of its outlined icon, drawn in the app's own icon set (`svg-icon`, named `<icon>-filled`); `bottom-nav-tab` switches on `active`. The hop is a `translate` keyframe on the fast spatial spring, started by a `data-hop` flag on the icon that `bottom-nav-bar` sets only for the tab the fan tapped, so route changes from links and app start show no hop. Translation, not scale, because app-shell "Press is acknowledged by a state layer and shape morph" allows no press scale.

### D6. Hype burst

The hype control dispatches its change after the optimistic update; the row draws a radial burst in `--_dot-color` (already set inline per AGENTS.md "Inline styles") on an element of its own beside the dot, which scales and fades on the effects spring for 500 ms and is removed on `animationend`. A pseudo-element of the dot would take the dot's 40 % opacity at Home and its pulse at Nearby and Away. The burst is 48 px, the dot's cell, because the next row paints over anything larger. A revert after a failed save shows no burst. A hype change also brings back a prompt card the fan closed (prompt-card "One prompt card at the top of the list"), which moves the whole list down; the burst is drawn inside the row, so it moves with it.

### D7. Copy

The texts are in i18n "Empty screens speak in the friend voice". They follow AGENTS.md "Brand expression and copy voice": friend voice on guide-like surfaces, and none of the screens is a purchase, refusal, money or settings screen.

### D8. Analytics

No new event (proposal "Impact"): opening the sheet and changing a hype level keep their events; the bell, the tab hop and the copy are not fan actions.

### D9. Preview and approval

- **Preview: yes.** The change was planned with a new presentation of the concert sheet, a main flow of the Timetable whose gestures need a real phone, and the motions that remain are judged by eye on one. The owner checks it on `https://preview.liverty-music.app` on Android before promotion.
- **Approval before archive: yes**, because the change alters the UI; an approval on the preview counts.

The owner's check of v1.206.0 (2026-12-20) was not an approval: it led to D3 and D1.

## Risks / Trade-offs

- [`share-tier-list-and-live-lineup` also modified celebration-overlay "Two-Tier Celebration Overlay"] → it was archived first, on 2026-12-20 (specification#1638). This change's block is that change's text with one line changed, the Timetable empty state's, so archiving it keeps both edits (checked against `main` at the archive).
- [`share-tier-list-and-live-lineup` left route/welcome "Live Timetable Preview on Welcome Page" in place, and removed "Guest-Friendly Welcome Copy"] → this change removes the preview requirement; its replacement carries the rule that only concerts on or after today in Japan are shown, and the removal's reason no longer cites the copy requirement.

## Migration Plan

Frontend PRs, then a pre-release to the preview hostname, the owner's check on Android, then promotion. Rollback: revert the release; nothing is stored.
