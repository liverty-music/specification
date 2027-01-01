# Tasks

## 1. specification: the entries that wait

- [x] 1.1 File one issue in `liverty-music/specification` with the four waiting entries of design.md D4, each with its spec, the change it waits for and the corrected text, and link it in D4. Verify the issue is open and names both changes

## 2. backend: search-new-concerts

- [x] 2.1 Add a unit test for `components/usecase/concert/search-new-concerts` "Representation check fails for good" in `concert_search_workflow_test.go`: the check fails with Internal, the searcher is not called, the run fails and the ConcertSearch is not written. Verify it passes, and fails when `checkSearch` ignores the error

## 3. frontend: guest data (stories/merge-guest-data-on-signup)

- [x] 3.1 Fix the user store as design.md D7 says. Write first the `@spec` tests "Home area left by a failed sign-in is gone after sign-out", "Account created at the next start" and "Existing account keeps its home area". Verify all three pass with the fix, and that the first two and the check that no home area is stored fail without it
- [x] 3.2 Cover with an `@spec` test "Get Started keeps the guest data", "Log In on Welcome keeps the guest data for the merge", "All guest data cleared after a merge", "Cleanup after successful migration", "Cleanup on sign-out", "Home and language migrate as Create-time inputs", "Follows migrate after a guest authenticates", "Sign-out clears each store independently", "Sign-out evicts user-specific caches", "guest/follow is idempotent", "guest/follow appends a new artist", "guest/unfollow removes an entry", "guest/setUserHome sets the home code" and "The table of guest data actions"; of `components/infrastructure/fan/web/global/i18n` "Resetting guest state does not change the rendered locale"; and of `stories/sign-up-or-sign-in` "Registration Callback for an already registered identity" and "Account registered while the callback runs". The two Welcome tests check the stored follows, hype levels and home area, not only that no clear method was called. Verify each passes, and that the two Welcome tests fail when `handleGetStarted` and `handleLogin` clear guest data
- [x] 3.3 Correct the comments that say Welcome clears guest data: `clearGuest` in `src/services/user-store.ts`, the callback in `src/routes/sign-in-callback/sign-in-callback-route.ts` and `src/services/events/guest-migration-requested.ts`. Verify no comment in `src` names a reset by the welcome route

## 4. frontend: bottom-sheet and artist-bubbles

- [x] 4.1 Rename the annotations of "Close animation completes within 160ms" to "The close is the dismiss scroll" and of its "(legacy duration removed)" variant to "The dismiss scroll is smooth unless motion is reduced". Verify no annotation with "160ms" is left
- [x] 4.2 Cover with an `@spec` test the scenarios of `artist-bubbles`: "Artist selection bursts then absorbs", "Color injection uses bubble's existing hue", "Orb visual evolution with stage-level escalation", "First follow has maximum visual impact", "Effective swirl combines base and transient", "Follow triggers color injection", "Accumulated follows produce diverse orb colors" and "Hue comes from bubble's existing rendering color". The color test checks 10 to 15 particles within 10 degrees. Verify each passes

## 5. frontend: release

- [x] 5.1 Release `fan-web`. Verify production runs the version, and that a `guest.home` value put on the device of a signed-in test account is gone after a reload

## 6. specification: close-out

- [x] 6.1 Merge `origin/main`. Verify no open change except `separate-display-name-from-legal-name` (design.md D4) modifies a requirement this change modifies, removes or renames, and that `openspec validate --strict` passes
- [x] 6.2 Edit the Purpose of `components/entity/card-authorization/create` (one card authorization for each Checkout, a new one for each call for an entry) and add `UserUseCase_Get` to the diagram of `stories/sign-up-or-sign-in`. Verify `scripts/check-diagrams.py` passes
- [x] 6.3 Verify `scripts/check-scenario-coverage.py resolve-living-spec-contradictions` reports every scenario covered at `origin/main` of both repositories

## 7. frontend: verification findings

- [x] 7.1 Make the `@spec` tests assert their scenarios: `ui-primitives` "Cards on different screens" renders the prompt card beside another card (12 px corners, the same fill and border except the brand gradient line); "Returning fan signs in on a new device" also checks that no home area is asked for; "Sign out and back in" also checks the fan's follows; "Registration Callback API Failure" also covers FailedPrecondition and that `Create` is called again on a later start. Verify each passes and fails against a broken copy of the behavior
