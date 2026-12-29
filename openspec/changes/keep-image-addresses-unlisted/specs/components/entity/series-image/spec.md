## ADDED Requirements

### Requirement: Served images cannot be listed

A variant of a SeriesImage SHALL be served only to a request for that variant's own address. The answer to any other request to the host that serves the variants SHALL name no SeriesImage and no Organizer, so that the cover of a Series that is not publicly visible is found only by someone who was given its address.

#### Scenario: Request that names no image
- **WHEN** anyone requests the root of the host that serves the variants, with or without query parameters
- **THEN** the answer names no SeriesImage and no Organizer

#### Scenario: Request for a variant
- **WHEN** anyone requests the address of a variant of a SeriesImage
- **THEN** the answer is that image
