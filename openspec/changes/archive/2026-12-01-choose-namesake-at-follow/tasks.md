## 1. specification: proto (design D3)

- [x] 1.1 Add `mbid_status` (`ArtistMbidStatus`) to `entity.v1.Artist`, `local_name` and `description` (wrapper types with protovalidate per the attribute table of `components/entity/catalog-artist`) to `entity.v1.CatalogArtist`, `ChooseNamesake` (request: artist id, MBID; response: artist) to `rpc.artist.v1.ArtistService`, and a fan `rpc.catalog_artist.v1.CatalogArtistService` with `ListByArtist`, with error comments, named per the `rpc-design` skill; verify `buf lint`, `buf format` and the breaking check pass in the proto PR
- [x] 1.2 Merge the proto PR, cut the specification release, and verify the BSR generation run (`buf-release.yml`) succeeds

## 2. backend: schema and entity (components/entity/artist, components/entity/catalog-artist; design D4)

- [x] 2.1 Make `artists.listening_mbid` nullable in `schema.sql` (unique index kept, NULLs ignored), with its `COMMENT ON COLUMN`, and generate the Atlas migration; verify the migration test applies it on a copy with rows and `make lint-schema` passes
- [x] 2.2 Make `entity.Artist.ListeningMBID` optional, add `LocalName` and `Description` to `entity.CatalogArtist` and to the stored form of `mbid_candidates`, and the name-search offer rule; verify one unit test per scenario of `components/entity/artist` ("A new artist starts without images" with "New artist chosen among namesakes", "One MBID names one artist" with "Artist chosen among namesakes", and the five scenarios of the renamed offer requirement)
- [x] 2.3 Make `ArtistRepository.Create` accept an artist without a listening MBID, and `ListByMBIDs` return `mbid_candidates` and find such an artist by its mbid only; verify one contract test per scenario of `components/entity/artist/create` (both MODIFIED requirements) and `components/entity/artist/list-by-mbids`

## 3. backend: catalog, knowledge base and listening service (design D1, D4)

- [x] 3.1 Make the MusicBrainz `ListNamesakes` add the artists found by an alias search (a second query) after those found by name, each once; verify one contract test per scenario of `components/entity/artist/list-namesakes` against recorded responses, including "Name recorded as an alias"
- [x] 3.2 Add `Artist.DescribeNamesakes` and a Wikidata client for it: SPARQL on `wdt:P434`, 50 MBIDs per query, the Japanese label and description, a User-Agent naming the application and a contact URL, Unavailable and DeadlineExceeded as the spec states, wired in DI; verify one contract test per scenario of `components/entity/artist/describe-namesakes` against recorded Wikidata responses, plus one with 51 MBIDs answered in two queries
- [x] 3.3 Make the Last.fm `artist.getsimilar` lookup ask by name when the artist has no listening MBID; verify the contract test "Artist without a listening MBID" of `components/entity/artist/list-similar` against a stubbed Last.fm server

## 4. backend: usecases (design D1, D2, D3, D5)

- [x] 4.1 Rewrite `ArtistUseCase.VerifyMBID`'s decision per D1 (name and alias candidates, one DescribeNamesakes call, 0/1/several well known), record the well-known namesakes with their local_name and description, log an error only for an Ambiguous decision with no recorded namesake, record the one candidate on AlreadyExists, and drop the official-homepage reads; verify one unit test per scenario of `components/usecase/artist/verify-mbid` (the ADDED requirement and the MODIFIED failures requirement)
- [x] 4.2 Add `ArtistUseCase.ChooseNamesake`; verify one unit test per scenario of `components/usecase/artist/choose-namesake`
- [x] 4.3 Make `ArtistUseCase.Search` offer Ambiguous artists with recorded namesakes, also on a cache hit; make `ArtistUseCase.ListSimilar` accept a seed without a listening MBID; make `CatalogArtistUseCase.ListByArtist` return local_name and description; verify the unit tests of `components/usecase/artist/search` ("Ambiguous artist" and the reuse scenarios), `components/usecase/artist/list-similar` ("Seed chosen among namesakes") and `components/usecase/catalog-artist/list-by-artist` ("Japanese name and description recorded")

