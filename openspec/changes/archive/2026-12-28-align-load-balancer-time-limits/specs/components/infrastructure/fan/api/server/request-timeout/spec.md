## REMOVED Requirements

### Requirement: Every fan call gets 30 seconds

**Reason**: The admin, organizer and reception APIs have the same limit, and only the fan API's was written down.

**Migration**: `components/infrastructure/backend/process/request-time-limits`, requirement "Every call gets 30 seconds". The two scenarios keep their names; their tests change the path in their `@spec` marks.
