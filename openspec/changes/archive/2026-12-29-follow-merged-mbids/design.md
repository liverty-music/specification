## Context

See proposal.md for the motivation. The state this design starts from, read on 2026-12-29 from `origin/main` of backend and, read-only, from the production database:

- `musicbrainz.artist_redirects` holds the merged MBIDs of the applied dump (91,278 rows). `musicbrainz-import` applies a new dump at 03:00 Japan time; `artist-refresh` runs at 05:00.
- Artist.GetArtist already follows a merge and returns the surviving MBID. ArtistUseCase.CorrectMBID and VerifyMBID store it. ArtistUseCase.Refresh receives it and drops it.
- Search and ListSimilar name artists by surviving MBIDs only: Search reads the copy, and ListSimilar follows merges in its query. So a registered artist is missed only when its own stored MBID is the merged one.
- A given MBID can be a merged one in two places: an admin's Create when the catalog's name equals the given name (`artist_uc.go`, the MBID is taken over only with a changed name), and a namesake recorded in `mbid_candidates` before the merge.

| registered artists | count |
|---|---|
| all (6,756 Verified, 347 Ambiguous) | 7,103 |
| mbid merged | 1 (Verified; its listening_mbid is the surviving MBID, so it is still found) |
| mbid unchanged, listening_mbid merged | 13 (found by their mbid) |
| recorded namesakes with a merged MBID | 0 |
| two artists with one surviving MBID | 0 |

## Goals / Non-Goals

**Goals:**
- A Verified artist's stored MBID is the surviving one within a day of the merge reaching the copy.
- No reader that compares `artists.mbid` with the catalog has to know about merges.

**Non-Goals:**
- Combining two registered artists. None exists, and it needs its own rules for followers, concerts, the Organizer and images. The warning of decision 4 shows when the first one appears.
- Following a merge for an Ambiguous artist. The daily refresh skips it, because its MBID may name a namesake; VerifyMBID, CorrectMBID and the fan's choice settle its MBID.

## Decisions

### 1. The stored MBID follows the merge, in the daily refresh

Refresh already reads each artist by its MBID and gets the surviving one back, and the job already may write `artists.mbid`. It stores the MBID last. The writes before it name the old MBID, so they still apply, and when one of them fails the artist still has the merged MBID and is due again the next day.

*Not resolving merges in every lookup* (joining `artist_redirects` in ListByMBIDs, Create, UpdateMBID and wherever an MBID is compared): each present and future reader would need the join, and what is asked of other services by MBID, such as the images at fanart.tv, would keep using an MBID that names nothing.

*Not in `musicbrainz-import`:* its Sync promises not to touch registered artists, and its database role cannot write them.

### 2. A merged artist is due every day

ListRefreshDue returns the slot's artists and those with a row in `artist_redirects` for their mbid, in one query (`slot = $2 OR EXISTS (...)` on the primary key `merged_mbid`). After the refresh the artist has no such row and returns to its slot.

### 3. UpdateMergedMBID is a behavior of its own

UpdateMBID removes the images, the official site and the check times, because they describe the namesake. After a merge they describe the same performer and must stay. A flag on UpdateMBID would give one method two opposite effects. UpdateMergedMBID is on `entity.ArtistRepository` and shares the lock and the check with UpdateMBID.

**Locking.** In one transaction it takes the advisory lock `artists.mbid` that Create and UpdateMBID take, then the artist's row (`FOR UPDATE`), then checks that no other artist has the MBID in `mbid` or `listening_mbid`, then updates. A registration of the same MBID waits for the lock and then finds the artist. The unique indexes stay as the backstop.

### 4. Two registered artists are left apart

Refresh logs at WARNING, not ERROR: an ERROR pages an admin every day until someone combines the artists, and no tool does that yet. Three failed artists in a row stop the run, so it must not count as a failure either. The warning goes to the analytics log like the other catalog messages of the refresh (topic `catalog_sync`, kept 400 days), with `artist_id`, `mbid` and `merged_into_mbid`.

### 5. Create resolves a merged MBID

After taking the lock, Create reads the redirect of the mbid of each given artist that was not found under its MBIDs, and replaces that mbid with the surviving one, before it removes duplicates within the call. The given listening MBID is stored as it is. An artist found under the given MBID is returned as it is: an Ambiguous artist whose own merged MBID a fan chooses must still be returned itself. Doing it in Create covers both callers of Context with one rule, and future ones. The two roles that may insert artists, `fan_api` and `admin_console_api`, already may read `artist_redirects`.

Implemented: duplicates are removed only among the artists Create is about to register. Removing them among all given artists, as before, would drop a new artist that shares an MBID with a registered one of the same call.

### 6. ListSimilar also finds the list of a merged MBID

The similar-artist lists keep the MBIDs of the listening dump, which can be older than the catalog. When the refresh moves an artist from A to B, a list that exists only under A would no longer be found: ListSimilar follows a merge from the artist's MBID to the surviving one, not back. On 2026-12-29, 179 of the 132,235 lists were stored under a merged MBID, and 61 of those had no list under the surviving one. ListSimilar therefore also looks, last, for a list under an MBID merged into the artist's. When several merged MBIDs have a list, it takes the longest one, and among equally long ones the one stored under the smallest MBID, so the answer does not depend on the order of the rows.

*Not when the lists are stored:* the catalog is updated on other days than the lists, so a merge that arrives later would be missed again.

The lookup scans `artist_redirects` by `mbid`, which has no index, and only for an artist without a list of its own. On production data the scan takes 12 ms (`EXPLAIN ANALYZE`, 91,278 rows), so no index is added.
`ListSimilar` reads the three places with one `COALESCE`, so PostgreSQL runs a later lookup only when the earlier ones found no list.

### 7. Preview and approval before archive

- **Preview: no.** No screen changes.
- **Approval before archive: no.** The daily run changes one column of a few artists a year (one merge has reached a checked artist since the MBID checks began on 2026-11-28); there is no migration, and every change is logged with the old and the new MBID.

## Risks / Trade-offs

- **Two hours between the import (03:00) and the refresh (05:00).** A search for the merged artist in that time still registers a second one. → It takes one of these rare merges and a search or Discovery visit for that artist in those two hours. It then appears in the warning of decision 4.
- **MusicBrainz undoes a wrong merge** → the old MBID names an artist again, while ours keeps the surviving one. An admin corrects it with CorrectMBID, as for any wrong MBID.
- **A search answer cached before the refresh** names an artist without a listening_mbid by its old MBID → that artist is missing from the answer until the cache entry expires.

## Migration Plan

One backend release; no migration. Rolling back leaves the stored MBIDs valid, since they are the surviving ones.

Released as backend v1.206.0. Production was read before and after one run of `artist-refresh` started by hand on 2026-12-29: artist `019e7cca-1ad4-7245-9034-29b294dbe14b` moved from mbid `989b71b9-2b24-4cad-8390-b8ffd3c25e7b` to `3f6ee55e-d523-4dd8-a027-7a6af9909ae1` with the same images, no artist has a merged mbid, and the job logged no ERROR or WARNING (214 artists refreshed, 0 failures).
