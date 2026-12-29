## Why

The fan app serves `/about` without sign-in, and the screen still shows the starter text of the Aurelia framework: "このページは @aurelia/router でルーティングしています。". Nothing in the app links to it and the sitemap does not list it, but anyone who opens the address reads it, and search engines are not told to skip it. The owner decided on 2026-12-29 to remove the screen rather than write content for it.

## What Changes

- **BREAKING**: the `/about` screen of the fan app is removed, with its route and the strings only it used (`nav.about`, `about.body`).
- A visitor who opens `/about` afterwards sees the not-found screen, like any unknown address: 「404」「ページが見つかりません」 and the link 「タイムテーブルへ」. The HTTP status stays 200, as for every unknown address of the fan app.
- The specs that named About as an example screen name another screen, or none.
- The tests that opened `/about` as a light public screen open `/consent` and check what they checked before.

The About section (このアプリについて) of Settings is a different thing and does not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/i18n`: the Brand Expression Registry loses the row `Screen title — About`
- `components/infrastructure/fan/web/global/page-header`: About is no longer a screen without a page header
- `components/infrastructure/fan/web/global/bottom-nav-bar`: the examples of screens with and without the navigation bar name routes that exist (`consent` for `about`; `onboarding/discover`, which no longer exists, is replaced by the screens that hide the bar today)
- `stories/roam-app-as-guest`: About is no longer an example of a public route

## Impact

- `frontend`: `src/routes/about/`, `src/app-shell.ts`, `src/route-specs.ts`, both `translation.json`, `scripts/verify-build-templates.lib.ts`, unit and E2E tests.
- `specification`: the four deltas above, and the i18n delta of `require-verified-email-before-payment`, which still listed the About row and would have restored it on archive.
- No API, backend or infrastructure change. No analytics event: the change removes a screen and adds no screen or fan action.
