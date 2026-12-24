# Spec Delta

## ADDED Requirements

### Requirement: Start-up stylesheets stay within their size budget

The stylesheets of the app's own build that load before its first screen SHALL together be at most 50 kB when compressed with brotli, so that a first visit on a slow network does not wait for what its first screen does not draw.

#### Scenario: The start-up stylesheets of a build
- **WHEN** the stylesheets a production build holds and loads before its first screen are compressed with brotli
- **THEN** together they are at most 50 kB
