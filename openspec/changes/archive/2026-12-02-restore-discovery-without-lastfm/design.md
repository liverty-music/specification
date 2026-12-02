## Context

See proposal.md (Why). Facts the approach rests on, checked on 2026-12-01 and 12-02:

- The backend's `entity.ArtistSearcher` (`Search`, `ListSimilar`, `ListTop`) is implemented only by the Last.fm client (`internal/infrastructure/music/lastfm`), wired in `internal/di/api_wiring.go`. `LASTFM_API_KEY` is a required setting (`pkg/config/config.go`, `validateWorkloadSettings`) and reaches the pods through cloud-provisioning (Pulumi `src/gcp`, the backend ExternalSecrets).
- The backend already has a MusicBrainz client (`internal/infrastructure/music/musicbrainz/client.go`) with artist search (`searchArtists`, used by `ListNamesakes`), a throttle and `doWithRetry`; it serves the namesake choice and MBID verification in prod today.
- ListenBrainz Labs `GET https://labs.api.listenbrainz.org/similar-artists/json?artist_mbids=<mbid>&algorithm=session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30` answered 200 with 85–100 artists, each with `artist_mbid`, `name` and an integer `score`, for 米津玄師, Vaundy, Official髭男dism, YOASOBI, Mrs. GREEN APPLE and Omoinotake, in about 1.3 s each. Labs publishes no terms, rate limit or stability promise. `api.listenbrainz.org` once answered with an HTML "Verifying your browser" page instead of JSON, and answered JSON a moment later.
- MusicBrainz answered 503 "The MusicBrainz web server is currently busy" twice out of five searches spaced 3 s apart; its documented limit is about 1 request per second per IP.
- ListenBrainz's sitewide top artists hold 3 Japanese artists in the top 200 (Ado 88th, 初音ミク, YOASOBI), so no listening chart serves a fan in Japan; the owner chose the artists with upcoming concerts in our own store instead.
- `venues.country_code` (generated `left(admin_area, 2)`) and the fan-visibility predicate `fanVisibleCondition` (`internal/infrastructure/database/rdb/event_conditions.go`) already exist; a cancelled concert is a first-party event in `CANCELLED` and is not fan-visible.
- The fan app sends ListTop a country *name* (`src/util/detect-country.ts`, e.g. "Japan"), and the privacy policy (`src/locales/*/translation.json`, privacy section 4) lists Last.fm with the search words, artist names, country name and genre sent to it, and does not list MusicBrainz.

## Goals / Non-Goals

**Goals:**
- Discovery's search, similar artists and initial bubbles work again in prod with no Last.fm call.
- The backend no longer holds or requires a Last.fm key.

**Non-Goals:**
- The MetaBrainz data dumps and a local mirror (a later change).
- A popularity order for name search, a new ranking signal (followers, listens) for the bubbles, or any proto field change (`ListTop.tag` stays, ignored; only the comments of `ArtistService` are rewritten).
- Renaming or removing the `listening_mbid` attribute; it keeps its stored values and keeps matching results under a replaced MBID.

## Decisions

### D1. The three operations move to three implementations

`entity.ArtistSearcher` is split by who answers:
- `Search` stays on an `ArtistSearcher` interface, now implemented by the MusicBrainz client.
- `ListSimilar` moves to a `SimilarArtistLister` interface, implemented by a new ListenBrainz Labs client (`internal/infrastructure/music/listenbrainz`).
- `ListTop` moves to `ArtistRepository` (rdb), since it reads our own store.

`NewArtistUseCase` takes the three dependencies instead of the Last.fm client. Alternative: one adapter that delegates to the three behind the old interface. Rejected: it hides that ListTop is a store read, and the usecase's tests would mock a fake catalog for a SQL query.

### D2. Search: MusicBrainz artist search, everything after it unchanged

`Search(query)` calls `GET /ws/2/artist?query=<query, Lucene-escaped>&limit=25&fmt=json` through the existing client (its throttle, User-Agent and `doWithRetry`), and returns MusicBrainz's order (relevance score) with each artist's `name` and `id` as MBID. 503 and 429 after retries become Unavailable, a timeout DeadlineExceeded, as today. `ArtistUseCase.Search` is unchanged: it still registers new matches Unverified, VerifyMBID runs on the announcement, and the 6-hour cache stays. The query is matched across names and aliases (no `artist:` field prefix), so 「よるしか」 style alias hits are kept.

### D3. ListSimilar: ListenBrainz Labs by the seed's mbid

