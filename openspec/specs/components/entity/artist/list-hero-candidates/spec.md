# components/entity/artist/list-hero-candidates Specification

## Purpose
Returns the artists whose hero may need to be made, replaced or removed: those with a background image and those that still have a hero.

## Requirements

### Requirement: ListHeroCandidates returns artists with a background image or a hero
Artist.ListHeroCandidates SHALL return every artist that has at least one artist_background image or has a hero_fanart_image_id, each artist once, with its fanart and its hero_fanart_image_id. An artist with neither SHALL NOT be returned. No order is promised. It SHALL return an empty list without error when no artist qualifies.

#### Scenario: Artist with a background image
- **WHEN** an artist has an artist_background image and no hero
- **THEN** the artist is returned

#### Scenario: Artist whose background is gone
- **WHEN** an artist has a hero_fanart_image_id and its fanart has no artist_background image
- **THEN** the artist is returned, so its hero can be removed

#### Scenario: Artist with other kinds only
- **WHEN** an artist's fanart has only artist_thumb images and the artist has no hero_fanart_image_id
- **THEN** the artist is not returned

#### Scenario: Artist never checked
- **WHEN** an artist has no fanart and no hero_fanart_image_id
- **THEN** the artist is not returned

#### Scenario: Nothing qualifies
- **WHEN** no artist has a background image or a hero
- **THEN** an empty list is returned without error
