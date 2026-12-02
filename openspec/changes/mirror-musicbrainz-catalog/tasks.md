## 1. backend: entity rules (components/entity/catalog-artist)

- [ ] 1.1 Add the CatalogArtist attributes of the updated Purpose (aliases with locale, type and primary flag, release countries, knowledge-base entry, official-homepage links) to the Go entity, and the market type (country and language) with the relevance rule of "A catalog artist is relevant to a market by its own data"; verify one unit test per scenario ("Active in the country", "Released in the country and well known", "Released in the country but not well known", "Japanese name and well known", "Worldwide release only", "Activity ended", "Another market") passes, each annotated `@spec`
- [ ] 1.2 Add the search-name normalization of design D1 (known-name normalization plus katakana folded to hiragana) as one function, and verify unit tests for 「よるしか」 = 「ヨルシカ」, full-width letters and inner white space pass

## 2. backend: schema and the copy's store operations (components/entity/catalog-artist/get-applied-dump, components/entity/catalog-artist/sync)

- [ ] 2.1 Write the hand-written Atlas migrations of design D1: schema `musicbrainz` with its five tables and indexes, `app.artist_markets` and `app.artist_search_terms` (also in `schema.sql`), `CREATE EXTENSION pg_trgm`, SELECT on `musicbrainz.*` for every IAM user and DML for the `backend-app` user; verify `atlas migrate diff` against `schema.sql` reports no difference and the migration applies on the local database
- [ ] 2.2 Implement GetAppliedDump in the store and verify the contract tests "Copy holds a dump", "Copy never filled" and "Store unreachable" pass, each annotated `@spec`
- [ ] 2.3 Implement Sync with fingerprints and one transaction (design D2 step 4) and verify the contract tests "Name changed in the catalog", "Artist gone from the catalog" (a registered Artist with that MBID is unchanged), "Reader during Sync", "Interrupted Sync" and "Store unreachable" pass against the test database, each annotated `@spec`; also verify that a second Sync of the same dump writes no row

## 3. backend: reading the published dump (components/entity/catalog-artist/get-published-dump, components/entity/catalog-artist/read-dump)

- [ ] 3.1 Implement GetPublishedDump over `LATEST` and `SHA256SUMS` (design D2 step 1) and verify the contract tests "New dump published", "Dump still being published" and "Download site unreachable" pass against a local HTTP fixture, each annotated `@spec`
- [ ] 3.2 Implement ReadDump as one streaming pass with the checksum, the `SCHEMA_SEQUENCE` check and the column-count check (design D2 step 2), and verify the contract tests "Artist from a city", "Artist with aliases and links", "Merged MBID", "Special-purpose artist", "New format version", "Corrupted download" and "Download interrupted" pass against a small fixture tarball, each annotated `@spec`
- [ ] 3.3 Run ReadDump and the relevance rule locally on the real dump 20261202-002233 (or newer) and verify the counts are within 1% of the explore measurements (artists, aliases, merged MBIDs, Wikidata links, 135,184 relevant to Japan on 20261128-002205), and record the run time and the peak memory in the backend pull request

## 4. backend: the import usecase and job (components/usecase/catalog-artist/import)

