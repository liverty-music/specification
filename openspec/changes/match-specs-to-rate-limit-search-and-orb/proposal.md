## Why

Four small bugs were found by reading the code against the living specs, and are fixed (backend#1236, backend#1233, frontend#1492, frontend#1495). Each fix follows what the spec means, but the spec text around it is wrong or incomplete, and the next reader could bring a bug back by following it:

- **Rate limiting** (backend#1236): the requirement says that the rate limiter runs "before the access log", which is exactly the order that kept refused requests out of the access log. Its scenario asks for the opposite.
- **Concert search** (backend#1233): a requirement calls two different reads "check read", and no scenario covers a read that fails until the search window of 20 hours has passed.
- **Discovery orb** (frontend#1495): one requirement says that a follow speeds the particles up to 3x and back to 1x, another that the speed also depends on the follow count. With that, no follow ends at 1x: the speed rests at 1.67x after the first follow and at 2.2x after the third. And nothing says what the orb's pulse does with reduced motion, where it grew the glow as the swirl did.
- **Email verification sheet** (frontend#1492): only 「コードを再送」 has a scenario for an address already verified on another device, not the first code.

## What Changes

Only the text of the specs changes, and the tests that cite it. Nothing changes for a fan.

- The rate limiting requirement states the result, a trace and an access log entry for a refused request, instead of an order of the server's internals.
- The concert search requirement names the reads after the check apart from the check's own reads, and gets the scenario "Read fails for a whole day".
- The orb requirement states the speed a follow adds (2x normal speed) on top of the speed the follow count gives, and the pulse requirement states that with reduced motion the orb brightens and nothing grows.
- The email verification sheet gets the scenario "Verified on another device before the first code".

No screen and no fan action is added, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/api/server/rate-limiting`: "Rate limiter interceptor placement" is renamed and states the result.
- `components/usecase/concert/search-new-concerts`: "A passing failure of a check read or of the status update is tried again" is renamed, and gets one scenario.
- `components/infrastructure/fan/web/global/artist-bubbles`: two scenarios of "Swirl Animation on Follow" are corrected, and "Orb pulse on follow" covers reduced motion.
- `components/infrastructure/fan/web/global/email-verification-sheet`: "The sheet shows that the address is verified" gets one scenario.

## Impact

- backend and frontend: tests and `@spec` annotations only, so no release.
- No change in proto, cloud-provisioning or the database.
