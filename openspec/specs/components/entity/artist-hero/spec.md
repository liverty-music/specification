# components/entity/artist-hero Specification

## Purpose
An ArtistHero is the app's own served copy of an artist's best background image, in several widths, so a screen can fetch the width that fits it. It is made from one image of the image catalog; the catalog image's id says which one, so a different best background makes a different hero.

| attribute | meaning | constraint |
|-----------|---------|------------|
| artist | the Artist the hero shows | required |
| fanart_image_id | the catalog id of the background image the hero was made from | required; the id the image had in the artist's artist_background when the hero was made, which the artist's images may no longer list |
| images | the copies, one per standard width | exactly four; each holds the offered width (640, 960, 1280 or 1920 px: the name of the copy, the same whatever the original) and the address it is served at |

Two widths are kept apart in this spec: the **offered width** names a copy and is what a client, the wire and Store use; the **pixel width** is the copy's own width, which is lower than its offered width when the original is narrower.

```mermaid
erDiagram
  Artist ||--o| ArtistHero : "is shown by"
```

## Requirements

### Requirement: A hero offers the four standard widths and never enlarges an image
An ArtistHero SHALL offer exactly four images, at the widths 640, 960, 1280 and 1920 px. An image SHALL NOT be enlarged: when the original is narrower than a width, that image SHALL have the original's own width in pixels and keep the width it is offered at. The images SHALL keep the original's aspect ratio, without cropping.

#### Scenario: Full-size original
- **WHEN** a hero is made from an original 1920 px wide
- **THEN** it offers images at 640, 960, 1280 and 1920 px, with those pixel widths

#### Scenario: Narrower original
- **WHEN** a hero is made from an original 1000 px wide
- **THEN** it offers images at 640, 960, 1280 and 1920 px, whose pixel widths are 640, 960, 1000 and 1000

#### Scenario: Aspect ratio kept
- **WHEN** a hero is made from a 1920×1080 original
- **THEN** every image is 16:9, uncropped

### Requirement: A hero lists its images from narrowest to widest
An ArtistHero's images SHALL be ordered by width, narrowest first, each with its own width, so a client can choose among them without reading the images.

#### Scenario: Order
- **WHEN** a hero offers images 1280, 640 and 960 px wide
- **THEN** its images are listed 640, 960, 1280
