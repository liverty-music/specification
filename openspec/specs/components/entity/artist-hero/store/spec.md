# components/entity/artist-hero/store Specification

## Purpose
Stores the images of one ArtistHero so each is served at its own address.

## Requirements

### Requirement: Store serves every given image or fails
ArtistHero.Store SHALL take an artist id, a catalog image id and the images (a width and the image's bytes each), and SHALL serve each image afterwards. It SHALL fail with Unavailable when the storage cannot be reached and with Internal for any other failure; after a failure the caller does not record the hero, so a partly stored hero is never shown.

#### Scenario: Four images
- **WHEN** Store is called with four images of different widths
- **THEN** each is served afterwards

#### Scenario: Storage unreachable
- **WHEN** the storage cannot be reached
- **THEN** Store fails with Unavailable

### Requirement: Store refuses no image or two images of one width
ArtistHero.Store SHALL fail with InvalidArgument, storing nothing, when no image is given or two images have the same offered width.

#### Scenario: Same width twice
- **WHEN** Store is called with two images 960 px wide
- **THEN** it fails with InvalidArgument and nothing is stored

### Requirement: Stored images are cached for 1 day and storing again succeeds
Each image ArtistHero.Store stores SHALL be served with a cache lifetime of 1 day, so that after Delete no cache keeps the image longer than that. Storing the same arguments again SHALL succeed and leave the same images served.

#### Scenario: Cache lifetime
- **WHEN** an image has been stored
- **THEN** it is served with a cache lifetime of 1 day

#### Scenario: Repeated call
- **WHEN** Store is called twice with the same arguments
- **THEN** both calls succeed and the images are served once each
