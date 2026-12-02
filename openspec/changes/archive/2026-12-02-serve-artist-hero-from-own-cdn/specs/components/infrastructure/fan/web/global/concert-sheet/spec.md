# Spec Delta

## REMOVED Requirements

### Requirement: Concert Sheet Hero Image
**Reason**: The hero no longer comes from the artist's `artist_background` address but from the artist's hero (the app's own copies); the conditions, the layout and the gradient are restated in "The concert sheet shows the artist's hero above the artist header".
**Migration**: None for fans. The layout (16:9, cover, gradient fade, no hero section without a hero) is unchanged.

### Requirement: The hero image is a small copy that arrives gently
**Reason**: The 400 px preview of fanart.tv's image is replaced by the app's own copies in widths that fit the screen; the loading, fade, failure and reduced-motion behavior is restated unchanged in "The hero image arrives gently".
**Migration**: None for fans. `fanartPreviewUrl` and the preview request are deleted in the frontend.

## ADDED Requirements

### Requirement: The concert sheet shows the artist's hero above the artist header
The concert sheet SHALL display the artist's hero image as a hero section above the existing artist header when the artist has a hero, with an aspect ratio of 16:9 and the image covering the box. The hero image SHALL NOT be displayed when the artist has no hero, preserving the current layout. The hero image SHALL be requested from the artist's hero only, and never from the image catalog's own address. The hero SHALL offer every width of the artist's hero and SHALL state that it is shown at the full width of the screen, so that the browser fetches the narrowest width that is at least as wide as the hero in device pixels (the screen's width times its pixel density), or the widest width when none is.

#### Scenario: Artist has a hero
- **WHEN** the detail sheet opens for an event whose artist has a hero
- **THEN** the sheet SHALL display the hero image in a hero section above the artist header with `aspect-ratio: 16/9` and `object-fit: cover`

#### Scenario: Artist has no hero
- **WHEN** the detail sheet opens for an event whose artist has no hero, whether the artist has no background image or its hero is not made yet
- **THEN** the sheet SHALL render the existing layout without a hero section

#### Scenario: Hero image with gradient fade
- **WHEN** the hero image is displayed
- **THEN** the bottom edge of the hero section SHALL fade into the sheet background color via a gradient overlay to ensure visual continuity

#### Scenario: Phone at three times density
- **WHEN** the detail sheet opens on a screen 390 px wide at 3x density for an artist whose hero has widths 640, 960, 1280 and 1920 px
- **THEN** the hero fetches the 1280 px image and no other

#### Scenario: Phone at twice density
- **WHEN** the detail sheet opens on a screen 390 px wide at 2x density for the same hero
- **THEN** the hero fetches the 960 px image and no other

#### Scenario: Wide window at one times density
- **WHEN** the detail sheet opens in a window 1440 px wide at 1x density for the same hero
- **THEN** the hero fetches the 1920 px image and no other

#### Scenario: Hero with fewer images than the screen needs
- **WHEN** the detail sheet opens for an artist whose hero offers only an image 500 px wide, on a screen 390 px wide at 3x density
- **THEN** the hero fetches the 500 px image

#### Scenario: No request to the image catalog
- **WHEN** the detail sheet opens for any artist
- **THEN** no request for the artist's image goes to the image catalog's host

### Requirement: The hero image arrives gently
While the hero image is loading, the hero's box SHALL already have the size the loaded image will give it and SHALL show the shared skeleton (UI Primitives, "Content that loads shows a skeleton and fades in"). When the image has loaded and been decoded, it SHALL fade in over the skeleton, and the fade SHALL run in full after the decode, not while it. When the image cannot be loaded, the hero SHALL be removed, so the sheet reads as it does for an artist without a hero, and no skeleton SHALL stay on screen. Under reduced motion the skeleton SHALL be still and the image SHALL replace it through a fade of 100 ms or less.

#### Scenario: Skeleton while the image loads
- **WHEN** the detail sheet opens and the hero image has not loaded yet
- **THEN** the hero's box has the same size it will have once the image is shown, and it shows the skeleton
- **AND** nothing below the hero moves when the image arrives

#### Scenario: Image fades in after decoding
- **WHEN** the hero image has loaded and been decoded
- **THEN** the image goes from transparent to opaque over the skeleton's place, through intermediate opacities, and the skeleton ends

#### Scenario: Image cannot be loaded
- **WHEN** the hero image cannot be loaded
- **THEN** the hero is removed and the sheet shows the layout it has for an artist without a hero
- **AND** no skeleton stays on screen

#### Scenario: Reduced motion
- **WHEN** the fan has asked the system for reduced motion and the detail sheet opens
- **THEN** the skeleton does not animate, and the image replaces it through a fade of 100 ms or less
