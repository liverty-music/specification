## Context

- Change verify-artist-mbid (archived 2026-11-30) introduced `listening_mbid`, `mbid_status`, `mbid_candidates`, ArtistUseCase.VerifyMBID, the admin Artist MBIDs screen and CatalogArtistUseCase.ListByArtist. Its design section "Moved to choose-namesake-at-follow" hands over: the decision of the Ambiguous artists (its task 8.4), the re-decision run and re-enabling the Artist Refresh ERROR Log alert policy (its task 11.7), the production checks of three `stories/discover-artists` scenarios, and the open duplicate decision of its D4.
- Production on 2026-11-30: 58 artists Ambiguous (with namesakes recorded under the old rule), about 490 Unverified, both hidden from fans; the alert policy is disabled. The daily run keeps deciding Unverified artists with the old rule until this change ships.
- Measured on 60 names the old rule left Ambiguous (MusicBrainz, Last.fm, ListenBrainz and Wikidata, read-only, 2026-11-30):
  - The listening service's search returns one entry per name page (one "TWICE", one "Lisa"), never dozens of obscure namesakes; the catalog has 31 artists named TWICE and 13 named Lisa.
  - Treating a namesake as well known when Wikidata has an item whose MusicBrainz artist ID (P434) is its MBID: 15 names have none (Back, Creepy and other names nobody follows), 33 have exactly one (18 keep the listening service's MBID, 15 are corrected, among them five of the six of liverty-music/backend#920: Aimer, Yama, sumika, Saji, Penthouse), and 12 have several (the sixth, Ado, has two: the Japanese vocalist and a Chinese band, so its fans choose) (TWICE, Lisa, Eve, Flow, Marina, Meg, YUKI and five more).
  - Every namesake a person picked as the intended one in that sample has a Wikidata item; Wikidata's Japanese labels and descriptions tell them apart ("日本の歌手", "BLACKPINKのメンバー", "日本の女性シンガーソングライター、m-floのメンバー").
  - Popularity from ListenBrainz contradicts the audience of the listening service's name page (Eve: 71,770 users for the US rapper, 3,599 for the Japanese singer, while the name page's similar artists are Japanese), so popularity is not used.
  - The catalog's name search misses artists recorded under another script ("Sid" is "シド", "Yuuri" is "優里"); an alias search finds them. One query for name or alias missed matches past its first 100 results ("Lisa" has 1,990 hits), so name and alias are two queries.
  - Last.fm answers similar artists by name for every case tried, and by MusicBrainz MBID only when it is the MBID Last.fm itself files (5 of 9 correct MBIDs failed with error 6).
- Licensing, read 2026-11-30: Wikidata's data is CC0 (https://www.wikidata.org/wiki/Wikidata:Licensing). MusicBrainz core data (artists, aliases, relationships) is CC0; MetaBrainz asks companies with revenue to sign up as supporters (https://metabrainz.org/supporters/account-type); the product already uses the MusicBrainz API.

## Goals / Non-Goals

**Goals:**
- A fan who follows an artist follows the person they mean, even when the listening service files several well-known artists under one name.
- No external request in the fan's path beyond what discovery makes today: the namesakes are decided and described in the background.
- Fewer requests per decision than the official-homepage rule (about 12 per Ambiguous name).

**Non-Goals:**
- A choice in the bubbles (charts and similar artists): they keep offering only Verified artists.
- Images in the choice, and translating the catalog's English notes.
- Ranking namesakes by popularity.

## Decisions

### D1. Well known = the knowledge base has an entry for the MBID

VerifyMBID collects the candidates with two MusicBrainz searches (name, alias; `Artist.ListNamesakes`), then asks Wikidata once for all their MBIDs (`Artist.DescribeNamesakes`): a SPARQL query `VALUES ?mbid {...} ?item wdt:P434 ?mbid` with the Japanese label, description and nothing else. 50 MBIDs answered in 1.6 s on 2026-11-30. Candidates beyond 50 are asked in further queries of 50. The client sends a User-Agent naming the application and a contact URL, as Wikidata's query service asks of automated clients.

Rule: 0 well known → the listening service's MBID (canonical form) is Verified; 1 → that MBID is Verified; 2 or more → Ambiguous, with the well-known ones recorded. Requests per artist: GetArtist, two searches, one Wikidata query, plus GetArtist for a corrected MBID.

Alternatives rejected: the official-homepage rule (decided none of 57 names); ListenBrainz popularity (contradicts the Japanese audience, see Context); the MusicBrainz search response's own signals (aliases, ISNI, tags), which dropped Penthouse's Japanese band and m-flo's LISA in a trial.

