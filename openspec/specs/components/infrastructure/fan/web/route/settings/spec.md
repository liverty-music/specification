# Settings

## Purpose

Provides the settings screen where a user manages their account, push notification and language preferences, and analytics and session-replay consent, adapting its account section for guests and signed-in users alike.

## Requirements

### Requirement: Settings exposes Analytics and Session-replay opt-out toggles
The settings page SHALL present two independent opt-out toggles under the サービス改善の協力 section: **Analytics** (controls PostHog event capture, identification, and persistent storage) and **Session replay** (controls session recording only), each with a plain-language description. Both SHALL default to on for authenticated users.

The pre-opt-out field formerly named `marketingMeasurement` SHALL be renamed `sessionReplay`; the persisted consent-state version SHALL bump and migrate `v1` payloads.

#### Scenario: Both toggles default to on
- **WHEN** an authenticated user opens the settings page without having changed either toggle
- **THEN** the Analytics toggle SHALL render as on
- **AND** the Session-replay toggle SHALL render as on
- **AND** each toggle SHALL be independently controllable

#### Scenario: User disables session replay but keeps event analytics
- **WHEN** the user turns the Session-replay toggle off and leaves Analytics on
- **THEN** the application SHALL call `posthog.set_config` to stop session recording
- **AND** the application SHALL continue capturing catalogue events and SHALL keep the identified profile active

### Requirement: The consent section links the Privacy Policy once
The サービス改善の協力 section SHALL carry one sentence below its toggles with an inline link to the Privacy Policy; it SHALL NOT add a Privacy Policy row of its own (the About section holds the only one).

#### Scenario: One Privacy Policy link next to the toggles
- **WHEN** the サービス改善の協力 section is displayed
- **THEN** one sentence below its card links to the in-app Privacy Policy (`/legal/privacy`)
- **AND** the section contains no Privacy Policy row

---

### Requirement: Analytics opt-out state is persisted and user-controllable from settings
The application SHALL persist the user's per-purpose opt-out state and SHALL let the user change it at any time from the settings page. Turning Analytics off SHALL stop identified tracking immediately; turning it back on SHALL resume identified tracking.

#### Scenario: User opts out of analytics from settings
- **WHEN** the user turns the Analytics toggle off
- **THEN** the application SHALL call `posthog.opt_out_capturing()` immediately
- **AND** the application SHALL persist the updated opt-out state
- **AND** subsequent navigation SHALL NOT emit any identified PostHog event

#### Scenario: User re-enables analytics after opting out
- **WHEN** a user who previously opted out turns Analytics back on
- **THEN** the application SHALL call `posthog.opt_in_capturing()` to clear the persisted opt-out flag (which `identify()` does not clear on its own)
- **AND** the application SHALL invoke deferred PostHog initialisation if not already initialised
- **AND** the application SHALL call `posthog.identify(user.id.value, properties)` with the user's `UserId`
- **AND** because capture was fully suppressed while opted out, the anonymous profile carries no opted-out telemetry, so the `identify` merge cannot link opted-out events to the user's identity (no preceding `reset()` is required)
- **AND** the application SHALL emit subsequent events normally

### Requirement: Persistent auth entry point in Settings

The system SHALL provide an always-reachable sign-in / sign-up entry point for guests from the `'discovery'` step onward, so a returning user who entered the guest flow can authenticate without completing onboarding. This entry point is hosted in Settings (see `settings` spec).

#### Scenario: Guest reaches auth entry during early onboarding

- **WHEN** a guest user is at the `'discovery'` step or later
- **AND** the user opens Settings
- **THEN** the system SHALL present a sign-in / sign-up call to action

#### Scenario: Returning user recovers from mis-tapping Get Started

- **WHEN** a user taps [Get Started] on Welcome and enters the guest discovery step
- **AND** the user actually intended to log in
- **THEN** the user SHALL be able to open Settings and start sign-in without first satisfying any onboarding progression condition

### Requirement: Stale subscription self-healing on settings load

For a signed-in fan whose account is loaded, who granted the notification permission and did not turn notifications off on this browser, the system SHALL bring the browser's push subscription and the one stored in the backend together by itself, whichever of the two is missing (see "A browser that lost its push subscription gets a fresh one"). For anybody else it SHALL NOT subscribe or register the browser by itself.

#### Scenario: Self-heal on settings page load

- **WHEN** the settings page loads for a signed-in fan whose account is loaded and who did not turn notifications off on this browser
- **AND** `PushManager.getSubscription()` returns a non-null subscription
- **AND** `PushSubscriptionService.Get` returns `NOT_FOUND` for that endpoint
- **THEN** the system SHALL call `PushSubscriptionService.Create` with the browser's existing subscription material
- **AND** on success, the UI toggle SHALL reflect the ON state
- **AND** the user SHALL NOT be prompted to re-grant notification permission

#### Scenario: Self-heal failure degrades to OFF

- **WHEN** the self-heal `subscribe()` or `Create` call fails
- **THEN** the UI toggle SHALL reflect the OFF state
- **AND** the system SHALL surface the error via standard frontend error handling
- **AND** SHALL NOT swallow the failure silently

### Requirement: A browser that lost its push subscription gets a fresh one

When the browser has no active push subscription (e.g., after the push service invalidated it, a `410 Gone` cleanup on the backend, a PWA reinstall, or site-data clearing), even though permission is still granted, the system SHALL, for a signed-in fan with a loaded account who did not turn notifications off, create a fresh browser subscription with the configured VAPID application server key and register it via `PushSubscriptionService.Create`. Such a fan SHALL NOT stay silently unsubscribed.

#### Scenario: Auto re-subscribe when browser has no subscription but permission is granted

- **WHEN** the app resolves push state (e.g., on settings page load or app startup)
- **AND** the fan is signed in, the account is loaded and the fan did not turn notifications off on this browser
- **AND** browser notification permission is `granted`
- **AND** `PushManager.getSubscription()` returns `null`
- **THEN** the system SHALL call `PushManager.subscribe()` with the configured VAPID application server key
- **AND** SHALL register the resulting subscription via `PushSubscriptionService.Create`
- **AND** on success the UI toggle SHALL reflect the ON state
- **AND** the user SHALL NOT be prompted to re-grant notification permission

### Requirement: Without permission Settings offers to enable push

When browser notification permission is NOT granted, the system SHALL surface an OFF/re-enable affordance for push rather than silently doing nothing.

