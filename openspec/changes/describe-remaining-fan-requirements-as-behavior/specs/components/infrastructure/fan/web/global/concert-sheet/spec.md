## MODIFIED Requirements

### Requirement: The concert sheet shows the artist's hero above the artist header
The concert sheet SHALL display the artist's hero image as a hero section above the existing artist header when the artist has a hero, with an aspect ratio of 16:9 and the image covering the box. The hero image SHALL NOT be displayed when the artist has no hero, preserving the current layout. The hero image SHALL be requested from the artist's hero only, and never from the image catalog's own address.

#### Scenario: Artist has a hero
- **WHEN** the detail sheet opens for an event whose artist has a hero
- **THEN** the sheet SHALL display the hero image in a hero section above the artist header with `aspect-ratio: 16/9` and `object-fit: cover`

#### Scenario: Artist has no hero
- **WHEN** the detail sheet opens for an event whose artist has no hero, whether the artist has no background image or its hero is not made yet
- **THEN** the sheet SHALL render the existing layout without a hero section

#### Scenario: Hero image with gradient fade
- **WHEN** the hero image is displayed
- **THEN** the bottom edge of the hero section SHALL fade into the sheet background color via a gradient overlay to ensure visual continuity

#### Scenario: No request to the image catalog
- **WHEN** the detail sheet opens for any artist
- **THEN** no request for the artist's image goes to the image catalog's host

#### Scenario: Opened from the Concerts view

- **WHEN** the fan opens a discovered concert, of an artist with a hero, from the Concerts view
- **THEN** the sheet shows the hero
