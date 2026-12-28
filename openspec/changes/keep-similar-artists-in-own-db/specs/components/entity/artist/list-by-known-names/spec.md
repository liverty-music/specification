## REMOVED Requirements

### Requirement: ListByKnownNames returns every artist that has one of the names
**Reason**: Only ArtistUseCase.ListSimilar called it, for results without an MBID. The stored similar artists all have one.
**Migration**: None. Artist.Search still finds an artist by its known names.