#### Scenario: No self-heal when browser has no subscription

- **WHEN** the settings page loads
- **AND** `PushManager.getSubscription()` returns `null`
- **AND** browser notification permission is NOT `granted`
- **THEN** the UI toggle SHALL reflect the OFF state
- **AND** the system SHALL NOT call `Create` or `Get`
- **AND** the system SHALL offer the user an affordance to enable notifications

### Requirement: Subscription registration failures are observable on the client

Push subscription registration (`PushManager.subscribe()` and the `PushSubscriptionService.Create` RPC) SHALL NOT fail silently. Failures SHALL be logged on the client and reflected in the notification toggle state, so a user who believes they enabled notifications is not left silently unsubscribed.

#### Scenario: subscribe() throws during enable

- **WHEN** the user enables notifications
- **AND** `PushManager.subscribe()` throws
- **THEN** the failure SHALL be logged on the client
- **AND** the UI toggle SHALL reflect the OFF (not-enabled) state
- **AND** the user SHALL NOT be shown a success state

### Requirement: Push Notification Toggle
The system SHALL allow users to control push notification delivery for the current browser session. The toggle's displayed state SHALL be derived from the backend push subscription record combined with the browser's `PushManager` state — never from `localStorage`. The memory of "Notifications turned off stay off" is apart from that state and SHALL NOT change what the toggle shows.

#### Scenario: Toggle state on page load — subscribed on this browser
- **WHEN** the Settings page loads
- **AND** `PushManager.getSubscription()` returns a non-null subscription
- **AND** `PushSubscriptionService.Get(endpoint)` returns an existing `PushSubscription`
- **THEN** the Push Notifications toggle SHALL display ON

#### Scenario: Toggle state on page load — not subscribed on this browser
- **WHEN** the Settings page loads
- **AND** `PushManager.getSubscription()` returns `null`
- **THEN** the Push Notifications toggle SHALL display OFF
- **AND** the system SHALL NOT call `PushSubscriptionService.Get` for a non-existent endpoint

#### Scenario: Toggle state on page load — browser has subscription but backend does not (self-heal)
- **WHEN** the Settings page loads
- **AND** `PushManager.getSubscription()` returns a non-null subscription
- **AND** `PushSubscriptionService.Get` returns `NOT_FOUND`
- **THEN** the system SHALL call `PushSubscriptionService.Create` with the browser's existing subscription material
- **AND** on success, the Push Notifications toggle SHALL display ON
- **AND** the user SHALL NOT be shown a permission prompt during self-heal

#### Scenario: Toggling notifications ON
- **WHEN** a user toggles the Push Notifications switch ON
- **THEN** the system SHALL call `PushManager.subscribe()` and `PushSubscriptionService.Create` with the resulting subscription material
- **AND** on success, the toggle SHALL reflect ON
- **AND** the system SHALL remove the memory that notifications were turned off, and SHALL NOT write any `localStorage` flag for the toggle's state

#### Scenario: Toggling notifications OFF (this browser only)
- **WHEN** a user toggles the Push Notifications switch OFF
- **THEN** the system SHALL call `PushSubscriptionService.Delete(endpoint)` with the current browser's endpoint
- **AND** the system SHALL call `PushSubscription.unsubscribe()` on the browser subscription object
- **AND** other browsers registered by the same user SHALL continue to receive notifications
- **AND** the browser SHALL remember that notifications were turned off
- **AND** the toggle SHALL reflect OFF

#### Scenario: Toggle state is not cached in localStorage
- **WHEN** the Settings page is rendered
- **THEN** the system SHALL NOT read `localStorage['userNotificationsEnabled']` to determine toggle state
- **AND** the `userNotificationsEnabled` key SHALL NOT appear in the `StorageKeys` catalog

#### Scenario: Turning OFF while the server cannot be reached
- **WHEN** a user toggles the switch OFF and `PushSubscriptionService.Delete` fails with Unavailable
- **THEN** the browser subscription is ended all the same, the browser SHALL remember that notifications were turned off, and the toggle SHALL reflect OFF

### Requirement: About Section
The system SHALL provide access to legal and licensing information via in-app routes, and a way to contact support. The About section SHALL hold the only Privacy Policy row on the Settings page.

#### Scenario: Legal links
- **WHEN** the About section is displayed
- **THEN** the system SHALL show links to Terms of Service, Privacy Policy, and Licenses and Credits (「ライセンスとクレジット」)
- **AND** each link SHALL target its in-app route (`/legal/terms`, `/legal/privacy`, `/legal/licenses`) rather than an external URL
- **AND** tapping a link SHALL navigate to the corresponding in-app legal document page

#### Scenario: Contact support
- **WHEN** a fan taps the お問い合わせ (Contact) row in the About section
- **THEN** the device's mail app opens a new message to the support email address

### Requirement: Sign Out
The system SHALL allow authenticated users to sign out of their account. The Sign Out control SHALL be rendered only when the user is authenticated and SHALL be hidden for guest (unauthenticated) users. It SHALL stand apart from every other control, in a group of its own below the About section with at least 24px between them, so a tap meant for another row never reaches it. Only the Delete account control SHALL come after it.

#### Scenario: Sign out action
- **WHEN** an authenticated user taps the "Sign Out" button and confirms in the dialog
- **THEN** the system SHALL clear the user's authentication session
- **AND** the system SHALL navigate to the Landing Page
- **AND** the Sign Out button SHALL be visually distinct (e.g., red text) and positioned at the bottom of the settings list, above only the Delete account control

#### Scenario: Sign out apart from account rows
- **WHEN** an authenticated user views the end of the About section
- **THEN** the Sign Out control SHALL be in a separate group below it, at least 24px away from the section's last row, not adjoining any row

#### Scenario: Sign out hidden for guests
- **WHEN** an unauthenticated (guest) user views the Settings page
- **THEN** the system SHALL NOT render the Sign Out control

### Requirement: Signing out asks for confirmation
Activating Sign Out SHALL open a modal confirmation dialog whose Cancel control receives initial focus; only confirming SHALL sign the user out, and Cancel or Escape SHALL close the dialog with the user still signed in.

#### Scenario: Sign out asks first
- **WHEN** an authenticated user taps the "Sign Out" button
- **THEN** a modal dialog asks 「サインアウトしますか？」 and says the fan will sign in again with a passkey next time
- **AND** the dialog's Cancel control has focus

