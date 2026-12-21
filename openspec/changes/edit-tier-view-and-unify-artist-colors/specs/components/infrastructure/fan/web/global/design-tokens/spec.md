# Spec Delta

## ADDED Requirements

### Requirement: Artist colours

Each artist SHALL have one set of artist colours, derived from the artist's hue alone, the hue coming from the artist's name. The set SHALL name each colour by what it is used for: the card fill (the timetable's unmatched card, the Tier view's card, the tier list image's card and the live lineup timetable image's card), the lit card fill (the timetable's matched card) and the lit card's border, glow and beam, the accent (the list view's 🔥 dots and the light that spreads from them), the poster name and its glow (the live lineup poster's glowing names), the bubble (the body, glow and particles of an artist's bubble on Discovery, which keep their light-to-dark radial look at the card fill's lightness and chroma), the halo, and the virtual ticket's paper and inks. Every screen and every image that draws an artist in its colour SHALL use these colours, so the same artist looks the same everywhere. The card fill SHALL run diagonally from `oklch(75% 0.3 h)` to `oklch(75% 0.3 h+40)`, where h is the artist's hue; the timetable's cards and the virtual ticket SHALL keep the colours they have now.

White text on an artist's card fill or lit card fill SHALL carry a dark halo in the artist's hue (the halo colour, `oklch(15% 0.04 h)`), drawn tight around each letter and fading out softly beyond it, so that every hue from 0 to 359 degrees reads at least 4.5:1 in the automated contrast check, on screens and in images alike.

#### Scenario: One artist, one set of colours
- **WHEN** Vaundy is shown on the Timetable, in the Tier view, on the list view's 🔥 dots, in the tier list image and in the live lineup images
- **THEN** each takes its colours from Vaundy's one set, and the card fill of the Tier view equals that of the Timetable's unmatched card

#### Scenario: Readable on every hue
- **WHEN** a white name with the halo is drawn on the card fill of each hue from 0 to 359 degrees
- **THEN** the halo colour measures at least 4.5:1 against both ends of the fill, and the automated contrast check passes on each

#### Scenario: Images use the same colours
- **WHEN** the tier list image draws Vaundy's card
- **THEN** its fill and halo are the colours the Tier view draws, and the name is white

#### Scenario: Discovery's bubbles
- **WHEN** Discovery shows Vaundy's bubble
- **THEN** the bubble keeps its radial look in Vaundy's bubble colours, at the card fill's lightness and chroma, and its name is white with the halo
