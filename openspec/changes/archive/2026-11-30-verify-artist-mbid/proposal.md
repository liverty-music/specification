## Why

Artists are registered with the MBID the listening service (where name search, charts and similar artists come from) returns, and that MBID sometimes names a namesake in the music catalog: on 2026-11-26 Ado, Aimer, Yama, Sumika, Saji and Penthouse carried a namesake's MBID, and Penthouse dropped out of concert search because the namesake's activity had ended (liverty-music/backend#920). Change correct-artist-mbid made a correction possible, but a correction cannot simply replace the MBID: the listening service still files the artist under the namesake's MBID, and for sumika it answers similar-artist lookups only under that MBID. Fans are also still offered artists that concert search never searches (activity ended) and artists whose MBID nobody has checked.

## What Changes

- An Artist keeps two MBIDs: `mbid`, the artist's own identity in the music catalog, and `listening_mbid`, the MBID the listening service files it under. Results of name search, charts and similar artists are matched by either; similar artists are looked up by `listening_mbid`. **BREAKING** (data): `other_mbids` is replaced by `listening_mbid`; it holds no value in production.
- An Artist gets `mbid_status`: Unverified, Verified or Ambiguous.
- A new usecase, ArtistUseCase.VerifyMBID, checks an Unverified artist's MBID against the catalog's other artists of the same name: with no namesake it is Verified; with namesakes, it is corrected to the one namesake that has an official homepage when exactly one has; otherwise it becomes Ambiguous, the catalog artists it compared are recorded on the artist (`mbid_candidates`), and an error is logged so the owner is alerted. It runs when an artist is registered and daily for every artist still Unverified.
- ArtistUseCase.Search, like ListTop and ListSimilar, registers a new match Unverified; its announcement verifies it, and a later search returns it.
- ArtistUseCase.Search, ListTop and ListSimilar return only artists whose `mbid_status` is Verified and whose activity has not ended, also when they reuse an earlier result. **BREAKING** (behavior): a name search no longer returns an artist whose activity has ended.
- The admin console gets an Artist MBIDs screen: it lists the Ambiguous artists with the namesakes `VerifyMBID` recorded for each (country, life span, disambiguation, official homepage; read from the artist, never from the catalog while an admin waits) and lets an admin choose the right MBID, through new admin RPCs and ArtistUseCase.CorrectMBID, which now also marks the artist Verified.
- **BREAKING** (operations): the command `worker artist correct-mbid` and its runbook are removed; the admin console replaces them.
- **BREAKING** (API): `Create` leaves the fan `ArtistService`, where any signed-in fan could register an artist with any MBID, and moves to the admin `ArtistService`; the admin console's test-artist form is its only caller. An artist an admin registers is Verified.
- The Last.fm client's doc comment is corrected to the current Last.fm API Terms of Service (no published numeric rate limit; storage under local law; non-commercial use only, tracked in liverty-music/backend#953). The client keeps its throttle of 5 requests per second.

Not in this change: a listener-count floor (a namesake's MBID comes with the right artist's listener count, so a floor cannot catch it, and concert search does not skip artists by listener count); followed artists whose activity ended stay in My Artists; reducing registrations nobody uses.

## Capabilities

### New Capabilities

- `components/entity/catalog-artist`: an artist as the music catalog records it, offered as a namesake candidate (MBID, name, country, life span, disambiguation, official homepage).
- `components/entity/artist/list-namesakes`: Artist.ListNamesakes, the catalog's artists whose name equals a given name.
- `components/entity/artist/mark-mbid-ambiguous`: Artist.MarkMBIDAmbiguous, records that an artist's MBID could not be verified.
- `components/entity/artist/list-by-mbid-status`: Artist.ListByMBIDStatus, the registered artists in one `mbid_status`.
- `components/usecase/artist/verify-mbid`: ArtistUseCase.VerifyMBID, the check of an Unverified artist's MBID, its triggers and its alert.
- `components/usecase/catalog-artist/list-by-artist`: CatalogArtistUseCase.ListByArtist, the namesake candidates recorded for an artist, for the admin console.
- `components/adapter/admin/api/rpc/catalog-artist`: the admin CatalogArtistService and its ListByArtist.
- `components/usecase/artist/list-by-mbid-status`: ArtistUseCase.ListByMBIDStatus, for the admin console.
- `components/infrastructure/admin/web/route/artist-mbids`: the admin console's Artist MBIDs screen.

### Modified Capabilities

- `components/entity/artist` (Purpose): attributes `listening_mbid`, `mbid_status` and `mbid_candidates` replace `other_mbids`; requirements "One MBID names one artist" and "A new artist starts without images" change.
- `components/entity/artist/create`: a registration matches `mbid` or `listening_mbid`, sets `listening_mbid`, and takes the artist's `mbid_status`.
- `components/entity/artist/list-by-mbids`: matches `mbid` or `listening_mbid`.
- `components/entity/artist/update-mbid`: also clears `mbid_candidates`, stores the catalog's name and activity status in the same change, keeps `listening_mbid`, marks the artist Verified, no longer keeps replaced MBIDs.
- `components/entity/artist/list-similar` (Purpose): looks the artist up by its `listening_mbid`; the Purpose names the listening service.
- `components/entity/artist/update-fanart`: takes the MBID the images were resolved for and stores nothing once the artist's MBID was replaced, so an image sync that finishes after a correction cannot store the namesake's images.
- `components/usecase/artist/search` (Purpose, at archive): registers new matches Unverified, without reading the catalog; returns only Verified artists whose activity has not ended, also from a reused result.
- `components/usecase/artist/list-top` (Purpose, at archive): returns only Verified artists whose activity has not ended.
- `components/usecase/artist/list-similar` (Purpose, at archive): the same, and the seed is looked up by its `listening_mbid`.
- `components/usecase/artist/refresh` (Purpose, at archive): no longer runs on registration (VerifyMBID does), and its daily run covers only the Verified artists of the slot, so an artist is not renamed before its MBID is checked.
- `components/usecase/artist/correct-mbid` (Purpose, at archive): reads the catalog first and stores the MBID, name and activity status with one write that marks the artist Verified; reached from the admin console.
- `components/usecase/artist/create`: registers the artist Verified, since the caller names the MBID, with the catalog's activity status.
- `components/adapter/fan/api/rpc/artist`: Create is no longer offered.
- `components/adapter/admin/api/rpc/artist`: Create, ListByMbidStatus and CorrectMbid.
- `stories/discover-artists` (Purpose): only Verified artists whose activity has not ended are offered, by every discovery path; a discovered artist's MBID is verified.

Entity operations used and unchanged: Artist.Get, Artist.GetArtist, Artist.ListOfficialSiteRelations, Artist.SelectOfficialSite, Artist.UpdateName, Artist.UpdateActivityEnded, Artist.FilterArtistsByMBID, Artist.Search, Artist.ListTop.

## Impact

- specification: `entity/v1` gains `CatalogArtist` and `ArtistMbidStatus`; the fan `ArtistService` loses Create, the admin `ArtistService` gains Create, ListByMbidStatus and CorrectMbid, and a new admin `CatalogArtistService` offers ListByArtist; a proto release.
- backend: `artists` columns `listening_mbid` and `mbid_status` replace `other_mbids`, and `mbid_candidates` holds the compared namesakes of an Ambiguous artist (a second migration also resets the artists that are Ambiguous to Unverified so the job records theirs) (migration with backfill, Penthouse's `listening_mbid` set to the MBID the listening service returns for it); MusicBrainz name search; ArtistUseCase changes; the event consumer `refresh-artist` runs VerifyMBID; the daily job verifies Unverified artists; the admin RPC handlers; the `worker artist correct-mbid` command removed; Last.fm client doc comment.
- frontend: the admin console's Artist MBIDs screen and its navigation entry.
- cloud-provisioning: the runbook `docs/runbooks/correct-artist-mbid.md` removed.
- Production: after the migration every registered artist except the existing test artists (verified by id) is Unverified and hidden from discovery until the daily job verifies it (about 5,500 artists at the catalog's 1 request per second); the six artists of liverty-music/backend#920 are fixed on the new screen.
