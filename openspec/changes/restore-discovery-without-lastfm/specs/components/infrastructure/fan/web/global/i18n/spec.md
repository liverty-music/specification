## MODIFIED Requirements

### Requirement: Mapping table coverage
The system SHALL maintain a static mapping table covering major IANA timezones for the countries whose name the top-artist listing (`ArtistService.ListTop`) recognizes, so a fan's country picks the artists with upcoming concerts there first.

#### Scenario: Mapping table entries
- **WHEN** the mapping table is consulted
- **THEN** it SHALL include at minimum the following timezone-to-country mappings:
  - `Asia/Tokyo` → `Japan`
  - `America/New_York`, `America/Chicago`, `America/Denver`, `America/Los_Angeles` → `United States`
  - `Europe/London` → `United Kingdom`
  - `Europe/Berlin`, `Europe/Paris`, `Europe/Rome`, `Europe/Madrid` → their respective countries
  - `Asia/Seoul` → `South Korea`
  - `Australia/Sydney`, `Australia/Melbourne` → `Australia`
  - `America/Toronto`, `America/Vancouver` → `Canada`
  - `America/Sao_Paulo` → `Brazil`