#### Scenario: Sign out cancelled
- **WHEN** the user presses Cancel or Escape in the sign-out dialog
- **THEN** the dialog closes and the user stays signed in on the Settings page

### Requirement: Guest-Adaptive Account Section

The system SHALL adapt the Settings page to authentication state. For guests, the system SHALL present the sign-in / sign-up call to action as a visually emphasized hero placed at the TOP of the Settings page (before the preferences content), and SHALL hide account-bound controls (email address, email verification status, sign-out). For authenticated users, the system SHALL NOT render the guest hero, and the ACCOUNT section, first on the page, SHALL present the existing account controls.

#### Scenario: Guest sees a prominent sign-in hero at the top

- **WHEN** an unauthenticated user views the Settings page
- **THEN** the system SHALL render a guest call-to-action hero at the top of the page, above the preferences content
- **AND** the hero SHALL be visually distinct from the standard list cards (e.g. brand-tinted background and a filled primary action)
- **AND** the hero SHALL offer a primary "ログイン" action and a secondary "新規登録" action that initiate the OIDC sign-in / sign-up flow
- **AND** the email address row, its verification badge and its action SHALL NOT be rendered

#### Scenario: Authenticated user sees account controls and no guest hero

- **WHEN** an authenticated user views the Settings page
- **THEN** the system SHALL NOT render the guest hero
- **AND** the ACCOUNT section, first on the page, SHALL render the email address, its verification badge and its action
- **AND** the Sign Out control SHALL be rendered in its own group near the bottom of the page

### Requirement: Guest Language Preference

The system SHALL allow a guest user to change the display language from
Settings. For guests, the change SHALL apply to the active locale only and
SHALL NOT call `UserService.SetPreferredLanguage` (nothing is persisted
without an account). The language selector's selected-state indicator
and the Language row SHALL derive from an observable current-language
value — NOT from a one-time read of the active locale that cannot be observed
— so they reflect the active locale reactively for guests.

#### Scenario: Guest changes language

- **WHEN** an unauthenticated user selects a language different from the current one
- **THEN** the system SHALL change the active locale
- **AND** all UI text SHALL immediately update to the selected language
- **AND** the system SHALL NOT call `UserService.SetPreferredLanguage`

#### Scenario: Selector highlight follows the active locale for guests

- **WHEN** an unauthenticated user changes the language (e.g. English → 日本語)
- **AND** subsequently reopens the language selector
- **THEN** the selector SHALL highlight the newly active language (日本語)
- **AND** SHALL NOT continue highlighting the previously active language
- **AND** the Settings "Language" row SHALL display the newly active language name

#### Scenario: Guest home area sourced from the user store

- **WHEN** an unauthenticated user views or changes "My Home Area"
- **THEN** the system SHALL read and write the home-area code via the user data store
  (backed by guest local storage for a guest) rather than branching on auth state
  at the call site

### Requirement: Toggle Control Layout Integrity

The system SHALL render each Settings toggle switch at a fixed control size whose visual thumb remains fully contained within the toggle track and within the enclosing card, independent of the length of any adjacent label or description in the same row. The toggle track SHALL NOT shrink below its declared size when competing for horizontal space with sibling content.

#### Scenario: Toggle paired with a long multi-line description

- **WHEN** a toggle row is rendered with a description long enough to wrap onto multiple lines
- **THEN** the toggle track SHALL retain its declared control width (it SHALL NOT collapse)
- **AND** the toggle thumb SHALL remain fully inside the track in both the ON and OFF positions
- **AND** no part of the thumb or track SHALL overflow the right edge of the enclosing card

#### Scenario: Toggle vertical alignment against multi-line content

- **WHEN** a toggle row's text column spans multiple lines
- **THEN** the toggle control SHALL align to the first line of the label it controls rather than floating to the vertical centre of the whole text block

#### Scenario: Toggle beside a single line
- **WHEN** a toggle row has no description
- **THEN** the toggle control is centred on the label

### Requirement: Expandable Toggle Description

The system SHALL allow a toggle row's descriptive text to be collapsed by default and expanded on demand, without compromising the accessibility semantics of the switch. The expand/collapse control and the switch SHALL be distinct, sibling interactive elements — the switch SHALL NOT contain another interactive control.

#### Scenario: Collapsed description with expand affordance

- **WHEN** a toggle row has a collapsible description and is in the collapsed state
- **THEN** the description SHALL NOT be rendered (the label and the expand affordance serve as the summary)
- **AND** an expand affordance (e.g. a rotating chevron) SHALL be shown next to the label's last line to indicate more content is available

#### Scenario: Expanding and collapsing the description

- **WHEN** the user activates the description's disclosure control
- **THEN** the full description SHALL be revealed and the disclosure control's `aria-expanded` state SHALL reflect "true"
- **AND** activating it again SHALL collapse the description and set `aria-expanded` to "false"
- **AND** toggling the disclosure SHALL NOT change the switch's on/off value

#### Scenario: Switch remains operable and accessibly separate

- **WHEN** a toggle row presents both a disclosure control and a switch
- **THEN** the switch SHALL expose `role="switch"` with `aria-checked` reflecting its value
- **AND** the switch SHALL be an interactive element that is a sibling of (not a descendant of) the disclosure control
- **AND** the switch's activation target SHALL be at least 24px on both axes (WCAG 2.5.8 AA), with the adjacent disclosure control providing a larger neighbouring target — the track sits aligned with the other rows' trailing controls

#### Scenario: No expand affordance when nothing to expand

- **WHEN** a toggle row has no description, or a description that fits within the collapsed length
- **THEN** no expand affordance SHALL be shown

### Requirement: Platform-Conditional Sound Effects Hint

The Settings page SHALL only show the iOS-specific sound-effects behavior hint on iOS devices. On non-iOS platforms the system SHALL NOT display a hint that references iOS-only behavior.

#### Scenario: iOS device shows the iOS hint

- **WHEN** the Settings page is rendered on an iOS device
- **THEN** the sound-effects row SHALL display the iOS-specific hint about the device's silent/manner mode

#### Scenario: Non-iOS device does not show the iOS hint

- **WHEN** the Settings page is rendered on a non-iOS platform (Android, desktop)
- **THEN** the sound-effects row SHALL NOT display the iOS-specific hint

### Requirement: Language Selector Single-Select Semantics
The language selection UI SHALL be exposed to assistive technology as a single-select control so screen-reader users can perceive which language is active and that exactly one may be chosen. A visual-only `data-selected` highlight with an `aria-hidden` check icon SHALL NOT be the sole indicator of selection.

