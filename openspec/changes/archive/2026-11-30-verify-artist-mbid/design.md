## Context

See proposal.md - Why. The current code:

- `ArtistUseCase.Search`, `ListTop` and `ListSimilar` (backend `internal/usecase/artist_uc.go`) take Last.fm results, drop entries without an MBID (`entity.FilterArtistsByMBID`), and `persistArtists` registers the rest (`ArtistRepository.Create`, which announces `ARTIST.created`). `ListTop` and `ListSimilar` leave out ended artists, also on a 6-hour cache hit (`withoutEndedNow`); `Search` does not, and its cache is returned as stored.
- The event consumer `refresh-artist` runs `ArtistUseCase.Refresh` on `ARTIST.created`: one MusicBrainz lookup, then `UpdateName` and `UpdateActivityEnded`. The daily CronJob `artist-refresh` runs `Refresh` for one thirtieth of the artists.
- The Last.fm client asks `artist.getsimilar` by MBID when one is stored (`lastfm/client.go:161`). On 2026-11-28, `artist.getsimilar` with sumika's right MBID (bc731e96) answered error 6 "The artist you supplied could not be found", while the namesake MBID Last.fm returns for sumika answered its similar artists; Ado and Penthouse answered with either MBID.
- Change correct-artist-mbid added `artists.other_mbids` (no row holds a value in production), `ArtistRepository.UpdateMBID` under the advisory lock it shares with `Create`, `ArtistUseCase.CorrectMBID` and the command `worker artist correct-mbid`.
- The MusicBrainz client throttles to 1 request per second per process (`musicbrainz/client.go`, `rateLimitInterval`); MusicBrainz limits each source IP to 1 request per second on average (https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting) and needs no API key. Last.fm needs an API key and publishes no numeric limit.
- Per-workload "ERROR Log" alert policies exist for Fan API, Event Consumer and Artist Refresh (cloud-provisioning `src/gcp/components/monitoring.ts`).

## Goals / Non-Goals

**Goals:**
- One identifier per meaning: the MBID Last.fm files an artist under, and the artist's own MusicBrainz MBID.
- Every artist a fan is offered was checked against MusicBrainz namesakes, and an artist that cannot be checked automatically reaches the owner through an alert and the admin console.
- No new MusicBrainz call that the existing flow did not already make, other than the namesake search and the official-site reads of namesakes.

**Non-Goals:**
- Re-verifying artists that are Verified or Ambiguous. An admin's choice is never overwritten automatically.
- Changing how concert search chooses artists.

## Decisions

### D1. `listening_mbid` beside `mbid`, replacing `other_mbids`

`artists.listening_mbid TEXT NOT NULL UNIQUE` holds the MBID Last.fm returns for the artist; `artists.mbid` stays the MusicBrainz MBID of the real artist. Both are equal until the MBID is corrected. Last.fm results are matched against either column (`ListByMBIDs`, `Create`), and `Artist.ListSimilar` asks Last.fm with `listening_mbid`. `other_mbids` is dropped.

`artists.mbid_candidates JSONB` (NULL unless the artist is Ambiguous) holds the CatalogArtists VerifyMBID compared when it marked the artist Ambiguous (D6). It is written in the same `UPDATE` that sets the status and cleared by `UpdateMBID`, so it cannot disagree with `mbid_status`. A separate table was rejected: the candidates are read only as one list per artist, are replaced as a whole and need no query of their own.

The spec calls Last.fm "the listening service" and the attribute `listening_mbid`, because vendor names stay out of specs and proto (`rpc-design` skill, "Identifiers"); the column and Go field follow the spec (`ListeningMBID`).

Alternative rejected: keep `other_mbids` and let `ListSimilar` ask with an other MBID when one exists. It mixes "MBIDs the artist was corrected from" with "the key Last.fm uses", and a second correction would leave the choice of key undefined. History of earlier MBIDs has no reader: a search matches by the Last.fm MBID, which never changes.

Uniqueness: an MBID is the `mbid` or `listening_mbid` of at most one artist (one artist may hold the same value in both). `Create` and `UpdateMBID` check it under the advisory lock correct-artist-mbid introduced (`pg_advisory_xact_lock` on one constant key, taken first in both transactions), so a registration of a Last.fm MBID cannot interleave with a correction that frees or takes it. The two unique indexes back the check.

### D2. `mbid_status` and who sets it