- [ ] 4.1 Implement `CatalogArtistUseCase.Import` with the markets from `MUSIC_CATALOG_MARKETS` (a required setting, `JP:ja`), the shrink guard and its logging, and verify one unit test per scenario ("Nothing new", "New dump", "Market added", "Market language changed", "First import", "Truncated dump", "Ordinary change", "Dump in a new format", "Download site unreachable", "Shut down during a run") passes with the operations mocked, each annotated `@spec`
- [ ] 4.2 Add `cmd/job/musicbrainz-import` and its wiring, add the image to `.github/workflows/deploy.yml` (`IMAGES` and the matrix), and verify the job runs against the local database and a local HTTP fixture and exits 0 twice in a row, the second time without reading the dump
- [ ] 4.3 Open the backend pull request (release 1: migrations, job, copy store; the copy's read adapter of section 6 not wired yet), merge it and cut the backend release; verify read-only in prod that the AtlasMigration status is applied and the `musicbrainz` schema exists and is empty

## 5. cloud-provisioning: the CronJob

- [ ] 5.1 Add `k8s/namespaces/backend/base/cronjob/musicbrainz-import/` (schedule `0 18 * * *`, `backend-app` service account, `backoffLimit: 0`, `concurrencyPolicy: Forbid`, requests 3 GiB and limit 4 GiB memory, ConfigMap with `MUSIC_CATALOG_MARKETS=JP:ja`) with the prod overlay pinned to the release of 4.3 and a coherent dev overlay; verify `kustomize build` of both overlays renders it, merge, and see ArgoCD sync it in prod
- [ ] 5.2 Run the job once in prod by hand (`kubectl create job --from=cronjob/musicbrainz-import`); verify it completes, `musicbrainz.dump_state` holds the newest dump, the artist and Japan-relevant counts match 3.3, and Cloud Monitoring shows the instance's memory excluding cache below 70% and CPU back to its usual level after the run; record the run time, the job's peak memory and the changed-row count in the cloud-provisioning pull request, and set the memory request and limit to the measured peak plus 25% if they differ

## 6. backend: read the copy (components/entity/artist/search, components/entity/artist/list-namesakes, components/entity/artist/get-artist, components/entity/artist/resolve-official-site-url)

- [ ] 6.1 Implement Search on the copy (design D3) and verify the contract tests "Alias written in the other kana", "Alias in Latin letters", "Exact before prefix before partial", "Registered artist first", "Relevant to a market before the rest", "Part of the name of an artist relevant to no market", "Full name of an artist relevant to no market", "More than 25 matches", "No match", "Catalog unreachable" and "Copy never filled" pass against the test database, each annotated `@spec`
- [ ] 6.2 Implement ListNamesakes on the copy and verify the contract tests of "ListNamesakes returns the catalog's artists of exactly that name or alias" (all six scenarios) and "Catalog unreachable" pass, each annotated `@spec`
- [ ] 6.3 Implement GetArtist on the copy and verify its contract tests (all scenarios of "GetArtist returns the canonical artist", "Merged MBID" included, and of "GetArtist returns the catalog's aliases") pass, each annotated `@spec`
- [ ] 6.4 Implement ListOfficialSiteRelations on the copy and verify the contract tests of "SelectOfficialSite picks the most relevant active homepage" (all scenarios) and "ListOfficialSiteRelations reports catalog failures" ("Catalog unreachable", "MBID unknown to the catalog", "Merged MBID") pass, each annotated `@spec`
- [ ] 6.5 Wire the four ports to the copy in `api_wiring.go`, `artist_refresh_job.go`, `official_site_refresh_job.go` and `consumer_behaviors.go`; delete `internal/infrastructure/music/musicbrainz` (the place search included) and its settings; verify `git grep -n -i "musicbrainz.org"` finds nothing in the backend outside the dump reader
- [ ] 6.6 Open the backend pull request (release 2), merge it and cut the backend release; verify read-only in prod that `ArtistService.Search` for 「米津玄師」, 「よるしか」 and "Lisa" returns the expected artists first and record the responses and their latencies from the `fan-api` logs in the pull request, that the next `artist-refresh` and `official-site-refresh` runs finish without catalog errors, and that no pod logs a request to musicbrainz.org

## 7. frontend: privacy policy

- [ ] 7.1 Replace the MusicBrainz and ListenBrainz line of the privacy policy's section 4 in ja and en with a ListenBrainz-only line (the server sends artist MBIDs, and no information identifying the user or their IP address; search words are no longer sent) and move its 最終更新日 (last updated) to the release date; verify the privacy page renders the new line in both locales in Playwright on a local build, then open the pull request, merge it after the backend release of 6.6 and cut the frontend release

## 8. Close-out

- [ ] 8.1 Verify in prod, read-only, as a new guest at 390x844: on Discovery, search 「よるしか」 and see ヨルシカ, search "Lisa" and see LiSA among the first results, and follow one; record the screenshots in the backend pull request of 6.6