`ListSimilar(artist, limit)` calls the Labs endpoint above with `artist.MBID` and the algorithm string as a package constant (the value verified above; a later change of the dataset's name is a one-line change, and making it configurable would add a knob nobody sets). It returns the first `limit` entries in Labs' order (score, highest first) with `artist_mbid` as MBID. A 200 whose body is not a JSON array (the browser-check page), a 429 or 5xx after one retry, or a timeout (10 s) is Unavailable; an empty array or a 404 is an empty result (the seed is unknown to Labs). It throttles itself to one request per second and sends the same identifying User-Agent as the MusicBrainz client. `ArtistUseCase.ListSimilar` keeps its registration, name matching and 6-hour cache; only the seed key changes from `ListeningMBID` (or the name) to `MBID`.

### D4. ListTop: one SQL query over upcoming fan-visible concerts

`ArtistRepository.ListTop(ctx, country, limit)`:

```sql
SELECT a.<artist columns>,
       count(*) FILTER (WHERE v.country_code = $1) AS here,
       count(*) AS anywhere
FROM concert_artists ca
JOIN events e ON e.id = ca.event_id
JOIN series s ON s.id = e.series_id
JOIN venues v ON v.id = e.venue_id
JOIN artists a ON a.id = ca.artist_id
WHERE <fanVisibleCondition>
  AND a.mbid_status = 'verified' AND NOT a.activity_ended
  AND e.local_event_date >= (now() AT TIME ZONE v.time_zone)::date
GROUP BY a.id
ORDER BY (count(*) FILTER (WHERE v.country_code = $1) > 0) DESC, here DESC, anywhere DESC, a.id
LIMIT $2
```

With no recognised country `$1` is NULL, so `here` is 0 for every artist and the order is by `anywhere`. The country name is the English name the fan app derives from the time zone, not an ISO short name (`South Korea`, not "Korea, Republic of"); a table maps exactly the names of the fan app's timezone table (i18n "Mapping table coverage") to ISO 3166-1 alpha-2 (`Japan` → `JP`, `United States` → `US`, `South Korea` → `KR`, ...), and any other name maps to none, as the spec's "Country not recognized" requires. The offered-to-fans condition is in the query, before `LIMIT`, so the limit counts only artists the fan can be shown. Upcoming uses each venue's own date, as the concert repository does. `ArtistUseCase.ListTop` calls it and returns its result, and keeps no cache (the spec removes the 6-hour reuse: the query is cheap and a newly found concert should show at once). Alternative: count followers to rank. Rejected for now: two users, so followers carry no signal yet.

### D5. Last.fm leaves in three steps

1. The backend release removes the client, the wiring and the `LASTFM_API_KEY` requirement (D1–D4 land together, so Discovery is restored by the same release).
2. After that release runs in prod, cloud-provisioning removes the key from the ExternalSecrets, the Pulumi config and Secret Manager. Done the other way round, the pods would fail their config check.
3. backend#953 (Last.fm's non-commercial terms) is closed with a link to the release, since Last.fm is no longer used.

### D6. Fan app

- The genre filter goes: the chips popover in `discovery-search-bar`, `genre-filter-controller.ts`, the Reset badge and its `discovery.genreActive` description, the `pageHelp.discovery.genreTip` key, and the tag argument of the `listTop` RPC client (it sends an empty tag). Reset and Clear stay in the trailing slot, as #1182 built them.
- The privacy policy's section 4 replaces the Last.fm line with one line for MusicBrainz and ListenBrainz (MetaBrainz Foundation): the server sends the search words, artist names and artist MBIDs, and no information identifying the user or their IP address. The country name and the genre are no longer sent to anyone. The policy's 最終更新日 (last updated) moves to the release date. Section 5 (sent from the browser) does not change: both are called from the server.
- `detect-country.ts`'s and `bubble-invariants.ts`'s comments that name Last.fm are reworded.

### D7. Purpose edits made directly in the main specs (this plan PR)

`components/entity/artist` (the `listening_mbid` row), `components/entity/artist/list-top`, `components/entity/artist/list-similar`, `components/usecase/artist/list-top`, `components/usecase/artist/list-similar` (its sequence diagram), `components/usecase/artist/search` and `stories/discover-artists` (its event model: ListTop no longer leads to `Artist_Created`).

## Risks / Trade-offs

- [MusicBrainz answers 503 "busy" often, and the 1 request per second limit is per IP: the API pods and the concert jobs probably leave through one Cloud NAT address (not verified)] → The client's retries and the 6-hour search cache stay; a failed search shows the existing retryable search-failure snack. The dump change removes the dependency.
- [Labs has no terms, rate limit or stability promise, and its host may serve a browser check] → A non-JSON answer is Unavailable, never parsed; the fan app already tops up the bubbles from ListTop when similar artists fail or run out ("Initial load tops up a sparse discovery field").
- [Few artists may have upcoming concerts in Japan, so the first bubbles could be fewer than 50] → The query tops up with artists from other countries, and counts only artists offered to fans before its limit, so it returns 50 whenever 50 offered artists have an upcoming concert anywhere; task 2.1 counts them in prod before the backend PR, and the number goes in the PR.
- [MusicBrainz search has no popularity order, so an obscure namesake may rank above the famous artist] → Accepted until the dump change; the namesake choice already covers ambiguous names.
- [The MusicBrainz web service asks commercial users to choose a paid plan, and Labs states no terms] → Owner's interim choice (2026-12-02), until the dump change; recorded here so it is not forgotten.
- [This change's Discovery and page-help deltas start from texts that `refine-fan-web-screens-and-venue-names` adds] → Archive that change first.

## Migration Plan

0. specification: a comment-only proto PR rewrites `ArtistService`'s comments (Last.fm, the ListTop data sources, `ListTopRequest.country` and `.tag`, ListSimilar's NOT_FOUND) and is released, so the contract backend and frontend read matches the behaviour; no generated code changes.
1. backend: one PR for D1–D5 step 1 and its tests; merge and release; check in prod that Search, ListSimilar and ListTop answer. The PR carries one comment-only migration: the column comments of `artists.mbid` and `artists.listening_mbid` still said that Last.fm's search, charts and similar artists return `listening_mbid` and that similar artists are looked up by it, so they are rewritten to the `components/entity/artist` attribute table (no column changes).
2. frontend: one PR for D6; merge and release (independent of 1, but released after it so the help and privacy text match the live backend).
3. cloud-provisioning: remove the Last.fm key (D5 step 2) once the backend release runs in prod.
4. Rollback: reverting the backend PR brings back a client that fails with 403, so there is nothing to roll back to; a fault is fixed forward.
