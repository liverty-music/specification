## Context

See proposal.md for the reason. What the approach builds on:

- **Copy of the music catalog.** Schema `musicbrainz` holds every MusicBrainz artist with its name, `activity_ended` and merged MBIDs, refreshed by the job `musicbrainz-import` (change `mirror-musicbrainz-catalog`). This change copies the shape of that job.
- **Database roles.** Each process has its own database user and role; a migration creates the role, then Pulumi assigns it (change `grant-each-process-only-what-it-uses`).
- **Dump site.** `https://data.metabrainz.org/pub/musicbrainz/listenbrainz/fullexport/` has one directory for each dump. The documentation says full dumps are made twice a month; on 2026-12-28 the site listed those of 2026-11-15 and 2026-12-15 only.

Measured on 2026-12-28 with the dump of 2026-12-15:

| what | value |
|---|---|
| statistics archive, and the part up to the end of `artists_all_time.jsonl`, its first large file | 19.8 GB, 0.73 GB |
| reading that part from a PC in Japan | 11 minutes, 1 request |
| listeners, artists in it (at most 1,000 artists for each listener) | 101,313 and 702,983 |
| pairs of listener and artist after the rule of Artist.RankSimilar | 11.6 million, from 82,178 listeners |
| artists with at least 5 listeners, which get a list | 132,234 |
| mean length of a list, cut at 100 | 83 |
| of the first 50 similar artists of an offered artist: not registered yet, registered but ended | 41%, 6% |

What the dump of 2026-12-15 also showed, and the reader handles:

- A listener's statistics can name one MBID twice (two names of one artist): 12 of the first 833 listeners. The plays are added up, so one person counts once for an artist.
- About 1 in 9 entries has no MBID and is left out.

The job of release 1 run locally on the same dump (task 1.6):

| what | value |
|---|---|
| listeners read, artists in them, lists | 101,313, 702,561, 132,235 |
| mean and longest length of a list, empty lists | 83.48, 100, 56 |
| table size | 204 MB |
| run time and peak memory | 33 min 42 s, 1.13 GiB RSS |
| a second run | 2 s, read no dump, 60 MB RSS |

The run was slower than the 11 minutes above because the dump site sent about 0.4 MB/s at the time (also measured with `curl`); the job used 4 min of CPU.

## Goals / Non-Goals

**Goals:** a fan's request reaches only our own database; the lists follow each new dump without anyone's work; the lists are the ones the owner saw and chose.

**Non-Goals:** lists for one fan, made from everything they follow (each artist keeps its own list); keeping one famous name from appearing in several lists; similar artists for artists with fewer than 5 listeners (Discovery fills the field with ListTop, as today).

## Decisions

### 1. The relation is stored as one row for each artist

`app.artist_similar_mbids (mbid UUID PRIMARY KEY, similar_mbids UUID[] NOT NULL)`, the array in order, and `app.listening_dump_state (singleton, dump_id, listener_count)`, at most one row.

Similar artists are Artists, so no entity is added: the entity diagram gets `Artist }o--o{ Artist : "is similar to"`. The rows are keyed by MBID, like `app.artist_markets`, because 41% of the similar artists are not registered when a list is made.

One array instead of a join table with a position: a list is always read and replaced whole, and 132,234 rows of about 1.4 KB (180 MB) take the place of 11 million rows. MBIDs are `UUID` here and `TEXT` in the older tables; as text the arrays would be more than twice as large.

### 2. The job reads only the head of the statistics archive

The archive (`listenbrainz-statistics-dump-<id>.tar.zst`) is streamed through zstd (`github.com/klauspost/compress`, already an indirect dependency) and tar until `artists_all_time.jsonl` ends, then the request is cancelled and its body closed, which ends the download. Nothing is written to disk. A download that sends nothing for 2 minutes, or a directory listing that takes 30 seconds, fails the run with Unavailable; it is not resumed, the next day's run starts again. A dump is complete when the archive's `.sha256` file is listed.

- *The published checksum cannot be verified*, because it covers the whole archive. Instead the job requires the full length the tar header announces, every line to parse, and at least 95% of the previous dump's listeners.
- *Alternatives.* The dump of single plays (118.7 GB) would allow counting plays of one session, as Labs does, for 160 times the download. Asking Labs for all artists in advance keeps the dependency and its empty lists.

