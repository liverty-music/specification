## ADDED Requirements

### Requirement: A row-by-row fade ends within 400 ms

The row-by-row fade of a list or grid (see "Content that loads shows a skeleton and fades in") SHALL end within 400 ms of its first row starting to fade, however many rows the list has: rows beyond the number that fits in that time start together with the last of them, not later. The rows SHALL still start in order from the first. Under reduced motion all rows fade together in 100 ms or less.

#### Scenario: A long list

- **WHEN** a list of 20 rows arrives
- **THEN** the rows start to fade in order from the first, and the 20th row has finished fading no later than 400 ms after the first started

#### Scenario: A short list

- **WHEN** a list of 3 rows arrives
- **THEN** the rows start to fade in order from the first, one step after another

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and a list of 20 rows arrives
- **THEN** all rows fade together and finish within 100 ms
