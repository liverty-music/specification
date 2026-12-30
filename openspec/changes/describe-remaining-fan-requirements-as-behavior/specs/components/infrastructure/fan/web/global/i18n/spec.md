## REMOVED Requirements

### Requirement: Timezone-based country detection

**Reason**: It names a browser API, and its ISO 3166-1 wording is not what the app returns.

**Migration**: "A fan who follows nobody is offered the artists of the device's country".

### Requirement: Mapping table coverage

**Reason**: It names a table and an RPC.

**Migration**: "A fan who follows nobody is offered the artists of the device's country".

## ADDED Requirements

### Requirement: A fan who follows nobody is offered the artists of the device's country

For a fan who follows no artist, the first Discovery bubbles SHALL favour artists with upcoming concerts in the country of the device's time zone, taken without asking. A time zone that names no covered country gives the worldwide list.

#### Scenario: Known timezone maps to a country

- **WHEN** a fan who follows no artist opens Discovery on a device in the `Asia/Tokyo` time zone
- **THEN** the artists favour Japan

#### Scenario: Unknown or generic timezone

- **WHEN** the device reports `UTC`, `Etc/GMT+9` or a time zone not covered
- **THEN** the worldwide list is used

#### Scenario: Mapping table entries

- **WHEN** a fan who follows no artist is in one of these time zones
- **THEN** the artists favour its country, at least for:
  - `Asia/Tokyo` → `Japan`
  - `America/New_York`, `America/Chicago`, `America/Denver`, `America/Los_Angeles` → `United States`
  - `Europe/London` → `United Kingdom`
  - `Europe/Berlin`, `Europe/Paris`, `Europe/Rome`, `Europe/Madrid` → their respective countries
  - `Asia/Seoul` → `South Korea`
  - `Australia/Sydney`, `Australia/Melbourne` → `Australia`
  - `America/Toronto`, `America/Vancouver` → `Canada`
  - `America/Sao_Paulo` → `Brazil`

