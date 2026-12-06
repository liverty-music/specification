## Context

The fan app's manifest (`frontend/public/manifest.webmanifest`) has `name`, `short_name`, icons, `display: standalone` and `lang: "ja"`, an English `description` ("Live music ticketing with privacy-preserving entry") and no `screenshots`. Chrome DevTools' Manifest pane on prod reports two warnings: "Richer PWA install UI won't be available on desktop" and "... on mobile". Neither blocks installation; on 2026-12-05 a Pixel 11 (Chrome 158) received `beforeinstallprompt` and the banner's native install opened Chrome's default dialog.

The rules come from web.dev, [Richer install UI](https://web.dev/articles/web-apps/richer-install-ui) (no date on the page):

- at least one screenshot for the form factor, "Chrome will display up to eight";
- width and height "at least 320px and at most 3,840px";
- "The maximum dimension can't be more than 2.3 times as long as the minimum dimension", and "All screenshots with the same form factor value must have identical aspect ratios";
- "Only JPEG and PNG image formats are supported", and each entry states `sizes` and `type`;
- `form_factor`: `narrow` for mobile, `wide` for desktop;
- `description` is optional; past "7 lines of text (roughly 324 characters)" it is cut with an ellipsis.

The page shows the dialog opening from `prompt()`. It does not say whether Chrome's own menu install shows it too.

## Goals / Non-Goals

**Goals:**
- Chrome on Android shows the richer dialog for the fan app, with the three screens and the Japanese description in the spec.
- The screenshots can be taken again with one command when the screens change or the shows they display are past.

**Non-Goals:**
- `wide` screenshots and the desktop dialog.
- When Chrome fires `beforeinstallprompt` (the guide the banner shows when it has not fired is a separate topic).
- The HTML `meta description` and `og:description`.
- Other locales: a manifest has one `lang`, and the app declares `ja`.

## Decisions

### D1. Text

- `description`: 「ホーム画面からワンタップで、推しの新着ライブをすぐチェック。公式サイトや SNS のパトロールはもう終わり。Liverty Music が追う。あなたは行くだけ。」 It builds on the welcome hero (`welcome.hero.*`) and says what installing gives. It does not claim that installing turns notifications on: Chrome on Android delivers push without installing, and the richer dialog is Chrome-only, so the claim would be false for everyone who sees it.
- Labels, in order:
  1. Discovery: 「気になるアーティストをタップしてフォロー。推しがどんどん見つかる」
  2. Timetable: 「推しのライブがタイムテーブルに集合。HOME・NEAR・AWAY で遠征もひと目でわかる」
  3. Notifications: 「新着ライブはすぐお知らせ。もうライブは見逃さない」

  A label is also the image's text alternative, so each one first says what the screen shows, then speaks in the app's voice (frontend AGENTS.md "Brand expression and copy voice").
- The text lives in the manifest only, not in the translation files: the manifest is a static file served as is, like `name` and `short_name` today (i18n spec, product name rows).
- The meta description stays as it is. It introduces the site to someone who has not opened it; the manifest description speaks to someone deciding to install. Keeping one copy of each avoids a rule that ties two texts with different readers.

### D2. Size and format

PNG, 824 × 1830 px: a 412 × 915 CSS px viewport at device pixel ratio 2 (aspect 2.22, within 2.3; both sides within 320 to 3,840). All three share it. PNG over JPEG because the screens are flat colour and text, where JPEG shows artefacts; if a file exceeds 500 KB, the render step quantises it to a palette (`sharp`, a development dependency) rather than switch format.

Files: `frontend/public/install-screenshots/1-discovery.png`, `2-timetable.png`, `3-notifications.png`. The service worker build precaches only what its glob patterns match; the implementation checks that these PNGs are not added to the precache (vite-plugin-pwa's `injectManifest` default covers `js`, `css` and `html`), so installing the service worker does not download them.

### D3. Where the shown data comes from

Timetable and Notifications show the welcome preview's artists (`previewArtistIds` / `previewArtistNames` in prod `config.json`) and their real upcoming shows. Discovery shows the field a first visit gets: the first 50 artists of ListTop for Japan, which is what the field holds at 412 CSS px (`displayCapacityFor` in the frontend's `bubble-invariants.ts`). Never invented shows for real artists and never a real fan's data.

The first screenshots drew Discovery from the 11 preview artists only. On 2026-12-06 the owner saw them in the install dialog: the bubbles filled about 30% of the screen, while a first visit on prod at the same size is full of 50. The owner approved showing the real field, with its artists' names.

Liverty Music Band, the Artist of the production E2E checks, is among the artists ListTop returns on prod. The capture leaves it out by its id; not by "has an Organizer", which would also drop real first-party artists. Hiding it from prod's own Discovery is not part of this change.

- **Capture** (network, read-only, no sign-in): a script reads prod `config.json` for the preview artists, then calls the public `ConcertService.ListByArtists` on `https://api.liverty-music.app` with those ids and home `JP` / `JP-13` (the same call and home the welcome preview makes), and the public `ArtistService.ListTop` for Japan with limit 100, keeping the records whose id is a preview id, for the artist fields of the preview artists. It also records, as Discovery's field, the first 50 ListTop artists after leaving out Liverty Music Band. A preview artist that ListTop does not return is recorded with its id and name only, as the welcome preview builds it. `ArtistService.Search` is not used: it registers every unregistered catalog match and starts their MBID verification (usecase `artist/search`), so it would write to prod, while ListTop "registers nothing and calls no external service" (usecase `artist/list-top`). The fixture keeps every show ListByArtists returns, past ones included; it is not cut to the welcome preview's 30-show limit, because the Timetable screenshot shows only its first screenful anyway. It writes one JSON fixture into the frontend's e2e support data, committed so a run is reproducible and reviewable.
- **Render** (no network): a Playwright spec signs in a fake fan with the existing e2e helpers (`seedSignedInFan`, `mockFanRpc`), sets the browser's date to the capture time and answers every RPC from the fixture. A signed-in fan's screens show only upcoming concerts (usecase `concert/list-followed`; `ListByArtists` also returns past ones), so "captured shows" below means those on or after the capture date:
  - Discovery: `ArtistService.ListTop` returns the captured field; the fan follows none, so the bubbles show as a first visit does.
  - Timetable: the fan follows every preview artist (`FollowService.List` from the fixture), and `ConcertService` answers with the captured shows.
  - Notifications: `NotificationService.List` returns, unread and newest first, one `new_concerts` notification per preview artist that has captured shows, as the backend sends it (usecase `notification/notify-new-concerts`): titled with the artist's name alone, its body counting that artist's captured shows, linking to the earliest one, in the type and message shape of `entity/v1/notification.proto`.
  The install banner, prompts and dialogs are out of the way (the seed marks the app installed and onboarding complete), so the screen is shown as a returning fan sees it.
- **Command**: one npm script runs capture then render and writes the three PNGs. It is not part of CI or `make test`: CI must not depend on prod data, and the images change only when someone decides to refresh them.

Alternative: invented artists and shows. Rejected: the images would not match what a new fan sees, and invented shows for real artists would state false facts. Alternative: larger bubbles for 11 artists. Rejected: the app never draws that.

### D4. Guarding the manifest

A unit test in the frontend reads the manifest and each screenshot file and fails when: the manifest does not list exactly three `screenshots` entries, each with `sizes` `824x1830`, the labels of the spec table in its order, and the spec's `description` text; a `screenshots` entry is not `narrow`, not `image/png`, or its `sizes` differs from the PNG's real width and height; the entries do not share one aspect ratio; a side is outside 320 to 3,840 or the ratio exceeds 2.3; there are more than 8 entries or a label is empty; or `description` is longer than 324 characters. It runs in the existing unit project, so CI enforces it on every change to the manifest or the images.

## Risks / Trade-offs

- [The captured shows go out of date; past shows stay in the images] → The command refreshes them; refresh when the shown dates are past (the dialog shows no dates prominently, and the timetable shows month headers).
- [A screen's design changes and the images no longer match the app] → Same command. The Playwright spec runs only on demand, so nothing reminds anyone; accepted, because the images are illustrations.
- [About 50 real artists' names appear in the install dialog] → They are the names the app shows every visitor on Discovery; the owner approved it (2026-12-06).
- [Artist images in the Discovery bubbles are third-party artwork] → They are the same images the app already shows every visitor on Discovery; no new use.
- [Chrome's menu install might keep the default dialog] → Not documented either way; the banner's native path (`prompt()`) is the path the page documents, and it is what the fan taps.

## Migration Plan

Frontend-only. The merge deploys the new manifest and images; installed apps pick up the manifest on Chrome's next manifest update and the richer dialog only matters before install. Rollback is reverting the PR.
