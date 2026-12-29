# I18n

## Purpose

How the fan app chooses its language and renders localized text: resolving and detecting the language, switching it, keeping it in sync with the account, the product's vocabulary, and localized dates, numbers, area and venue names.

## Requirements

### Requirement: Anonymous Locale is a Single Source of Truth

For an anonymous (unauthenticated) session, the active i18n locale SHALL be derived from exactly one persisted source — `localStorage['language']` (the i18next detector cache).

This requirement makes the selector's data source explicit: prior to this change the selector highlight was driven by a separate `guest.language` key that could drift from the detector's `language` key, producing a UI that rendered in one locale while the selector highlighted another.

#### Scenario: Resetting guest state does not change the rendered locale

- **WHEN** anonymous guest state is reset (e.g. on tapping Login, before sign-in begins)
- **THEN** the guest home and per-page help-seen flags SHALL be cleared
- **AND** `localStorage['language']` SHALL be left intact
- **AND** the rendered locale SHALL NOT change as a result of the reset

---

### Requirement: No second key shadows the anonymous locale

No secondary `localStorage` key SHALL shadow, mirror, or override the anonymous locale. Any reactive projection of the anonymous locale (e.g. the value a language selector binds to for its highlight) SHALL be derived from the active i18n locale, NOT from a separate persisted key, so the selector highlight can never disagree with the rendered UI.

#### Scenario: Selector highlight matches the rendered locale for an anonymous user

- **WHEN** an anonymous user opens the Settings or Welcome language selector
- **AND** the active i18n locale is `en`
- **THEN** the selector SHALL highlight the `en` option

#### Scenario: No secondary localStorage key backs the anonymous locale

- **WHEN** an anonymous user changes or has previously chosen a language
- **THEN** the only `localStorage` key that persists the anonymous locale SHALL be `language`
- **AND** the system SHALL NOT write a separate `guest.language` (or equivalent shadow) key

### Requirement: Language Switching

The system SHALL re-render all translated strings when the active locale
changes without requiring a page reload, using a shared utility for changing
the active locale that selects the correct persistence path based on the
caller's authentication state, so components do not duplicate this logic.

#### Scenario: Switching language mid-session as an anonymous user
- **WHEN** an unauthenticated user changes the language preference (e.g., from the Welcome page language selector)
- **THEN** all `t`-bound template strings SHALL immediately update to the new locale
- **AND** the language saved on this device SHALL be updated
- **AND** the system SHALL NOT issue any backend RPC for the change
- **AND** date/number formatters SHALL use the new locale for subsequent renders

#### Scenario: Used by both Welcome and Settings
- **WHEN** the Welcome page (anonymous context) and Settings page (authenticated context) both change language
- **THEN** they SHALL both call the same shared utility
- **AND** the utility SHALL route persistence appropriately for each context

### Requirement: Where a language change is saved depends on authentication

The persistence target of a language change SHALL depend on the authentication state: anonymous
changes are saved on this device only; authenticated changes are saved to the
account via `UserService.SetPreferredLanguage` and, once applied, also on this
device per "Language Kept Across Sign-in and Sign-out".

#### Scenario: Switching language mid-session as an authenticated user
- **WHEN** an authenticated user changes the language preference (e.g., from the Settings page)
- **THEN** the system SHALL call `UserService.SetPreferredLanguage` with the new locale
- **AND** on success, the system SHALL apply the new locale so all `t`-bound template strings update immediately
- **AND** the language saved on this device SHALL then hold the new locale
- **AND** date/number formatters SHALL use the new locale for subsequent renders

#### Scenario: Authenticated language switch RPC failure
- **WHEN** the `SetPreferredLanguage` RPC fails (network, server error)
- **THEN** the active locale SHALL end at the value it held before the change was attempted (the implementation MAY apply the new locale optimistically and revert on failure; the user-observable end-state SHALL be unchanged)
- **AND** the language saved on this device SHALL end at the value it held before the change was attempted
- **AND** the system SHALL surface a user-visible error notification (Snack)

#### Scenario: Anonymous caller path
- **WHEN** any component calls the shared language-change utility while unauthenticated
- **THEN** the utility SHALL apply the new locale and save it on this device
- **AND** the utility SHALL NOT issue any backend RPC

#### Scenario: Authenticated caller path
- **WHEN** any component calls the shared language-change utility while authenticated
- **THEN** the utility SHALL call `UserService.SetPreferredLanguage` first
- **AND** on success, the utility SHALL apply the new locale

### Requirement: Apply Preferred Language to i18n After Hydration

After loading the authenticated user's profile, the system SHALL apply the user's stored preferred language to the active i18n locale, making the DB the source of truth for authenticated sessions.

#### Scenario: Preferred language present in hydrated profile

- **WHEN** `UserService.ensureLoaded()` resolves and `UserService.current.preferredLanguage` is set
- **THEN** the system SHALL call `I18N.setLocale(UserService.current.preferredLanguage)`
- **AND** all `t`-bound template strings SHALL re-render to the resolved locale

