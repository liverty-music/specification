## REMOVED Requirements

### Requirement: The SPA applies a waiting SW silently on boot before user interaction

**Reason**: The app never applies an update by itself. frontend removed this on 2026-07-28 (64435c74): every update is started by the fan from the snack.

**Migration**: "A new version of the app is offered in a snack that stays" (global/snack-bar).
