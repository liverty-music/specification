## 1. Fan web (frontend)

- [x] 1.1 Remove the `about` route (`src/app-shell.ts`, `src/route-specs.ts`, `src/routes/about/`), the strings `nav.about` and `about.body` in both locales, its marker in `scripts/verify-build-templates.lib.ts`, and the mentions in comments; move the unit specs that open `about` to another route with the same header and navigation-bar flags; verify `git grep -nE "about-route|nav\.about|about\.body|AboutRoute|'/about'"` finds nothing
- [x] 1.2 Open `/consent` instead of `/about` in the E2E tests (`e2e/caddy/asset-store`, `e2e/functional/page-scroll` and `roam-app-as-guest`, `e2e/prod-build/missing-chunk` and `rendered-screens`, `e2e/pwa/pwa-push-renewal` and `pwa-release-config`, `e2e/smoke/no-console-errors`) and drop `about` from `e2e/caddy/search-indexing`, keeping every assertion (chunk name, padding and background probe, console errors); verify in the PR's CI that each of these files ran and passed, and run by hand the ones CI does not run
- [x] 1.3 Merge, release, and verify read-only in production: `https://liverty-music.app/about` shows the not-found screen with the link to the timetable, `/consent` renders, and neither writes a console error

## 2. Close-out (specification)

- [ ] 2.1 Before the archive, merge `origin/main`; if `require-verified-email-before-payment` archived first, rebuild this change's Brand Expression Registry delta from the new main spec without the About row; verify `openspec validate remove-fan-about-screen --strict` passes and that neither `openspec/specs` after the archive nor an unarchived change's delta lists `nav.about`