#### Scenario: Brief locale flicker on slow networks is acceptable

- **WHEN** the application bootstraps an authenticated user
- **AND** the initial i18n chain (querystring → localStorage → navigator) sets a tentative locale before `ensureLoaded()` resolves
- **THEN** the system MAY render with the tentative locale until the hydration completes
- **AND** the system SHALL switch to the DB-sourced locale as soon as hydration resolves
- **AND** the system SHALL NOT block initial render waiting for hydration

### Requirement: Timezone-based country detection
The system SHALL detect the user's country from the browser's IANA timezone identifier using `Intl.DateTimeFormat().resolvedOptions().timeZone`.

#### Scenario: Known timezone maps to a country
- **WHEN** the browser reports a recognized IANA timezone (e.g., `"Asia/Tokyo"`)
- **THEN** the system SHALL return the corresponding ISO 3166-1 country name (e.g., `"Japan"`)
- **AND** the mapping SHALL be performed synchronously without user interaction

#### Scenario: Unknown or generic timezone
- **WHEN** the browser reports `"UTC"`, `"Etc/GMT+9"`, or an unmapped timezone
- **THEN** the system SHALL return an empty string
- **AND** the caller SHALL treat empty string as "no country detected" (global fallback)

#### Scenario: API unavailable
- **WHEN** `Intl.DateTimeFormat` is not available in the browser environment
- **THEN** the system SHALL return an empty string without throwing an error

### Requirement: Mapping table coverage
The system SHALL maintain a static mapping table covering major IANA timezones for the countries whose name the top-artist listing (`ArtistService.ListTop`) recognizes, so a fan's country picks the artists with upcoming concerts there first.

#### Scenario: Mapping table entries
- **WHEN** the mapping table is consulted
- **THEN** it SHALL include at minimum the following timezone-to-country mappings:
  - `Asia/Tokyo` → `Japan`
  - `America/New_York`, `America/Chicago`, `America/Denver`, `America/Los_Angeles` → `United States`
  - `Europe/London` → `United Kingdom`
  - `Europe/Berlin`, `Europe/Paris`, `Europe/Rome`, `Europe/Madrid` → their respective countries
  - `Asia/Seoul` → `South Korea`
  - `Australia/Sydney`, `Australia/Melbourne` → `Australia`
  - `America/Toronto`, `America/Vancouver` → `Canada`
  - `America/Sao_Paulo` → `Brazil`

### Requirement: Locale-Aware Date and Number Formatting
The system SHALL format dates and numbers according to the active locale instead of hardcoding `ja-JP`.

#### Scenario: Date formatting follows active locale
- **WHEN** a date is displayed using the date ValueConverter
- **THEN** the system SHALL use `@aurelia/i18n`'s `df` ValueConverter or `Intl.DateTimeFormat` with the active i18next language
- **AND** JA locale SHALL display dates in Japanese format (e.g., `3月15日`)
- **AND** EN locale SHALL display dates in English format (e.g., `Mar 15`)

#### Scenario: Relative time formatting follows active locale
- **WHEN** a relative time is displayed (e.g., "3 days ago")
- **THEN** the system SHALL use `Intl.RelativeTimeFormat` with the active i18next language

---

### Requirement: Two-Layer Vocabulary Model
The system SHALL classify every user-facing term into one of two layers based on whether the term corresponds to a protobuf entity definition.

#### Scenario: Term refers to a protobuf entity
- **WHEN** a user-facing term refers to a concept that is defined as a protobuf message, enum, or enum value in `specification/proto/`
- **THEN** the term SHALL be managed under Layer A (entity-grounded labels)
- **AND** its label SHALL live in the frontend i18n JSON under the `entity.*` namespace

#### Scenario: Term has no entity backing
- **WHEN** a user-facing term is a coined brand expression, marketing phrase, lane name, or product noun that has no corresponding protobuf entity
- **THEN** the term SHALL be managed under Layer B (brand expressions)
- **AND** its canonical JA and EN forms SHALL be listed in `openspec/specs/brand-vocabulary/spec.md`

#### Scenario: Layer B term becomes entity-modeled
- **WHEN** a Layer B term is later modeled as a protobuf entity
- **THEN** the term SHALL be migrated to Layer A
- **AND** the corresponding row SHALL be removed from this spec's brand expression table

---

### Requirement: Asymmetric Locale Labels
The system SHALL allow JA and EN entries under the same `entity.*` key to use different surface words, treating asymmetric localization as a normal i18n choice rather than a defect.

#### Scenario: Lint accepts asymmetric values
- **WHEN** the brand-vocabulary lint script runs against an `entity.*` key whose JA and EN values differ in meaning (not just spelling)
- **THEN** the script SHALL NOT flag the difference as an error

---

### Requirement: Deprecated Colloquial Terms

The system SHALL maintain a registry of colloquial Japanese terms whose use in user-facing copy is forbidden in favor of entity-grounded vocabulary, and SHALL provide the canonical replacement guidance for each.

