## MODIFIED Requirements

### Requirement: Same listed venue

Two listed venue names SHALL name the same venue when their normalized forms (see "Listed venue name normalization") are equal once whitespace, middle-dot variants and Latin letter case are ignored. No other rule, such as a list of renamed venues or a prefecture in parentheses, SHALL make two names the same. Every comparison of two listed venue names (an Event's, a ConcertCandidate's, a discovered event's, a found place's and a stored Venue's) SHALL use this rule.

#### Scenario: Spacing differs
- **WHEN** the names are "渋谷CLUB QUATTRO" and "渋谷 CLUB QUATTRO"
- **THEN** they name the same venue

#### Scenario: Letter case differs
- **WHEN** the names are "Zepp Haneda" and "ZEPP HANEDA"
- **THEN** they name the same venue

#### Scenario: Middle dot differs
- **WHEN** the names are "東京文化会館・大ホール" and "東京文化会館 大ホール"
- **THEN** they name the same venue

#### Scenario: Different venues
- **WHEN** the names are "Zepp Haneda" and "Zepp Namba"
- **THEN** they do not name the same venue

## ADDED Requirements

### Requirement: CJK radicals in a listed venue name

The normalization of a listed venue name SHALL also replace each CJK radical character by the ideograph Unicode gives as its equivalent (the property Equivalent_Unified_Ideograph), and keep a radical that has none. A radical looks like the ideograph and is another character; text extracted from a PDF holds it by mistake.

#### Scenario: Radical in a hall name
- **WHEN** the listed venue name is "福岡市⺠ホール 大ホール", whose fourth character is the radical U+2EA0
- **THEN** the normalized name is "福岡市民ホール 大ホール", with the ideograph U+6C11

#### Scenario: Radical without an equivalent
- **WHEN** the listed venue name holds the radical U+2E80, for which Unicode gives no equivalent ideograph
- **THEN** the normalized name still holds it

### Requirement: A name of middle dots only is missing

The normalization of a listed venue name SHALL give an empty name, and so treat it as missing, for a name that holds nothing but middle-dot variants and whitespace. "Same listed venue" ignores both, so such a name identifies no venue.

#### Scenario: Name of middle dots only is missing
- **WHEN** the listed venue name is "・ ・"
- **THEN** the normalized name is empty and the name is treated as missing