## 5. backend: fan RPC (after 1.2; the PR waits for section 6)

- [x] 5.1 Upgrade the generated package; map `mbid_status` on every fan Artist and `local_name`/`description` on CatalogArtist; add the fan `ArtistService.ChooseNamesake` handler and the fan `CatalogArtistService.ListByArtist` handler (no sign-in), registered on the fan server; verify one handler test per scenario of `components/adapter/fan/api/rpc/artist` (ADDED) and `components/adapter/fan/api/rpc/catalog-artist`
- [x] 5.2 Extend the backend story test of `stories/discover-artists` with the modified scenario "Artist whose MBID is ambiguous" (search, announcement, next search returns it, ChooseNamesake returns a namesake that is then followed); verify it passes with `make test`

## 6. frontend: the namesake choice (components/infrastructure/fan/web/route/discovery; after 1.2, released before section 7)

- [x] 6.1 Add the fan catalog artist client and `ChooseNamesake` to the artist client; in Discovery, open the namesake sheet when an Ambiguous search result is followed (one namesake: no sheet), follow the chosen artist with the search-result absorption, show no image for an Ambiguous result; verify one vitest test per scenario of the ADDED requirement of `components/infrastructure/fan/web/route/discovery`
- [x] 6.2 Open the frontend PR citing the change, merge it and cut the release; verify the deployed app's search and follow behave as before (no Ambiguous result is served yet)

## 7. backend: reset and release (design Migration Plan step 3)

- [x] 7.1 Write by hand the migration that sets every Ambiguous artist to Unverified and clears its `mbid_candidates`, with a migration test that only Ambiguous artists change; verify `scripts/check-migration-drift.sh` passes
- [x] 7.2 Open the backend PR citing the change; outside the 05:00 Japan time job and with no `artist-refresh` Job running, merge it and cut the release; verify read-only in prod that AtlasMigration is `Ready`, no artist is Ambiguous, `listening_mbid` is nullable and every backend workload rolled out; read the old consumer's `artist MBID is ambiguous` logs between merge and rollout and reset any artist they name in a second migration; then enable the Artist Refresh ERROR Log alert policy again and verify it reads `enabled: true`

## 8. production: re-decision and checks (design Migration Plan steps 4 to 6)

- [x] 8.1 Start the `artist-refresh` job by hand and again after each run that ends while artists are Unverified, until none is; record in design.md "Production checks" the counts per status, of Ambiguous artists with and without recorded namesakes, and the alerts raised (one per Ambiguous artist without namesakes, none otherwise)
- [x] 8.2 Run with Playwright on the deployed app as a guest: search "Lisa", follow it, check the sheet's rows, close it (nothing followed), follow again and choose LiSA (LiSA followed); and through the fan API, ChooseNamesake for one of Eve's namesakes returns a Verified artist; record both in design.md "Production checks"
- [x] 8.3 Check in production the scenarios moved from verify-artist-mbid: "Artist whose MBID is ambiguous" (as modified here), "Admin resolves an ambiguous artist", and "Group dissolves after it was registered" when a dissolution is observed (otherwise recorded as not observed); record each in design.md "Production checks"
- [x] 8.4 Repair the follows of Ambiguous artists (design D6): after 8.1, list read-only in production every follow of an Ambiguous artist made before this change (also one whose own mbid is a recorded namesake, since no choice was made then, and a duplicate recorded by D5), decide each from its recorded namesakes and history, and ask the owner once about those only their follower can settle (the owner's Ado among them); write the backend data migration (set the MBID to the intended artist, or move the follow with its hype to the registered artist holding it) with a migration test, open the PR citing the change and merge it (it applies to production on merge); verify read-only that no follow made before this change is left on an Ambiguous artist unless the owner chose to keep it and record the list and the outcome in design.md "Production checks"