> **Enforcement model**: This requirement is normative (the `SHALL NOT` clauses below are binding on any change to JA user-facing copy).

#### Scenario: 推し is deprecated in favor of entity-grounded vocabulary

- **WHEN** authoring or reviewing JA user-facing copy in `frontend/src/locales/ja/translation.json`
- **THEN** the token `推し` SHALL NOT appear, in the translation file or in the web app manifest
- **AND** the noun for an artist a user follows SHALL be expressed as `アーティスト` (mapping to the protobuf `Artist` entity)
- **AND** the act of marking an artist as followed SHALL be expressed with the verb `フォローする` (mapping to the `FollowService.Follow` RPC semantics)
- **AND** typical surface forms SHALL follow these patterns:
  - CTA verb phrase: `アーティストをフォローする`
  - Outcome phrase: `フォローしたアーティストの<…>`
  - Possessive phrase: `好きなアーティストの<…>` (when the relationship has not yet been formalized as a follow)

#### Scenario: 地元 is deprecated in favor of HOME

- **WHEN** authoring or reviewing JA user-facing copy or the web app manifest
- **THEN** the token `地元` SHALL NOT appear
- **AND** the home area SHALL be named with `HOME`, as in 「HOMEエリア」

### Requirement: Lint and review enforce the deprecated terms

`make lint` SHALL fail when `推し` or `地元` appears in Japanese copy or in the web app manifest. For any other registered term, enforcement relies on the registry below as the single source of truth and on reviewer attention during PR review.

#### Scenario: The lint rejects a deprecated term

- **WHEN** a Japanese translation or the web app manifest contains `推し` or `地元` and `make lint` runs
- **THEN** it fails

#### Scenario: Registry of deprecated terms maintained in this spec

- **WHEN** this requirement is in effect
- **THEN** this spec SHALL list every deprecated colloquial JA term alongside its canonical replacement guidance
- **AND** the initial registry SHALL contain at least:
  - `推し` → noun `アーティスト` (Layer A, entity-grounded) + verb `フォローする`
  - `地元` → `HOME` (the home area, as in 「HOMEエリア」)

#### Scenario: Adding a new deprecated term

- **WHEN** the team agrees that a previously-used JA colloquial term is no longer acceptable in user-facing copy
- **THEN** a row SHALL be added to this spec's deprecated-terms registry before or alongside the change that removes its remaining usages
- **AND** the row SHALL state the deprecated token and its canonical replacement guidance

### Requirement: Brand Expression Registry
The system SHALL maintain a single registry table in this spec listing every Layer B brand expression with its canonical JA and EN forms.

#### Scenario: Initial registry contents
- **WHEN** this spec is interpreted at the current revision
- **THEN** the registry SHALL include the following Layer B expressions, each with identical JA and EN surface forms unless otherwise noted:
  - `Product name — full form` — JA: `Liverty Music` / EN: `Liverty Music` (used in the HTML `<title>`, the web app manifest `name` member, and prose)
  - `Product name — home-screen short form` — JA: `LivertyMusic` / EN: `LivertyMusic` (the web app manifest `short_name` member, chosen without a space to minimize home-screen label truncation)
  - `Navigation tab — Timetable` — JA: `Timetable` / EN: `Timetable`
  - `Navigation tab — Discovery` — JA: `Discovery` / EN: `Discovery`
  - `Navigation tab — My Artists` — JA: `My Artists` / EN: `My Artists`
  - `Navigation tab — Tickets` — JA: `Tickets` / EN: `Tickets`
  - `Navigation tab — Settings` — JA: `Settings` / EN: `Settings`
  - `Screen title — Concert` — JA: `Concert` / EN: `Concert` (key `nav.concert`)
  - `Screen title — Notifications` — JA: `Notifications` / EN: `Notifications` (key `nav.notifications`)
  - `Screen title — Passkeys` — JA: `Passkeys` / EN: `Passkeys` (key `nav.passkeys`)
  - `Screen title — Delete Account` — JA: `Delete Account` / EN: `Delete Account` (key `nav.deleteAccount`)
  - `Screen title — Order Detail` — JA: `Order Detail` / EN: `Order Detail` (key `nav.order`)
  - `Screen title — Checkout` — JA: `Checkout` / EN: `Checkout` (key `nav.checkout`)
  - `Screen title — Lottery Entry` — JA: `Lottery Entry` / EN: `Lottery Entry` (key `nav.newLotteryEntry`)
  - `Screen title — Lottery Entries` — JA: `Lottery Entries` / EN: `Lottery Entries` (key `nav.lotteryEntries`)
  - `Screen title — Resale Entry` — JA: `Resale Entry` / EN: `Resale Entry` (key `nav.newResaleEntry`)
  - `Screen title — Resale Entries` — JA: `Resale Entries` / EN: `Resale Entries` (key `nav.resaleEntries`)
  - `Screen title — Can't Sign In` — JA: `Can't Sign In` / EN: `Can't Sign In` (key `nav.signInHelp`)
  - `Screen title — Verify Email` — JA: `Verify Email` / EN: `Verify Email` (key `nav.verifyEmail`)
  - `Screen title — Welcome` — JA: `Welcome` / EN: `Welcome` (key `nav.welcome`)
  - `Screen title — About` — JA: `About` / EN: `About` (key `nav.about`)
  - `Screen title — Privacy & Analytics` — JA: `Privacy & Analytics` / EN: `Privacy & Analytics` (key `nav.consent`)
  - `Screen title — Terms of Service` — JA: `Terms of Service` / EN: `Terms of Service` (key `nav.legalTerms`)
  - `Screen title — Privacy Policy` — JA: `Privacy Policy` / EN: `Privacy Policy` (key `nav.legalPrivacy`)
  - `Screen title — Licenses & Credits` — JA: `Licenses & Credits` / EN: `Licenses & Credits` (key `nav.legalLicenses`)
  - `Screen title — Signing In` — JA: `Signing In` / EN: `Signing In` (key `nav.signInCallback`)
  - `Screen title — Identity Verification` — JA: `Identity Verification` / EN: `Identity Verification` (key `nav.identityVerificationCallback`)
  - `Screen title — Passkeys` — JA: `Passkeys` / EN: `Passkeys` (key `nav.passkeysCallback`)
  - `Screen title — Page Not Found` — JA: `Page Not Found` / EN: `Page Not Found` (key `nav.notFound`)
  - `Personal timetable promise` — JA: `あなただけのタイムテーブル` / EN: `your personal timetable`
  - `HOME lane` — JA: `HOME` / EN: `HOME` (the timetable's stage header and the help sheet's lane legend; a lane is "the HOME lane" in prose)
  - `NEAR lane` — JA: `NEAR` / EN: `NEAR`
  - `AWAY lane` — JA: `AWAY` / EN: `AWAY`
  - `Hype concept label` — JA: `Hype` / EN: `Hype`
  - `Hype tier — Watch` — JA: `Watch` / EN: `Watch`
  - `Hype tier — Home` — JA: `Home` / EN: `Home`
  - `Hype tier — Nearby` — JA: `Nearby` / EN: `Nearby`
  - `Hype tier — Away` — JA: `Away` / EN: `Away`

