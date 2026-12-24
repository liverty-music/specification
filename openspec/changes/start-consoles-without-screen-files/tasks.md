## 1. Every screen in the start-up script (frontend)

- [x] 1.1 Add `e2e/prod-build/missing-console-chunk.spec.ts`, which covers with `@spec` annotations the scenarios "No other script can be loaded" (admin console, organizer console, venue scanner) and "A release replaces the files while the console is open" (admin console, organizer console), and move the serving of the venue scanner's build from `missing-entry-script.spec.ts` to `e2e/support/`. Verify that every "No other script can be loaded" test fails on the unchanged route tables.
- [x] 1.2 Import every screen statically in the route tables of `admin-shell.ts`, `organizer-shell.ts`, `event-route.ts` and `reception-shell.ts` (design.md decision 1). Verify that the tests of 1.1 pass, that `dist/assets/admin/` and `dist/assets/organizer/` each hold one script, that the venue scanner's build holds no separate script for its screen, and that `bun run verify:bundle-isolation` and `bun run verify:reception-bundle` pass.

## 2. Release and production check (frontend)

- [ ] 2.1 Before the release, open `admin.liverty-music.app`, `organizer.liverty-music.app` and `reception.liverty-music.app` in a browser that refuses every script but the start-up script, and record that each shows "アプリを起動できませんでした" on the released version.
- [ ] 2.2 Publish a frontend release and, once `admin-console-web`, `organizer-console-web` and `reception-web` run it in production, repeat the check of 2.1: the admin console reaches the sign-in page, the organizer console shows find-organizer, the venue scanner shows its screen, and none shows the error screen.
