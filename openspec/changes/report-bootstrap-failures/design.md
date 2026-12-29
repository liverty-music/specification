## Context

This document says how a failed start of the fan app reaches PostHog. It first shows how a start fails today and what the specs already settle, then the decisions (D1 to D7), then what is left to the owner.

Three names are used throughout:

- **Entry script**: the module script `index.html` names (`/assets/index-<hash>.js`). It holds the app.
- **Bootstrap**: `bootstrap()` in `src/main.ts`, which the entry script calls. It reads `/config.json`, starts Aurelia and opens the first screen.
- **Start guard**: `public/start-guard.js`, a small classic script that the page loads before the entry script in all four apps (fan app, admin console, organizer console, venue scanner). It sees an entry script that cannot be loaded.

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

### What the specs settle about consent

The specs settle it for the fan app, so there is nothing to ask:

- `fan/web/global/error-banner`, "Captured errors are reported to the team": an error report is sent "unless the fan turned analytics off in Settings". Analytics is on until the fan turns it off, and the app collects before any choice is made.
- `fan/web/global/legal-document`: the Privacy Policy names error information (what failed, the screen, the steps before it), PostHog as its recipient and the setting that stops it.
- `fan/web/global/analytics`: which part of the address an error report may keep.

For the other three apps no spec, notice or setting exists. That is the [decision for the owner](#decision-for-the-owner).

## Goals / Non-Goals

**Goals:**

- Each failure in the table sends one error report, and the entry script that throws shows the startup error screen.
- The report needs nothing that may be what failed: not the page's request for `/config.json` or a file that is valid JSON, not the SDK, not another built file.
- One implementation of each rule (consent, address, redaction, error screen, reload), not a second copy in the start guard.

**Non-Goals:**

- **A page that never arrives**: the server or the network is down. The uptime check of the fan web app (cloud-provisioning, `PublicEndpointMonitoring`) alerts on the server; nothing in a page can.
- **A device that is offline**: the report cannot leave it, and it is no outage. The report is not kept for later.
- **A `config.json` that does not name PostHog's address or key.** The running app sends nothing either then.
- **A start guard that cannot be loaded** while the entry script fails too. The spec already leaves that page to the browser's own reload.
- **Reports from the admin console, the organizer console and the venue scanner**, unless the owner decides otherwise.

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
  S --> P{"Does the page name<br/>PostHog's address?"}
  P -->|no| X["Nothing is sent"]
  P -->|yes| O{"Did the fan turn<br/>analytics off?"}
  O -->|yes| X
  O -->|no| T["The start guard sends<br/>one $exception to PostHog"]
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

### D2. The start guard sends the report, for the bootstrap too

The start guard is the only script that runs in all four failures, so it holds the one sender. It offers the page a function (`window.__reportFailedStart`, in the way `config-prefetch.js` offers `__buildConfigAnswer`), and `showStaticErrorPage` in `src/main.ts` calls it with the error when the bootstrap throws. Where the guard is missing, the call does nothing and the screen still shows.

The SDK cannot do this: it is a file of its own that would have to load at the moment files do not load.

### D3. The start guard is built from the app's own modules

Today the start guard is written by hand and repeats two pieces of the app, the error screen and the record of the last reload, with a test that compares the copies. This change would add four more: reading the consent state, the address rule, the redaction and the error parser. Six copies of rules, two of them about privacy, will drift.

So the start guard becomes a TypeScript entry that imports these modules, built into one self-contained classic script, as `src/sw.ts` and the workers already are. It still needs nothing of the app at run time. The modules it needs move to `shared/`, since all four apps load the guard and `shared/` may not import `src/` (`lint:boundaries`). The builds that ship it (`scripts/build.ts`, `vite.reception.config.ts`) and the Vite dev server call one build function.

| | Copies of a rule | Tests that compare copies | Build steps |
| --- | --- | --- | --- |
| Written by hand | 6 | 6 | 0 |
| Built | 0 | 0 | 1 |

The cost is weight: the fan app's start-up JavaScript goes from 378.2 kB to 384.7 kB brotli (budget 430 kB). Most of it is PostHog's error parser (`@posthog/core/error-tracking`, 5.4 kB). It is part of the guard, not loaded when needed, because a server that does not answer would hold the report back. The parser turns the stack into the frames PostHog matches with our source maps, which is what makes an unexpected error in the bootstrap readable.

### D4. An entry script that throws is a failed start

A module script that throws while it runs, or that the browser cannot parse, fires no `error` event on its element: the browser reports the error on the window and then fires the element's `load` event. So the start guard keeps the last error the window reported from a file under `/assets/`, and shows the startup error screen when the entry script's `load` event follows it. An error after that event belongs to the running app and stays with the error banner. There is no reload, because the same script would throw again.

This holds for all four apps, since they share the guard.

### D5. One report for each startup error screen

The app calls `location.reload()` when the opened screen's file is missing, but the page runs on until the server answers, and the bootstrap fails meanwhile. Without a check it shows the error screen and would send a report for a start that the reload repairs. `reloadForMissingFiles` therefore records that the page is being reloaded, and a failed start does nothing in such a page.

`router_navigation_error` does not report the same failure a second time: with the opened screen's file missing, no `$exception` was sent in 22 seconds after the start failed.

### D6. What is sent

A `POST` to `<posthog-api-host>/i/v0/e/` with `keepalive`. PostHog documents this way for exceptions ([manual error tracking](https://posthog.com/docs/error-tracking/installation/manual)): "If you'd rather roll your own exception capturing (or if you're using a platform we don't have an SDK for), you can use the capture API […] to capture an `$exception` event with the following properties". The browser is allowed to send it: the page's Content-Security-Policy covers the address, and its CORS preflight answers for our origin.

| Property | Value |
| --- | --- |
| `$exception_list` | The error's type, redacted message and stack frames. For an entry script that cannot be loaded: `StartupError`, `index-<hash>.js: could not be loaded` |
| `error_source` | `entry_script_error` or `bootstrap_error`, next to today's `unhandled_error`, `router_navigation_error` and others |
| `release_version`, `$release_id` | The release Settings shows, and the ID PostHog knows the build by |
| `$current_url`, `has_ref` | The address by the rule for error reports, through the same filter as the SDK's reports |
| `display_mode` | `standalone` or `browser` |
| `$raw_user_agent` | The browser, as the SDK sends it. An entry script that cannot be parsed is explained by nothing else |
| `$process_person_profile`, `distinct_id` | `false` and a random UUID made for this one report |

**Nothing personal.** PostHog's [capture API page](https://posthog.com/docs/api/capture) says of anonymous events: "add the `$process_person_profile` property to the event and set it to `false`. Use a random distinct ID that isn't linked to a person profile, such as a UUID". Reading the fan's own PostHog ID from storage would show how many fans an outage hit, but it would tie the report to a person, and the task is to know that the app does not start. The project discards IP addresses (`anonymize_ips: true`, checked on 2026-12-29).

**Browsers driven by automation** (`navigator.webdriver`) send nothing, as with the SDK.

**Legacy endpoint.** PostHog also has [capture v1](https://posthog.com/docs/api/capture-v1): "Capture v1 is the new way to send events to PostHog. The legacy capture endpoints still work and stay supported. We plan to retire them in the future and will announce a date well in advance." The example for exceptions, our SDK version and the service worker's notification events all use the legacy endpoints, so this one follows them and they move together.

### D7. No new alert

The runbook's convention is that every new issue, reopened issue and spike posts to `#alert-frontend-prod`, through three alerts declared in `src/posthog/components/error-tracking.ts`. They act on every `$exception`, so they cover a failed start.

PostHog groups by "the exception type" and, "if there's no resolved stack trace, add the error message to the fingerprint" ([fingerprints](https://posthog.com/docs/error-tracking/fingerprints)). An entry script that cannot be loaded has no stack, and its file name changes with its content, so each release gets its own issue and its own post. A bootstrap error is grouped by its stack; it posts again once its issue was resolved, or when it spikes.

The limits are far above what an alert needs: 100 exceptions an hour for the project and 20 for one issue. During an outage the count of reports is therefore a lower bound of the failed starts.

## Preview and approval

- **Preview:** no. The only visible change is an error screen that already exists, now shown in place of a blank page, and CI drives every failure in a browser behind the shipped web server.
- **Approval before archive:** no. No stored data, payment, sign-in or infrastructure changes, and a revert is one release.

## Decision for the owner

**Should the admin console, the organizer console and the venue scanner report a failed start too?**

They fail in the same silent way, and with D2 and D3 they already load the sender. Turning one on takes the three `<meta>` elements, its config values and, for the venue scanner, one more address in its Content-Security-Policy. What is missing is permission: the people who use them (admins, members of an Organizer, venue staff) are told nowhere that anything goes to PostHog, and have no setting to stop it.

| | Fan app only (recommended, and what this plan does) | All four apps |
| --- | --- | --- |
| Gain | Nothing is sent that nobody was told about | A failure at the venue door or in a console arrives in Slack by itself |
| Loss | We learn of such a failure from the person it happens to | Data goes to PostHog from people who were not told, or a notice has to be written for them first |

The recommendation rests on who is affected. A fan whose app does not start leaves without a word. The users of the other three apps work with us and have someone to call. When the first Organizers are signed up with a notice that names error reports, the other apps can follow in a change of their own.

## Risks / Trade-offs

- [The fan app's start guard grows from about 1 kB to 7.5 kB, and the page waits for it] → It loads beside the entry script, which is about fifty times larger, and the page shows nothing before that one has run. `verify:bundle-size` keeps the total within its budget.
- [A bug in the larger start guard breaks a healthy start] → It only registers listeners when it runs; everything else runs after a failure. The prod-build tests start all four apps with it.
- [Safari's message for a missing screen file may not name the file] → Not checked: WebKit does not run on the planning machine. The report's address names the screen. Task 1.4 checks D4 and this message in WebKit.
- [A crawler that cannot load a file sends a report and posts an alert] → `$raw_user_agent` shows it, and the runbook's suppression rules apply.
- [The failed start that hits every fan at once reaches PostHog's hourly limits] → The first report already posts the alert.

## Tests that fail today

`reproduction/failed-start-report.spec.ts` starts the production build behind the shipped Caddy image and makes each start fail in Chromium. On frontend `main` (9737d1d8), 2026-12-29:

| Test | `main` | Prototype |
| --- | --- | --- |
| is reported when the entry script cannot be loaded | **fails**: `error reports sent`, expected 1, received 0 | passes |
| is reported when the entry script throws while it runs | **fails**: the startup error screen is not shown | passes |
| is reported when the bootstrap throws | **fails**: expected 1, received 0 | passes |
| is reported when the opened screen's file cannot be loaded | **fails**: expected 1, received 0 | passes |
| is reported when the mounted config.json is not JSON | **fails**: expected 1, received 0 | passes |
| is not reported when a reload loads the entry script | passes | passes |
| is not reported when a reload loads the opened screen's file | passes | passes; fails without the check of D5 |
| is not reported when the fan turned analytics off | passes | passes |
| a config.json that names no PostHog leaves the page as it is | passes | passes |

The prototype (`reproduction/prototype.patch`) shows that the decisions work together. It is not the implementation: it leaves the modules in `src/`, has no unit tests and does not serve the Vite dev server.
