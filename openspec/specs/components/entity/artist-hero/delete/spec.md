# components/entity/artist-hero/delete Specification

## Purpose
Removes the images of one ArtistHero so none of them is served afterwards.

## Requirements

### Requirement: Delete removes every image of a hero
ArtistHero.Delete SHALL take an artist id and a catalog image id and SHALL remove every image of that hero, so none of its addresses serves the image afterwards except from copies that caches already hold, which expire within 1 day (see Store). Images that do not exist SHALL count as removed, so a repeated call succeeds. A hero of the same artist made from another catalog image SHALL stay. It SHALL fail with Unavailable when the storage cannot be reached and with Internal for any other failure.

#### Scenario: Served hero
- **WHEN** Delete is called for a hero with four images
- **THEN** none of the four is served from storage afterwards

#### Scenario: Already removed
- **WHEN** no image of the hero exists
- **THEN** Delete succeeds

#### Scenario: Another hero of the artist
- **WHEN** an artist has heroes made from catalog images A and B and Delete is called for A
- **THEN** the images of B are still served

#### Scenario: Storage unreachable
- **WHEN** the storage cannot be reached
- **THEN** Delete fails with Unavailable