#### Scenario: Navigation tab labels are invariant across locales
- **WHEN** a navigation tab label is rendered in any UI surface (bottom navigation bar or a route's page header)
- **THEN** the label SHALL be the invariant English form from the registry, identical in JA and EN locales
- **AND** a route's page header SHALL bind the shared `nav.*` label rather than a separate localized title key

#### Scenario: Screen titles are invariant across locales
- **WHEN** a screen's title is rendered in its page header or its browser tab
- **THEN** the title SHALL be the invariant English form from the registry (a navigation tab label or a screen title), identical in JA and EN locales, bound through its `nav.*` key

#### Scenario: Adding a new brand expression
- **WHEN** a new coined phrase is introduced into user-facing copy
- **AND** the phrase has no corresponding protobuf entity
- **THEN** a row SHALL be added to this spec's registry table before or alongside the change that introduces the phrase

#### Scenario: Removing a graduated expression
- **WHEN** a Layer B expression becomes entity-modeled and is migrated to Layer A
- **THEN** its row SHALL be removed from this spec's registry table in the same change that performs the migration

#### Scenario: Japanese gloss is prose, not label
- **WHEN** a Japanese-locale help or descriptive sentence introduces a Layer B brand expression that may be unfamiliar to first-time JA readers (e.g. `Hype`)
- **THEN** the sentence MAY include a parenthetical gloss (e.g. `Hype（熱量）`) inline within the prose
- **AND** the gloss SHALL NOT be promoted to the canonical surface label or stored as a separate i18n key

#### Scenario: Registry SHALL NOT include deprecated colloquial terms

- **WHEN** a colloquial JA term (such as `推し`) is identified as deprecated per the Deprecated Colloquial Terms requirement
- **THEN** the term SHALL NOT be listed in the Layer B brand expression registry
- **AND** the term SHALL instead be tracked in the deprecated-terms registry with its canonical entity-grounded replacement

### Requirement: Hype Tier Surface Labels Are Layer B
The system SHALL treat the four hype tier surface labels (`Watch`, `Home`, `Nearby`, `Away`) and the Hype concept label itself as Layer B brand expressions rendered invariantly across JA and EN locales, NOT as Layer A entity-grounded labels.

#### Scenario: Hype tier label is invariant English
- **WHEN** any UI surface (help sheet, table column header, slider legend, prose) renders a hype tier label
- **THEN** the surface form SHALL be one of `Watch`, `Home`, `Nearby`, `Away` regardless of the active locale
- **AND** the surface form SHALL NOT be sourced from an `entity.hype.values.*` i18n key
- **AND** the JA-only tier translations (`観測`, `地元`, `近郊`, `全国`) SHALL NOT appear anywhere in user-facing copy

#### Scenario: Hype concept label is invariant English
- **WHEN** any UI surface labels the four-tier concept itself (e.g. as a column-group label, a help sheet section title prefix, an accessibility name)
- **THEN** the surface form SHALL be `Hype` regardless of the active locale
- **AND** the surface form SHALL NOT be sourced from an `entity.hype.label` i18n key
- **AND** the JA-only concept label `Stage` SHALL NOT appear as a label for the Hype concept

#### Scenario: Lint script does not enforce parity on Hype keys
- **WHEN** the brand-vocabulary lint script processes the translation files
- **THEN** the script SHALL NOT require `entity.hype.label` or `entity.hype.values.*` to exist in either locale
- **AND** the script SHALL flag any newly-introduced `entity.hype.*` key as a vocabulary-layer violation (Layer A namespace used for what is now a Layer B concept)

---

### Requirement: Display localized admin-area names

The frontend SHALL convert ISO 3166-2 codes to human-readable names for display, using the browser's locale for language selection, and SHALL NOT show a raw code anywhere. A Japanese prefecture code SHALL show the prefecture's name. A code of another country SHALL show that country's name in the display language, taken from the code's two-letter country part, because the app has no names for other countries' subdivisions.

#### Scenario: Display admin_area in venue detail

- **WHEN** a venue's `admin_area` ISO 3166-2 code is displayed to the user
- **THEN** the frontend SHALL render the localized name (e.g., `JP-13` → "東京都" for `ja`, "Tokyo" for `en`)

#### Scenario: Display home area in region setup

- **WHEN** the home-area selector presents area options to the user
- **THEN** the options SHALL display localized names
- **AND** the selected value sent to the backend SHALL be structured as a `Home` message with `country_code` and `level_1`

#### Scenario: A venue outside Japan

- **WHEN** a concert card or a concert's detail shows a venue whose `admin_area` is `KR-41`, and another whose `admin_area` is `TW-TPE`
- **THEN** the first shows 「韓国」 and the second 「台湾」 in Japanese, and "South Korea" and "Taiwan" in English
- **AND** neither shows `KR-41` or `TW-TPE`

### Requirement: Concert admin-area shown as localized label

The presentation `Concert` entity SHALL expose the venue's administrative area only as a human-readable, localized display label (`locationLabel`). It SHALL NOT carry the raw ISO 3166-2 subdivision code. The mapping layer that translates RPC responses into presentation entities is the single point that translates the venue's `admin_area` code into the display label; presentation code SHALL consume `locationLabel` and SHALL NOT re-derive the label from a raw code.

#### Scenario: Mapper produces only the display label

- **WHEN** the RPC mapper maps a proto `Concert` whose `venue.admin_area` is a known code (e.g. `JP-13`)
- **THEN** the resulting entity SHALL set `locationLabel` to the localized name (e.g. `東京都`)
- **AND** the entity SHALL NOT expose the raw `JP-13` code

#### Scenario: Missing admin area yields empty label

- **WHEN** the proto `Concert` has no `venue.admin_area`
- **THEN** the entity's `locationLabel` SHALL be an empty string
- **AND** consumers SHALL treat the empty string as "no administrative area to display"

#### Scenario: Presentation consumes the label, not a code

- **WHEN** a component needs the administrative area for display or for composing a derived value (e.g. a Google Maps query)
- **THEN** it SHALL read `locationLabel`
- **AND** it SHALL NOT call the code-to-name normalization helper to re-derive the label

### Requirement: Venue name display respects user's preferred language

The concert mapper SHALL select the venue display name based on the user's current language setting. For Japanese users, `listed_venue_name` (scraped from the artist's official site, typically Japanese) SHALL be preferred over `venue.name` (Google Places canonical). For English users, `venue.name` SHALL be preferred. Either direction SHALL fall back to the other field when the preferred field is absent.

