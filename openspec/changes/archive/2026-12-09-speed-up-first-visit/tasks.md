# Tasks

## 1. frontend

- [x] 1.1 Send the Content Security Policy as a response header from the Caddyfiles, and from Vite's dev and preview servers
- [x] 1.2 Serve precompressed brotli assets, and compress the admin, organizer and reception apps
- [x] 1.3 Keep admin and organizer code out of the fan service worker's precache and fail the build when it would get in
- [x] 1.4 Load analytics after the first artist name on Discovery
- [x] 1.5 Fail CI when the start-up JavaScript exceeds its budget
- [x] 1.6 Release, and confirm in production: the policy header, brotli on the assets of the four apps, no admin or organizer chunk in `sw.js`, and Lighthouse before and after on Discovery
- [x] 1.7 Correct the pre-init analytics queue comment, which still bounds the wait at 2 s (found by verify), and release it
- [x] 1.8 Cover the clauses the archive review found without a scenario: tests for an early error report, an event before the SDK is ready and a visit that ends before it; release
- [x] 1.9 Add the scenarios for the 100-event cap and the sign-out discard, make their tests able to fail, and release
