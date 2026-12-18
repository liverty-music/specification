## Why

The owner's review of the fan web app on 2026-12-14 found visible defects and drift from Material 3, most of them caused by one structural habit: the same mechanism written again in each place.

- The install banner and the guest sign-up prompt are fixed above the navigation bar. My Artists' Done bar is fixed at the same offset, so in edit mode the banner covers 完了. Every fixed bottom element computes its own offset, and one of them (the guide line's fallback) forgets the safe area.
- Images arrive three different ways: the concert sheet's hero decodes and fades, the Concert page's cover neither decodes nor handles a failure (a broken URL leaves an empty box), and the Tickets image has no fade at all.
- The navigation tab draws its press state layer over the whole tab cell, a square that stays highlighted after a tap on Android. Material 3 draws it inside the 56 × 32 pill.
- The page header is 73 px tall; Material 3's small app bar is 64 dp.
- The first Discovery field appears in one frame, with no entrance.
- Opening the Timetable from another tab moves the navigation bar for a moment.
- The timetable's date rows start dealing their cards in only once 60% of the row is visible, which reads late.
- Motion values outside the token layer (Material 2 curves, a hand-made spring, `ease-out`, duplicated keyframes, a literal 100 ms) and several hand-built copies of shared components (cards, list rows, state layers, error blocks, four scrim strengths, three onboarding pointers) drift from Material 3 one by one.

web.dev's "Patterns for promoting PWA installation" advises keeping install promotions out of the user's path, making them dismissible, remembering the dismissal and asking again after a conversion. A fixed banner that cannot be closed does the opposite.

## What Changes

