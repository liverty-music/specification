# Spec Delta

## Purpose

ListPublished returns every Concert that has a public Concert page, so the fan web can list those pages for search engines.

## ADDED Requirements

### Requirement: Concerts with a public page

ListPublished SHALL return, from Concert.List, every Concert whose publish state is PUBLISHED or CANCELLED and whose Series' visibility is PUBLIC, past and upcoming, each with its Event id. Concerts of an UNLISTED Series, discovered Concerts (no publish state) and ConcertCandidates SHALL NOT be returned. A failure to read the catalog SHALL fail ListPublished with the error Concert.List returned.

#### Scenario: Mixed catalog
- **WHEN** the catalog holds a published PUBLIC Series' Concert, an UNLISTED Series' Concert and a discovered Concert with no first-party Series
- **THEN** ListPublished returns only the published PUBLIC Series' Concert

#### Scenario: Empty catalog
- **WHEN** no Concert has a public Concert page
- **THEN** ListPublished returns an empty list
