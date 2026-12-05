## ADDED Requirements

### Requirement: A worldwide release counts for no country

A CatalogArtist's release_countries SHALL hold, once each and in alphabetical order, the country of every release crediting the artist whose country the catalog records as a country. A release published for the whole world, which the catalog records with the worldwide code XW, and a release with no country recorded SHALL add no country.

#### Scenario: Release in Japan

- **WHEN** releases crediting the artist came out in JP twice and in KR once
- **THEN** its release_countries are JP and KR, once each

#### Scenario: Worldwide release only

- **WHEN** the only release crediting the artist was published for the whole world
- **THEN** its release_countries are empty

#### Scenario: Worldwide release beside a country

- **WHEN** releases crediting the artist came out worldwide and in JP
- **THEN** its release_countries are JP
