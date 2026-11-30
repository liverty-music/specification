## 1. specification: proto (design D3)

- [ ] 1.1 Add `mbid_status` (`ArtistMbidStatus`) to `entity.v1.Artist`, `local_name` and `description` (wrapper types with protovalidate per the attribute table of `components/entity/catalog-artist`) to `entity.v1.CatalogArtist`, `ChooseNamesake` (request: artist id, MBID; response: artist) to `rpc.artist.v1.ArtistService`, and a fan `rpc.catalog_artist.v1.CatalogArtistService` with `ListByArtist`, with error comments, named per the `rpc-design` skill; verify `buf lint`, `buf format` and the breaking check pass in the proto PR
- [ ] 1.2 Merge the proto PR, cut the specification release, and verify the BSR generation run (`buf-release.yml`) succeeds

## 2. backend: schema and entity (components/entity/artist, components/entity/catalog-artist; design D4)

- [ ] 2.1 Make `artists.listening_mbid` nullable in `schema.sql` (unique index kept, NULLs ignored), with its `COMMENT ON COLUMN`, and generate the Atlas migration; verify the migration test applies it on a copy with rows and `make lint-schema` passes
- [ ] 2.2 Make `entity.Artist.ListeningMBID` optional, add `LocalName` and `Description` to `entity.CatalogArtist` and to the stored form of `mbid_candidates`, and the name-search offer rule; verify one unit test per scenario of `components/entity/artist` ("Artist chosen among namesakes", "Verified and active", "Not verified", "Ambiguous with recorded namesakes", "Ambiguous without recorded namesakes", "Activity ended")
- [ ] 2.3 Make `ArtistRepository.Create` and `ListByMBIDs` accept and match an artist without a listening MBID; verify the contract tests of `components/entity/artist/create` ("No listening MBID") and the existing scenarios still pass

## 3. backend: catalog, knowledge base and listening service (design D1, D4)

- [ ] 3.1 Make the MusicBrainz `ListNamesakes` add the artists found by an alias search (a second query) after those found by name, each once; verify one contract test per scenario of `components/entity/artist/list-namesakes` against recorded responses, including "Name recorded as an alias"
- [ ] 3.2 Add `Artist.DescribeNamesakes` and a Wikidata client for it: one SPARQL query per 50 MBIDs on `wdt:P434` returning the Japanese label and description, a User-Agent naming the application and a contact URL, Unavailable and DeadlineExceeded mapped as the spec states, wired in DI; verify one contract test per scenario of `components/entity/artist/describe-namesakes` against recorded Wikidata responses
- [ ] 3.3 Make the Last.fm `artist.getsimilar` lookup ask by name when the artist has no listening MBID; verify the contract test "Artist without a listening MBID" of `components/entity/artist/list-similar` against a stubbed Last.fm server

## 4. backend: usecases (design D1, D2, D3, D5)

- [ ] 4.1 Rewrite `ArtistUseCase.VerifyMBID`'s decision per D1 (name and alias candidates, one DescribeNamesakes call, 0/1/several well known), record the well-known namesakes with their local_name and description, log no error for Ambiguous, record the one candidate on AlreadyExists, and drop the official-homepage reads; verify one unit test per scenario of `components/usecase/artist/verify-mbid` (the ADDED requirement and the MODIFIED failures requirement)
- [ ] 4.2 Add `ArtistUseCase.ChooseNamesake`; verify one unit test per scenario of `components/usecase/artist/choose-namesake`
- [ ] 4.3 Make `ArtistUseCase.Search` offer Ambiguous artists with recorded namesakes, also on a cache hit; verify the unit tests of `components/usecase/artist/search` ("Ambiguous artist" and the reuse scenarios)

## 5. backend: fan RPC (after 1.2)

- [ ] 5.1 Upgrade the generated package; map `mbid_status` on every fan Artist and `local_name`/`description` on CatalogArtist; add the fan `ArtistService.ChooseNamesake` handler and the fan `CatalogArtistService.ListByArtist` handler (no sign-in), registered on the fan server; verify one handler test per scenario of `components/adapter/fan/api/rpc/artist` (ADDED) and `components/adapter/fan/api/rpc/catalog-artist`
- [ ] 5.2 Extend the backend story test of `stories/discover-artists` with the modified scenario "Artist whose MBID is ambiguous" (search, announcement, next search returns it, ChooseNamesake follows a namesake); verify it passes with `make test`

## 6. backend: release (design Migration Plan step 2)

- [ ] 6.1 Open the backend PR citing the change, merge it, cut the release, verify read-only in prod that AtlasMigration is `Ready`, `listening_mbid` is nullable and every backend workload rolled out, then enable the Artist Refresh ERROR Log alert policy again and verify it reads `enabled: true`

## 7. frontend: the namesake choice (components/infrastructure/fan/web/route/discovery, my-artists; after 1.2)

- [ ] 7.1 Add the fan catalog artist client and `ChooseNamesake` to the artist client; in Discovery, open the namesake sheet when an Ambiguous search result is followed (one namesake: no sheet), follow the chosen artist with the search-result absorption, show no image for an Ambiguous result; verify one vitest test per scenario of the ADDED requirement of `components/infrastructure/fan/web/route/discovery`
- [ ] 7.2 In My Artists, show 同名のアーティストがいます and 選ぶ for a followed Ambiguous artist whose own mbid is not among its recorded namesakes, and replace the follow with the chosen artist keeping the hype; verify one vitest test per scenario of the ADDED requirement of `components/infrastructure/fan/web/route/my-artists`
- [ ] 7.3 Merge and release the frontend, then run with Playwright on the deployed app as a guest: search "Lisa", follow it, check the sheet's rows, close it (nothing followed), follow again and choose LiSA (LiSA followed); record the run in design.md "Production checks"

## 8. production: re-decision and checks (design Migration Plan steps 4 and 5)

- [ ] 8.1 Check that no `artist-refresh` Job on an image older than 6.1 runs and the CronJob runs the 6.1 release, then merge a backend migration (written by hand, with a migration test that only Ambiguous artists change) that sets every Ambiguous artist to Unverified; verify read-only that AtlasMigration is `Ready` and no artist is Ambiguous
- [ ] 8.2 Start the `artist-refresh` job by hand and again after each run that ends while artists are Unverified, until none is; record the counts per status and the number of Ambiguous artists with recorded namesakes in design.md "Production checks", and check that no Artist Refresh ERROR Log alert fired for an Ambiguous decision
- [ ] 8.3 Check in production through the fan API without signing in: Search for "Lisa" and "Eve" returns an Ambiguous artist and ListByArtist returns its namesakes with Japanese descriptions; ChooseNamesake for one returns a Verified artist; the owner's follows of Ado and miwa show the choice in My Artists (if they are Ambiguous); and the three scenarios moved from verify-artist-mbid ("Artist whose MBID is ambiguous" as modified here, "Admin resolves an ambiguous artist", "Group dissolves after it was registered" where an observed dissolution allows, else stated as not observed); record each in design.md "Production checks"
