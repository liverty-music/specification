## Why

Every read of the music catalog (name search, namesakes, MBID verification, activity status, official sites) calls the MusicBrainz web service. Its terms ask commercial users to choose a paid plan ("Non-commercial use of this web service is free"), its documented limit is about 1 request per second per IP, and on 2026-12-01 it answered 503 "currently busy" to 2 of 5 searches spaced 3 s apart. Its search also has no popularity order and no notion of which artists matter to fans in a given country. MusicBrainz publishes the same core data (artists, aliases, areas, URL relationships, merges) as a full dump twice a week under CC0, free for commercial use. The owner chose on 2026-12-02 to read the catalog from our own copy of that dump, favouring long-term maintainability and performance over short-term change cost, and to keep the database on `db-f1-micro` until public launch.

Measured on the dump of 2026-11-28 (3,054,886 artists): a thin table of every artist is 446 MB, the search index over the artists relevant to Japan is 42 MB, and on a Postgres 18 limited to `db-f1-micro`'s 614 MiB and a quarter of a CPU the first load takes about 2 minutes, a later update that changes 0.5% of the rows about 22 s, and a search of 3 or more characters under 4 ms.

## What Changes

- **A local copy of the catalog.** A new backend job reads the latest MusicBrainz core dump (CC0 only; never the CC BY-NC-SA derived dump, edit history or Live Data Feed) and keeps a copy of every artist's MBID, name, disambiguation, country, life span and activity status, their aliases (with locale, type and primary flag), their merged (redirected) MBIDs, their official-homepage links and whether they have a Wikidata entry, in a new `musicbrainz` schema of the same Cloud SQL instance. It runs daily and does nothing when the latest dump is already applied with the configured markets, so the copy is at most about 4 days behind MusicBrainz. It works out which rows changed outside the database and writes only those, in one transaction, so readers always see one consistent dump.
- **Relevance to a market.** For each country in a configured list of markets (Japan only today), the job records which artists are relevant there: active in that country, credited on a release in that country with a knowledge-base entry, or (for Japan) named in Japanese with a knowledge-base entry. The countries an artist's releases came out in are read only to decide this and are not stored. A market is added by configuration alone, from the next daily run.
- **Name search from the copy.** Artist.Search matches the query against names and aliases, ignoring letter case, width and the difference between hiragana and katakana, and ranks exact matches, then prefix matches, then partial matches; within each, artists matched by their own name before those matched only by an alias, then artists relevant to a market, then artists with a knowledge-base entry. Partial matching covers the artists relevant to a market and every registered artist; any other artist is found by its full name or alias.
- **Namesakes, MBID lookup and official sites from the copy.** Artist.ListNamesakes, Artist.GetArtist (following merged MBIDs to their canonical MBID) and Artist.ListOfficialSiteRelations read the copy. The usecases that call them (Search, VerifyMBID, Create, CorrectMBID, Refresh, RefreshOfficialSite, the admin namesake list) are unchanged.
- **The MusicBrainz web client goes**, with its throttle, its retries and the unused place search; the backend no longer sends anything to musicbrainz.org at request time. The privacy policy stops listing MusicBrainz as a recipient of search words (ListenBrainz still receives artist MBIDs for similar artists).
- Out of scope, planned as their own changes: listing namesakes as separate search results with registration only on follow or concert (owner's decision of 2026-12-02), similar artists computed from ListenBrainz statistics and our own concert data, a Wikidata dump in place of the knowledge-base API, a country in the search request (needed only when a second market is enabled), and running the daily Refresh and RefreshOfficialSite over every artist at once now that they no longer meet a rate limit.

## Capabilities

### New Capabilities

- `components/entity/catalog-artist/get-published-dump`: the newest complete dump the catalog has published.
- `components/entity/catalog-artist/get-applied-dump`: the dump the copy was last brought in line with.
- `components/entity/catalog-artist/read-dump`: the artist data the copy keeps, read from one dump.
- `components/entity/catalog-artist/sync`: brings the copy and each artist's markets in line with one dump, all or nothing once the copy holds a dump (the first import is written in chunks).
- `components/usecase/catalog-artist/import`: the daily import: skip a dump already applied with the configured markets, refuse a dump that would shrink the copy, derive market relevance, sync, and report.

### Modified Capabilities

- `components/entity/catalog-artist` (Purpose, and a new requirement): the copy as the catalog's source, the new attributes (aliases, release countries, knowledge-base entry, official-homepage links), and what makes an artist relevant to a market.
- `components/entity/artist` (Purpose): the music catalog is now read from our copy of the MusicBrainz dump.
- `components/entity/artist/search`: matches come from the copy, ranked as above, always with an MBID; failures are those of our store.
- `components/entity/artist/list-namesakes`: the order of namesakes is defined (name before alias, then relevance and knowledge-base entry); failures are those of our store.
- `components/entity/artist/get-artist`: a merged MBID resolves to its canonical artist; failures are those of our store.
- `components/entity/artist/resolve-official-site-url`: ListOfficialSiteRelations reads the copy; failures are those of our store.

The usecases `components/usecase/artist/{search,verify-mbid,create,correct-mbid,refresh,refresh-official-site}` and `components/usecase/catalog-artist/list-by-artist` keep their requirements: they call the same entity operations, whose results keep their meaning. Artist.DescribeNamesakes (the knowledge base, Wikidata) is unchanged.

## Impact

- backend: new `cmd/job/musicbrainz-import` and its wiring; a reader of the published dump; a `musicbrainz` store adapter implementing `ArtistSearcher`, namesake, lookup and official-site ports; hand-written Atlas migrations creating the `musicbrainz` schema, `app.artist_markets` and `app.artist_search_terms`, the `pg_trgm` extension and the grants; deletion of `internal/infrastructure/music/musicbrainz`.
- cloud-provisioning: a `musicbrainz-import` CronJob (daily 03:00 JST) running as the existing `backend-app` service account and Cloud SQL IAM user, with 3 to 4 GiB of memory and no extra ephemeral storage (the dump is streamed); no change of database tier.
- frontend: the privacy policy's section 4 line and its last-updated date.
- Database: about 0.5 GB more on the 10 GB disk; PITR keeps about 0.3 GB of extra WAL per week.
- External: one download of about 8 GB from `data.metabrainz.org` per new dump (twice a week); no request-time traffic to MusicBrainz.
