# components/entity/artist/update-hero Specification

## Purpose
Records which background image an artist's hero was made from, or that the artist has no hero.

## Requirements

### Requirement: UpdateHero sets or clears the hero's catalog image id
Artist.UpdateHero SHALL take an artist id and a catalog image id or none. It SHALL set the artist's hero_fanart_image_id to the given id, or remove it when none is given, and SHALL change no other attribute of the artist, fanart and fanart_sync_time included. It SHALL fail with NotFound when no artist has the given id.

#### Scenario: Id given
- **WHEN** UpdateHero is called with an id for an artist without a hero
- **THEN** the artist's hero_fanart_image_id is that id

#### Scenario: Replaced
- **WHEN** UpdateHero is called with id B for an artist whose hero_fanart_image_id is A
- **THEN** the artist's hero_fanart_image_id is B

#### Scenario: Cleared
- **WHEN** UpdateHero is called with no id for an artist that has one
- **THEN** the artist has no hero_fanart_image_id

#### Scenario: Other attributes
- **WHEN** UpdateHero is called
- **THEN** the artist's fanart and fanart_sync_time are as they were

#### Scenario: Unknown artist
- **WHEN** UpdateHero is called with an id no artist has
- **THEN** UpdateHero fails with NotFound
