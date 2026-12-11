## ADDED Requirements

### Requirement: A friend from a shared image reads what they can make

When Welcome is opened at an address whose campaign values name a share of a tier list or a Timetable image (`utm_source=share` with `utm_campaign` `tier` or `timetable`), Welcome SHALL show the line 「推しを選ぶと、タイムテーブルと Tier 表が作れます」 (EN "Pick your faves to get your own timetable and tier list") next to the primary CTA. At any other address the line SHALL NOT be shown.

#### Scenario: From a tier list on X
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=tier`
- **THEN** the line 「推しを選ぶと、タイムテーブルと Tier 表が作れます」 is shown next to [Get Started]

#### Scenario: Any other visitor
- **WHEN** a visitor opens Welcome with no campaign values
- **THEN** the line is not shown

## MODIFIED Requirements

### Requirement: Landing Page Value Pillars Scope

The landing page SHALL communicate only the product capabilities that currently exist: concert-information auto-collection, ticket and goods information, new-concert push notifications and, to a visitor from a shared image, the images a fan can make. The landing page SHALL NOT advertise capabilities that are not currently offered, and SHALL NOT present device-frame chrome, usage statistics, social-proof material, or a promotional name marquee as value signals.

#### Scenario: Only existing capabilities are advertised

- **WHEN** the landing page renders its demo and value content
- **THEN** the system SHALL present only concert-information auto-collection, ticket and goods information, and new-concert push notifications, and the line of "A friend from a shared image reads what they can make" where that requirement shows it
- **AND** the system SHALL NOT present any capability that is not currently offered
- **AND** the system SHALL NOT present usage statistics, social-proof material, or a promotional name marquee as value signals
