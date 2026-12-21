## REMOVED Requirements

### Requirement: Page Shell Component

**Reason**: Frontend deleted the `<page-shell>` element (commit adbf33a8, 2026-03-15). Each route page now owns its own `<main>` and header, and the `app-shell` requirement "Document root is a non-scrolling frame" and the screen specs describe that layout.
**Migration**: None. No screen, test or story uses `<page-shell>`.
