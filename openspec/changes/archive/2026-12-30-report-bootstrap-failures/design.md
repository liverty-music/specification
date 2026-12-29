## Context

This document says how a failed start of the fan app reaches PostHog, and how the errors of a fan with analytics off do. It first shows how a start fails today and why analytics off stops error reports, then the decisions (D1 to D8).

Four names are used throughout:

- **Entry script**: the module script `index.html` names (`/assets/index-<hash>.js`). It holds the app.
- **Bootstrap**: `bootstrap()` in `src/main.ts`, which the entry script calls. It reads `/config.json`, starts Aurelia and opens the first screen.
- **Start guard**: `public/start-guard.js`, a small classic script that the page loads before the entry script in all four apps (fan app, admin console, organizer console, venue scanner). It sees an entry script that cannot be loaded.
- **Analytics off**: the fan turned 「利用状況を共有する」 off in Settings.

### How a start fails today

Measured on 2026-12-29 on frontend `main` (9737d1d8): the production build behind the shipped Caddy image, in Chromium.

| What fails | What the fan sees | Sent to PostHog |
| --- | --- | --- |
| The entry script cannot be loaded | One reload by the start guard, then the startup error screen naming the file | Nothing |
| The entry script throws while it runs, or cannot be parsed | **A blank page** | Nothing |
| The bootstrap throws (`/config.json` answers 404, or is not JSON) | The startup error screen | Nothing |
| The opened screen's file cannot be loaded (the bootstrap throws too) | One reload by the app, then the startup error screen | Nothing |

PostHog confirms it for the real outage: project 190464 holds no event between 13:15 and 13:30 UTC on 2026-12-28, which includes the outage (13:24:22 to 13:26:10), and none of its 24 exceptions of the last 60 days is a failed start.

The reason is the order of the start. The SDK is loaded when the app is idle, after the bootstrap, and takes PostHog's address from `/config.json`. A failed start has neither.

### Why analytics off stops error reports today

Our own texts say so, and nothing else does:

- The Privacy Policy, section 7: 「利用状況を共有する」をオフにすると、エラー情報の送信も停止します。
- Settings, under the switch: オフにすると、利用状況とエラーの情報を送らなくなります。
- The specs `fan/web/global/error-banner` and `fan/web/global/legal-document`, which these texts follow.

They came with the change that first sent error reports (`capture-client-errors`, 2026-10-23). Its proposal says only that "the fan's analytics opt-out still applies".