A dump holds listeners' numeric ids. They stay in the job's memory while it runs; no table or log gets them.

### 3. The score is a cosine with a constant for small counts

`shared / (sqrt(listeners A × listeners B) + 20)`, as Artist.RankSimilar states. The square root is the owner's strength 0.5; the 20 keeps two artists with a handful of common listeners from scoring high.

Ten methods were compared on 5,000 held-out listeners, for Japanese artists: how many of the 10 listed artists a listener really plays, and how famous the listed artists are (mean share of all listeners).

| method | hits | fame of the listed artists |
|---|---|---|
| most shared listeners | 34.9% | 13.6% |
| this score, strength 0.2 | 28.0% | 6.8% |
| this score, strength 0.35 | 22.6% | 3.4% |
| Labs today | 22.4% | 4.6% |
| log-likelihood ratio | 22.0% | 3.0% |
| **this score, strength 0.5** | **19.6%** | **2.5%** |
| EASE | 19.3% | 2.3% |

Hits follow fame far more than the method, so the simplest one with the wanted balance wins. Swing and iALS were not measured. The numbers (5 plays, 300 artists, 3 shared, 20, 100) are constants in the code, because they are product rules a spec states. A change of one takes effect with the next dump.

`RankSimilar` is a pure function in `internal/entity`. It goes through each artist's listeners and adds up their artists; the full computation took about 30 seconds for all lists in the prototype (sparse matrices).

### 4. The lists are replaced in one transaction

`ReplaceSimilar` takes a transaction-level advisory lock, checks that the applied dump is not newer, deletes the lists, copies the new ones in and stores the state. Every writer takes the lock, so two runs cannot interleave, also before `app.listening_dump_state` has its row; readers take no lock. `TRUNCATE` would be faster but blocks every reader until the commit. Nearly every list changes with each dump, so comparing rows first would save nothing.

*Not `LOCK TABLE app.listening_dump_state`:* `SHARE ROW EXCLUSIVE` needs `UPDATE` or `DELETE` on the whole table, more than the job's writes need, and the database privilege test cannot plan the statement.

### 5. ListSimilar joins the lists with the copy of the catalog

One statement finds the list by the artist's mbid, or by the MBID that one was merged into when it has none, unnests the array, follows `musicbrainz.artist_redirects`, joins `musicbrainz.artists` for the name, drops the ended ones and cuts to the limit. The job therefore needs nothing from the catalog, and an artist that ends is gone from similar artists as soon as the catalog copy says so. The 100 stored artists leave more than the 50 that ArtistUseCase.ListSimilar asks for after the ended ones are dropped.

The usecase keeps registering unknown artists as Unverified. It loses the 6-hour cache (Search keeps it), the matching by name, `Artist.ListByKnownNames` and the index `idx_artists_known_names`, which only that query uses.

When no dump was ever applied, ListSimilar fails with Unavailable instead of returning nothing: an environment where the job never ran must not look healthy. So the job runs in production before the release that switches the read.

### 6. The job has its own identity and schedule

`listenbrainz-import` gets its own image, service account, database user and role `listenbrainz_import`, like the other jobs. It runs at 17:00 UTC (02:00 in Japan), an hour before `musicbrainz-import`, so the one database connection of a run of the usual length overlaps only with `sales-reminders`. A failed run logs an error, which pages an admin through the existing alert for jobs, and the next day's run tries again. The download site's speed varies, so the CronJob's `activeDeadlineSeconds` is 10800, about five times the slowest run measured, because a run that reaches the deadline ends without an alert. Its memory request is the measured peak plus 25% (1442Mi), with `GOMEMLIMIT=1300MiB`.

### 7. How it ships

- **Preview: no.** No screen changes, tests cover the logic, and a wrong list costs a fan nothing. The release goes straight to production.
- **Approval before archive: no.** The owner chose the method and saw the lists before this plan. No stored data is rewritten.

## Risks / Trade-offs

