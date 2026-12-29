## Why

The music catalog merges two entries when they turn out to be one performer, and one of the two MBIDs stops naming an artist. A registered Artist keeps the MBID it was registered with, so when that MBID is merged away, a name search or a similar-artist list, which use the surviving MBID, no longer find it and register the same performer a second time. A fan who followed the first Artist then sees the second one as not followed.

No duplicate exists today: of 7,103 registered artists, the MBID of one was merged since it was checked, and that one is still found because its listening_mbid is the surviving MBID. New merges arrive with every catalog dump, and combining two registered Artists after the fact (their followers, concerts and Organizer) is far more work than following the merge in time.

## What Changes

- The daily refresh gives a Verified artist the surviving MBID within a day of the merge reaching Liverty Music's copy of the catalog. The artist keeps its id, followers, concerts, images, official site and listening_mbid.
- The daily refresh reads every artist whose MBID was merged, not only those of the day's slot. Without this a merge would wait up to 30 days.
- Registering an artist under a merged MBID registers it under the surviving one, or returns the artist that already has it. This covers an admin who enters a merged MBID and a fan who chooses a namesake recorded before the merge.
- An artist whose MBID changed keeps its similar artists: ListSimilar also finds a list that was stored under the merged MBID.
- When both MBIDs already belong to registered artists, the refresh changes neither and logs a warning that names both.

No screen, RPC or fan action changes, so no analytics event is needed.

## Capabilities

### New Capabilities
- `components/entity/artist/update-merged-mbid`: gives an artist the MBID its own was merged into and keeps everything else.

### Modified Capabilities
- `components/entity/artist/list-refresh-due`: also returns every artist whose MBID was merged, whatever its slot.
- `components/entity/artist/create`: registers under the surviving MBID and finds the artist that has it.
- `components/entity/artist/list-similar`: also finds a list stored under an MBID merged into the artist's.
- `components/usecase/artist/refresh`: follows a merged MBID, and may read an artist more than once in 30 days.
- `components/usecase/artist/choose-namesake`: returns what Artist.Create returns, which for a merged MBID is the artist under the surviving one.
- `stories/discover-artists`: a followed artist stays one artist when its MBID is merged.
- `components/entity/artist` (Purpose): the meaning of mbid says that it follows a merge.

Unchanged: `entity/artist/get-artist` already returns the surviving MBID; `usecase/artist/create` passes its MBID to Artist.Create, which now resolves it; `entity/artist/update-mbid` stays the way to replace a namesake's MBID.

## Impact

- **backend:** the Artist repository and ArtistUseCase.Refresh. One release. The `artist-refresh` job and the processes that register artists already hold the database rights this needs.
- **No** migration, proto, frontend or cloud-provisioning change.
