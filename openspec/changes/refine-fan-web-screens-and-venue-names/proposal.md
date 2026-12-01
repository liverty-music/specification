## Why

A review of the fan web app on prod (v1.180.0, phone sizes 390x844 and 360x740) found several screens that read as rough, plus one data fault:

- **Bottom nav.** The selected tab lights up as a square and rounds over the next 0.3 to 0.5 s, because the spec asks for a corner-radius morph. Material 3 draws the selected tab as a pill behind the icon only.
- **Concert sheet.** The artist name is larger than the tour title it belongs to, and the line under the notification button repeats what the button says ("チケット販売の通知を受け取る" over "…プッシュ通知で受け取れます").
- **Month jump.** A matte grey disc over the glowing timetable cards.
- **Discovery.** The search bar and the genre chips take two rows (three while onboarding), 108 of a 740 px screen; a third of the screen height is chrome.
- **My Artists.** Rows fade in one after another for up to 600 ms after the tab switch has already faded the screen, so the page takes about 0.9 s to settle.
- **Tickets.** The same name, phone number, seat and resale notice are repeated on every ticket of an event, the artist's name is nowhere on the screen, the entry button sits below all the tickets, and "チケット 1" labels a ticket with nothing.
- **Venue names.** The sheet shows "宮城 宮城 セキスイハイムスーパーアリーナ" for a Miyagi venue.

The owner decided the direction for each on 2026-12-01; the evidence and the decisions are in the exploration notes this change was planned from.

## What Changes

- **Bottom nav**: the selected tab shows a pill behind its icon that is round from its first frame; the corner-radius morph and the 2 px line on the tab's top edge go.
- **Concert sheet**: the event title is the heading, with the artist's name (and the follow action) under it. The line under the notification button is shown only when it says something the button does not (push off for a tracked concert, an applied concert's result day, an unpaid concert's deadline). The date, time and venue rows come from the shared `concert-details` component, extended with an optional add-to-calendar link.
- **Month jump**: a translucent capsule with a thin light edge, blurred where the frame cost allows it.
- **Discovery**: one row. The search bar's trailing slot holds the Reset control, which gives its place to Clear while the fan types, and carries a badge while a genre is active. The genre chips open under the bar while it has focus.
- **Lists that fade in row by row** (My Artists, Tickets, the concert page): the whole stagger finishes within 400 ms, however many rows there are.
- **Tickets**: each event shows the artist, the title, the date, the times, the venue with its map and the calendar link (the concert details), then the entry-code button, then one row per ticket with its seat type and state. The covered-ticket face is on the virtual ticket, not repeated on the list; resale and the order link move into the virtual ticket's dialog. The entry code names the artist and the event.
- **Venue names**: a doubled leading prefecture ("宮城 宮城 …") is collapsed to one when a listed venue name is normalized, and the stored names are corrected.

Not changing: Settings stays in the FAB; the hero image is a separate change (`show-artist-hero-from-fanart-preview`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/bottom-nav-bar`: "Animated selection state" is replaced by "Selection controls show their selected state" (pill, no radius morph).
- `components/infrastructure/fan/web/global/concert-sheet`: "The ticket section follows the venue and holds the official site button" (heading order) and "The push line says what the current status brings" (fewer lines).
- `components/infrastructure/fan/web/global/ui-primitives`: adds a limit on the row-by-row fade's total time.
- `components/infrastructure/fan/web/route/timetable`: adds the translucent month-jump capsule.
- `components/infrastructure/fan/web/route/discovery`: "Artists view re-experience on Discovery tab", "Reset to Top 50 control", "Search and genre filter available during onboarding", "Onboarding progress row", "DNA Extraction UI Concept", "Small-screen bubble and orb density adaptation" and "Swap tile switches between the Artists view and the Concerts view" (one row, trailing slot, chips on focus), plus a new requirement for the trailing slot and the chips.
- `components/infrastructure/fan/web/global/page-help`: "Page-specific Help Content" (the Discovery genre tip says to tap the search bar).
- `components/infrastructure/fan/web/route/tickets`: "Tickets grouped by event with their face" (renamed "Tickets grouped by event"), "A ticket opens as a virtual ticket" and "One QR code for the tickets entering together"; "A ticket card answers a pointer" is replaced by "A ticket row answers a pointer".
- `components/entity/venue`: "Listed venue name normalization" (a repeated leading prefecture).

## Impact

- frontend: bottom-nav, concert-sheet and its sub-components, `month-jump`, the Discovery search bar and genre bar, the shared `content-arrive-rows` utility, the tickets route and its entry-code component, `concert-details`. Stories, unit specs and a prod Playwright check.
- backend: `internal/entity/venue_normalize.go` and its tests; one Atlas migration that corrects stored listed venue names. The migration runs on prod when the backend change merges.
- No proto change. No infrastructure change.
- The in-flight change `meet-timetable-render-budget` measures the same timetable; the month-jump capsule is measured against the same profile (design.md).