#### Scenario: Language options form a radiogroup
- **WHEN** the language selection UI is displayed
- **THEN** the option container SHALL expose `role="radiogroup"` (or use native `<input type="radio">`) with an accessible group name
- **AND** each language option SHALL expose `role="radio"` (or be a native radio) with `aria-checked` reflecting whether it is the active language
- **AND** the currently active language option SHALL have `aria-checked="true"` and all others `aria-checked="false"`

#### Scenario: Selected language is announced
- **WHEN** a screen-reader user navigates the language options
- **THEN** the active option SHALL be announced as the checked/selected radio
- **AND** selection state SHALL NOT depend on a CSS `data-selected` attribute or an `aria-hidden` check icon alone

---

### Requirement: Toggle Hint Association And Disabled Push Row
Descriptive hint text for a toggle row SHALL be programmatically associated with its control, and a control that is unavailable due to missing configuration SHALL remain discoverable by assistive technology.

#### Scenario: Toggle hint associated via aria-describedby
- **WHEN** a toggle row (`role="switch"`) has accompanying hint/description text
- **THEN** the switch SHALL reference that text via `aria-describedby`

#### Scenario: VAPID-unavailable push row stays discoverable
- **WHEN** push notifications are unavailable because the VAPID public key is missing
- **THEN** the push row SHALL use `aria-disabled="true"` plus an explanation rather than the native `disabled` attribute (which removes the control from assistive-technology discovery)

---

### Requirement: Settings Group List Semantics
Each Settings card SHALL expose list semantics so assistive technology announces a bounded list of items rather than a flat run of buttons interspersed with separator noise.

#### Scenario: Cards expose list semantics
- **WHEN** a Settings card containing multiple rows is rendered
- **THEN** the card SHALL use `role="list"` (or `<ul>`) with each row as a `role="listitem"` (or `<li>`)
- **AND** decorative `<hr>` separators between rows SHALL be removed (visual separation handled by CSS)

---

### Requirement: Email And Verification Badge Association
The account email and its verification badge SHALL be programmatically associated, and verification status SHALL be conveyed by more than color alone.

#### Scenario: Badge associated with email and not color-only
- **WHEN** the account section renders the email address and the Verified / Not-verified badge
- **THEN** the badge SHALL be programmatically associated with the email (e.g., via `aria-describedby` or an accessible-name relationship)
- **AND** the badge SHALL convey status with a non-color cue (text and/or icon) in addition to color

---

### Requirement: The fan edits their name and phone number

The settings screen SHALL show the fan's saved full name and phone number as one row in the Name on your tickets (チケットの名義) section, say that they are shown on the face of the fan's tickets, and let the fan change them with UserService.Update. Tapping the row SHALL open a bottom sheet with the name and phone fields and a save action. A phone number SHALL be entered in the domestic form and sent in E.164 form.

#### Scenario: Fan changes their phone number
- **WHEN** a fan with the saved phone number 090-1234-5678 opens the row, enters 090-9876-5432, saves and confirms
- **THEN** UserService.Update is called with `+819098765432`, the sheet closes and the row shows the new number

#### Scenario: No details saved yet
- **WHEN** a fan who never gave a name or phone number opens the settings screen
- **THEN** the row says that no name is saved, and tapping it opens the sheet with both fields empty and ready to fill in

### Requirement: Changing the name on the tickets asks for confirmation

Saving a change of the fan's name or phone number SHALL first open a modal confirmation dialog that shows the new name and phone number and says that the tickets the fan holds will show them; Cancel SHALL receive initial focus, and only confirming SHALL call UserService.Update.

#### Scenario: Saving asks first
- **WHEN** a fan changes their name in the sheet and saves
- **THEN** a modal dialog shows the new name and phone number and says 「保有中のチケットの券面もこの名義に変わります」
- **AND** UserService.Update has not been called yet

#### Scenario: Fan cancels the confirmation
- **WHEN** the fan presses Cancel or Escape in that dialog
- **THEN** UserService.Update is not called and the sheet stays open with the fan's input

### Requirement: Guest hero offers sign-in help

The guest call-to-action hero at the top of the Settings page SHALL show a "can't sign in" text link below its sign-in and sign-up actions that opens the sign-in help screen.

#### Scenario: Guest opens sign-in help from Settings

- **WHEN** an unauthenticated user taps "can't sign in" in the Settings guest hero
- **THEN** the app navigates to `/sign-in-help`

### Requirement: Passkey management requires a recent sign-in

For a signed-in fan, the ACCOUNT section SHALL show a Passkeys row that opens passkey management. Opening passkey management SHALL send the fan to the hosted login to sign in again, every time, however recently the fan signed in, and SHALL return them to passkey management afterwards. The access gained this way SHALL last only while passkey management stays open: leaving it, or reloading the app, SHALL require signing in again.

#### Scenario: Recent sign-in

- **WHEN** a fan who signed in 2 minutes ago opens the Passkeys row
- **THEN** the hosted login asks the fan to sign in again, and after it succeeds passkey management opens

#### Scenario: Older sign-in

- **WHEN** a fan who signed in 3 days ago opens the Passkeys row
- **THEN** the hosted login asks the fan to sign in again, and after it succeeds passkey management opens

#### Scenario: Re-opening after leaving

- **WHEN** the fan leaves passkey management and opens it again a minute after signing in again
- **THEN** the hosted login asks the fan to sign in again

### Requirement: Passkey management lists, adds and removes passkeys

Passkey management SHALL list every passkey registered for the fan's identity. Each passkey SHALL be shown by its provider name when its Passkey record has one, otherwise by its name, or "Passkey" when it has neither, and SHALL show the date it was added when it has a Passkey record. A passkey without a record (added before records were kept, or whose change was never announced) SHALL be shown by its name without a date; when the records cannot be read, every passkey SHALL be shown so.

#### Scenario: Two passkeys

- **WHEN** a fan with passkeys named `Apple iPhone, iOS, Mobile Safari` and `Windows, Chrome` opens passkey management
- **THEN** both are listed with those names and both offer removal

#### Scenario: Recorded passkey

- **WHEN** a listed passkey named `Google Pixel 9, Android, Chrome` has a Passkey record with provider name `Google Password Manager`, added on 2026-10-20
- **THEN** it is shown as `Google Password Manager` with the date 2026-10-20

