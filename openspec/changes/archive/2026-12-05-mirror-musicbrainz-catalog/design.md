## Context

See proposal.md (Why). Facts the design rests on, checked on 2026-12-02:

- The backend reads the music catalog only through `internal/infrastructure/music/musicbrainz` (`client.go`: GetArtist, ListOfficialSiteRelations, Search, ListNamesakes; `place_searcher.go`: SearchPlace, wired nowhere since venues use Google Places, `internal/di/places.go`). The client is constructed in `internal/di/api_wiring.go`, `artist_refresh_job.go`, `official_site_refresh_job.go` and `consumer_behaviors.go`. The knowledge base (Wikidata, Artist.DescribeNamesakes) is a separate client and stays.
- MusicBrainz publishes full exports at `https://data.metabrainz.org/pub/musicbrainz/data/fullexport/`, one directory per dump (`20261128-002205/`, `20261202-002233/`, Saturday and Wednesday), with a `LATEST` file and a `SHA256SUMS` per directory. `mbdump.tar.bz2` (7.8 GB on 2026-11-28) holds the CC0 core tables; `mbdump-derived` (tags, genres, ratings, annotations) is CC BY-NC-SA and is not read.
- Measured on the 2026-11-28 dump (scripts in the explore notes, `~/.cache/dump-plan/`): 3,054,886 artists (188,185 ended), 557,333 aliases, 91,549 merged MBIDs, 290,857 artists with a Wikidata link. Artists relevant to Japan under the spec's rule: 135,184 (131,253 without the Japanese-name clause); for KR 26,680, TW 13,896, US 361,021, GB 147,067, DE 129,774, FR 83,223, BR 32,652; the 8 together 808,264. 557,729 artists have a worldwide (XW) release, 349,959 of them no other.
- On Postgres 18 limited to 614 MiB (the `db-f1-micro` RAM, `gcloud sql tiers list`) and 0.25 CPU (an assumption: Google publishes no CPU share for shared-core tiers): the first COPY of 3.05 M thin rows plus indexes took about 110 s; reading `(mbid, md5)` of every row 16.5 s; updating 15,000 rows (0.5%) in one transaction 5.3 s with 116 MB of WAL; trigram partial match 0.4 ms, prefix 1.3 ms, similarity 3.8 ms, a 2-character query (no trigram) about 100 ms. Prod Cloud SQL over 7 days: memory excluding cache at most 243 MB of 614 MB, hourly CPU peak 19–37%, disk 0.47 GB used of 10 GB. The 110 s did not carry over to prod (measured 2026-12-03): the first import wrote 3.06 M artists in one transaction and had not finished after 2 hours (`musicbrainz.artists` 327 MB of about 859 MB, 13 MB in the last 21 minutes), while the same Sync takes 1 m 51 s on a local PostgreSQL with 27 CPU-seconds of Go work. The instance's disk operations (10–18 reads and 25–41 writes per second) were far from their limit and the job added only 5 points of CPU (17.8% before it, 22.9% with it, the rest being Zitadel and the app), so the likely cause is that the shared core has almost no spare CPU for a bulk write; the cause is not proven. The stand-in measurement does not predict prod, and the first import is therefore written in chunks (D2).
- Google's Cloud SQL docs: "The db-f1-micro and db-g1-small machine types aren't included in the Cloud SQL SLA ... designed to provide low-cost test and development instances only" (instance-settings). `postgres.ts:274` records that IAM database authentication on a shared-core instance can time out when CPU is high, and `postgres.ts:277` sets 70% memory as the signal to revisit the tier. Prod keeps PITR with 7 days of WAL (`postgres.ts:318`).
- Database privileges come from Atlas migrations (`20250726000000_bootstrap_app_schema.sql`, `20260223120000_grant_iam_users_app_schema.sql`: default privileges in `app` for every IAM user). Atlas diffs `schema.sql` in schema `app` only (`atlas.hcl`, search_path=app) and already lives with a second schema written by hand (`dbos`, `diff.skip.drop_schema`). Backend job images are built by `.github/workflows/deploy.yml` (`IMAGES` list and matrix); CronJobs live in cloud-provisioning `k8s/namespaces/backend/base/cronjob/<job>/` with `backoffLimit: 0`.