### D2. Ambiguous is a choice for the fan, not an alert

Ambiguous with recorded namesakes no longer logs an error: it is the expected outcome for a name like Lisa. An Ambiguous artist with none recorded (an MBID the catalog does not know and no namesake) cannot be chosen by a fan and is not offered, so it still logs an error and alerts an admin, who sets its MBID on the admin console. Search offers an Ambiguous artist that has recorded namesakes (`entity/artist`: "An artist is offered when verified and active, and by name search when its namesakes are recorded"); following it opens the choice. The Artist MBIDs screen stays for an MBID the namesakes do not include.

### D3. The choice registers the chosen namesake without a catalog request

The choice reads the recorded namesakes (fan `CatalogArtistService.ListByArtist`, which returns `mbid_candidates`) and calls `ArtistService.ChooseNamesake(artist_id, mbid)`. ChooseNamesake passes the chosen namesake to Artist.Create, which returns the registered artist holding the MBID (also one a concurrent choice registered first, under its lock) or registers it from the recorded CatalogArtist (name, activity status), Verified and with no listening MBID; the screen then follows it through the existing follow flow (guest or signed in). Its known names and images arrive as for any new artist (Artist.Create announces it; the daily refresh reads the catalog for Verified artists). Only an MBID among the recorded namesakes of an Ambiguous artist is accepted, so the open call cannot register arbitrary artists.

The fan's `entity.v1.Artist` gains `mbid_status` (the screens decide on it) and `entity.v1.CatalogArtist` gains `local_name` and `description`.

### D4. An artist without a listening MBID

`artists.listening_mbid` becomes nullable; the unique index stays and ignores NULLs. `Artist.ListByMBIDs` and `Artist.Create` match a NULL listening MBID to nothing. The Last.fm similar-artist lookup asks by name when the artist has no listening MBID (the only form Last.fm answers for an MBID it does not file).

### D5. Duplicates resolve to the registered artist

The open decision of verify-artist-mbid D4: a decision that would correct an artist to an MBID another registered artist R holds (`UpdateMBID` answers AlreadyExists) records the artist as Ambiguous with that one namesake. Search offers it; following it goes straight to R (one recorded namesake, no sheet), so no fan follows the duplicate and no row has to be removed or merged. A follow of the duplicate from before this change is repaired by D6.

### D6. Earlier follows are repaired once by a data migration