The rule for data an app sends from the user's device (外部送信規律, Telecommunications Business Act, article 27-12) asks for one of three things. In the [ministry's words](https://www.soumu.go.jp/main_sosiki/joho_tsusin/d_syohi/gaibusoushin_kiritsu.html): 「通知又は公表…、同意取得、オプトアウト措置のいずれか」. The Privacy Policy already publishes that error information goes to PostHog and why, so a way to turn it off is not required by this rule. This is our reading; no lawyer has confirmed it, and the Act on the Protection of Personal Information was not reviewed for it.

**The owner decided on 2026-12-29 that error reports are sent with analytics off too**, for failed starts and for every other error. Sharing usage and reporting a defect are different purposes, and a defect that only hits fans with analytics off would otherwise stay unseen.

## Goals / Non-Goals

**Goals:**

- Each failure in the table sends one error report, and the entry script that throws shows the startup error screen.
- An error of a fan with analytics off reaches the team, without anything that says who the fan is or what they did before.
- The report needs nothing that may be what failed: not the page's request for `/config.json` or a file that is valid JSON, not the SDK, not another built file.
- One implementation of each rule (sending without IDs, address, redaction, error screen, reload), not a second copy in the start guard.

**Non-Goals:**

- **A page that never arrives**: the server or the network is down. The uptime check of the fan web app (cloud-provisioning, `PublicEndpointMonitoring`) alerts on the server; nothing in a page can.
- **A device that is offline**: the report cannot leave it, and it is no outage. The report is not kept for later.
- **A `config.json` that does not name PostHog's project key.** The running app sends nothing either then. One that names no address is reported to `https://eu.i.posthog.com`, the running app's default too.
- **A start guard that cannot be loaded** while the entry script fails too. The spec already leaves that page to the browser's own reload.
- **Reports from the admin console, the organizer console and the venue scanner.** The owner decided on 2026-12-29 that only the fan app reports. No spec, notice or setting covers sending from the other three, and the people who use them can call us. They do get the startup error screen of D4.

## Decisions

The figure shows which script notices each failure and what decides whether a report is sent.

```mermaid
flowchart TD
  A["The entry script<br/>cannot be loaded"] --> R{"Does the app<br/>reload itself?<br/>(online, first time<br/>in 1 minute)"}
  B["The opened screen's file<br/>cannot be loaded"] --> R
  C["The entry script throws<br/>while it runs"] --> S
  D["The bootstrap throws<br/>for another reason"] --> S
  R -->|yes| N["No screen, no report:<br/>the page loads again"]
  R -->|no| S["The app shows the<br/>startup error screen"]
  S --> P{"Does the page name<br/>PostHog's project key?"}
  P -->|no| X["Nothing is sent"]
  P -->|yes| T["The start guard sends<br/>one $exception to PostHog"]
```

### D1. The web server writes PostHog's address into the page

`index.html` already runs through Caddy's templates. The template reads the mounted `/config.json` and writes three `<meta>` elements: `posthog-api-host`, `posthog-project-key` and `release-version`. The start guard reads them from the page it is on, so a failed request for `/config.json` does not stop the report, and the values keep one source, the ConfigMap.

The template takes each value out of the file's text with a pattern (`"posthogApiHost": "…"`) and does not parse the file as JSON. A bad edit of the ConfigMap, such as a comma too many, stops the start for every fan; a template that parsed the file would find no address in it either, and the worst failure would stay silent.

A template error would answer 500 for every page, so the template must accept any file. Tried on the shipped Caddy image on 2026-12-29: a valid file, one with a comma too many, one cut off at its end, `{}`, `not json`, an array, `null`, a number as the address, an empty file and no file. Every page answered 200, the first three held all three values, and markup in a value was escaped.

Without Caddy (the Vite servers) and in the offline page, whose template lines the build removes, there are no such elements and nothing is sent.

| Alternative | Why not |
| --- | --- |
| Take the values from the page's own request for `/config.json` | That request is one of the things that fail |
| Write them into the script or the page at build time | One image serves every environment, and the release is not known when it is built |
| Give the web server the values a second time, as environment variables | Two places to change, and the release would have to be bumped in both |
| Send to our own server, which passes the report on | A new public endpoint to run and protect; it also fails with our server, while PostHog's address does not |

### D2. The start guard holds the sender

The start guard is the only script that runs in all four failures, so it holds the one sender. It offers the page a function (`window.__sendErrorReport`, in the way `config-prefetch.js` offers `__buildConfigAnswer`), and `showStaticErrorPage` in `src/main.ts` calls it with the error when the bootstrap throws. The running app calls it for a fan with analytics off (D8). Where the guard is missing, the call does nothing and the screen or the error banner still shows.

The SDK cannot do this: it is a file of its own that would have to load at the moment files do not load.

### D3. The start guard is built from the app's own modules

Today the start guard is written by hand and repeats two pieces of the app, the error screen and the record of the last reload, with a test that compares the copies. This change would add three more: the address rule, the redaction and the error parser. Five copies of rules, two of them about privacy, will drift.

So the start guard becomes a TypeScript entry that imports these modules, built into one self-contained classic script, as `src/sw.ts` and the workers already are. It still needs nothing of the app at run time. The modules it needs move to `shared/`, since all four apps load the guard and `shared/` may not import `src/` (`lint:boundaries`). The builds that ship it (`scripts/build.ts`, `vite.reception.config.ts`) and the Vite dev server call one build function. It bundles with esbuild: two of the three callers run on Node, which has no `Bun.build`.

| | Copies of a rule | Tests that compare copies | Build steps |
| --- | --- | --- | --- |
| Written by hand | 5 | 5 | 0 |
| Built | 0 | 0 | 1 |

The cost is weight: the fan app's start-up JavaScript goes from 378.2 kB to 384.1 kB brotli (budget 430 kB). Most of it is PostHog's error parser (`@posthog/core/error-tracking`, 5.4 kB). It is part of the guard, not loaded when needed, because a server that does not answer would hold the report back. The parser turns the stack into the frames PostHog matches with our source maps, which is what makes an unexpected error in the bootstrap readable.

### D4. An entry script that throws is a failed start

A module script that throws while it runs, or that the browser cannot parse, fires no `error` event on its element: the browser reports the error on the window. So the start guard keeps the last error the window reported from the entry script, and shows the startup error screen at the first sign that the script is over: the element's `load` event, or `DOMContentLoaded`. An error after that belongs to the running app and stays with the error banner. There is no reload, because the same script would throw again.

The engines differ, checked with Playwright 1.66.1 (Chromium and WebKit 27.2) on 2026-12-29:

| Entry script | Chromium | WebKit |
| --- | --- | --- |
| Throws while it runs | `error` on the window naming the file, then `load` on the element | The same |
| Cannot be parsed, or imports a file that cannot be parsed | `error` on the window naming the file, then `load` | `error` on the window naming the file; **no** `load` or `error` event on the element |
| Imports a name the other file does not export | `error` on the window naming the file, then `load` | `error` on the window with an **empty** file name (a `SyntaxError`), then `load` |

Waiting for `load` alone would leave Safari blank for a script it cannot parse, hence `DOMContentLoaded`, which every browser fires after all module scripts have run or failed. An error counts as the entry script's when its file is under `/assets/` and is not one of the page's classic scripts, or when it is a `SyntaxError` with no file name.

This holds for all four apps, since they share the guard. `e2e/prod-build/missing-entry-script.spec.ts` runs on both engines in CI (`prod-build-webkit`); without the `DOMContentLoaded` check, "cannot be parsed" fails on WebKit for the four apps.

### D5. One report for each startup error screen

The app calls `location.reload()` when the opened screen's file is missing, but the page runs on until the server answers, and the bootstrap fails meanwhile. Without a check it shows the error screen and would send a report for a start that the reload repairs. `reloadForMissingFiles` therefore records that the page is being reloaded, and a failed start does nothing in such a page.

`router_navigation_error` does not report the same failure a second time: with the opened screen's file missing, no `$exception` was sent in 22 seconds after the start failed.

### D6. What is sent

A `POST` to `<posthog-api-host>/i/v0/e/` with `keepalive`. PostHog documents this way for exceptions ([manual error tracking](https://posthog.com/docs/error-tracking/installation/manual)): "If you'd rather roll your own exception capturing (or if you're using a platform we don't have an SDK for), you can use the capture API […] to capture an `$exception` event with the following properties". The browser is allowed to send it: the page's Content-Security-Policy covers the address, and its CORS preflight answers for our origin.

| Property | Value |
| --- | --- |
| `$exception_list` | The error's type, redacted message and stack frames. For an entry script that cannot be loaded: `StartupError`, `index-<hash>.js: could not be loaded` |
| `error_source` | `entry_script_error` or `bootstrap_error`, next to today's `unhandled_error`, `router_navigation_error` and others |
| `error_id` | The Error ID, for an error of the running app (D8). A failed start has none |
| `release_version`, `$release_id` | The release Settings shows, and the ID PostHog knows the build by. The build already writes that ID into the page (`posthog-release-id`, `scripts/build.ts`) |
| `$current_url`, `has_ref` | The address without its query and fragment, and whether it had a `ref` key. The SDK's reports keep `artists`, `journey` and `from`; this one does not, because `artists` names the artists the fan picked. The ID in `/orders/:orderId`, the one path that names a record of one fan, is replaced with `:orderId`, in the address, in frames and in messages: our records tie an order to its buyer |
| `display_mode` | `standalone` or `browser` |
| `$raw_user_agent` | The browser, as the SDK sends it. An entry script that cannot be parsed is explained by nothing else |
| `$process_person_profile`, `distinct_id` | `false` and a random UUID made for this one report |
| `$geoip_disable` | `true`. Discarding IP addresses does not remove location: PostHog's GeoIP transformation adds country and city before it drops the address ([data collection](https://posthog.com/docs/privacy/data-collection)) |

**Nothing personal.** PostHog's [capture API page](https://posthog.com/docs/api/capture) says of anonymous events: "add the `$process_person_profile` property to the event and set it to `false`. Use a random distinct ID that isn't linked to a person profile, such as a UUID". Reading the fan's own PostHog ID from storage would show how many fans an outage hit, but it would tie the report to a person, and the report has to say what broke, not for whom. The project discards IP addresses (`anonymize_ips: true`, checked on 2026-12-29). An address of the app that an error message quotes loses its query, in this report and in the SDK's.

**Browsers driven by automation** (`navigator.webdriver`) send nothing, as with the SDK.

**Legacy endpoint.** PostHog also has [capture v1](https://posthog.com/docs/api/capture-v1): "Capture v1 is the new way to send events to PostHog. The legacy capture endpoints still work and stay supported. We plan to retire them in the future and will announce a date well in advance." The example for exceptions, our SDK version and the service worker's notification events all use the legacy endpoints, so this one follows them and they move together.

### D7. No new alert

The runbook's convention is that every new issue, reopened issue and spike posts to `#alert-frontend-prod`, through three alerts declared in `src/posthog/components/error-tracking.ts`. They act on every `$exception`, so they cover a failed start.

PostHog groups by "the exception type" and, "if there's no resolved stack trace, add the error message to the fingerprint" ([fingerprints](https://posthog.com/docs/error-tracking/fingerprints)). An entry script that cannot be loaded has no stack, and its file name changes with its content, so each release gets its own issue and its own post. A bootstrap error is grouped by its stack; it posts again once its issue was resolved, or when it spikes.

The limits are far above what an alert needs: 100 exceptions an hour for the project and 20 for one issue. During an outage the count of reports is therefore a lower bound of the failed starts.

### D8. Analytics off no longer stops error reports

With analytics off, the SDK stays opted out (`opt_out_capturing`), and `AnalyticsService.captureException` hands the error to the sender of D2 in its place. The report is the one of D6: the same properties, a new random ID each time, plus the Error ID. The service passes PostHog's address, the key and the release along, because it has them from `/config.json` and the offline page has no elements of D1: an app opened without a connection reports the errors that happen after the connection is back. One that happens without a connection is not kept (Non-Goals). The SDK cannot send it, because its opt-out stops every event and its own ID would link the fan's reports.

| | Analytics on (as today) | Analytics off |
| --- | --- | --- |
| Error, screen address, release, Error ID | Sent | Sent |
| `artists`, `journey` and `from` in the address | Sent | Not sent: they are the fan's choices. An error that needs a certain timetable filter is harder to reproduce |
| ID of the fan or the device | Sent | Not sent; a new random ID for each report |
| The steps before the error | Sent | Not sent: they are usage |
| Trace ID | Sent | Not sent: it leads to backend logs that name the signed-in fan |

- **Reporting never throws.** The sender catches everything and answers `false`. A rejected promise would reach the `ErrorBoundaryService` as a new error and be reported in turn.
- **The report email.** `onAccepted` is called once PostHog has answered with success. Until then, or when it does not, the email carries the 調査用の情報 block, as for any report that was not accepted.
- **Steps are not recorded while analytics is off.** Today `addExceptionStep` passes them to the SDK's buffer even then, and a report sent after the fan turns analytics on would carry them.
- **An error that repeats without end.** One page sends at most 10 reports within one minute; the sender keeps the times of the last 10. PostHog's own limiter (`BucketedRateLimiter`) does not fit: with its default numbers it lets nothing through as long as the error goes on, because it treats the call that takes the last token as limited.
- **The texts change in the same release as the sending.** Until then both the Privacy Policy and Settings promise that nothing is sent. The Privacy Policy takes effect when it is shown in the app (its section 11).

| Text | Japanese (the English follows it) |
| --- | --- |
| Settings, description of 「利用状況を共有する」, last line | オフにすると、利用状況を送らなくなります。エラーの情報はオフでも送りますが、アカウントや直前の操作の情報は付けません。 |
| Privacy Policy, section 7, in place of 「…エラー情報の送信も停止します。」 | 「利用状況を共有する」がオフの間も、不具合の検出と修正のため、エラー情報は送信します。このエラー情報には、利用者または端末を識別する情報と、直前の操作を含めません。 |

| Alternative | Why not |
| --- | --- |
| Report only failed starts with analytics off | "Off, but this one error is sent" is one exception more to explain, and an error only these fans have stays unseen |
| Send the SDK's own report with analytics off | It carries the steps and an ID that links the reports |
| A setting of its own for error reports | Nobody asked for it, and nothing requires it |

## Preview and approval

- **Preview:** no. The visible changes are an error screen that already exists, now shown in place of a blank page, and two sentences the owner sees in the plan. CI drives every failure in a browser behind the shipped web server.
- **Approval before archive:** no. The owner approves the two texts with the plan. No stored data, payment, sign-in or infrastructure changes, and a revert is one release.

## Risks / Trade-offs

- [The fan app's start guard grows from about 1 kB to about 8 kB, and the page waits for it] → It loads beside the entry script, which is about fifty times larger, and the page shows nothing before that one has run. `verify:bundle-size` keeps the total within its budget.
- [A bug in the larger start guard breaks a healthy start] → It only registers listeners when it runs; everything else runs after a failure. The prod-build tests start all four apps with it.
- [Safari's message for a missing screen file does not name the file] → Checked in WebKit 27.2: `TypeError: Importing a module script failed.` with no stack frame. The report's address names the screen, but by D7 all these reports of Safari group into one issue across releases, so a later release does not open a new issue: once the issue is resolved, the next report reopens it and posts again.
- [A crawler that cannot load a file sends a report and posts an alert] → `$raw_user_agent` shows it. Its issue is resolved, not suppressed: suppression rules [filter on the exception type and message only](https://posthog.com/docs/error-tracking/capture), so a rule would drop the same failure of a fan (runbook `frontend-error-tracking.md`, cloud-provisioning).
- [The failed start that hits every fan at once reaches PostHog's hourly limits] → The first report already posts the alert.

## Tests that fail today

`reproduction/failed-start-report.spec.ts` starts the production build behind the shipped Caddy image and makes each start fail in Chromium; one test lets the running app throw. On frontend `main` (9737d1d8), 2026-12-29:

| Test | `main` | Prototype |
| --- | --- | --- |
| is reported when the entry script cannot be loaded | **fails**: `error reports sent`, expected 1, received 0 | passes |
| is reported when the entry script throws while it runs | **fails**: the startup error screen is not shown | passes |
| is reported when the bootstrap throws | **fails**: expected 1, received 0 | passes |
| is reported when the opened screen's file cannot be loaded | **fails**: expected 1, received 0 | passes |
| is reported when the mounted config.json is not JSON | **fails**: expected 1, received 0 | passes |
| is not reported when a reload loads the entry script | passes | passes |
| is not reported when a reload loads the opened screen's file | passes | passes; fails without the check of D5 |
| is reported when the fan turned analytics off | **fails**: expected 1, received 0 | passes |
| an error of the running app is reported without IDs and steps when the fan turned analytics off | **fails**: expected 1, received 0 | passes |
| a config.json that names no PostHog leaves the page as it is | passes | passes |

The prototype (`reproduction/prototype.patch`) shows that the decisions work together. It is not the implementation: it leaves the modules in `src/`, has no unit tests and does not serve the Vite dev server.