#### Scenario: Passkey without a record

- **WHEN** a listed passkey named `Windows, Chrome` has no Passkey record
- **THEN** it is shown as `Windows, Chrome` without a date

### Requirement: Passkey management adds a passkey on the device in hand

Passkey management SHALL offer to add a passkey on the device in hand, which opens the hosted login to create it and returns to passkey management, where the new passkey is listed. Before the fan leaves, it SHALL say that a creation that does not finish is left with the hosted login's back action, which returns here.

#### Scenario: Add a passkey on this device

- **WHEN** the fan taps add and creates a passkey on the device in hand
- **THEN** passkey management lists one more passkey

### Requirement: The add action says when no passkey is created

Next to the add action, passkey management SHALL say that no passkey is created when the device's passkey manager already holds one for the account, and that the device can then sign in with it as it is.

#### Scenario: Device that already holds a passkey

- **WHEN** a fan views passkey management
- **THEN** the add action is accompanied by the note that no passkey is created when the device's passkey manager already holds one for the account

### Requirement: Passkey management says how adding a passkey went

When the fan comes back to passkey management from the hosted login it opened to create a passkey, whether the creation finished or the fan went back, passkey management SHALL compare the list with the one before leaving and SHALL say the outcome once per attempt in a snack: that the passkey was added, or that no passkey was added and that a device whose passkey manager already holds one can sign in with it as it is.

#### Scenario: Passkey added

- **WHEN** the fan comes back from the hosted login with one more passkey listed than before
- **THEN** a snack says the passkey was added

#### Scenario: Passkey not added

- **WHEN** the fan comes back from the hosted login, by finishing or by going back, and the list is the same as before
- **THEN** a snack says no passkey was added and that a device whose passkey manager already holds one can sign in with it as it is

### Requirement: Passkey management removes a passkey after a confirmation

Each listed passkey SHALL offer removal behind a confirmation that says the passkey is also kept by the device's passkey manager and should be deleted there too; after confirming, the passkey SHALL no longer be listed and SHALL no longer sign in. When only one passkey is listed, its removal SHALL be disabled with the explanation that the last passkey cannot be removed and that another passkey must be added first.

#### Scenario: Remove a passkey

- **WHEN** the fan removes `Windows, Chrome` and confirms
- **THEN** it is no longer listed and can no longer sign in to the account

#### Scenario: Last passkey

- **WHEN** only one passkey is listed
- **THEN** its removal is disabled and the explanation is shown

### Requirement: Passkey management says what failed

When the list of passkeys cannot be read or a removal fails, passkey management SHALL say so and offer to try again, and SHALL keep the list as it was.

#### Scenario: Removal fails

- **WHEN** a removal fails
- **THEN** passkey management says so, offers to try again and still lists the passkey

### Requirement: The verification badge shows the current state

For a signed-in fan, the email verification badge SHALL reflect whether the User's email is verified, read again each time Settings opens and each time the fan returns to its tab, not only at sign-in. In Japanese the badge SHALL read 確認済み for a verified address and 未確認 for an address that is not verified. When the address has been verified since sign-in, on this device or another, the badge SHALL show 確認済み. When the state cannot be read, the badge SHALL keep the last known state.

#### Scenario: Verified on another device

- **WHEN** a fan signed in on a laptop before verifying, verifies from their phone, and returns to Settings on the laptop
- **THEN** the badge shows 確認済み and the row's action is 「変更」

#### Scenario: Not yet verified

- **WHEN** a fan whose address is not verified opens Settings in Japanese
- **THEN** the badge shows 未確認 and the row's action is 「確認する」

#### Scenario: State cannot be read

- **WHEN** reading the current state fails
- **THEN** the badge keeps showing the last known state

### Requirement: Delete account entry below Sign Out

For a signed-in fan, Settings SHALL show a 「アカウントを削除」 (Delete account) control below the Sign Out control, in a group of its own at least 24px away from it, that opens the withdrawal screen. It SHALL NOT be shown to a guest.

#### Scenario: Signed-in fan

- **WHEN** a signed-in fan views Settings
- **THEN** the Delete account control is shown below Sign Out, apart from it, and opens the withdrawal screen

#### Scenario: Guest

- **WHEN** a guest views Settings
- **THEN** no Delete account control is shown

### Requirement: Settings sections follow a fixed order

The Settings page SHALL show its sections in this order: Account (アカウント), Name on your tickets (チケットの名義), Notifications and sound (通知とサウンド: Add to home screen, while the fan is offered installing, Push Notifications, Sound Effects and its volume, in this order), Display and controls (表示と操作: My Home Area, Language, Left-handed mode and Animation), Help improve the service (サービス改善の協力), About (このアプリについて), then the Sign Out group and the Delete account group.

#### Scenario: Signed-in fan sees the account first

- **WHEN** a signed-in fan opens Settings
- **THEN** the section titles read, from top to bottom, アカウント, チケットの名義, 通知とサウンド, 表示と操作, サービス改善の協力, このアプリについて
- **AND** the Sign Out group and then the Delete account group follow About

### Requirement: A guest's Settings start with the sign-in hero

For a guest, the sign-in hero SHALL come first on the Settings page and the sections that need an account (Account, Name on your tickets, Sign Out, Delete account, and the Push Notifications row) SHALL NOT be shown; the remaining sections keep the same relative order.

#### Scenario: Guest sees the hero, then the preferences

- **WHEN** a guest opens Settings
- **THEN** the sign-in hero comes first, followed by 通知とサウンド (Sound Effects only), 表示と操作, サービス改善の協力 and このアプリについて
- **AND** no Account, Name on your tickets, Sign Out or Delete account section is shown

### Requirement: Each Settings row has its own icon

Two rows on the Settings page SHALL NOT show the same icon, so an icon never suggests that two different settings are the same thing. Rows of the About section stay iconless.

#### Scenario: Consent rows and Passkeys

- **WHEN** a signed-in fan views Settings
- **THEN** the two consent toggles and the Passkeys row each show an icon that no other row shows

### Requirement: Identity verification strength is stated in everyday words

When the identity verification (本人確認, identity check) row shows how strongly a verified fan is known to hold one account, it SHALL say so in everyday words, not in terms such as "dedupe". In Japanese a strong check SHALL read 「1人1アカウントを確実に確認済み」 and a weaker check 「1人1アカウントを簡易的に確認済み」.