Only follows made before this change can name an artist the fan did not mean: the daily job re-decides only Unverified artists (a Verified artist never becomes Ambiguous), and after this change a fan reaches an Ambiguous artist only through the choice. With two users, a screen for repairing a follow (a choice in My Artists) is not worth its spec and code. After the re-decision, every follow of an Ambiguous artist made before this change is listed read-only (also one whose own MBID is a recorded namesake: no choice was made then) in production and repaired by a hand-written backend migration: where the recorded namesakes and the artist's history settle the intended artist, the artist's MBID is set to it, or, when another registered artist holds that MBID, the follow moves to that artist with its hype; where only the follower knows whom they meant (on 2026-11-30 Ado, followed by the owner under a UK techno artist's MBID), the owner is asked before the migration is written.

ChooseNamesake returns the Ambiguous artist itself when its own MBID is chosen, and it stays Ambiguous so later fans still get the choice, at the cost of staying out of charts and similar artists.

### D7. Ambiguous search results show no image

An Ambiguous artist's images were looked up for the listening service's MBID, which may name a namesake (Ado's names a UK techno artist), so Discovery shows none for it; no stored image is removed.

## Risks / Trade-offs

- [A notable namesake has no Wikidata item while an obscure one has, and the rule verifies the wrong one] → the admin screen can set the MBID; the sample of 60 had no such case.
- [Wikidata's query service is slow or unavailable] → VerifyMBID fails and the artist stays Unverified for the retry and the next daily run, as with a MusicBrainz failure.
- [A fan picks the wrong namesake] → My Artists' remove control and a new search undo it; the chosen artist is a normal Verified artist.
- [ChooseNamesake registers artists for callers who are not signed in] → only recorded namesakes of an Ambiguous artist, each once (an MBID names one artist).
- [MetaBrainz asks commercial users to sign up as supporters] → an existing condition of the MusicBrainz API this product already uses; signing up, and at which tier, is the owner's decision, raised in the plan PR.

## Migration Plan

1. Proto release: `Artist.mbid_status`, `CatalogArtist.local_name` and `description`, fan `ArtistService.ChooseNamesake`, fan `rpc.catalog_artist.v1.CatalogArtistService.ListByArtist`; BSR generation.
2. Frontend release first: the choice in Discovery. Until step 3 no Search result is Ambiguous, so nothing calls the new fan RPCs. The other order would let the current app follow an Ambiguous result directly, without the choice.
3. Backend release, one PR: `listening_mbid` nullable; the Wikidata client; alias search; the new decision; ChooseNamesake; Search offering Ambiguous artists; Last.fm similar by name; and a migration that sets every Ambiguous artist back to Unverified and clears its `mbid_candidates`. The migration applies on merge, before the new image rolls out, so the 58 artists recorded under the old rule are never offered with their old, undescribed namesakes. Between merge and rollout the old image still runs: merge outside the 05:00 Japan time job and check that no `artist-refresh` Job is running, and after the rollout read the old consumer's `artist MBID is ambiguous` logs of that window; an artist they name is reset by id in a second migration. Then enable the Artist Refresh ERROR Log alert policy again (`gcloud monitoring policies update ... --enabled`): with the new code only an Ambiguous artist with no namesake to choose logs an error.
4. Start the daily job by hand until no artist is Unverified.
5. Repair the follows of Ambiguous artists (D6): list them read-only in production, ask the owner about each one only its follower can settle, then a second backend PR with the hand-written migration; it applies to production on merge.
6. Check in production: the counts per status (Ambiguous with and without recorded namesakes), Lisa and Eve offered with their namesakes, the choice in Discovery (Playwright as a guest), no follow made before this change left on an Ambiguous artist unless the owner chose to keep it, the three moved story scenarios.

Rollback: the backend before step 3 cannot read an artist without a listening MBID. Roll back only before a namesake has been chosen, or first set such artists' `listening_mbid` to their `mbid`.

## Production checks

Recorded while applying the change (read-only unless noted; times UTC).

- **Release order.** proto v0.124.0 (specification#1523); frontend v1.180.0 (frontend#1168), prod pin 2026-11-30 14:10; backend v1.171.0 (backend#983), merged 14:49, every backend workload rolled out to v1.171.0 by about 15:10.
- **Migrations** `20261130121331` (nullable `artists.listening_mbid`) and `20261130130033` (reset of the Ambiguous artists): `backend-migration` reads `Ready/Applied` at `lastAppliedVersion 20261130130033`; `artists.listening_mbid` is nullable (`is_nullable = YES`).
- **Window between merge and rollout** (14:49 to about 15:10): no `artist MBID is ambiguous` log and no `processing artist.created event` log, so the old consumer decided no artist and no second reset migration is needed. (The log field is `jsonPayload.msg`; the same query returns the old-rule entries of 2026-11-29 and 2026-11-30.)
- **Alert policy** `Artist Refresh ERROR Log` reads `enabled: true` (its last mutation is 2026-11-30 11:06, before the rollout, not made by hand here).
- **First manual `artist-refresh` run** (`artist-refresh-manual-1`, 15:10 to 15:20): the slot refresh succeeded for 172 of 173 artists; verification attempted 16 artists (5 Verified, 3 Ambiguous, 8 failed) and stopped on its circuit breaker after 3 consecutive failures. Cause: musicbrainz.org answered 503 to this cluster and, probed at 15:25, to a laptop as well, so it is an outage on MusicBrainz's side. The failed artists stay Unverified. The 8 failures logged at ERROR and reach the re-enabled alert policy.
- **Counts per status after that run**: Unverified 543, Verified 5130, Ambiguous 3 (Ado 3 recorded namesakes, Lisa 8, Superfly 3), none without recorded namesakes.
- **Follows of Ambiguous artists** (for task 8.4): one, the owner's follow of Ado (hype `away`), whose own MBID `ca195d97-...` is none of the recorded namesakes. All 10 concerts linked to it are the Japanese vocalist's (Ado STADIUM LIVE 2026「Ao」, Adoのドキドキ秘密基地…, Adoの歌ってみたツアー2027), so the recorded namesake `e134b52f-...` (日本の女性歌手) is the one meant. Lisa and Superfly have no follower. The list is not final until the 543 are decided.
- **Later runs** (after MusicBrainz's artist search recovered; a probe before run 3 returned 200 in 9 of 10 requests). Run 2 (`artist-refresh-manual-2`): 8 attempted, 1 Verified, 2 Ambiguous, 5 failed (circuit breaker, MusicBrainz 503). Run 3 (`artist-refresh-manual-3`, 04:00 to 04:43 on 2026-12-01): 638 listed and attempted, 446 Verified, 185 Ambiguous, 7 failed, no circuit break. Run 4 (`artist-refresh-manual-4`, 04:48): the 7 failed ones, 4 Verified, 3 Ambiguous, 0 failed, 0 ERROR. No Unverified artist remains (task 8.1).
- **Alerts raised by the runs.** Every ERROR came from the outage, none from the new rule: run 1 had 8 and run 2 had 5 (MusicBrainz 503), and run 3 had 7 (6 MusicBrainz 503 and 1 Wikidata SPARQL timeout). Every Ambiguous artist of run 3 logged the INFO line `artist MBID is ambiguous; a fan chooses among its namesakes`, so none was Ambiguous without a recorded namesake and none logged the ERROR for that case.
- **Counts after the last run (read 2026-12-01)**: Unverified 0, Verified 5644, Ambiguous 196, none Ambiguous without recorded candidates.
- **Follows repaired** (task 8.4, backend#991, migration `20261201130000`, applied by `backend-migration` at 06:00): exactly two follows sat on an Ambiguous artist, both made before this change. Ado (the owner's follow, hype `away`): the 10 linked concerts are the Japanese vocalist's, so the artist took the recorded namesake `e134b52f-...` (日本の女性歌手; no other artist held it), listening MBID `ca195d97-...` kept. Redman: the follower follows only US hip-hop artists and the artist's own MBID `1f1f6737-...` is the US rapper, so it became Verified with the same MBID. Read-only after the merge: 0 follows on Ambiguous artists; Ado `verified`, MBID `e134b52f-...`, 1 follower with hype `away`, candidates and fanart cleared; Redman `verified`, 1 follower; Ambiguous 194, Verified 5646. No decision needed the owner.
- **Guest check on the deployed app** (task 8.2, Playwright against `https://liverty-music.app/discovery` in a fresh browser, 2026-12-01 about 06:20): searching "Lisa" listed Lisa, Lisa Stansfield and M Lisa after 3.8 s (typing included). Following "Lisa" opened the sheet "「Lisa」は複数います。フォローするアーティストを選んでください。" with 8 rows, each a Japanese name and its description (LiSA 日本の歌手 ・ 日本 ・ 1987〜; リサ タイ出身の韓国の歌手…BLACKPINKのメンバー; LISA 日本の女性シンガーソングライター、m-floのメンバー; four more); every description fits on one line with an ellipsis. Closing it with キャンセル left the artist unfollowed (`data-followed="false"`); following again and choosing the first row (LiSA) followed it: the guest's stored follow is `LiSA`, MBID `85d76093-...`, `verified`, and the progress row showed 20%. Through the fan API without sign-in, `ArtistService.ChooseNamesake` for Eve (Ambiguous, 5 recorded namesakes) with her own MBID returned Eve herself (still Ambiguous, the holder of that MBID), and with the Japanese singer's `66bdd1c9-...` returned a new artist `Eve`, `ARTIST_MBID_STATUS_VERIFIED`; `CatalogArtistService.ListByArtist` listed the 5 namesakes with Japanese name and description where the knowledge base has them.
- **Scenario "Artist whose MBID is ambiguous"** (task 8.3, as modified): observed in production for names registered before this change. After the runs, 194 artists are Ambiguous, every one with recorded namesakes; run 3 logged `artist MBID is ambiguous; a fan chooses among its namesakes` for each of its 185 and no ERROR for the case; Lisa and Eve are returned by search and the follow lets the fan choose one (above). The first clause ("the result was not registered before" is not returned by that search) is the first-search behaviour, which this change leaves as it was (liverty-music/backend#982); it was not exercised here.
- **Corrections by the new rule** (read while checking the above): of the 527 artists run 3 and 4 Verified, 89 had their MBID replaced because exactly one well-known namesake matched; 320 artists now have an MBID that differs from the listening one. The five followed ones were all wrong before and are right now: Aimer (listening MBID the Italian guitarist, now the Japanese pop singer `9388cee2-...`), Penthouse (UK indie rock band, now the Japanese city soul band), saji (Bronx Academy of Home?, now the Japanese band), sumika (Les.R member, now the Japanese band), yama (a home-recording club member, now the Japanese singer), checked against MusicBrainz.
- **Not observed**: "Group dissolves after it was registered" (no transition to ended was seen; the refresh logs only count artists the catalog marks ended, 18 and 21 in runs 3 and 4).
- **Not exercised in production**: "Admin resolves an ambiguous artist". Exercising it needs the owner's admin sign-in and changes a production artist, and the owner chose not to. It is covered by the backend story test (`discover_artists_story_test.go`, `@spec stories/discover-artists "Admin resolves an ambiguous artist"`): `CorrectMBID` leaves the artist Verified with the chosen MBID and the next search returns it. That test runs at the repository layer; the Artist MBIDs screen and its RPC are not exercised by it.
