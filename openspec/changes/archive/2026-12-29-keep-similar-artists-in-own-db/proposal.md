## Why

Discovery asks for the artists similar to those a fan follows. `ArtistService.ListSimilar` passes that question on to ListenBrainz Labs, an experimental service without terms, a rate limit or a promise of stability, and the fan waits for its answer. The backend keeps to one request per second, so the last of the 5 lists Discovery asks for at once arrives after about 4 seconds, and none arrives while Labs is down. Labs also has nothing for many Japanese artists: 73 of 300 sampled ones had an empty list (measured in 2026-12).

ListenBrainz publishes what its listeners played as open data. Working the lists out from it ourselves removes the wait and gives a list to 35 of those 73 artists.

## What Changes

- **Own lists.** A new daily job looks for a new ListenBrainz statistics dump, works out from it which artists the same people listen to, and stores up to 100 similar artists for each artist. It does nothing on days without a new dump.
- **No wait.** `ListSimilar` reads the stored lists. Nothing asks Labs any more, and its client is removed.
- **Less famous names.** An artist everybody listens to counts for less. The owner chose the strength (0.5) from lists for the artists they follow: famous names repeat less often, and in exchange 19.6% instead of 22.4% of the listed artists are ones the listener really plays.
- **Simpler `ListSimilar`.** The 6-hour reuse of an answer and the matching of results by name go away: both existed only because of Labs. An artist registered by one call is offered on the next one once it is verified, not 6 hours later.
- **Privacy policy.** The line that says our server sends artist MBIDs to ListenBrainz goes away, because it no longer does.

The screens, the RPC and its messages stay as they are. No analytics event is needed: no screen or fan action is added or changed.

## Capabilities

### New Capabilities

- `components/entity/artist/get-published-listening-dump`: names the newest complete listening dump.
- `components/entity/artist/get-applied-listening-dump`: names the listening dump behind the stored lists.
- `components/entity/artist/read-listening-dump`: reads each listener's most played artists.
- `components/entity/artist/rank-similar`: works the similar artists out.
- `components/entity/artist/replace-similar`: replaces all stored lists in one step.
- `components/usecase/artist/import-similar`: runs these once a day.

### Modified Capabilities

- `components/entity/artist` (Purpose): the relation "an Artist is similar to other Artists", and where similar artists come from. One requirement, "A new artist starts without images", no longer says the listening service returns the listening_mbid: an artist registered by ArtistUseCase.Search gets the music catalog's MBID. No behavior changes.
- `components/entity/artist/list-similar`: reads the stored lists (Purpose too).
- `components/entity/artist/list-by-known-names`: removed; nothing calls it any more.
- `components/entity/artist/create`: a scenario no longer names the removed behavior.
- `components/usecase/artist/list-similar`: no reuse of an earlier answer, no matching by name (Purpose too).
- `stories/discover-artists`: similar artists do not depend on another service (Purpose too).
- `components/infrastructure/fan/web/global/legal-document`: the Privacy Policy no longer has to identify an artist-metadata recipient; the listening service was the only one.

## Impact

- **backend**: a migration (two tables, a database role), the job `listenbrainz-import`, `ListSimilar`, and the removal of the Labs client and of `ListByKnownNames`. Two releases.
- **cloud-provisioning**: a service account and database user for the job (production `pulumi up` by the owner), its CronJob, alert and image pin.
- **frontend**: one line of the privacy policy, in Japanese and English.
- **specification**: comments of `ArtistService` only; no message or rpc changes.
