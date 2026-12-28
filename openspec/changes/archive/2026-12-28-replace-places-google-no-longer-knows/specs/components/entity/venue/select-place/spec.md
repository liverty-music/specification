## ADDED Requirements

### Requirement: Tell whether the picked place has the listed name

Venue.SelectPlace SHALL tell, with the place it picks, whether that place's canonical name is the same listed venue as the listed name (see Venue, "Same listed venue"). A place picked only because it is the most relevant may be another venue.

#### Scenario: Picked by name
- **WHEN** the listed name is "Zepp Haneda" and "ZEPP HANEDA" is picked
- **THEN** the picked place has the listed name

#### Scenario: Picked by relevance
- **WHEN** the listed name is "Wind Creek Bethlehem" and "Wind Creek Boulevard" is picked because no counted place has the listed name
- **THEN** the picked place does not have the listed name