- **The dump changes its form or order** → the job fails with FailedPrecondition and an alert, and the lists stay as they are.
- **Fewer hits than Labs (19.6% against 22.4%)** → the owner's choice, in exchange for fewer repeated famous names.
- **On the first view of a seed about half of the 50 are not offered yet** → they are registered by that call and appear on the next one once verified. A tap that asks for 30 gets about 26 the first time. Labs has the same effect today.
- **An artist new to ListenBrainz waits for the next dump** → Discovery shows the artists of ListTop meanwhile.
- **The database is small (db-f1-micro)** → about 200 MB is written for each dump, and the table takes up to twice that until vacuum. The disk has 10 GB. The first production run (2026-12-28) took 12 min 24 s with a job memory peak of 756 MiB (sampled every 30 s); the table takes 204 MB; database CPU reached 27% and memory 34% during and right after the write, and both were back in their usual range 5 minutes later.

## Migration Plan

1. backend release 1: tables, role, job. `ListSimilar` still asks Labs.
2. cloud-provisioning: identity, alert and CronJob in one pull request, because a test requires a manifest for each workload an alert names; then the owner's `pulumi up`, before the job's first run at 17:00 UTC or by hand. Check the lists.
3. backend release 2: `ListSimilar` reads the lists; Labs client, cache use, name matching and index removed.
4. frontend release: the privacy policy.

Rollback of step 3: pin the previous backend release, which asks Labs again. The dropped index only makes its name lookup slower.

## Production results of release 2 (v1.204.0, 2026-12-28)

- **ListSimilar**, as a guest with limit 30, for 5 offered artists and `tuki.`: every call returned 30 artists. The `fan-api` access log shows 170 to 679 ms for the first calls, which register the new artists, 50 to 250 ms for calls 90 seconds later, and 74 to 230 ms for 5 calls sent at once. The later calls returned artists the first ones had registered, once verified (10 more for 玉置浩二).
- **The statement** of decision 5 took 457 ms with a cold cache and 3 ms warm for one list of 100.
- **Discovery** at 390x844, as a new guest: a tap asks ListSimilar for 30 and shows them; after 5 follows and a reload it asks 5 times for 10 each.

Two problems found, both older than this change and not fixed by it:

- **A registered artist does not follow a later merge of its MBID in the catalog.** A similar list or a name search then holds the surviving MBID, `selectArtistsByMBIDsQuery` does not find the artist, and it is registered a second time. 1 of 7,044 registered artists has a merged MBID; none is registered twice.
- **The fan app shows only ListTop to a guest who has finished onboarding and opens Discovery anew**, although they follow artists. `runDiscoveryPrefetch` (frontend `discovery-prefetch-task.ts`, since d4b57584) restores the guest's follows only while onboarding, so it loads the field with none, and the route keeps that field. This breaks "User has followed artists (Step 1-b)" of the discovery route.

## Production results of release 4 (frontend v1.214.1, 2026-12-29 JST)

The Privacy Policy on `liverty-music.app`, opened as a guest in ja and en, names no ListenBrainz and shows the revision date 2026-12-29. Its recipients are PostHog, Resend, Stripe and Google (push notifications and concert search): none is left for artist metadata, so the change also drops `artist-metadata` from the requirement of `components/infrastructure/fan/web/global/legal-document` (task 4.2).

## Found by the verification

- The second problem under "Production results of release 2" breaks this change's scenarios for a guest who has finished onboarding, so it is part of the change (task 4.3). A session of its own fixes it.
- The first one is also reachable through ListSimilar now: decision 5 maps a stored MBID to the one the catalog merged it into, so an artist registered under the earlier MBID is registered again when a list names it. How a registered artist follows a merge is the change `follow-merged-mbids`.
- A run that is killed for its memory logs no error and raises no alert, as a run that reaches `activeDeadlineSeconds` does (decision 6). This holds for every job, not only this one.

## Production result of task 4.3 (frontend v1.214.3, 2026-12-29 JST)

As a guest past onboarding who follows 5 artists and reloads Discovery: ListSimilar was called 0 times before the release (v1.214.2) and 5 times after it, each with HTTP 200, and no followed artist was on the field (frontend#1418). The follows were written into the browser's storage, not tapped. Both places that restored guest follows only during onboarding, the start-up prefetch and the Discovery route, are gone: the follows are restored at start-up on every screen.