#### Scenario: Japanese user sees listed_venue_name when available

- **WHEN** the concert mapper resolves the venue display name
- **AND** the user's current language is `ja`
- **AND** the concert has a non-empty `listed_venue_name`
- **THEN** the mapper SHALL use `listed_venue_name` as the venue display name

#### Scenario: Japanese user falls back to venue.name when listed_venue_name is absent

- **WHEN** the concert mapper resolves the venue display name
- **AND** the user's current language is `ja`
- **AND** the concert has no `listed_venue_name` (null or empty)
- **THEN** the mapper SHALL use `venue.name` as the venue display name

#### Scenario: English user sees venue.name when available

- **WHEN** the concert mapper resolves the venue display name
- **AND** the user's current language is `en`
- **AND** the concert's embedded venue has a non-empty `name`
- **THEN** the mapper SHALL use `venue.name` as the venue display name

#### Scenario: English user falls back to listed_venue_name when venue.name is absent

- **WHEN** the concert mapper resolves the venue display name
- **AND** the user's current language is `en`
- **AND** the concert's embedded venue has no name
- **THEN** the mapper SHALL use `listed_venue_name` as the venue display name

#### Scenario: Language parameter is injected into the mapper

- **WHEN** the concert mapper function (or class) is invoked
- **THEN** it SHALL accept the current language as an explicit parameter
- **AND** it SHALL NOT read the language directly from a global store or singleton