`artists.mbid_status TEXT NOT NULL CHECK (mbid_status IN ('unverified','verified','ambiguous'))`, default `unverified`.

| writer | from | to |
|---|---|---|
| `Artist.Create` | (new) | the status it is given; `ListTop`, `ListSimilar` and `Search` give Unverified, `ArtistUseCase.Create` gives Verified (its caller names the MBID; only the admin boundary offers it, D8) |
| `ArtistUseCase.VerifyMBID` via `UpdateMBID` (with the catalog's name and activity status, in the same write) | Unverified | Verified |
| `ArtistUseCase.VerifyMBID` via `MarkMBIDAmbiguous` (with the candidates it compared, D6) | Unverified | Ambiguous |
| `ArtistUseCase.CorrectMBID` via `UpdateMBID` | any | Verified |

`VerifyMBID` reads the artist first (`Artist.Get`) and does nothing unless it is Unverified, so the consumer skips an artist an admin registered Verified with `ArtistUseCase.Create`, and a daily run never touches an admin's choice. Two runs on the same Unverified artist (the consumer and the daily job) compute the same result; the second write repeats the first.

Alternative rejected: carry the status on the `ARTIST.created` payload and skip there. The consumer would still need a read for the daily path, and the payload is the fan-facing `entity.v1.Artist`, which has no reason to show the status.

### D3. The verification decision

For an artist with name N and MBID M (both from Last.fm):

1. `Artist.ListNamesakes(N)`: MusicBrainz `GET /ws/2/artist?query=artist:"N"`, keeping results whose name equals N ignoring case. Each candidate carries MBID, name, country, life span and disambiguation (`entity.CatalogArtist`).
2. Candidates other than M = 0 → Verified with M's canonical form (M itself unless the catalog merged it). (M not among the results is treated the same: the search index lags, and M is what Last.fm vouches for.)
   When the catalog does not know M either (`GetArtist` NotFound), the MBID is ambiguous: an Unverified artist always comes from the listening service, and an MBID MusicBrainz does not know needs a person. Test artists registered after this change never reach this: `ArtistUseCase.Create` registers them Verified (D8); the existing ones are Verified by id in the migration (Migration Plan step 2).
   The artist's own MBID M is first read with `Artist.GetArtist` and compared in the canonical form it returns, M and its canonical form counting as one candidate (NotFound: M is its own canonical form): MusicBrainz answers a merged MBID with the surviving artist, and its name search lists only the survivor, so without this the survivor would count as a namesake of M, both would show the same homepage, and the artist would be judged Ambiguous (found in the backend review). The read is the one step 3 needs anyway when M is chosen.
3. Otherwise, read each candidate's official homepage (`Artist.ListOfficialSiteRelations` + `Artist.SelectOfficialSite`, M's canonical form included, M itself not read again). Exactly one candidate has one → `UpdateMBID` to it (it may be M) and Verified. Zero or more than one → `MarkMBIDAmbiguous`, and log at ERROR `artist MBID is ambiguous` with the artist id, name and candidate MBIDs.

Then, for a Verified result, read the catalog's name and activity status of the final MBID (`Artist.GetArtist`) and store MBID, name, `activity_ended` and Verified with one `UpdateMBID` (one `UPDATE`, inside the advisory-lock transaction of D1); for a corrected artist the same statement clears images, official site and check time (correct-artist-mbid D3). Every catalog read happens before the write, so a failed read leaves the artist Unverified and the retry or the daily run decides again. Writing the status first and the name afterwards was rejected: a failure between them leaves a Verified artist with the listening service's name, and the retry skips it because it is no longer Unverified. 

The official-homepage rule picked the intended artist in all 7 known wrong cases of the correct-artist-mbid audit; the rule was derived from the same 7 cases, so it is kept narrow (exactly one candidate) and every other case goes to a person.

Calls per artist: 2 MusicBrainz requests with no namesake (search, lookup), plus 1 per candidate with namesakes. An Ambiguous result keeps what these reads returned (D6): the candidates are read once, here, where waiting at 1 request per second is harmless. The MusicBrainz client's existing throttle and retry apply; a failure other than "not found" fails `VerifyMBID` and leaves the artist Unverified.

### D4. Where VerifyMBID runs

