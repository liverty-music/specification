# Spec Delta

## ADDED Requirements

### Requirement: The official site look-up ends after 5 minutes

Follow SHALL give up the background look-up of an artist's official site after 5 minutes, so that look-ups that get no answer do not pile up.

#### Scenario: Look-up that does not end

- **WHEN** the catalog gives no answer to the look-up that a new Follow started
- **THEN** the look-up is given up after 5 minutes