### Requirement: Language Kept Across Sign-in and Sign-out

The language the fan app shows SHALL be saved on this device every time it is applied, whether the user is a guest or signed in: a guest's switch, the detected language on first open, an account's preferred language applied after sign-in, and a signed-in switch from Settings. Signing in, signing out and an involuntary logout SHALL NOT clear the saved language, so the first screen after any of them opens in the language that was shown just before.

#### Scenario: Welcome after sign-out keeps the account's language

- **WHEN** a signed-in fan whose account language is `ja` signs out on a browser whose preferred language is English
- **THEN** the Welcome page after the sign-out redirect is in Japanese
- **AND** a reload of the Welcome page is still in Japanese

#### Scenario: Sign-out after a reload keeps the language

- **WHEN** a signed-in fan whose account language is `ja` reloads the app, and then signs out
- **THEN** the Welcome page after the sign-out redirect is in Japanese

#### Scenario: Language switched while signed in survives sign-out

- **WHEN** a signed-in fan switches the language from `ja` to `en` in Settings and then signs out
- **THEN** the Welcome page after the sign-out redirect is in English

#### Scenario: Involuntary logout keeps the language

- **WHEN** a signed-in fan whose account language is `ja` is logged out because the session can no longer be renewed
- **THEN** the page shown after the logout is in Japanese

### Requirement: Hosted Login Opens in the App's Language

Every redirect from the fan app to the hosted login screen (Login and Sign up, from any screen that offers them) SHALL ask the hosted login to show the language the fan app is showing at that moment. The hosted login's own handling of that request is specified in the fan hosted-login surface.

#### Scenario: Login from the Welcome page in Japanese

- **WHEN** a guest who switched the Welcome page to Japanese taps Login on a browser whose preferred language is English
- **THEN** the hosted login screen opens in Japanese

#### Scenario: Sign up in English

- **WHEN** a guest viewing the app in English taps Sign up on a browser whose preferred language is Japanese
- **THEN** the hosted sign-up screen opens in English

### Requirement: Page Declares the Language Shown

The fan app's page SHALL always declare the language it is showing, so that screen readers, the browser's translation offer and hyphenation follow it. The declared language SHALL change together with the shown language: on first open, after the account's language is applied, and on every switch, without a reload.

#### Scenario: English shown on first open

- **WHEN** a guest opens the fan app for the first time in a browser whose preferred language is English
- **THEN** the page declares English

#### Scenario: Switch updates the declared language

- **WHEN** a guest switches the Welcome page from English to Japanese
- **THEN** the page declares Japanese without a reload

#### Scenario: Account language applied after sign-in

- **WHEN** a signed-in user whose account language is `ja` opens the app with English saved on this device
- **THEN** the page declares Japanese once the account is loaded

### Requirement: Language Chosen on First Open
The system SHALL choose the language on first open with one rule: the language chosen in the app and saved on this device, else the browser's preferred language when it is Japanese or English, else English. A `?lang=` URL parameter SHALL override the rule for that open. The chosen language SHALL be saved on this device so that later opens do not re-detect.

#### Scenario: URL parameter override
- **WHEN** the URL contains a `?lang=en` query parameter
- **THEN** the system SHALL set the active locale to EN regardless of other settings
- **AND** the system SHALL save `en` on this device

#### Scenario: Browser language detection is saved
- **WHEN** no `?lang=` URL parameter is present
- **AND** no language is saved on this device
- **AND** the browser's preferred language is English (e.g. `en-US`)
- **THEN** the system SHALL set the active locale to EN
- **AND** the system SHALL save `en` on this device so subsequent reloads do not re-detect

#### Scenario: Fallback to English
- **WHEN** no `?lang=` URL parameter is present
- **AND** no language is saved on this device
- **AND** the browser's preferred language is neither Japanese nor English (e.g. `fr`)
- **THEN** the system SHALL set the active locale to EN
- **AND** the system SHALL save `en` on this device

#### Scenario: New account from an unsupported browser language
- **WHEN** a guest who never chose a language, on a browser whose preferred language is French, signs up
- **THEN** the new account's preferred language is `en`

### Requirement: The first-open language is tentative for a signed-in session
The rule that chooses the language on first open runs before a signed-in user's account is loaded, so its result SHALL be a TENTATIVE initial language for a signed-in session: once the account is loaded, its preferred language replaces it per "Account Language Wins While Signed In".

#### Scenario: Saved language (tentative initial locale)
- **WHEN** no `?lang=` URL parameter is present
- **AND** the language saved on this device is `en`
- **THEN** the system SHALL set the active locale to EN as the tentative initial value
- **AND** for an anonymous session, this tentative value SHALL be the final active locale
- **AND** for an authenticated session, this tentative value SHALL be replaced by the account's preferred language as soon as the account is loaded