#### Scenario: Fan verified with My Number Card

- **WHEN** a fan verified with マイナンバーカード opens Settings in Japanese
- **THEN** the identity verification row reads 「1人1アカウントを確実に確認済み」 and no row contains the word 重複排除

### Requirement: Consent toggles invite the fan to help, in plain words

The Settings page SHALL present the analytics consent toggles using labels and descriptions that name the consent *purpose* (what the data is used for) in words a fan without technical knowledge understands, and that invite the fan to help improve the service. They SHALL NOT name the data's processing *geography*, and SHALL NOT call the data anonymous, because a signed-in fan's data is tied to their account.

#### Scenario: No anonymity claim

- **WHEN** either consent toggle's description is shown, in any language
- **THEN** it SHALL NOT describe the data as anonymous or anonymised

### Requirement: The onboarding consent notice makes no false claim

The onboarding consent notice SHALL follow the rule of the Settings consent toggles: its introduction SHALL be true for a guest and for a signed-in fan, so it SHALL NOT call the analytics anonymous and SHALL say that they are linked to the account while the fan is signed in.

#### Scenario: Consent notice makes no anonymity claim

- **WHEN** the onboarding consent notice's introduction is shown, in any language
- **THEN** it SHALL NOT describe the data as anonymous or anonymised
- **AND** it SHALL say that the analytics are linked to the account while the fan is signed in

### Requirement: Each consent purpose keeps its opt-out in Settings

Each analytics consent toggle SHALL remain a persistent, user-controlled opt-out for its purpose. The Settings page SHALL NOT present a per-region ("domestic" vs "overseas") processing toggle, and SHALL NOT remove a consent purpose's Settings opt-out while that purpose can be granted at signup.

#### Scenario: Settings opt-out persists for a purpose granted at signup

- **WHEN** a user granted a consent purpose at the signup consent screen
- **THEN** the Settings page SHALL render a corresponding toggle that lets the user withdraw that consent
- **AND** the toggle SHALL reflect the persisted consent state on load

### Requirement: The consent section and the Analytics toggle in Japanese

In Japanese the consent section and its Analytics toggle SHALL read:

- Section 「サービス改善の協力」, introduced by 「Liverty Music はユーザーの皆さんと共に進化していきます。あなたの使い方が、次のアップデートを決める一番の手がかりになります。」
- Analytics: label 「利用状況を共有する」, description 「どの画面で迷ったか、どこでエラーが起きたかを知って、改善に役立てます。名前・メールアドレス・電話番号などは送りません。オフにすると、利用状況を送らなくなります。エラーの情報はオフでも送りますが、アカウントや直前の操作の情報は付けません。」

#### Scenario: Analytics toggle is labeled by its purpose

- **WHEN** the サービス改善の協力 section is rendered
- **THEN** the product-analytics toggle SHALL be bound to the product-analytics consent purpose
- **AND** its label SHALL read 「利用状況を共有する」 in Japanese
- **AND** its description SHALL say that it is used to find where fans get lost and where errors occur, that name, email address and phone number are not sent, that turning it off stops the usage information, and that error information is still sent then, without the account and the steps before the error

### Requirement: The Session replay toggle in Japanese

In Japanese the Session replay toggle SHALL have the label 「画面操作ログを共有する」 and the description 「タップやスクロールの流れを、入力内容や画面の文字を伏せて記録します。わかりにくいボタンや迷いやすい手順を見つけるために使います。オフにしても、他の設定には影響しません。」

#### Scenario: Session-replay toggle is labeled by its purpose

- **WHEN** the サービス改善の協力 section is rendered
- **THEN** the second toggle SHALL be bound to the `sessionReplay` consent purpose
- **AND** its label SHALL read 「画面操作ログを共有する」 in Japanese
- **AND** its description SHALL say that typed input and on-screen text are hidden in the recording, and that turning it off has no effect on other settings

### Requirement: Language preference from the account
The system SHALL allow users to change the display language of the application. While authenticated, the change SHALL be persisted to the backend user row via `UserService.SetPreferredLanguage` and, once applied, also saved on this device per `components/infrastructure/fan/web/global/i18n` "Language Kept Across Sign-in and Sign-out". Settings SHALL NOT read browser local storage for the language preference: the row and the selector derive from the current user's preferred language.

#### Scenario: Displaying language option
- **WHEN** the Settings page is displayed for an authenticated user
- **THEN** the system SHALL show a "Language" row displaying the current language name derived from the current user's preferred language (e.g., "日本語" or "English")
- **AND** the system SHALL NOT read browser local storage to populate this row

#### Scenario: Displaying language option before the account loads
- **WHEN** the Settings page is displayed for an authenticated user whose account has not loaded yet
- **THEN** the system SHALL derive the displayed language name from the currently active locale
- **AND** the system SHALL NOT read browser local storage to populate this row
- **AND** the row SHALL re-evaluate automatically once the account, with its preferred language, has loaded

#### Scenario: Changing language
- **WHEN** a user taps the "Language" row
- **THEN** the system SHALL display a selection UI with available languages: 日本語, English
- **AND** WHEN the user selects a language different from the current one
- **THEN** the system SHALL call `UserService.SetPreferredLanguage` with the new value
- **AND** on success, the system SHALL change the active locale
- **AND** all UI text on the Settings page and throughout the app SHALL immediately update to the selected language
- **AND** the language saved on this device SHALL then hold the selected language, so the first screen after a sign-out opens in it
- **AND** subsequent reads of the current user's preferred language SHALL return the new value (write-through per `user-profile-hydration`)

