## Why

Since 2026-12-01 Last.fm serves its API, apart from scrobbling, only to keys whose owner pays for Last.fm Pro, and Pro is a personal licence, not a commercial one (Last.fm's announcement, 2026-11-18, updated 2026-11-26). Every Last.fm method the backend calls now answers 403 "Pro Required" (error 33), so `ArtistService.Search`, `ListTop` and `ListSimilar` fail in prod and Discovery shows no bubbles and finds no artist: a new guest cannot follow anyone or finish onboarding. Last.fm's terms already limited its data to non-commercial use (backend#953). This change restores Discovery now through sources that need no Last.fm key; moving to the MetaBrainz data dumps is a later change of its own.

## What Changes

- **Name search** reads the MusicBrainz artist search, through the backend's existing MusicBrainz client, instead of Last.fm `artist.search`. Matches are registered and verified as today.
- **Similar artists** come from the ListenBrainz Labs similar-artists dataset, looked up by the seed artist's MBID (its catalog identity), instead of Last.fm `artist.getsimilar` by its listening MBID or name.
- **The initial bubbles (ListTop)** are the registered artists offered to fans that have an upcoming concert in the fan's country, read from Liverty Music's own database and ordered by how many upcoming concerts each has there, topped up with artists that have upcoming concerts elsewhere. No external call; ListTop registers no artist and keeps no 6-hour result cache any more. **BREAKING** (behaviour): the bubbles are no longer a listening chart.
- **The genre filter is removed from the fan app**: the genre chips under the search bar, the Reset control's badge and the Discovery help's genre tip go. `ListTop` ignores its `tag`; the proto field stays until the dump change.
- The backend stops calling Last.fm. The Last.fm client and its key are removed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/entity/artist/list-top`: the popular artists become the registered artists with upcoming concerts in a country (an own-database read), with no tag and no external catalog. Its Purpose is edited in the main spec.
- `components/usecase/artist/list-top`: returns those artists offered to fans; no chart registration and no 6-hour cache. Its Purpose is edited in the main spec. It relies on `components/entity/artist/list-top` (modified above); it no longer calls Artist.FilterArtistsByMBID, Artist.ListByMBIDs or Artist.Create.
- `components/entity/artist/list-similar`: the seed is looked up by its MBID, never by its listening MBID or its name. Its Purpose is edited in the main spec.
- `components/usecase/artist/list-similar`: the seed's MBID is the lookup key (scenarios for a corrected seed and a seed chosen among namesakes). Its Purpose (sequence diagram) is edited in the main spec. Artist.FilterArtistsByMBID, Artist.ListByMBIDs, Artist.Create and Artist.ListByKnownNames are unchanged.
- `components/usecase/artist/search` (Purpose): the matches come from the music catalog's search instead of the listening service's; its requirements already speak of "the catalog" and do not change. `components/entity/artist/search` already reads "the music catalog" and is unchanged.
- `components/entity/artist` (Purpose): the `listening_mbid` attribute is no longer the key of searches, charts or similar artists.
- `stories/discover-artists`: ListTop no longer registers artists it finds ("A discovered artist is registered and enriched"), and the dissolved-group scenario reads the upcoming-concert list instead of a chart. Its Purpose (event model) is edited in the main spec.
- `components/infrastructure/fan/web/route/discovery`: every requirement that mentions the genre filter (the search bar's trailing slot and chips, Reset to Top 50, onboarding search, the progress row, the swap tile, deduplication, reset, invariants, search debounce).
- `components/infrastructure/fan/web/global/page-help`: "Page-specific Help Content" (the Discovery help has one tip, the search bar).
- `components/infrastructure/fan/web/global/i18n`: "Mapping table coverage" no longer refers to Last.fm charts.

## Impact

- backend: `internal/infrastructure/music/lastfm` removed; a ListenBrainz Labs client; `ArtistSearcher.Search` on the MusicBrainz client; `Artist.ListTop` moves from the external searcher to the artist repository (one SQL query); `ArtistUseCase.ListTop` simplified; DI wiring; the Last.fm API key's secret and config removed (cloud-provisioning).
- frontend: the genre chips, the Reset badge and the genre help tip removed from Discovery; the genre state and `ListTop` tag argument removed.
- cloud-provisioning: the Last.fm key's Secret Manager entry, its Pulumi config and the `LASTFM_API_KEY` ExternalSecret mappings removed, after the backend release that stops requiring the key (`LASTFM_API_KEY` is a required setting today).
- No proto field change: `ArtistService`'s comments (Last.fm, ListTop's three chart sources, `ListTopRequest.country` and `.tag`, ListSimilar's NOT_FOUND) are rewritten in a comment-only specification PR and Release, before the backend and frontend PRs. No migration.
- Order: archive `refine-fan-web-screens-and-venue-names` first; this change's Discovery and page-help deltas start from that change's requirement texts.
