## ADDED Requirements

### Requirement: The hero image is a small copy that arrives gently

The concert sheet's hero image SHALL be requested as the smaller copy that fanart.tv publishes of the artist's background image, no wider than 400 px, and never as the original, so that the image arrives in tens of kilobytes. A hero image address that is not one of fanart.tv's original images SHALL be requested as given. While the image is loading, the hero's box SHALL already have the size the loaded image will give it and SHALL show the shared skeleton (UI Primitives, "Content that loads shows a skeleton and fades in"). When the image has loaded and been decoded, it SHALL fade in over the skeleton, and the fade SHALL run in full after the decode, not while it. When the image cannot be loaded, the hero SHALL be removed, so the sheet reads as it does for an artist without a background image, and no skeleton SHALL stay on screen. Under reduced motion the skeleton SHALL be still and the image SHALL replace it through a fade of 100 ms or less.

#### Scenario: Small copy requested

- **WHEN** the detail sheet opens for an event whose artist's background image is an original on fanart.tv's image host
- **THEN** the hero requests that image's smaller copy, no wider than 400 px, and not the original

#### Scenario: Other image host

- **WHEN** the detail sheet opens for an event whose artist's background image address is not an original on fanart.tv's image host
- **THEN** the hero requests that address unchanged

#### Scenario: Skeleton while the image loads

- **WHEN** the detail sheet opens and the hero image has not loaded yet
- **THEN** the hero's box has the same size it will have once the image is shown, and it shows the skeleton
- **AND** nothing below the hero moves when the image arrives

#### Scenario: Image fades in after decoding

- **WHEN** the hero image has loaded and been decoded
- **THEN** the image goes from transparent to opaque over the skeleton's place, through intermediate opacities, and the skeleton ends

#### Scenario: Image cannot be loaded

- **WHEN** the hero image cannot be loaded
- **THEN** the hero is removed and the sheet shows the layout it has for an artist without a background image
- **AND** no skeleton stays on screen

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and the detail sheet opens
- **THEN** the skeleton does not animate, and the image replaces it through a fade of 100 ms or less
