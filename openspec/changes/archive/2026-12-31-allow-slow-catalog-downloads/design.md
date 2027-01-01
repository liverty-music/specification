## Context

See proposal.md for the motivation. What was measured:

| Run (UTC) | Duration | Mean receive rate |
|---|---|---|
| 2026-12-05 to 2026-12-16, four runs | 28 to 32 min | 3.9 to 4.5 MB/s |
| 2026-12-26 | 118 min | 1.2 MB/s |
| 2026-12-29 | 70 min | 1.9 MB/s |
| 2026-12-30 | 212 min | 0.65 MB/s |

- **The download is the slow part, not our side.** In the slow runs the Pod used 0.1 to 0.6 of a CPU, against 1.0 in the fast ones, so it was waiting for data. Writing the dump to the database took 25 seconds on 2026-12-30.
- **The connection to the site is slow, not only from production.** From a machine in Japan with a 61 MB/s connection, one download from the site ran at 0.2 to 0.9 MB/s on 2026-12-31. A round trip takes 290 ms and 3% of the ping packets were lost; a TCP connection slows down with both. Another server of the same hosting company in Germany lost 5% and ran at 0.6 to 2.8 MB/s. The packet loss was not measured from production.
- **A hung download does not need the time limit.** `StallTransport` (backend `pkg/httpx/stall.go`) gives up a download that sends nothing for 2 minutes.

- **The 4 hours have already stopped a run that was working.** On 2026-12-03 the first import was still writing its 3 million artists to the database when it was stopped (one `COPY` had just taken 155 s). A later run filled the copy. Such a write cannot come back by surprise: since backend v1.209.0 a dump that would change most of the catalog is refused before anything is written.

What the time limit is still for is a run that hangs in another way, or a Pod that can never start: with `concurrencyPolicy: Forbid`, such a run would block every later one.

## Goals / Non-Goals

**Goals:**

- A download as slow as the ones measured, or three times slower, finishes.
- A run that hangs still ends before the next one is due.

**Non-Goals:**

- A faster download. Nobody waits for the copy: it runs at 03:00 in Japan, and a dump is published every few days.

## Decisions

### D1. `musicbrainz-import` gets 12 hours

`activeDeadlineSeconds` of `musicbrainz-import-app` becomes 43200. In 12 hours the 7.9 GB arrive at 0.18 MB/s, 3.5 times slower than the slowest run measured. A run that starts at 18:00 UTC ends by 06:00 UTC, 12 hours before the next one.

Alternatives considered:

- **Several connections at once.** Four connections reached about 1.5 MB/s, against 0.3 to 0.9 for one. With eight, the site refused two with 503, so it seems to limit the connections of one address. Reading faster would mean working close to a limit that a free service sets, and joining the pieces in order is code to maintain, for a job nobody waits for.
- **Continuing an interrupted download with a range request.** It would help a run whose connection breaks. No run has failed that way since the first one on 2026-12-02, so it is not needed now.
- **Another download site.** The one mirror found that answers holds a dump of 2023.

### D2. One maximum for every job

The maximum in the spec, and in the test that reads every CronJob, becomes 12 hours for all jobs instead of 4 hours with an exception for this one. Each manifest keeps its own, shorter limit (10 minutes to 3 hours). The maximum only has to keep a hung run from blocking the next day's.

### D3. The database connections stay within their budget

A run holds one database connection. The jobs that can run beside it until 06:00 UTC are the same as today (`sales-reminders`, the two of 19:00, `artist-refresh` at 20:00 and a slow `listenbrainz-import`); no other job starts between 20:00 and 06:00. The worst overlap in the table of `src/gcp/components/postgres.ts` stays 20 of 37, and only its comment about the four hours changes.

## Risks / Trade-offs

- [A run that hangs outside the download is stopped after 12 hours instead of 4] → No run has hung so far. One that does holds one database connection and 4 GiB of a Spot node until then. An admin is alerted when it is stopped, as today, and the next run starts on time.
- [A longer run is more likely to lose its Spot node] → It ends as failed, an admin is alerted, and the next night's run tries again. No run has been lost this way since the memory request was raised on 2026-12-03.

## Preview and approval

- **Preview:** none. The change has no screen, and it is one setting of a nightly job.
- **Approval before archive:** not needed. One commit takes the setting back.

## Migration Plan

Merging the cloud-provisioning pull request changes the CronJob in production. A run that is already going keeps the limit it started with. To go back, revert the commit.
