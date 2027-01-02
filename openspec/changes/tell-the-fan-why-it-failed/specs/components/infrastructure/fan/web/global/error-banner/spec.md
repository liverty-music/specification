## REMOVED Requirements

### Requirement: Global Error Handler Registration

**Reason**: The error banner is removed; the automatic report stays.

**Migration**: `components/infrastructure/fan/web/global/error-report`.

### Requirement: Navigating away from a route suppresses its cancelled fetch as an error

**Reason**: The error banner is removed; the automatic report stays.

**Migration**: `components/infrastructure/fan/web/global/error-report`.

### Requirement: The banner's text comes from the app's catalog

**Reason**: The fan no longer sees an error the app did not expect: since 2026-12-11 every error that opened the banner in production was a browser warning that changed nothing on the screen.

**Migration**: None. A fan reaches support from Settings and the help sheets.

### Requirement: The banner's title and message

**Reason**: The fan no longer sees an error the app did not expect: since 2026-12-11 every error that opened the banner in production was a browser warning that changed nothing on the screen.

**Migration**: None. A fan reaches support from Settings and the help sheets.

### Requirement: Error banner offers reload, close and an email report

**Reason**: The fan no longer sees an error the app did not expect: since 2026-12-11 every error that opened the banner in production was a browser warning that changed nothing on the screen.

**Migration**: None. A fan reaches support from Settings and the help sheets.

### Requirement: Every captured error is reported to the team

**Reason**: The error banner is removed; the automatic report stays.

**Migration**: `components/infrastructure/fan/web/global/error-report`.

### Requirement: An error report says what failed and what led to it

**Reason**: The error banner is removed; the automatic report stays.

**Migration**: `components/infrastructure/fan/web/global/error-report`.

### Requirement: An error report holds no token

**Reason**: The error banner is removed; the automatic report stays.

**Migration**: `components/infrastructure/fan/web/global/error-report`.

### Requirement: The report of a fan with analytics off identifies nobody

**Reason**: The error banner is removed; the automatic report stays.

**Migration**: `components/infrastructure/fan/web/global/error-report`.

### Requirement: One error opens the banner once

**Reason**: The fan no longer sees an error the app did not expect: since 2026-12-11 every error that opened the banner in production was a browser warning that changed nothing on the screen.

**Migration**: None. A fan reaches support from Settings and the help sheets.

### Requirement: The report email opens in any mail app and holds no token

**Reason**: The fan no longer sees an error the app did not expect: since 2026-12-11 every error that opened the banner in production was a browser warning that changed nothing on the screen.

**Migration**: None. A fan reaches support from Settings and the help sheets.

### Requirement: A failed navigation leaves the fan on the last screen

**Reason**: The error banner is removed; a screen that cannot be opened is told in a snack.

**Migration**: `components/infrastructure/fan/web/global/error-messages` "A screen that cannot be opened leaves the fan where they were" and `components/infrastructure/fan/web/global/app-shell` "An address that matches no screen shows a 404 page".
