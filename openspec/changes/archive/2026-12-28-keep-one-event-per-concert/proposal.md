## Why

One concert can be stored as two Events: one that discovery found and one that an Organizer prepares. The two are joined only when the Organizer publishes, and only when the start times are equal. Everything that happens before and after that has to cope with the duplicate, and loses data where it does not:

- **Publishing deletes the Organizer's TicketStocks.** Publishing keeps the discovered Event and deletes the prepared one, and the TicketStocks are deleted with it.
- **A discovered Event without a start time stays beside the published one.** Fans see the concert twice. 842 of the 2,367 Events in production have no start time.
- **Discovery stores duplicates by itself.** In production, 3 pairs of Events at one Venue and date are one concert found for two Artists, once with and once without a start time. Of the 25 pairs of one Artist on one date at two Venues, nearly all are one concert whose hall was listed differently.
- **The merges differ.** Publishing forgets who set the status of a fan's TicketJourney; the other merge does not.

`Organizer.Delete` has a related gap: it checks what blocks the deletion, removes image files and the Organization, and only then removes the Events. A purchase made in between stops the deletion after the Organization is gone.

Production has no Organizer yet, so the change is made before the first one starts.

## What Changes

- **A concert is one Event from the start.** What discovery found and what an Organizer prepares are two sets of details of the same Event. The new entity EventDraft holds what the Organizer prepares, and fans never see it.
- **The database refuses a second Event for the same performance**: at one Venue on one date, two Events exist only when both start times are known and differ. This holds for discovered, prepared, published and cancelled Events alike.
- **The concert editor asks この公演ですか？** when fans already see a concert at the chosen venue and date. The answer decides whether the date is that concert.
- **Publishing never moves or deletes an Event.** It makes the EventDraft the Event's own details. TicketStocks, TicketJourneys and the concert's address stay.
- **Discovery publishes a second concert of a day only with evidence**: the same search listed both. Otherwise an admin decides.
- **An admin has three answers for a ConcertCandidate that collides**: keep the existing Event, adopt the candidate (now also its Venue and start time), or publish it as another show.
- **An admin can merge two Concerts** of one date in the admin console. There is one merge, and it moves everything that refers to the Event.
- **Deleting an Organizer checks and removes its Events first, in one step**, then its files, its Organization and, last, the Organizer. After the first step nothing can block it, and it continues by itself after a failure.
- **The duplicates in production are merged once**, after each is checked against the concert's official page.

## Capabilities

### New Capabilities
- `components/entity/event-draft`: what an Organizer has prepared for an Event and fans do not see.
- `components/entity/concert/set-event-venue-and-times`: corrects a discovered Event.
- `components/usecase/concert/list-by-place`, `components/adapter/organizer/api/rpc/concert`: the discovered Concerts at a place on a date, for the concert editor.
- `components/usecase/concert/merge`, `components/usecase/concert/list-merge-targets`: an admin makes one Concert of two.
- `components/entity/organizer/remove-series`: checks and removes an Organizer's Series together.

### Modified Capabilities
- `components/entity/event` (Purpose): identity, in the catalog, publish state, visibility, merging.
- `components/entity/concert` (Purpose): what is a Concert. `components/entity/concert/create`, `merge`, `delete`, `find-events-by-venue-and-date`, `find-events-by-artist-and-date`, `fill-event-start-times`: work on the one Event.
- `components/entity/series` (Purpose), `components/entity/series/create-draft`, `update`, `publish-events`, `cancel-events`, `get-authored`; `components/usecase/series/create`, `update`, `publish` (Purpose): the member names the discovered Event; publishing keeps it.
- `components/entity/discovered-series/filter-new-series`, `components/usecase/concert/search-new-concerts` (Purpose), `components/usecase/concert/create-from-discovered` (Purpose): evidence for a second concert of the day.
- `components/usecase/concert-candidate/approve` (Purpose): the third answer, and what adopting takes.
- `components/usecase/organizer/delete` (Purpose), `components/infrastructure/admin/web/route/organizers`: the order of the deletion, and a deletion still running.
- `components/infrastructure/backend/process/identity-provider-credentials`: the workflow worker finds and deletes the Organization of an Organizer being deleted.
- `components/adapter/admin/api/rpc/concert`, `components/infrastructure/admin/web/route/artist-concerts`, `components/infrastructure/admin/web/route/approval-queue`: merge and the third answer.
- `components/infrastructure/admin/web/route/approved-concerts`, `components/infrastructure/admin/web/route/artist-concerts` (Purpose): merge is reachable from every Artist.
- `components/infrastructure/organizer/web/route/concert-editor`, `components/infrastructure/organizer/web/route/event`, `components/infrastructure/organizer/web/route/concert`: the question, and the end of the conflict at publish.
- `stories/publish-an-organizer-concert`, `stories/review-concert-candidates`, `stories/discover-new-concerts`, `stories/retire-an-organizer`.

`components/entity/organizer/delete` keeps its requirements: it still checks and removes everything in one step, and after `remove-series` there is only little left. `components/usecase/series/cancel` has no delta; at archive its wording was brought in step with `cancel-events`, which says what stays: cancelling a DRAFT Event discards its EventDraft.

No analytics event is needed: no fan action changes. The existing `concert ingest completed` signal already counts what discovery publishes, stages and fills in.

## Impact

- **specification:** additions to the proto (no breaking change) and one Release.
- **backend:** two migrations, the repositories and use cases above, one workflow.
- **frontend:** the organizer console and the admin console. The fan app does not change.
- **cloud-provisioning:** no change.
- **Production data:** duplicate Events are merged; fans' TicketJourneys move with them. A bookmarked address of a merged Event no longer opens.
- **Owner:** approves the plan and, after the production check, the archive. No `pulumi up`.
