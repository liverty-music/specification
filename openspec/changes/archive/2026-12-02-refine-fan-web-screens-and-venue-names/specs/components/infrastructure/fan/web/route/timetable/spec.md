## ADDED Requirements

### Requirement: The month-jump capsule is translucent

The month-jump capsule SHALL be a translucent surface with a thin light edge, so the timetable's cards and their glow show through it, in place of an opaque disc. It SHALL NOT raise the timetable's median frame time while scrolling by more than 5 percent over the same scroll without the capsule, measured on the reference profile (4x CPU throttling); where blurring what is behind it would exceed that, the capsule SHALL be translucent without the blur. Its icon SHALL stay legible over the brightest card glow behind it, and its buttons keep their 48 px touch targets.

#### Scenario: A translucent capsule

- **WHEN** the capsule is shown over the timetable
- **THEN** its surface is translucent (an alpha below 1) with a 1 px light edge, not an opaque fill

#### Scenario: Over a lit card

- **WHEN** the capsule is over a card that is lit by its glow
- **THEN** the card's color shows through the capsule and the capsule's icon stays legible

#### Scenario: Scrolling stays as cheap

- **WHEN** the fan scrolls the timetable with the capsule shown on the reference profile
- **THEN** the median frame time is within 5 percent of the same scroll without the capsule
