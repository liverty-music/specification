## Why

`musicbrainz-import` keeps Liverty Music's copy of the music catalog current. When a new dump is published, it downloads 7.9 GB from a server in Germany and is stopped after 4 hours. The download took 30 minutes until 2026-12-16; on 2026-12-30 the run took 3 hours 32 minutes, because the connection was slow. A slightly slower night would stop a run that is working: the dump would not be applied, an admin would be alerted, and the next night would start the download from the beginning.

The 4 hours were chosen as "a run that takes longer is hung". That is no longer true, and a download that stops sending is given up after 2 minutes since 2026-12-28, whatever the time limit is.

## What Changes

- The longest time limit a scheduled backend job may have becomes 12 hours instead of 4.
- The run of `musicbrainz-import` gets 12 hours. No other job changes its limit.

No screen and no fan action changes, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/backend/process/failure-alerts`: the time limit of a run is at most 12 hours, and a slow import of the music catalog is not stopped before that.

`components/usecase/catalog-artist/import` and `components/entity/catalog-artist/read-dump` stay as they are: what is read, when a run starts and how a failed download ends do not change.

## Impact

- cloud-provisioning: the CronJob `musicbrainz-import-app`, the test of the CronJob time limits, and two comments that state the old limits. Merging it changes production at once (ArgoCD).
- No change in backend, frontend or proto.
