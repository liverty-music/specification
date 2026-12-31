# Spec Delta

## ADDED Requirements

### Requirement: Production answers 50 guest calls a second per instance

For each instance it runs, the fan API SHALL answer 50 guest calls a second in production, in the mix of a first visit that follows 5 artists (`ArtistService.ListTop` 1, `ArtistService.ListSimilar` 5, `ConcertService.ListByArtist` 5, `ConcertService.ListByArtists` 1), with fewer than 1% failing and 95% answered within 1 second.

#### Scenario: Share of the launch traffic

- **WHEN** guests at different client addresses send production 50 calls a second per running instance in that mix for 10 minutes
- **THEN** fewer than 1% of the calls fail and 95% are answered within 1 second