## Goals / Non-Goals

**Goals:**
- No request-time call to musicbrainz.org; every catalog port answers from Postgres in milliseconds.
- The copy follows the catalog within about 4 days, with no manual step.
- Stay on `db-f1-micro`: the database does only short, small writes.
- A second market is a configuration change.

**Non-Goals:**
- Changing any usecase, RPC or screen (other than the privacy text). The structural simplifications the copy enables (namesakes as search rows, registration on follow, one-shot Refresh) are follow-up changes.
- The ListenBrainz similar-artist client and the Wikidata knowledge-base client.
- A country in `SearchRequest`: with one market, "relevant to a configured market" is the fan's market.

## Decisions

### D1. Storage: schema `musicbrainz` for the copy, `app` for what we derive

Same Cloud SQL instance and database, so a search can join registered artists in one query and nothing adds a connection pool (prod's 40 connections are allotted, `postgres.ts:211`).

| table | rows (2026-11-28) | holds |
|---|---|---|
| `musicbrainz.artists` | 3.05 M | mbid (PK), name, `search_name`, disambiguation, country, begin, end, activity_ended, has_knowledge_base_entry, `fingerprint` |
| `musicbrainz.artist_aliases` | 0.56 M | mbid, name, `search_name`, locale, type (artist name, legal name, search hint), primary for its locale |
| `musicbrainz.artist_homepage_links` | ~0.4 M (est.) | mbid, position, url, credit, ended |
| `musicbrainz.artist_redirects` | 0.09 M | merged mbid (PK), mbid |
| `musicbrainz.dump_state` | 1 | applied dump id, the markets it was applied with, artist count |
| `app.artist_markets` | 0.14 M (JP) | mbid, market (PK both) |
| `app.artist_search_terms` | 0.23 M (JP) | mbid, term: names and aliases of artists relevant to a market |

`search_name` is the Artist known-name normalization (NFKC, lowercase, whitespace) plus katakana folded to hiragana, computed in Go by one function the query side also uses, so no SQL function has to match Go's behaviour. Indexes: `text_pattern_ops` on `artists.search_name` and `artist_aliases.search_name` (exact and prefix for every artist); `pg_trgm` GIN and `text_pattern_ops` on `artist_search_terms.term` (partial match for relevant artists). Registered artists outside every market are partially matched through their own `app.artists.known_names` joined by mbid, folded the same way at query time (about 5,800 rows; a sequential scan is under a millisecond).

Release countries are used only to decide markets and are not stored. Naming: the copy takes the source's name, as `dbos` does for DBOS's tables; `catalog` was rejected because `catalog.artists` beside `app.artists` leaves it unclear which is the artist and echoes `pg_catalog`; a separate database cannot be joined.

The `musicbrainz` schema, its tables, the two `app` tables, `CREATE EXTENSION pg_trgm` and the grants are hand-written Atlas migrations, like `dbos`'s; the two `app` tables also go in `schema.sql` so Atlas's diff stays clean. Grants: SELECT on `musicbrainz.*` to every IAM user (as the `app` bootstrap does), DML to the job's user (D5).

### D2. Import: stream the dump once, diff outside the database, write one transaction (the first import in chunks)

`cmd/job/musicbrainz-import` runs `CatalogArtistUseCase.Import`:

1. **GetPublishedDump** reads `LATEST` and checks that the directory's `SHA256SUMS` lists `mbdump.tar.bz2`; otherwise it walks back to the previous directory. **GetAppliedDump** reads `musicbrainz.dump_state`.
2. **ReadDump** streams `mbdump.tar.bz2` over HTTP through SHA-256 and a bzip2 reader into a tar reader, with no file on disk. It reads `SCHEMA_SEQUENCE` and fails with FailedPrecondition unless it equals the constant the code was written for. Members it needs (`artist`, `artist_alias`, `artist_gid_redirect`, `area`, `l_area_area`, `iso_3166_1`, `link`, `link_type`, `l_artist_url`, `url`, `release`, `release_country`, `artist_credit_name`, `artist_alias_type`) are parsed into compact in-memory maps in whatever order the tar has them (rows whose meaning depends on a later member, such as `l_artist_url` before `link_type`, are buffered as integers), and every other member is skipped while still hashed. At the end the digest must equal `SHA256SUMS`, otherwise Internal and nothing is returned. Countries come from walking `l_area_area` "part of" links up to an area with an `iso_3166_1` code; link types are matched by their MusicBrainz gid (official homepage `fe33d22f-…`, Wikidata `689870a4-…`, part of `de7cc874-…`). Special-purpose artists are left out by their fixed MBIDs.
3. **Relevance** (the entity rule) is a pure Go function over each artist's country, release countries, names and knowledge-base flag, given the markets from configuration (`MUSIC_CATALOG_MARKETS=JP:ja`).
4. **Sync**: compute each artist's fingerprint, SHA-256 over its row, sorted aliases, homepage links and markets. Before Sync, the usecase compares the dump's artist count with the copy's count from GetAppliedDump (the shrink guard). Sync reads `(mbid, fingerprint)` from `musicbrainz.artists` (16.5 s measured) and the redirect set, then in one transaction: COPY the changed and new artists' rows (artist, aliases, links, markets, search terms) into temporary tables, delete those artists' child rows, upsert the artists, insert the child rows, delete removed artists and their child rows, apply the redirect differences, and update `dump_state`. Nothing is renamed or swapped, so prepared statements in API pods (pgx caches table OIDs) stay valid, and MVCC gives readers the before or after state.

**The first import is written in chunks.** When `dump_state` is empty (no dump was ever applied), Sync does not write one transaction. It holds the Sync lock on one connection for the whole run and commits every 20,000 new artists, with their rows in every table, as a transaction of its own; artists already in the copy with the same fingerprint are skipped. A run that stopped part way (the Job's deadline, an eviction, a restart) is therefore continued by the next run, which reads the dump again (about 30 minutes) and writes only what is missing, and a few runs complete the copy. A last transaction removes the artists the copy holds and the dump lacks, applies the redirect differences and upserts `dump_state`, so `dump_state` exists only when the copy equals the dump. Until then every reader fails with Unavailable (D3), so rows of a first import that is still going are never served. A Sync of a copy that holds a dump stays one transaction as described above; it changes about 0.5% of the artists.

Alternatives: an UNLOGGED staging table holding the whole dump inside Postgres (Carbon's proposal) puts a minute of COPY and a full join on the shared CPU every run; a snapshot of the previous dump in GCS avoids the fingerprint read but drifts from the database after a failed or manual write and needs a bucket. Reading the fingerprints from the database keeps the database the only truth at 16.5 s per run.

Memory: the Python prototype peaked at 3.6 GB for all 8 markets. The Go job peaks at about 3.1 GiB while it writes (5.25 GB without `GOMEMLIMIT=3GiB`; local runs of 2026-12-02). The first prod run, with a 3 GiB request, was evicted at 3.11 GiB in use, because a Pod above its request is the first to go when the node is short; the CronJob therefore requests 4 GiB (the peak plus 25%) and limits 5 GiB. No ephemeral storage beyond the default is needed.

### D3. Reading the copy

A new adapter `internal/infrastructure/database/rdb` (or a `musicbrainz` package under it) implements the ports the web client implemented, with the same Go method names: `Search`, `ListNamesakes`, `GetArtist`, `ListOfficialSiteRelations`.

- **Search**: one query `UNION ALL` of exact and prefix matches over `artists.search_name` and `artist_aliases.search_name`, partial matches over `app.artist_search_terms.term` (trigram GIN) and over registered artists' known names, each tagged with its match rank; then `DISTINCT ON (mbid)` keeping the best rank, joined with `app.artists` (registered), `app.artist_markets` (relevant) and `has_knowledge_base_entry`, ordered as the spec says, `LIMIT 25`. A query shorter than 3 characters gets no trigram, so its partial match scans `artist_search_terms` (about 100 ms measured on the f1-micro stand-in); acceptable for a search box, revisit if prod logs show otherwise.
- **GetArtist / ListOfficialSiteRelations**: each call runs its reads (the redirect lookup, the artist row, and its aliases or homepage links) in one read-only REPEATABLE READ transaction, so all of them see one snapshot: a Sync committing between two statements cannot make a merged MBID read as NotFound or pair an artist with another dump's aliases or links. Search and ListNamesakes are single statements and need no transaction.
- **ListNamesakes**: equality on `search_name` over artists and aliases selects candidates through the index, then Go keeps only names equal to the given name ignoring letter case alone, since the spec does not fold width or kana (「よるしか」 is not a namesake of ヨルシカ).
- All four fail with Unavailable when `dump_state` is empty, so a database without a first import fails loudly instead of answering "no match".

The existing contract tests that ran against recorded MusicBrainz responses are rewritten against the test database with a small fixture copy.

### D4. Ranking signals and markets

Within a match, an artist matched by its own name comes before one matched only by an alias ("Lisa" finds LiSA before コミネリサ, whose alias is lisa), as namesakes by name come first in CatalogArtist's rule; then artists from a market's own country, then the other artists relevant to a market ("Lisa" finds LiSA, from Japan, before the US singer Lisa, who is relevant to Japan by her releases there: every other signal ties, and the name order of the database's collation puts "Lisa" first); then a knowledge-base entry, the existing "well known" signal (`artist_mbid_uc.go`); then name and MBID for a stable order. Registered artists no longer come first: Search registers every artist it returns (so a fan can follow it), so after one search every match counts as registered, and the signal stopped meaning "artists fans already chose" (measured in prod on 2026-12-04: "Lisa" put コミネリサ before LiSA once both were registered). Followers were weighed as a replacement and left out: a fan's own followed artists cannot be followed again, and the count of fans is close to empty while there are no users. Popularity from listening data is left to the similar-artist change. Markets are configuration rather than a table because nothing else reads them and a new market needs a deploy of the job's ConfigMap anyway; the stored `app.artist_markets.market` already allows several. `dump_state` records the markets a dump was applied with as the configured country and language pairs (`JP:ja`), not countries alone, so a change of a market's language is noticed too; and Import skips only when both the dump and the markets are unchanged, so a ConfigMap change takes effect at the next daily run instead of waiting for the next dump.

### D4b. Alias type and primary flag are kept although no requirement here reads them

The change that lists namesakes as search rows will replace VerifyMBID's namesake rule, and the measurements for it (specification#1546) show the alias type as the strongest signal: a namesake found only through a search-hint alias is noise in the prod cases measured (Superfly offered Soopafly, PUFFY offered Diddy). Storing a column later is not free on this database: every artist's fingerprint changes at once, so the next Sync rewrites all 3.05 M rows, about 23 GB of WAL at the measured 116 MB per 15,000 rows, beyond the 20 GB disk cap with PITR. Keeping the two values from the first load costs two small columns and one more dump member. Any later column added to the copy needs a full reload (truncate and COPY in one transaction) instead of a diff, and that change says so.

### D5. Job identity and schedule

The CronJob runs as the existing `backend-app` Kubernetes service account and its Cloud SQL IAM user, like `artist-refresh` and `official-site-refresh`. A dedicated IAM user would limit writes to the copy, but it needs a Pulumi change applied to prod (a step the owner runs) for little benefit while every backend workload already writes `app`; revisit with the public launch. The migration grants DML on `musicbrainz.*` to that user.

Schedule `0 18 * * *` (03:00 JST), an hour before `official-site-refresh` and `venue-coordinates-refresh` (04:00 JST) and two before `artist-refresh` (05:00 JST), when no fan is active, so the minute of high CPU on the shared core (D2 step 4 and the first load) does not meet IAM sign-ins of API traffic. `backoffLimit: 0` and `concurrencyPolicy: Forbid`, like the other jobs: a failed run waits for the next day.

### D6. Two backend releases

The copy must be filled before any port reads it, or Search fails with Unavailable (D3). Release 1 adds the migrations, the job and the copy adapter without wiring it; the job is run once by hand in prod (`kubectl create job --from=cronjob/musicbrainz-import`) and its result checked read-only. Release 2 switches the four ports to the copy and deletes the web client. Rollback of release 2 is a revert to the web client, with its terms and rate limit as before.

### D7. Purpose edits made directly in the main specs (this plan PR)

`components/entity/catalog-artist` (new attributes: aliases, release_countries, knowledge-base entry, official-homepage links; the copy) and `components/entity/artist` (the catalog read from the copy).

## Risks / Trade-offs

- [The shared CPU of `db-f1-micro` is slow during the import's write and the first load] → Runs at 03:00 JST; the write of a later dump is about 20 s on the stand-in (not yet measured in prod); the first load did not finish in 2 hours as one transaction in prod, so it is written in chunks and takes several runs (D2). The 70% memory signal (`postgres.ts:277`) and search latency decide the move to a dedicated-core tier, at the latest at public launch (`db-g1-small` is shared-core too and would not help).
- [A dump changes more rows than the 0.5% assumed, so a run writes more WAL] → The job logs the changed-row count; PITR's 7 days at 116 MB per 15,000 rows leaves room up to roughly 1 M changed rows per run on the 10 GB disk with its 20 GB autoresize cap.
- [MusicBrainz changes its schema] → ReadDump refuses an unknown `SCHEMA_SEQUENCE`; the copy keeps answering from the last dump until the code is updated.
- [A truncated or broken dump removes most artists] → The shrink guard (fewer than 95% of the copy's artists) and the checksum. A dump that removes many artists while adding as many is not caught; the job logs added, changed and removed counts.
- [The tar's member order or a member's columns differ from what was measured] → The reader buffers by member name and checks each member's column count against the schema sequence's `CreateTables.sql`; a mismatch is FailedPrecondition.
- [Two-character searches scan about 0.23 M terms] → About 100 ms on the stand-in; measured again in prod (task 6.6).
- [Commercial use is "strongly urged" to be supported financially even for CC0 data (MetaBrainz datasets page)] → Owner's decision is pending (support at revenue); recorded here.

## Migration Plan

1. backend release 1: migrations (schema, tables, `pg_trgm`, grants), the job, the copy adapter unwired. Merging applies the migrations to prod.
2. cloud-provisioning: the CronJob (base and prod overlay; dev overlay kept coherent though dev is stopped). ArgoCD syncs it on merge.
3. Run the job in prod by hand, again after each run that ends before `dump_state` exists (the first import takes several runs, D2); then check `dump_state`, row counts against the dump, and search timing read-only.
4. backend release 2: the four ports read the copy; the web client and `SearchPlace` are deleted.
5. frontend: the privacy line, released after backend release 2.
6. Rollback: revert release 2 (the web client returns); the copy stays and costs nothing.

## Manually verified scenarios

- @spec-manual components/usecase/catalog-artist/import "Catalog publishes twice a week" -- the schedule is the CronJob's (cloud-provisioning `k8s/namespaces/backend/base/cronjob/musicbrainz-import/cronjob.yaml`, `0 18 * * *`, 03:00 JST daily), and the runs that change nothing are Import's skip of a held dump with unchanged markets, which the unit test "Nothing new" verifies. In prod the run of 2026-12-04 18:00 UTC logged "the catalog copy already holds the newest dump" and wrote nothing; the run after the next published dump is to apply it.
