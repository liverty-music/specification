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

The open decision of verify-artist-mbid D4: a decision that would correct an artist to an MBID another registered artist R holds (`UpdateMBID` answers AlreadyExists) records the artist as Ambiguous with that one namesake. Search offers it; following it goes straight to R (one recorded namesake, no sheet), so no fan follows the duplicate and no row has to be removed or merged. A follower of the duplicate from before this change is offered the choice in My Artists.

### D6. My Artists repairs earlier follows

A followed Ambiguous artist whose own MBID is not one of its recorded namesakes (on 2026-11-30 Ado, followed by the owner, under a UK techno artist's MBID) shows the choice; one whose own MBID is recorded shows none, since its follower may have chosen it (ChooseNamesake returns the Ambiguous artist itself for its own MBID, and it stays Ambiguous so later fans still get the choice, at the cost of staying out of charts and similar artists); choosing follows the chosen artist with the same hype and unfollows the Ambiguous one, through the existing follow flows.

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
2. Frontend release first: the choice in Discovery and My Artists. Until step 3 no Search result is Ambiguous and no followed artist shows the choice, so nothing calls the new fan RPCs. The other order would let the current app follow an Ambiguous result directly, without the choice.
3. Backend release, one PR: `listening_mbid` nullable; the Wikidata client; alias search; the new decision; ChooseNamesake; Search offering Ambiguous artists; Last.fm similar by name; and a migration that sets every Ambiguous artist back to Unverified and clears its `mbid_candidates`. The migration applies on merge, before the new image rolls out, so the 58 artists recorded under the old rule are never offered with their old, undescribed namesakes. Between merge and rollout the old image still runs: merge outside the 05:00 Japan time job and check that no `artist-refresh` Job is running, and after the rollout read the old consumer's `artist MBID is ambiguous` logs of that window; an artist they name is reset by id in a second migration. Then enable the Artist Refresh ERROR Log alert policy again (`gcloud monitoring policies update ... --enabled`): with the new code only an Ambiguous artist with no namesake to choose logs an error.
4. Start the daily job by hand until no artist is Unverified.
5. Check in production: the counts per status (Ambiguous with and without recorded namesakes), Lisa and Eve offered with their namesakes, the choice in Discovery (Playwright as a guest) and My Artists, the three moved story scenarios.

Rollback: the backend before step 3 cannot read an artist without a listening MBID. Roll back only before a namesake has been chosen, or first set such artists' `listening_mbid` to their `mbid`.
