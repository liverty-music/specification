# Design

## Context

Measured on production with Slow 4G and 4x CPU throttling (frontend#1224).

## Decisions

- **Header instead of `<meta>`.** Chrome issues no preloads once its scanner has seen a `<meta>` policy: `HTMLDocumentParser::AllowPreloading` returns false, and the `AllowPreloadingWithCSPMetaTag` feature that would lift this is only experimental ([parser](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/html/parser/html_document_parser.cc), [feature list](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/platform/runtime_enabled_features.json5), read 2026-12-08). The Caddyfile is the one place the policy is written; Vite's dev and preview servers read it from there, so the e2e suites still run under it. It is sent on documents only, so it does not start restricting the service worker.
- **Precompressed brotli** for the files under `/assets/`, written after the build. The admin, organizer and reception images also start compressing; they served their scripts uncompressed.
- **Analytics waits for the first artist name on Discovery only**, at most 10 s. Blocking the SDK and recorder moved the first name from 13.3 s to 12.1 s. Other screens have no such signal and keep loading it in the first idle slot. Moving to another screen also starts the load. A visit that ends before the SDK is ready is not counted, and the page view of a screen left before then is not sent; on a slow network the SDK was not ready by the first name before this change either.
- **The service worker still registers at once.** Blocking it changed the first name by 0.1 s, within the noise.

## Rejected

- A static first screen in `index.html`: it paints earlier but does not make the app usable sooner (owner's decision).
- Self-hosting the fonts: removing the font stylesheet changed nothing measurable.

## Later

Loading the tab routes on demand waits for the Aurelia release that contains aurelia/aurelia#2556 (frontend#1224).