### Requirement: Account Language Wins While Signed In
While the user is authenticated and the account's preferred language is set, the active i18n locale SHALL be the account's preferred language. The language saved on this device MAY decide the tentative locale shown before the account is loaded, but SHALL NOT override the account's preferred language once it is loaded.

#### Scenario: i18n locale aligns with backend value on every authenticated render
- **WHEN** `UserService.current` is populated and `preferred_language` is set
- **THEN** `i18n.getLocale()` SHALL return that value

#### Scenario: Saved language differs from the account's language
- **WHEN** the language saved on this device is `en`
- **AND** a signed-in user whose account language is `ja` opens the app
- **THEN** the app SHALL show Japanese as soon as the account is loaded
- **AND** the language saved on this device SHALL then be `ja`

### Requirement: One observable language source for each sign-in state

The fan app's current language SHALL come from one source for each sign-in state: the account's preferred language for a signed-in fan, and the language chosen on the device for a guest. Everything on screen that depends on the language, including a language selector's highlight, SHALL update as soon as that language changes, without a reload.

#### Scenario: Guest language exposed as observable
- **WHEN** a guest changes the language
- **THEN** the screen and the language selector's highlight show the new language without a reload

#### Scenario: Unified resolution across auth states
- **WHEN** a screen shows the current language
- **THEN** it shows the account's preferred language for a signed-in fan and the device's language for a guest

#### Scenario: Account language used as is
- **WHEN** a signed-in fan's account is restored
- **THEN** the account's preferred language is the current language, and the account is not changed

### Requirement: Each kind of time is shown in the zone it belongs to

Every date and time the fan app shows SHALL be formatted for the display language in the time zone its kind belongs to, as the table in the scenario "Zone and label of each kind of time" gives it with its label, whatever the zone a page or screen is opened from. A date shown without a time is the date at the event's Venue and carries no label. Notification texts are not screens and keep their own rule.

#### Scenario: Zone and label of each kind of time

- **WHEN** the fan app shows a date or time
- **THEN** it is shown in the zone and with the label of its kind, as this table says:

