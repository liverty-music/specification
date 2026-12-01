## Why

Change verify-artist-mbid decided an artist's MBID by the one namesake with an official homepage, and on 2026-11-30 that rule decided none of the 57 names it re-checked: 30 had no candidate with an official homepage and 21 had several, so TWICE, aespa and Taylor Swift were hidden from fans with 547 others. The listening service files every artist of a name under one name page (one "Lisa" for LiSA, BLACKPINK's Lisa and m-flo's LISA), so no rule can tell which of several well-known namesakes a fan means; only the fan can, at the moment they follow.

## What Changes

- ArtistUseCase.VerifyMBID decides with the music catalog's artists whose name or alias equals the artist's name, and one question to the knowledge base (which of them it has an entry for). A namesake is well known when the knowledge base has an entry for its MBID. No well-known namesake: the listening service's MBID is Verified. Exactly one: that MBID is Verified (it may correct the artist). Several: the artist is Ambiguous and the well-known namesakes are recorded with the knowledge base's Japanese name and description. The official-homepage rule and its read per candidate are removed. Ambiguous becomes a normal state: no error is logged, except for an Ambiguous artist with no namesake to choose (an MBID the catalog does not know), which still alerts an admin.
- ArtistUseCase.Search also returns Ambiguous artists. Following one from the search results opens a choice of its recorded namesakes; the fan's choice is followed. A namesake not yet registered is registered Verified from the recorded details at that moment, with no catalog request. When one namesake is recorded (it is a registered artist under another MBID), the follow goes to it without a question.
- Follows made before this change of an artist that ends up Ambiguous are repaired once by a data migration after the re-decision; a follow whose intended artist only its follower knows is asked of the owner first. No screen offers a choice for an existing follow: the daily job re-decides only Unverified artists, so after this change a fan reaches an Ambiguous artist only through the choice.
- An artist registered from a namesake choice has no listening MBID; its similar artists are asked by name.
- CatalogArtist gains the Japanese name and description; the fan API gains the recorded namesakes of an artist and the choice of one, and the fan's Artist carries its MBID status.
- The frontend ships first; the backend release carries a migration that resets the artists Ambiguous under the old rule (58) to Unverified with their old namesakes cleared, so no fan sees them before the daily job decides them again; then the Artist Refresh ERROR Log alert policy, disabled on 2026-11-30, is enabled again.
- Charts and similar artists (the bubbles) keep offering only Verified artists whose activity has not ended.

Not in this change: a choice for the bubbles; translating the catalog's English notes; showing images in the choice; showing an artist on the first search of a name it was found by (it is registered Unverified and offered from the next search, as since verify-artist-mbid; liverty-music/backend#982).

## Capabilities

### New Capabilities

- `components/entity/artist/describe-namesakes`: Artist.DescribeNamesakes, the knowledge base's Japanese name and description for each given MBID it has an entry for, in one request.
- `components/usecase/artist/choose-namesake`: ArtistUseCase.ChooseNamesake, the artist a fan means among an Ambiguous artist's recorded namesakes, registered when needed.
- `components/adapter/fan/api/rpc/catalog-artist`: the fan CatalogArtistService and its ListByArtist (recorded namesakes), open to guests like the rest of discovery.

### Modified Capabilities

- `components/entity/catalog-artist` (Purpose): attributes local_name and description; official_site_url is no longer read when namesakes are recorded, so its row says it is absent for every namesake recorded since this change.
- `components/entity/artist` (Purpose): listening_mbid is optional (absent for an artist registered from a namesake choice); mbid_candidates holds the well-known namesakes. Requirement "One MBID names one artist" changes.
- `components/entity/artist/list-namesakes`: also returns the catalog's artists one of whose aliases equals the name.
- `components/entity/artist/create`: registers an artist with no listening MBID, and no longer rejects one.
- `components/entity/artist/list-similar`: asks by name for an artist without a listening MBID.
- `components/entity/artist/list-by-mbids`: also returns each artist's mbid_candidates (Search decides whether an Ambiguous artist is offered); an artist without a listening MBID is found by its mbid only.
- `components/usecase/artist/list-similar`: a seed without a listening MBID is looked up by name.
- `components/usecase/catalog-artist/list-by-artist`: returns each namesake's local_name and description.
- `components/usecase/artist/verify-mbid` (Purpose, at archive): the decision of "What Changes", without an error log for Ambiguous except for an Ambiguous decision with no recorded namesake; the sequence diagram drops the official-homepage reads and adds Artist.DescribeNamesakes.
- `components/usecase/artist/search`: also returns Ambiguous artists.
- `components/adapter/fan/api/rpc/artist`: ChooseNamesake; an Artist carries its MBID status.
- `components/infrastructure/fan/web/route/discovery`: following an Ambiguous search result opens the choice.
- `stories/discover-artists` (Purpose, at archive): an Ambiguous artist is found by search and the fan chooses whom to follow (ArtistUseCase.ChooseNamesake joins the eventmodeling diagram); the admin path stays for corrections.

Entity operations used and unchanged: Artist.Get, Artist.GetArtist, Artist.UpdateMBID, Artist.MarkMBIDAmbiguous (it stores the CatalogArtists it is given, now with local_name and description), Artist.ListByMBIDStatus, Follow.Follow, Follow.Unfollow; usecases unchanged: FollowUseCase.Follow and FollowUseCase.Unfollow (the screens call them with the chosen artist).

## Impact

- specification: `entity.v1.CatalogArtist` gains local_name and description, `entity.v1.Artist` gains mbid_status; fan `ArtistService.ChooseNamesake` and fan `rpc.catalog_artist.v1.CatalogArtistService.ListByArtist`; a proto release.
- backend: Wikidata (no key, CC0) as the knowledge base, one SPARQL request per 50 MBIDs; MusicBrainz alias search; VerifyMBID's decision; ChooseNamesake; Search offers Ambiguous artists; `artists.listening_mbid` nullable; ListSimilar by name; the reset migration in the same PR.
- frontend: the namesake choice in Discovery's search results.
- cloud-provisioning: none in code; the alert policy is enabled again by hand.
- Production: a second backend migration after the re-decision repairs the follows of Ambiguous artists; the reset and re-decision of the Ambiguous artists (and of the 493 left Unverified on 2026-11-30) run with the daily job; about 4 catalog and knowledge-base requests per artist instead of about 12.