- Event consumer `refresh-artist` on `ARTIST.created` runs `VerifyMBID` instead of `Refresh` (up to 3 retries, then the poison queue, as today). Ambiguous returns success: the ERROR log fires the Event Consumer ERROR Log alert, and a retry would decide the same.
- The CronJob `artist-refresh` first runs its slot of `Refresh` for the slot's Verified artists only (an Unverified or Ambiguous artist keeps its name until its MBID is checked or corrected), then `VerifyMBID` for every Unverified artist (`Artist.ListByMBIDStatus`), oldest first, each part stopping after 3 consecutive failures. Verifying first was released in v1.162.0 and reversed: a backlog takes hours at 1 request per second, and on 2026-11-29 Autopilot evicted the Pod in a node scale-down after 60 minutes (prod CronJobs run on Spot through the default compute class, where `safe-to-evict` does not apply), so the run failed before its slot. A run asked to stop while verifying ends without an error; the rest waits for the next day. It catches artists whose announcement exhausted its retries and, once after the migration, all existing artists. Its ERROR Log alert covers Ambiguous results there.
- `ArtistUseCase.Search` does not decide: like `ListTop` and `ListSimilar` it registers a new match Unverified, and the consumer verifies it from its announcement. Deciding in `Search` before answering (2 or more MusicBrainz requests per new match at 1 per second) was released in v1.162.0 and removed: the fan app cancels a request after 10 seconds (`DEFAULT_RPC_TIMEOUT_MS`), `Create` then ran on the canceled request, nothing was registered or cached, and every repeat failed the same way (31 of 49 prod searches between 21:00 and 24:00 JST on 2026-11-28). The cost, accepted by the owner: a first search of a new name does not return it; a search after its announcement is handled does.

A decision that corrects M to an MBID another registered artist R already holds makes the new artist Ambiguous (`UpdateMBID` fails with AlreadyExists): it is a duplicate of R that the listening service files under M. `CorrectMBID` cannot fix it (it answers AlreadyExists too), and searches that return M keep finding the hidden duplicate instead of R. This affected ListTop and ListSimilar from the start and now Search as well; how to resolve such a duplicate (remove it, or merge it into R) is an open decision for the owner, raised from the backend review of this rework.

### D5. Read-time filter

`Search`, `ListTop` and `ListSimilar` return only artists with `mbid_status = verified` and `activity_ended = false`. The status comes with the rows `ListByMBIDs` returns, and a reused cached result is re-read with one `ListByMBIDs` call (the existing `withoutEndedNow` path, extended; `Search` gains it). The fan RPC and the frontend change nothing.

### D6. Admin console: Artist MBIDs screen

New admin RPCs on `rpc.admin.artist.v1.ArtistService`:

| RPC | request | response | usecase |
|---|---|---|---|
| `ListByMbidStatus` | `mbid_status` (required, `ArtistMbidStatus`) | `artists` (`entity.v1.Artist`) | `ArtistUseCase.ListByMBIDStatus` |
| `CatalogArtistService.ListByArtist` (new service `rpc.admin.catalog_artist.v1`) | `artist_id` | `catalog_artists` (`entity.v1.CatalogArtist`) | `CatalogArtistUseCase.ListByArtist` |
| `CorrectMbid` | `artist_id`, `mbid` | `artist` | `ArtistUseCase.CorrectMBID` |

The screen (`admin/artist-mbids/`, nav entry "Artist MBIDs") reads every value from these responses: the artist's name and MBID from `ListByMbidStatus.artists[].name/mbid`; each candidate's MBID, name, country, life span, disambiguation and official homepage from `CatalogArtistService.ListByArtist.catalog_artists[]`. It links each candidate's MBID to its MusicBrainz page so the admin can check details the list does not show, and offers an `MBID` field for an MBID the name search does not find (another spelling, or no namesake listed); `CorrectMbid` refuses an MBID the catalog does not know with NotFound. Candidates are recorded by `VerifyMBID`, not read when an artist is opened. The first design read them live (D3 steps 1 and 3 per call) and failed in production on the first real artist: Ado's 6 candidates took 9,575 ms at the catalog's 1 request per second, the admin console cancels a request after 10 seconds (`DEFAULT_RPC_TIMEOUT_MS`), and a name like TWICE (31 candidates) needs more than the gateway's default 30 seconds (the admin API has no backend policy). Reading N official homepages in a request an admin waits for cannot fit, so the job that already reads them keeps them, as for `Search` (D4), where the same mistake was made and removed. A recorded list is a snapshot of the decision: it shows what `VerifyMBID` compared, which is what the admin needs to choose, and an MBID it does not list is entered in the `MBID` field. Splitting the official-homepage read into one RPC per candidate was rejected: it still makes N catalog reads each time a screen opens, adds an RPC and a proto release, and leaves TWICE at more than 30 seconds of loading.