| time | shown in | label |
|---|---|---|
| an Event's date, open time and start time; a resale draw and the resale deadline of an Event | the local time of the event's Venue | when the browser's time zone has another offset from UTC than the Venue's zone at that moment: the Venue zone's name, and in parentheses the browser zone's name and the time there, with its date when it falls on another date; otherwise none |
| a TicketSale's start and end | the browser's time zone | when the browser's time zone is not the sale's time zone: the browser zone's name; otherwise none |
| a moment in the past (an admission, a passkey's creation, a refund) | the browser's time zone | none |

#### Scenario: Event and fan in Japan

- **WHEN** a fan whose browser is set to Japan time opens an event that starts at 18:00 at a Venue in Tokyo
- **THEN** the start is shown as 18:00 with no zone

#### Scenario: Event abroad seen from Japan

- **WHEN** a fan whose browser is set to Japan time opens an event that starts on 2027-02-20 at 19:30 at a Venue in London
- **THEN** the start is shown as 2月20日(土) 19:30 ロンドン時間（日本時間 2月21日(日) 04:30）

#### Scenario: Event in Japan seen from abroad

- **WHEN** a fan whose browser is set to London time opens an event that starts on 2026-11-03 at 18:00 at a Venue in Tokyo
- **THEN** the start is shown as 11月3日(火) 18:00 日本時間（ロンドン時間 09:00）

#### Scenario: Another zone with the same offset

- **WHEN** a fan whose browser is set to Japan time opens an event that starts at 18:30 at a Venue in Seoul
- **THEN** the start is shown as 18:30 with no zone, because Seoul and Japan have the same offset at that moment

#### Scenario: Sale abroad seen from Japan

- **WHEN** a fan whose browser is set to Japan time sees a TicketSale in the time zone Asia/Taipei that opens on 2027-02-01 at 12:00
- **THEN** the start is shown as 2月1日(月) 13:00 日本時間

#### Scenario: Sale in the fan's own zone

- **WHEN** a fan whose browser is set to Japan time sees a TicketSale in the time zone Asia/Tokyo that opens on 2026-11-01 at 10:00
- **THEN** the start is shown as 11月1日(日) 10:00 with no zone

#### Scenario: Resale deadline abroad

- **WHEN** a fan whose browser is set to Japan time sees the resale deadline of an event at a Venue in London, which is 2027-02-20 12:00 London time
- **THEN** the deadline is shown as 2月20日(土) 12:00 ロンドン時間（日本時間 21:00）

#### Scenario: Admission time

- **WHEN** a fan whose browser is set to Japan time was admitted at an event in London at 18:10 London time on 2027-02-20
- **THEN** the admission time is shown as 2月21日(日) 03:10 with no zone

### Requirement: A time zone is named by its CLDR city name

The name of a time zone, whether a Venue's, a sale's or the browser's own, SHALL be the zone's city name in the display language as Unicode CLDR gives it (ロンドン, 台北; London, Taipei), except Asia/Tokyo, which is named 日本 in Japanese and Japan in English. The app SHALL name a zone from the IANA name alone, without asking the server for a name.

#### Scenario: Event in Taipei seen from Japan

- **WHEN** a fan whose browser is set to Japan time opens an event that starts at 19:00 at a Venue in Taipei
- **THEN** the start is shown as 19:00 台北時間（日本時間 20:00）

### Requirement: Where zone names appear and the word that follows them

Every zone name SHALL be followed by 時間 in Japanese and `time` in English. When several times of one Event are shown together, the Venue zone's name SHALL be shown once after them, followed by the browser zone's times in the same order.

#### Scenario: English display language

- **WHEN** the display language is English and a fan whose browser is set to Japan time opens an event that starts on 2027-02-20 at 19:30 at a Venue in London
- **THEN** the start is shown as Sat, Feb 20, 19:30 London time (Japan time Feb 21, 04:30)

### Requirement: Empty screens speak in the friend voice

The empty states of the Timetable, My Artists, Notifications and Discovery's Concerts view SHALL use the texts of the table in the scenario "Texts of the empty states", in the short friend voice the app uses for guides and celebrations. The buttons and links of these empty states keep their labels, and the texts follow "Deprecated Colloquial Terms": an artist the fan follows is an アーティスト, never 推し.

#### Scenario: Texts of the empty states
- **WHEN** one of these empty states is shown
- **THEN** it reads the text of its display language, as this table says:

| empty state | Japanese | English |
|---|---|---|
| Timetable, title | 新しいライブが見つかったら、すぐここに並べるね | New shows land here the moment we find them |
| Timetable, subtitle | フォローを増やすと、タイムテーブルがもっとにぎやかになるよ | Follow more artists and your timetable fills up |
| Timetable for a guest, title | タイムテーブル、準備中… | Your timetable is warming up… |
| Timetable for a guest, subtitle | 好きなアーティストをフォローすると、ここにライブが集まってくるよ | Follow your favourites and their shows gather here |
| My Artists, title | まだ誰もフォローしてないね | No one followed yet |
| My Artists, subtitle | 好きなアーティストを探して、ここに並べよう！ | Find your favourites and line them up here! |
| Notifications | まだ通知はないよ。新しいライブが見つかったらすぐ知らせるね | Nothing yet. We'll ping you the moment a new show turns up |
| Concerts view, title | このエリア・期間には、ライブが見つからなかった… | No shows in this area and period… |
| Concerts view, subtitle | 期間を広げるか、別のエリアで探してみて！ | Try a longer period or another area! |

#### Scenario: Empty My Artists in Japanese
- **WHEN** a fan who follows no artist opens My Artists in Japanese
- **THEN** the empty state reads 「まだ誰もフォローしてないね」 and 「好きなアーティストを探して、ここに並べよう！」, with its button unchanged

#### Scenario: Empty notifications in English
- **WHEN** a fan with no notifications opens Notifications in English
- **THEN** it reads "Nothing yet. We'll ping you the moment a new show turns up"

### Requirement: Every text and accessible name is in the language shown
Every label, message, status and accessible name on the screens, sheets and dialogs of the fan app SHALL come in Japanese and in English and SHALL be in the language shown. Brand expressions, proper names and data are given as written. The sign-in start-up indicator and the start-up error page, which show before the app has chosen a language, are in the language the page declares then.

#### Scenario: English filter sheet
- **WHEN** a fan using the app in English opens the Timetable's filter sheet
- **THEN** its title, section headings, field labels and buttons are in English

#### Scenario: English order screen
- **WHEN** a fan using the app in English opens an order that is paid and has an issued ticket
- **THEN** the order's and the ticket's status labels are in English

#### Scenario: Japanese artist bubble field
- **WHEN** a screen reader reaches the artist bubble field on Discovery in Japanese
- **THEN** its name and keyboard instructions are in Japanese

#### Scenario: My Artists edit bar
- **WHEN** a screen reader reaches the edit bar of My Artists in English
- **THEN** its name is in English

#### Scenario: Loading placeholder
- **WHEN** a screen reader reaches the loading placeholder of My Artists in Japanese
- **THEN** what it reads is in Japanese

#### Scenario: Language choice on Welcome
- **WHEN** a screen reader reaches the language choice on Welcome in Japanese
- **THEN** the name of the group is in Japanese

#### Scenario: Timetable lanes
- **WHEN** a screen reader reaches the lanes of a date on the Timetable in Japanese
- **THEN** it reads no English name for that list

### Requirement: The start-up indicator is in the declared language
Before the fan app has chosen a language, the name of its sign-in start-up indicator SHALL be Japanese, the language the page declares then.

#### Scenario: Returning from sign-in
- **WHEN** the page a fan returns to after signing in shows its indicator before the app has started
- **THEN** the indicator's name is 「読み込み中」