#### Scenario: Language change RPC failure
- **WHEN** the `SetPreferredLanguage` RPC fails (network or server error)
- **THEN** the active locale SHALL end at the value it held before the change was attempted (the implementation MAY apply the new locale optimistically and revert on failure, consistent with `frontend-i18n`'s "Authenticated language switch RPC failure" scenario; the user-observable end-state SHALL be unchanged)
- **AND** the displayed "Language" row SHALL end at the prior value (since the row is derived from the current user's preferred language, which is restored when the optimistic update is reverted)
- **AND** the language saved on this device SHALL end at the value it held before the change was attempted
- **AND** the system SHALL surface a Snack notification indicating the change could not be saved

#### Scenario: Re-selecting the current language is a no-op
- **WHEN** a user taps the "Language" row and selects the language already in effect
- **THEN** the system SHALL close the selection UI without issuing an RPC
- **AND** no DB write SHALL occur

### Requirement: The screen's address

Settings SHALL be served at `/settings`.

#### Scenario: The screen's address
- **WHEN** a fan opens Settings
- **THEN** the address bar shows `/settings`

### Requirement: The toggle switch is 52 × 32 px and its handle grows while pressed

Each Settings toggle switch SHALL have a track 52 px wide and 32 px high. Its handle SHALL be 16 px across when the switch is off, 24 px across when the switch is on and 28 px across while the switch is pressed, and SHALL move between the two ends over the app's short motion duration. The grown handle SHALL stay inside the track. The switch's activation target stays at least 24 px on both axes, as "Switch remains operable and accessibly separate" states; the track already meets it.

#### Scenario: Switch is turned on

- **WHEN** the fan turns a switch on
- **THEN** the handle moves to the on end and is 24 px across
- **AND** the handle stays inside the 52 × 32 px track

#### Scenario: Switch is pressed

- **WHEN** the fan presses a switch
- **THEN** the handle is 28 px across until the press ends
- **AND** the handle stays inside the track and the switch's size does not change

### Requirement: The toggle switch's handle does not travel under reduced motion

Under reduced motion the handle of a Settings toggle switch SHALL change size and position without movement between the states.

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and turns a switch on
- **THEN** the handle is shown at the on end without moving there

### Requirement: A consent row's description opens and closes with motion

The description under a consent row's label SHALL open and close with a height and opacity transition over the `md.sys.motion.duration.medium2` duration (300 ms) with the `md.sys.motion.easing.standard` easing, instead of appearing and vanishing at once, in browsers that can animate a height to `auto`; elsewhere it fades without growing, and under reduced motion it opens and closes at once. While it is closed it SHALL NOT be rendered, so it is not in the accessibility tree.

#### Scenario: Opening the description

- **WHEN** the fan opens a consent row's description
- **THEN** the description grows to its height and fades in over 300 ms
- **AND** closing it shrinks and fades it out over 300 ms, after which it is not rendered

### Requirement: Every Settings row shares one row layout

Every row of every card on the Settings page, with or without an icon, a current state, a switch, an action or a slider, SHALL use one row layout: a 24 px leading place, the label, its supporting text and a trailing place. A row without an icon SHALL keep the leading place empty, so every label of the page starts at the same distance from the card's edge.

#### Scenario: Labels line up
- **WHEN** a signed-in fan views Settings with sound effects on
- **THEN** the labels of every row, including the volume row and the About rows, start at the same distance from the card's edge

### Requirement: A one-line Settings row is centred

In a Settings row whose text is one line, the icon, the label and the trailing control SHALL be centred on one another, and the row's content SHALL sit with equal space above and below it.

#### Scenario: A switch row without a description
- **WHEN** a signed-in fan views the Push Notifications row
- **THEN** its icon, label and switch are centred on one another and the space above and below them is equal

### Requirement: A Settings row's description spans under its control

A description in a Settings row SHALL span from the label's start to the card's trailing edge, under the trailing control.

#### Scenario: A long description
- **WHEN** a fan opens the Analytics description on a 360 px wide screen
- **THEN** the description spans to the card's trailing edge

### Requirement: Settings stays readable with larger text

With the text size at 130% on a screen 360 px wide, the Settings page SHALL NOT break a label inside a word and SHALL NOT cut off a value the fan entered or chose.

#### Scenario: Home area at larger text
- **WHEN** a fan views Settings at 130% text size
- **THEN** HOMEエリア is not split inside エリア and the phone number is shown whole

### Requirement: The fan can stop the decorative motion

Display and controls (表示と操作) SHALL offer an Animation (アニメーション) switch that turns the app's continuous decorative motion on and off: the action menu's equalizer, the Tickets screen's stage, and the drifting bubbles and water of Discovery. While the fan has not chosen, the switch SHALL follow the device's reduce-motion setting: off when the device asks to reduce motion, on otherwise. The fan's choice SHALL be kept on the device and apply at once, to a guest as to a signed-in fan.

#### Scenario: Turned off
- **WHEN** the fan turns Animation off
- **THEN** the equalizer, the Tickets stage and Discovery's bubbles and water stand still at once, and still do after the app is opened again

#### Scenario: Device asks to reduce motion
- **WHEN** a fan who never touched the switch uses a device that asks to reduce motion
- **THEN** the switch is off, and the equalizer and Discovery's bubbles and water stand still

#### Scenario: Chosen over the device setting
- **WHEN** a fan on a device that asks to reduce motion turns Animation on
- **THEN** the equalizer, the Tickets stage and Discovery's bubbles and water move

### Requirement: Plan row in the Account section

For a signed-in fan, the Account section SHALL hold a 「プラン」 row that shows the fan's current tier (LIVE HOUSE, HALL or ARENA) and opens the Plan screen. A guest SHALL NOT see it.

#### Scenario: HALL fan

- **WHEN** a HALL fan opens Settings
- **THEN** the Account section has a プラン row showing HALL, and tapping it opens `/settings/plan`

### Requirement: The About section links the 特商法 表記

The About section SHALL hold a 「特定商取引法に基づく表記」 row that opens the in-app `/legal/commercial-transactions` page, for a guest and a signed-in fan alike.

#### Scenario: Fan opens the disclosure

- **WHEN** a fan taps 特定商取引法に基づく表記 in the About section
- **THEN** the in-app `/legal/commercial-transactions` page opens

### Requirement: Add to home screen row

While the fan is offered installing (home-screen-install, "Who is offered installing"), the 通知とサウンド section SHALL begin with a row 「ホーム画面に追加」 / "Add to home screen", in the shared Settings row layout with the add-to-home-screen icon and the description 「ワンタップで開けて、新着ライブも届きやすくなるよ」 / "Open it in one tap and get alerts more reliably". Pressing the row SHALL start installing as home-screen-install "Installing by platform" describes. The row SHALL disappear once the app is installed.

#### Scenario: Fan not yet installed
- **WHEN** a signed-in fan who is offered installing opens Settings
- **THEN** 通知とサウンド begins with the 「ホーム画面に追加」 row, followed by Push Notifications

#### Scenario: App opened from the home screen
- **WHEN** a fan opens Settings in the app opened from the home screen
- **THEN** no 「ホーム画面に追加」 row is shown

### Requirement: The fan changes the home area in Settings

The home area row of Settings SHALL show the fan's home area, or that none is set, and open the area choices in a bottom sheet. The chosen area becomes the home: on the account for a signed-in fan, on the device for a guest. The sheet SHALL then close and the row show the new area. When the account's home cannot be saved, the fan SHALL be told and the sheet SHALL stay open for another try.

#### Scenario: The row shows the account's home area

- **WHEN** a signed-in fan opens Settings
- **THEN** the row shows the home area of their account, not one kept on the device, and says it is not set when the account has none

#### Scenario: Opening the area choices

- **WHEN** the fan taps the home area row
- **THEN** a bottom sheet opens with the area choices, their current area marked

#### Scenario: A signed-in fan changes the home area

- **WHEN** a signed-in fan chooses an area
- **THEN** it is saved as the home on their account, the sheet closes, the row shows it, and the Timetable sorts concerts by it on its next load

#### Scenario: A guest changes the home area

- **WHEN** a guest chooses an area
- **THEN** it is kept on the device as the guest's home, and the row shows it

#### Scenario: The home area cannot be saved

- **WHEN** saving a signed-in fan's choice fails
- **THEN** a snack says the HOMEエリア could not be saved, and the sheet stays open with the choices

### Requirement: The header and bottom navigation stay while Settings scrolls

On Settings the page header SHALL stay at the top and the navigation bar at the bottom while the sections scroll between them. When Settings opens, its first section is in view, not behind the header.

#### Scenario: Settings opens at its first section

- **WHEN** the fan opens Settings
- **THEN** the first section and its first row, or the hero for a guest, are in view below the page header

#### Scenario: A long Settings page scrolls

- **WHEN** the sections are longer than the screen
- **THEN** they scroll between the page header and the navigation bar
- **AND** both stay in place

### Requirement: The language sheet closes after a choice

Choosing a language in the language sheet SHALL close it, also when it is the language already in use. A change that fails unexpectedly is not shown as made: the sheet stays open.

#### Scenario: Another language is chosen

- **WHEN** the fan chooses another language and the change is made
- **THEN** the sheet closes
- **AND** the Language row shows the new language

#### Scenario: The language in use is chosen

- **WHEN** the fan chooses the language already in use
- **THEN** the sheet closes and nothing is saved

#### Scenario: The change fails unexpectedly

- **WHEN** applying the choice raises an error other than a failed request
- **THEN** the sheet stays open

### Requirement: The version row shows the release in use

The About section SHALL hold a row 「バージョン」 (EN "Version") that shows the release version of the fan app, to guests and signed-in fans alike, so that a fan who writes to support can name it. Tapping the row SHALL copy the release version and confirm the copy in a snack. An app without a release version (a local build) SHALL show 「—」 in its place.

#### Scenario: Release shown

- **WHEN** a guest opens Settings in release v1.219.0
- **THEN** the row バージョン shows `v1.219.0`

#### Scenario: Release copied

- **WHEN** a fan taps the row バージョン in release v1.219.0
- **THEN** the clipboard holds `v1.219.0`, and a snack confirms the copy

#### Scenario: Local build

- **WHEN** Settings is opened in an app without a release version
- **THEN** the row バージョン shows 「—」

### Requirement: The email row opens the email verification sheet

For a signed-in fan, the email row SHALL show the User's email and one action that opens the email verification sheet: 「確認する」 for an address that is not verified, and 「変更」 for a verified one. After the sheet verified an address, the row SHALL show it as 確認済み without a reload.

#### Scenario: Not verified

- **WHEN** a fan whose email is not verified taps 「確認する」
- **THEN** the sheet opens in the code step

#### Scenario: Verified

- **WHEN** a fan whose email is verified, and who has no EmailVerification, taps 「変更」
- **THEN** the sheet opens in the address step

#### Scenario: Change already asked for

- **WHEN** a fan whose email is verified asked to change to `new@example.com`, closed the sheet and taps 「変更」 again
- **THEN** the sheet opens in the code step for `new@example.com` and nothing is sent

#### Scenario: Changed

- **WHEN** the fan confirms `new@example.com` in the sheet
- **THEN** the row shows `new@example.com` as 確認済み

### Requirement: A changed verification badge is announced

Asynchronous status changes on the Settings page SHALL be announced to assistive technology politely, without moving the focus.

#### Scenario: Badge turns verified

- **WHEN** the email verification badge changes from 未確認 to 確認済み
- **THEN** a screen reader announces it politely

### Requirement: The Account section holds the display name

For a signed-in fan the first row of the Account section SHALL be 「ニックネーム」 (EN "Nickname"), the display name. It SHALL show the fan's display name, or 「未設定」 when there is none, and tapping it SHALL open the display name sheet (global/display-name-sheet). The Name on your tickets (チケットの名義) section SHALL stay the only place on Settings that shows the full name.

#### Scenario: Fan with both names
- **WHEN** a fan with the display name `りん` and the full name 山田 花子 opens Settings
- **THEN** the row ニックネーム shows `りん`, and 山田 花子 is shown only under チケットの名義

#### Scenario: Not set
- **WHEN** a signed-in fan without a display name opens Settings
- **THEN** the row ニックネーム shows 「未設定」

#### Scenario: Guest
- **WHEN** a guest opens Settings
- **THEN** the row ニックネーム is not shown

### Requirement: Notifications turned off stay off

When a fan turns notifications off, the browser SHALL remember it until notifications are turned on again there or the session ends, and the app SHALL NOT subscribe the browser by itself meanwhile. This memory decides only that; the toggle SHALL still show whether the browser is subscribed.

#### Scenario: Next start

- **WHEN** a fan turns notifications off, closes the app and opens it again
- **THEN** the browser is not subscribed and the toggle is off

#### Scenario: Another fan signs in

- **WHEN** fan A turned notifications off and signs out, and fan B signs in on the same browser, which still has the permission
- **THEN** the browser is subscribed for fan B

#### Scenario: Turned on again

- **WHEN** the fan turns notifications on again and the browser loses its push subscription later
- **THEN** the app subscribes the browser again by itself

### Requirement: A consent choice holds in every tab

A change of the Analytics or the Session-replay toggle SHALL take effect in every open tab of the app, and a later change in another tab SHALL change only the toggle the fan touched.

#### Scenario: Older tab

- **WHEN** a fan has two tabs open, turns Analytics off in the first and then Session replay off in the second
- **THEN** both are off, and neither tab sends analytics events
