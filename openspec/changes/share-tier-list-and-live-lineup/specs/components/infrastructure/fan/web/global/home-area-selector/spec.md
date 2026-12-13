## RENAMED Requirements

- FROM: `### Requirement: A person without a home is asked on the Timetable and My Artists`
- TO: `### Requirement: A person without a home is asked where the home matters`

## MODIFIED Requirements

### Requirement: A person without a home is asked where the home matters

Each route SHALL declare in its route configuration whether it needs a home area; the Timetable and My Artists SHALL declare it, and no other route. One router hook SHALL check, on every navigation to a route that declares it, whether the person has a home area (on the device for a guest, on the account for a signed-in fan), and when there is none SHALL open the home-area prompt once the route is shown. No route SHALL check for the home itself, and no other surface SHALL open the prompt because the home is missing. Discovery's Concerts view, which only signed-in fans see, opens the selector as its area selector when the fan has no home area and the device keeps no override (Discovery's "Signed-in fan without a home area"); there the choice is kept as the view's area override, not as a home.

The home-area prompt SHALL teach in place what the home area does instead of asking out of context. It SHALL dim the screen except the spot whose meaning the home sets, and SHALL NOT cover that spot:

| Screen | Spot | Line |
|---|---|---|
| Timetable | the HOME column | 「あなたの地元のライブは、ここに並ぶよ。地元はどこ？」 |
| My Artists, Tier view | the HOME row | 「HOME には、地元のライブを通知してほしい推しを置こう。地元はどこ？」 |
| My Artists, list view | the first row's Home dot | 「Home にすると、地元のライブを通知するよ。地元はどこ？」 |

When the screen shows no such spot (My Artists with no followed artist, which shows its empty state), the prompt SHALL NOT open, and SHALL open once the spot is shown. Beside the spot it SHALL show the line and, under it, the `home-area-selector`. The English locale SHALL show equivalent lines. The prompt SHALL be announced to assistive technology as a dialog named by its line, and SHALL keep focus inside it while it is open. The prompt SHALL count as an open interruption for guide moments and the celebration (global/guide-moment "One guide moment at a time, never over another interruption", global/celebration-overlay).

For a signed-in fan, and for a guest in onboarding, the prompt SHALL close only when an area is selected: tapping the dimmed area or pressing ESC SHALL NOT close it. A guest who has finished onboarding SHALL be offered 「あとで」, which closes it, and it SHALL open again on the next navigation to a route that declares the need. The selected area SHALL become the person's home: on the device for a guest, through `UserService.SetHome` for a signed-in fan. On the Timetable, once the concerts are read for the new home, the concert cards SHALL enter their columns with a short animation; with a reduced-motion preference they SHALL appear without movement.

#### Scenario: A guest reaches the Timetable without a home

- **WHEN** a guest in onboarding who follows 5 artists opens the Timetable without a home area
- **THEN** the screen is dimmed except the HOME column, and 「あなたの地元のライブは、ここに並ぶよ。地元はどこ？」 is shown beside it with the area selector
- **AND** tapping the dimmed area or pressing ESC leaves the prompt open
- **WHEN** the guest selects 東京都
- **THEN** the prompt closes, JP-13 is kept on the device as the guest's home, and the concert cards enter their columns

#### Scenario: The prompt does not hide what it explains

- **WHEN** the prompt is shown on the Timetable on a 375 px wide screen
- **THEN** no part of the line or the selector lies over the HOME column

#### Scenario: New account without a home opens the Timetable

- **WHEN** a fan whose account was created without a home opens the Timetable
- **THEN** the home-area prompt opens and cannot be closed until an area is selected
- **AND** selecting 東京都 closes it and saves home JP-13 to the account

#### Scenario: Signed-in fan without a home opens My Artists

- **WHEN** a signed-in fan whose account has no home opens My Artists on the Tier view
- **THEN** the screen is dimmed except the HOME row, and 「HOME には、地元のライブを通知してほしい推しを置こう。地元はどこ？」 is shown with the area selector
- **AND** the prompt cannot be closed until an area is selected

#### Scenario: My Artists with no follows

- **WHEN** a guest without a home area and with no followed artist opens My Artists
- **THEN** the empty state is shown and no home-area prompt opens

#### Scenario: Sheet left without a choice

- **WHEN** a signed-in fan closes the app while the home-area prompt is open, and later opens the Timetable
- **THEN** the home-area prompt opens again