`CatalogArtistUseCase.ListByArtist` returns the `mbid_candidates` that `VerifyMBID` recorded when it marked the artist Ambiguous, and reads nothing from the catalog. It lives on a CatalogArtist service and usecase because it returns CatalogArtists, not Artists (`rpc-design` skill: a read of another resource goes to that resource's service); `ListBy<Key>` because `artist_id` is a required field that selects the set.

### D7. Removals and documentation

- `worker artist correct-mbid` (backend `cmd/worker`) and its DI and tests are removed; cloud-provisioning `docs/runbooks/correct-artist-mbid.md` is removed and its links updated.
- The Last.fm client doc comment (`lastfm/client.go`, "Usage Guidelines") is rewritten from https://www.last.fm/api/tos and https://www.last.fm/api/intro (read 2026-11-28): 3.1 non-commercial use only (liverty-music/backend#953); 2.3 storage under the law of the country of residence, 4.3 caching per the HTTP headers (the comment's "permanent storage is prohibited" is not in the current terms); 4.4 limits set at Last.fm's discretion with no published number, and the intro page's warning against "continuously making several calls per second". The throttle stays at 200 ms (5 requests per second), the value chosen when the client was written; the comment says so.

### D8. Create moves from the fan API to the admin API

Today the fan server mounts `rpc.artist.v1.ArtistService` with `Create` and checks only that the caller is signed in (backend `internal/di/api_wiring.go:653`), so any signed-in fan can register an artist with any name and MBID. The fan app never calls it (frontend `src/adapter/rpc/client/artist-client.ts` has no `create`); the only caller is the admin console's `Create test artist` (`admin/organizers/organizers-route.ts:494`), which reaches the same handler through the admin server's admin-role gate (`api_wiring.go:774`).

`Create` is removed from `rpc.artist.v1.ArtistService` and added to `rpc.admin.artist.v1.ArtistService` (breaking proto change, labelled `buf skip breaking`; no fan client uses it). The admin console's artist client calls the admin `Create`. With only the admin boundary offering it, `ArtistUseCase.Create` registers the artist Verified with the activity status its `GetArtist` lookup returned, and VerifyMBID skips it.

Alternative rejected: keep `Create` on the fan service and return PermissionDenied for callers without the admin role. A fan API with an admin-only method mixes audiences, which the per-audience packages (`rpc-design` skill, "Packages name the caller") and servers exist to keep apart, and it leaves an unused method exposed to every fan.

## Risks / Trade-offs

- [Every existing artist except the test artists (Migration Plan step 2) starts Unverified, so discovery is nearly empty until the daily job has verified them] → about 5,500 artists at 2 or more MusicBrainz requests each take 3 to 4 hours of uninterrupted running, but prod CronJob Pods run on Spot (default compute class) and Autopilot may evict one at any time (one was evicted after 60 minutes on 2026-11-29). A stopped run ends without an error and the next run continues from the artists still Unverified, so clearing the backlog takes several runs, started by hand (`kubectl create job --from=cronjob/artist-refresh-app`) or daily. The product has no users yet (owner and one tester), so this is accepted instead of marking existing rows Verified unchecked.
- [A first search of a new name returns nothing new: its matches are Unverified until the consumer verifies them, a few seconds per match at MusicBrainz's 1 request per second, longer while the daily job shares the egress IP] → accepted by the owner (D4); Search makes no MusicBrainz request, so it answers within the fan app's 10-second deadline. Task 8.2 measures it on prod.
- [The Fan API, the event consumer and the daily job share one egress IP and each throttles only itself] → MusicBrainz answers 503 above the limit; the client retries with backoff, and a failed verification leaves the artist Unverified for the next run.
- [An image sync started by `ARTIST.created` resolves images for the MBID in the announcement, and VerifyMBID may replace that MBID before the sync stores them] → `Artist.UpdateFanart` stores images only while the artist still has the MBID they were resolved for; a corrected artist keeps no `fanart_sync_time`, so the daily image run checks it under its new MBID.
- [An Ambiguous artist's candidates are those of the day `VerifyMBID` compared them: a namesake added to the catalog later is not listed] → accepted: the admin chooses among what the decision was based on, and the `MBID` field covers an MBID found in MusicBrainz directly.
- [Resetting the existing Ambiguous artists to Unverified (Migration Plan step 4b) makes the daily job log an ERROR for each one again (549 in prod on 2026-11-30), and each log fires the Artist Refresh ERROR Log alert] → the alert policy is disabled before the reset and until no artist is Unverified, and enabled again then; the logs are still written. The run was stopped on 2026-11-30 and re-enabling the policy moved with it ("Moved to choose-namesake-at-follow"). A prod `pulumi up` in between would enable it again (it sets the policy's `enabled`), so none is run while it is off. The reset is a second migration after the rollout, not part of the one that adds the column, so the old image cannot mark an artist Ambiguous without candidates in between.
- [The official-homepage rule picks a wrong namesake] → only when exactly one candidate has a homepage; the admin can correct on the screen, and the corrected MBID is kept by every later run.
- [An Ambiguous artist an Organizer represents cannot be found by admin Search] → the admin resolves it on the Artist MBIDs screen first.
- [Between the backend release (task 6.1) and the admin console release (task 7.2), `Create test artist` fails: the backend no longer serves the fan `Create` the console still calls] → accepted: the frontend tasks follow the backend release directly, the gap is hours, and only the test-artist form is affected (no users yet). Keeping both `Create` methods for a second proto release was rejected as an extra release for that window.

## Migration Plan

1. Proto release (CatalogArtist, ArtistMbidStatus, admin RPCs), BSR generation.
2. Backend migration: add `listening_mbid` (backfill from `mbid`), `mbid_status` (default `unverified`), unique index on `listening_mbid`; set `mbid_status = 'verified'` for the existing test artists only, matched by id. Test artists carry no marker (an admin-chosen name and a random MBID), so the candidates are the artists whose MBID MusicBrainz does not know, listed read-only from prod when the migration is written (task 2.1), and only the rows the owner confirms as test artists (by name and the Organizers' rosters) are listed in the migration, whether or not an Organizer still represents them. A candidate the owner does not confirm is a real artist with a dead MBID: it stays Unverified, and the job either corrects it to its one namesake with an official site, or marks it Ambiguous and logs an error; on the Artist MBIDs screen the owner then chooses a namesake or enters the right MBID found in MusicBrainz (D6), which covers an artist with no namesake listed. Their generated MBIDs would otherwise turn Ambiguous, and `CorrectMBID` cannot fix them because it refuses an MBID the catalog does not know. Every other artist, represented or not, stays Unverified and is checked by the daily job; set Penthouse's `listening_mbid` to `c94eaf81-baae-465d-8197-9951c2ef52cd`, the MBID Last.fm's `artist.search` returned for "Penthouse" on 2026-11-28 (MusicBrainz: the UK indie rock band, 1995-10 to 2002-11), after checking read-only that no row holds it as `mbid`; drop `other_mbids`. The migration matches Penthouse's row by its current `mbid`, read from prod when the migration is written. Merge applies it to prod (AtlasMigration).
2b. Backend migration for the recorded candidates, in the same PR as the code that writes them: add `artists.mbid_candidates JSONB` (with its `COMMENT ON COLUMN`) and nothing else. It must not reset anything, because the `refresh-artist` consumer on the old image keeps running `VerifyMBID` until the rollout and would mark an artist Ambiguous with no candidates, which the new `VerifyMBID` never decides again.
3. Release the backend (task 6.1).
4. Release the admin console right after it (tasks 7.1, 7.2): the test-artist form calls the admin `Create`, and the Artist MBIDs screen is live.
4b. Reset the Ambiguous artists once the new backend is live. First check that no `artist-refresh` Job on the old image is still running and that the CronJob's image pin is the new release: a Job started at 05:00 Japan time keeps its image after the rollout and runs for hours, and it would mark the reset artists Ambiguous again with no candidates. Then, immediately before merging the reset migration, disable the Artist Refresh ERROR Log alert policy (`gcloud monitoring policies update <policy> --no-enabled`; it must be off before the reset applies, because the scheduled 05:00 Japan time run may re-decide the reset artists at any time after it, and it stays off until no artist is Unverified, so it cannot expire between runs). A Cloud Monitoring snooze was rejected: its documentation (Snooze alerting policies, read 2026-11-30) does not say that it applies to log-based policies, which this one is, and a disabled policy opens no incident. Then merge a second backend migration that sets every Ambiguous artist back to Unverified, so the daily job decides again and records the candidates the screen shows. Ambiguous and Unverified artists are both hidden from fans, so nothing a fan sees changes; the reset does not touch an artist an admin corrected (Verified). The new consumer records candidates for every artist it marks Ambiguous, so none is missed after this point. A disabled policy raises no alerts; the ERROR logs are still written.
5. Start the daily job by hand, and again after each run that ends (finished or evicted) while artists are still Unverified, until the Unverified count reaches 0; read each run's log for stops, and read the Ambiguous artists (task 8.1). Enable the alert policy again when the count reaches 0 (moved with task 11.7 on 2026-11-30: "Moved to choose-namesake-at-follow").
5b. Check read-only that every Ambiguous artist has recorded candidates (`mbid_candidates` not NULL).
6. The owner resolves the Ambiguous artists on the screen, including the six of liverty-music/backend#920 if the rule did not (task 8.4).
7. cloud-provisioning: remove the runbook (task 9.1).

Rollback: the migration is not reversible for `other_mbids` (empty in production). Rolling the backend back to v1.160.0 needs the column back; restore it with an empty default.

## Moved to choose-namesake-at-follow

On 2026-11-30 the re-decision run of task 11.7 was stopped after 57 artists, every one Ambiguous again: the official-homepage rule of D3 decided none of the names it was meant for. Of the 57, 30 had no candidate with an official homepage (aespa's only links are social networks) and 21 had several (TWICE: a Peruvian gospel group has one too). The owner chose a different approach, planned as the change `choose-namesake-at-follow`: a fan chooses among the namesakes when following, and only namesakes Wikidata knows are offered. These items move there:

- Task 8.4 (the owner chooses an MBID for each Ambiguous artist): replaced by the fan's choice.
- Task 11.7 (re-deciding the reset artists, then enabling the Artist Refresh ERROR Log alert policy again): the new change decides them with its own rule and owns enabling the policy again. Task 8.1 was finished on 2026-11-29 (no artist Unverified); the Unverified artists of 2026-11-30 come from task 11.6's reset and belong to task 11.7. State left in production on 2026-11-30: 57 artists Ambiguous with recorded candidates, 493 Unverified (both hidden from fans), and the alert policy disabled. Until the new change ships, the daily run keeps deciding Unverified artists with the rule above; its ERROR logs raise no alert.
- The open decision of D4: how to resolve an artist that is a duplicate of another under a namesake's MBID (remove it, or merge it into the other). A fan's choice of namesake at follow time changes how such duplicates arise, so the new change decides it.
- The production checks of the `stories/discover-artists` scenarios "Artist whose MBID is ambiguous" and "Admin resolves an ambiguous artist", whose behavior the new change replaces, and "Group dissolves after it was registered", which needs a group the catalog marks as ended up to 30 days after registration. All three are covered by the backend story test.

## Production checks

Task 10.1, on 2026-11-30, through the fan API without signing in and read-only database checks:

- "Newly discovered artist": the first Search for "SPECIAL OTHERS" returned nothing; about two minutes later Search returned it, Verified and with images.
- "Already registered artist" and "Artist first found in a chart": ListTop for the tag "city pop" returned 9 artists, then 16 two minutes later; the 7 added (杏里, 間宮貴子, 菊池桃子, Piper, Ginger Root, Hiroshi Sato, Bread & Butter) were registered by the first call and verified in between, and the 9 were returned both times. That no announcement was made for the 9 was not checked here; the backend tests cover it.
- "Dissolved group in the chart": 大橋純子, registered by the same first ListTop call, is Verified with activity_ended true and was not in the second chart.
- "Ended artist found for the first time": the first Search for "BOØWY" registered it; it is Verified with activity_ended true and neither search returned it.
- "Name search for a dissolved group": JUDY AND MARY, NUMBER GIRL and SUPERCAR (Verified, activity_ended true) were not returned by Search.

Task 7.2, on 2026-11-30, with Playwright driving the deployed admin console (frontend v1.179.5, backend v1.169.0) after an admin signed in: the Artist MBIDs screen listed 58 Ambiguous artists; selecting Ado showed its 6 recorded namesakes in 968 ms (before backend v1.169.0 the read timed out at 10 seconds), with exactly one labelled `Current` (its MBID ca195d97, the UK techno artist) and the Japanese vocalist's official site; `Choose` opened the confirmation with focus on `Cancel`, Escape closed it, and no CorrectMbid request was sent.