- **BREAKING (UI)**: the fixed bottom banners go. The install offer and the guest sign-up offer become one dismissible card at the top of the Timetable and My Artists lists, which scrolls with the list. A closed card comes back after the fan's next follow or hype change. The fixed-banner mechanism (its stylesheet, the route area's banner padding, the action menu's and snack bar's banner placements) is removed.
- The install offer also appears where the fan looks for it or needs it: a 「ホーム画面に追加」 row in Settings, an item in the action menu of the tab pages, and, on iPhone and iPad, in place of the push offer, since push there needs the app on the home screen.
- The iPhone and iPad add-to-home-screen guide becomes a stage-setup game (開演準備): three stage lights that come on one by one as the fan goes through the steps, and a celebration when the fan opens the app from the new icon, which then leads to the push offer. On Android the browser's own install dialog stays; the celebration is shared.
- Images loaded from the network (the concert sheet's hero, the Concert page's cover, the ticket image on Tickets) arrive one way: a skeleton in the final box, a fade after the decode with Material 3's slow effects curve (300 ms, no overshoot), and the layout without the image when it cannot load.
- The navigation tab's press and hover state layer is drawn inside the pill only.
- The page header is 64 px tall, not counting the safe area.
- The first Discovery field bleeds in: each bubble's glow spreads, then its body fades in and rises into place, in a scattered order. Names stay readable within 300 ms.
- The navigation bar stays still on every screen change, including the one into the Timetable; the cause is reproduced first and covered by a test.
- Date rows start dealing their cards in once 40% of the row is visible (was 60%).
- Shared mechanisms replace the per-place copies: a bottom dock in the shell for controls docked above the navigation bar, one image-arrival mechanism, one View Transition service, one reduced-motion source for TypeScript, enter and exit motion in `attaching` and `detaching`, shared card, list row, state layer, page error, scrim and onboarding pointer, and motion values from the Material 3 tokens only.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/prompt-card`: the dismissible card at the top of the Timetable and My Artists lists that offers sign-up to a guest or installing to a signed-in fan.
- `components/infrastructure/fan/web/global/home-screen-install`: when and where the app offers to be added to the home screen, how each platform installs, the 開演準備 guide, and the install analytics.

### Modified Capabilities

- `components/infrastructure/fan/web/global/pwa-install-banner`: retired; every requirement moves to `home-screen-install` and `prompt-card`.
- `components/infrastructure/fan/web/global/signup-prompt-banner`: retired; its copy and behaviour move to `prompt-card`.
- `components/infrastructure/fan/web/global/app-shell`: the route area no longer reserves a banner's height; it ends above docked controls; the navigation bar stays still into the Timetable; the install dialog scenario starts from the new offers; the loading prelude computes the card's visibility.
- `components/infrastructure/fan/web/global/action-menu`: the action menu sinks for a snack bar only; the tab pages' launcher offers 「ホーム画面に追加」 before Settings while the app can be installed.
- `components/infrastructure/fan/web/global/snack-bar`: snack bars sit above the navigation bar or a docked control; no banner placement.
- `components/infrastructure/fan/web/global/bottom-nav-bar`: the state layer sits inside the pill; the notch scenario no longer names a banner.
- `components/infrastructure/fan/web/global/page-header`: 64 px tall, 8 px block padding, `outline-variant` bottom border.
- `components/infrastructure/fan/web/global/ui-primitives`: the loaded-content fade uses the slow effects curve; a new requirement for images loaded from the network; the compact button scenario names the prompt card's action instead of a banner.
- `components/infrastructure/fan/web/global/concert-sheet`: the hero image follows the shared image requirement.
- `components/infrastructure/fan/web/global/notification-prompt`: on iPhone and iPad without the app on the home screen, the push offer's place offers 「ホーム画面に追加」 instead of 「設定」.
- `components/infrastructure/fan/web/global/post-signup-dialog`: the install step and the iOS step open the 開演準備 guide instead of listing the steps in the dialog.
- `components/infrastructure/fan/web/global/timetable-grid`: the deal-in starts at 40% of the row.
- `components/infrastructure/fan/web/route/discovery`: the first field bleeds in; the swap tile's snack scenario cites the renamed snack bar requirement.
- `components/infrastructure/fan/web/route/timetable`: the signup banner requirement is replaced by the prompt card.
- `components/infrastructure/fan/web/route/my-artists`: the signup banner requirement is replaced by the prompt card; the guest hype scenarios name the card.
- `components/infrastructure/fan/web/route/settings`: a 「ホーム画面に追加」 row heads 通知とサウンド while the app can be installed.
- `stories/sign-up-or-sign-in`: sign-up starts from the prompt card instead of the banners.
- `stories/track-ticket-journey`: the later sign-up in two scenarios starts from the prompt card.
- `stories/set-hype-for-an-artist`: a guest's hype change shows the sign-up card again.
- `stories/complete-onboarding`: the Timetable tab stays on Discovery below 100% of the onboarding progress.
- `stories/roam-app-as-guest`: the timetable stays reachable by its address; its tab is held below 100%.

No entity, entity behaviour or usecase changes: every change is in the fan web app.

## Impact

- **frontend**: `src/components/pwa-install-banner/` and `src/components/signup-prompt-banner/` are replaced by a `prompt-card` component and an install guide; `src/styles/bottom-banner.css` and `bottom-banner-cue.css` are deleted; `app-shell` gains a bottom dock; `pwa-install-service` gains dismissal memory and placements; the navigation tab, page header, timetable grid, concert cover, ticket stage, concert sheet hero, artist bubbles and the stylesheets listed in design.md change; e2e `bottom-banners.spec.ts` and `pwa-install-prompt.spec.ts` are rewritten.
- **specification**: `docs/analytics/event-catalog.md` adds `prompt_card.shown` and `prompt_card.dismissed`, adds `placement` to `pwa.install.answered` and retires `pwa.install.banner_shown`.
- **Analytics**: the change replaces the measured install banner, so the install funnel is re-measured by placement (`prompt_card.shown`, `prompt_card.dismissed`, `pwa.install.answered` with `placement`, `pwa.installed`). Sign-ups from the card keep the `auth.started` sources `timetable_prompt` and `my_artists_prompt`. The other changes alter no fan action and need no event.
- No backend, proto or infrastructure change.