#### Scenario: Guest after onboarding closes the sheet

- **WHEN** a guest who finished onboarding without a home opens My Artists and presses 「あとで」
- **THEN** My Artists stays open without a home, and the prompt opens again the next time the guest opens the Timetable or My Artists

#### Scenario: Concert page does not ask

- **WHEN** a signed-in fan without a home opens a Concert page, Discovery or Settings
- **THEN** no home-area prompt opens

### Requirement: One home area selector serves every caller

The frontend SHALL provide a single reusable `home-area-selector` component for selecting the user's home area. This component SHALL be used inside the home-area prompt ("A person without a home is asked where the home matters"), on the Settings page, and as the Concerts view's area selector. The component SHALL implement a consistent 2-step selection flow with an optional quick-select shortcut.

The component SHALL be a pure selection UI: it SHALL NOT call `UserService.setHome()`, write to localStorage, or resolve the user store / the auth service internally. All persistence decisions are delegated to the caller via the `onHomeSelected` callback.

#### Scenario: Step 1 displays quick-select cities and regions

- **WHEN** the `home-area-selector` component is opened
- **THEN** Step 1 SHALL display quick-select buttons for major cities (Tokyo, Osaka, Nagoya, Fukuoka, Sapporo, Sendai)
- **AND** Step 1 SHALL display region buttons (Hokkaido, Tohoku, Kanto, Chubu, Kinki, Chugoku, Shikoku, Kyushu)

#### Scenario: Quick-select city confirms immediately

- **WHEN** a user taps a quick-select city button
- **THEN** the component SHALL confirm the selection with the city's ISO 3166-2 prefecture code
- **AND** the component SHALL NOT transition to Step 2
- **AND** the component SHALL invoke the `onHomeSelected` callback with the code

#### Scenario: Region tap transitions to Step 2

- **WHEN** a user taps a region button
- **THEN** the component SHALL transition to Step 2 displaying the prefectures within that region
- **AND** Step 2 SHALL display a back control to return to Step 1
- **AND** the back control SHALL render BOTH a chevron-back icon AND a visible text label so the affordance is recognizable as a back action without relying on the icon alone
- **AND** the visible text label SHALL be sourced from a localized i18n key
- **AND** the back control SHALL NOT carry a separately bound `aria-label`; the visible text label supplies the accessible name directly, and a diverging `aria-label` would violate WCAG 2.5.3 (Label in Name). Use visible text as the sole accessible name to eliminate that risk.

#### Scenario: Prefecture selection in Step 2 confirms

- **WHEN** a user taps a prefecture in Step 2
- **THEN** the component SHALL confirm the selection with the prefecture's ISO 3166-2 code
- **AND** the component SHALL invoke the `onHomeSelected` callback with the code

#### Scenario: Caller owns persistence — authenticated home save

- **WHEN** the `home-area-selector` is used for a signed-in fan on the Settings page or inside the home-area prompt
- **THEN** the caller (the Settings page or the home-area prompt) SHALL call `UserService.setHome()` in its `onHomeSelected` handler
- **AND** the component itself SHALL NOT call any backend RPC

#### Scenario: Caller owns persistence — guest home save

- **WHEN** the `home-area-selector` is used for a guest user on the Settings page or inside the home-area prompt
- **THEN** the caller SHALL write the ISO 3166-2 code to localStorage under `guest.home`
- **AND** the component itself SHALL NOT write to localStorage

#### Scenario: Caller owns persistence — Concerts view's area override

- **WHEN** the `home-area-selector` is used as the Concerts view's area selector
- **THEN** the caller SHALL keep the selected code on the device as the Concerts view's area override, as Discovery's "The Concerts view's area is chosen in the filter sheet and kept on the device" states
- **AND** `UserService.setHome()` SHALL NOT be called and the guest home SHALL NOT be written

#### Scenario: Current selection highlight via bindable prop

- **WHEN** the `home-area-selector` component is opened
- **THEN** it SHALL accept a `@bindable currentCode: string | null` prop representing the currently active ISO 3166-2 code
- **AND** the component SHALL use `currentCode` to highlight the matching prefecture or city button
- **AND** `currentCode` SHALL replace the former store-derived `currentHomeCode` getter; the component SHALL NOT derive the current code from internal state
- **WHEN** the caller does not provide `currentCode`
- **THEN** no prefecture SHALL be highlighted
