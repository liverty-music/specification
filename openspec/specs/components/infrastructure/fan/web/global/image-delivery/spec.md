# components/infrastructure/fan/web/global/image-delivery Specification

## Purpose

How the images a fan sees reach the browser: the variants of a SeriesImage and the copies of an ArtistHero, which one public hostname serves without a sign-in.

## Requirements

### Requirement: Served images cannot be listed

The image hostname SHALL answer with an image only to a request for that image's own address. Its answer to any other request SHALL name no image, no SeriesImage and no Organizer, so that the cover of a Series that is not publicly visible is found only by someone who was given its address.

#### Scenario: Request that names no image
- **WHEN** anyone requests the root of the image hostname, with or without query parameters
- **THEN** the answer names no image, no SeriesImage and no Organizer

#### Scenario: Request for a path that holds no images
- **WHEN** anyone requests a path of the image hostname under which no image is served
- **THEN** the answer names no image, no SeriesImage and no Organizer

#### Scenario: Request that names another host
- **WHEN** anyone sends a request to the image hostname's address with another name in the `Host` header
- **THEN** the answer names no image, no SeriesImage and no Organizer

#### Scenario: Request for an image
- **WHEN** anyone requests the address of a variant of a SeriesImage
- **THEN** the answer is that image
