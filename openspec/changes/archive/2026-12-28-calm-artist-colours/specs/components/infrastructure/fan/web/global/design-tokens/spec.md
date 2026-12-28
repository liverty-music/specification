## ADDED Requirements

### Requirement: Artist fills have a limited chroma

The card fill, the lit card fill, the bubble and the accent SHALL have a chroma of 0.26 or less, on any screen or image, so that artists shown side by side do not fill the screen with the strongest colours it can draw. The light of a lit card (its border, glow and beam) is not under this limit.

#### Scenario: Every fill is within the limit
- **WHEN** the set of artist colours is computed for an artist of any hue from 0 to 359 degrees
- **THEN** the card fill, the lit card fill, the accent and every colour of the bubble have a chroma of 0.26 or less

## MODIFIED Requirements

### Requirement: Artist colours

Each artist SHALL have one set of artist colours, derived from the artist's hue alone, the hue coming from the artist's name. The set SHALL name each colour by what it is used for: the card fill (the timetable's unmatched card, the Tier view's card, the tier list image's card and the live lineup timetable image's card), the lit card fill (the timetable's matched card) and the lit card's border, glow, beam and laser beam, the accent (the list view's 🔥 dots and the light that spreads from them), the poster name and its glow (the live lineup poster's glowing names), the bubble (the body, glow and particles of an artist's bubble on Discovery), the halo, and the virtual ticket's paper and inks. Every screen and every image that draws an artist in its colour SHALL use these colours, so the same artist looks the same everywhere. The card fill SHALL run diagonally from `oklch(80% 0.26 h)` to `oklch(74% 0.26 h+40)`, where h is the artist's hue; the timetable's matched card's border and beam and the virtual ticket SHALL keep the colours they have now.

White text on an artist's card fill or lit card fill SHALL carry a dark halo in the artist's hue (the halo colour, `oklch(15% 0.04 h)`), drawn tight around each letter and fading out softly beyond it, so that every hue from 0 to 359 degrees reads at least 4.5:1 in the automated contrast check, on screens and in images alike.

#### Scenario: One artist, one set of colours
- **WHEN** Vaundy is shown on the Timetable, in the Tier view, on the list view's 🔥 dots, in the tier list image and in the live lineup images
- **THEN** each takes its colours from Vaundy's one set, and the card fill of the Tier view equals that of the Timetable's unmatched card

#### Scenario: Readable on every hue
- **WHEN** a white name with the halo is drawn on the card fill of each hue from 0 to 359 degrees
- **THEN** the halo colour measures at least 4.5:1 against both ends of the card fill, white text under the halo measures at least 4.5:1 on both ends of the lit card fill, and the automated contrast check passes on each

#### Scenario: Images use the same colours
- **WHEN** the tier list image draws Vaundy's card
- **THEN** its fill and halo are the colours the Tier view draws, and the name is white

#### Scenario: Discovery's bubbles
- **WHEN** Discovery shows Vaundy's bubble
- **THEN** the bubble's body has the radial look of route/discovery "Artist bubbles look like soft foam" in Vaundy's bubble colours, with the card fill's chroma where its colour is strongest, and its name is white with the halo

### Requirement: Reduced motion keeps a short fade

Under `prefers-reduced-motion: reduce` the app SHALL replace every movement (a slide, a growth, a turn, a scale) with a fade of at most 100 ms (`md.sys.motion.duration.short2`) and no movement, and SHALL stop decorative loops and effects (a shimmer, a pulse, a parallax, a flare, an ambient background). A section the fan opens to read more (a disclosure), an in-place edit of a list, a long scroll the app makes for the fan (the month jump), a bottom sheet's close and the welcome demonstration SHALL still change at once. A progress indicator keeps moving, since a still one reads as a frozen app, and the drawing of the artist bubble field is outside this requirement. The motion that route/settings "The fan can stop the decorative motion" lists follows the Animation setting instead, which follows the device setting until the fan chooses. The duration tokens that drive movement SHALL be 0 ms under reduced motion; the effects spring's duration, which drives opacity only, SHALL be 100 ms.

#### Scenario: A surface appears under reduced motion

- **WHEN** a surface that normally slides, grows or turns in appears while `prefers-reduced-motion: reduce` is active
- **THEN** it fades in over at most 100 ms and does not move

#### Scenario: A decorative loop under reduced motion

- **WHEN** `prefers-reduced-motion: reduce` is active and the fan has not turned Animation on
- **THEN** no shimmer, pulse, parallax, flare or ambient background animation plays
