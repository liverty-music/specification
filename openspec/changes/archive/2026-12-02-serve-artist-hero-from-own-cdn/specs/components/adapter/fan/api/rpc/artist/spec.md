# Spec Delta

## ADDED Requirements

### Requirement: An artist carries its hero
Every Artist the fan API returns (in search results, charts, similar artists, a fan's followed artists and the artist of a concert) SHALL carry its hero when the artist has one: one entry for each image of the hero, narrowest first, each with the address the image is served at and its width in pixels. An artist without a hero SHALL carry none, and the fan API SHALL NOT then offer the image catalog's own address of a background image as a replacement for the hero.

#### Scenario: Artist with a hero
- **WHEN** the fan API returns an artist whose hero has images 640, 960, 1280 and 1920 px wide
- **THEN** the returned Artist carries four hero entries in that order, each with its address and width

#### Scenario: Artist without a hero
- **WHEN** the fan API returns an artist that has a background image but no hero yet
- **THEN** the returned Artist carries no hero

#### Scenario: Hero without catalog images
- **WHEN** the fan API returns an artist that has a hero but whose cached fanart has no images
- **THEN** the returned Artist carries a fanart holding only the hero
