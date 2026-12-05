## Why

The spec tree calls a store access or catalog lookup on an entity an "entity operation", and the backend reads that as licence for the operation's implementation to decide business rules: a repository in `internal/infrastructure` checks whether two events may merge, whether a fan may enter a lottery, whether a refund is recorded, which dispute may be accepted. A rule hidden in a repository is invisible to the entity's spec, cannot be unit-tested without a database, and drifts between the places that repeat it (the card-authorization check exists twice). The owner decided on 2026-12-04 that the entity layer holds the entity's own pure business logic and the interfaces of its behaviors, that a behavior's implementation only stores, reads or calls out, and that a rule written in infrastructure code is a bug.

## What Changes

- **The term "entity operation" becomes "entity behavior"** in every document that defines or uses it: the OpenSpec schema (`liverty-clean-arch`: the `<operation>` spec slot becomes `<behavior>`, and every sentence about operations), `docs/event-delivery-design.md`, `scripts/check-diagrams.py`, the main specs whose text says "entity operation", the backend AGENTS.md (Announcements), the backend `schema.sql` comment and the cloud-provisioning monitoring comment. The meaning is stated where the slot is defined: an entity behavior is a method on an interface the entity layer declares (a store access, a catalog lookup or a computation); whether it reaches a database or a service is the implementation's concern; the business rules it applies are the entity's own pure logic. Spec paths do not change (a behavior's directory is still its method name). An applied migration's comment is left as it is, since editing it changes `atlas.sum`.
- **Business rules move out of `internal/infrastructure` into the entities.** A rule that one entity, a value or a small set of entities in memory decides becomes a method or function of the entity, with unit tests, and the repository or client calls it. Filtering, ordering or counting that a behavior's contract states and only the store can evaluate at scale stays in SQL. The audit of 2026-12-04 found these rules in infrastructure code:
  - Event merge: different events at the same venue and date, never an Organizer's event, and the source's venue names the target gains (`concert_repo` checkMerge, Merge).
  - Lottery entry: one entry per fan per sale and event, the application fits the event's limit (`lottery_entry_repo` checkEntryAllowed); an entry's Order names its card authorization (repeated in `lottery_entry_repo` and `resale_entry_repo`).
  - Refund: what a refund commit must carry, and what the Order's status decides (applied, already refunded, never paid), and that a cancellation that returned no money is refused for a disputed Order (`refund_repo`).
  - Dispute: which status accepts and which takes evidence (`dispute_repo`).
  - Resale listing: a ticket is listable only when Issued, not admitted and its payment not disputed (`resale_listing_repo`).
  - Series share token: only an UNLISTED Series without a token gets one (`series_events_repo`).
  - Organizer: a deactivated Organizer gains no artist (`organizer_repo`).
  - Time rules re-applied in Go after a widened query: a concert or tour is upcoming while its date is not before the current date at its venue (`concert_repo`, `series_repo`); a lottery is due for its draw once it ended `LotteryDrawDelay` ago, and a sale has a pending milestone inside the lookahead and lookback (`ticket_sale_repo`, which also reads the wall clock directly).
  - Discovered sales: a sale's time zone is the page's, else the one its Series' venues share; a result date on a first-come sale or before the end date is dropped (`gcp/gemini` ticket_sale_searcher); an event's time zone is its Area's, else the model's when it is one of the country's (`gcp/gemini` searcher); a discovered sale without a start or end time is skipped (`ticket_sale_repo`, which also validates against the wall clock); of repeated events the first is kept (`gcp/gemini` mergeDrafts).
  - Catalog: a worldwide release counts for no country (`music/musicbrainzdump`).
- No behavior that fans, organizers, admins or other systems observe changes: every rule keeps the outcome and the error code it has today. The rules become requirements of their entity's spec, and the behavior specs that state them today refer to the entity instead.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/entity/event`: adds "Mergeable into another event", "Venue names a merge adds" and "Upcoming at an instant".
- `components/entity/concert/merge`: "Merge one event into another" applies the Event rules for mergeability and the venue names a merge adds.
- `components/entity/concert/list-upcoming-by-artist`: "Upcoming concerts of one artist, oldest first" selects by the Event rule "Upcoming at an instant".
- `components/entity/series/list-upcoming-tours-by-artist`: "Upcoming discovered tours of an artist" selects by the Event rule "Upcoming at an instant".
- `components/entity/lottery-entry`: adds "An entry the fan may make" (sale, one entry per fan per sale and event, the application fits the event).
- `components/entity/lottery-entry/create`: "One entry per account, sale and event, before the end time" applies "An entry the fan may make".
- `components/entity/resale-entry/create`: "Store an entry with its Order" states the InvalidArgument of an Order without its card authorization, from Order's rule.
- `components/entity/order`: adds "An entry's Order holds its card authorization", "A refund to record is complete" and "What recording a refund does by the Order's status".
- `components/entity/order/commit-refund`: "Refund recorded together" applies the Order's refund rules and the Dispute rule "Settled by a refund of its Order", and states the InvalidArgument for a Settlement given in a status other than Held or Released, which the implementation already returns.
- `components/entity/dispute`: adds "Accepted while Open or a Contested inquiry", "Takes evidence only while Open" and "Settled by a refund of its Order".
- `components/entity/dispute/accept`: "Conceded once" applies "Accepted while Open or a Contested inquiry".
- `components/entity/dispute/submit-evidence`: "Evidence submitted once" applies "Takes evidence only while Open".
- `components/entity/ticket`: adds "Listable for resale" (Issued, not admitted, its Order not disputed).
- `components/entity/resale-listing/create`: "One open listing per ticket" and "Refused while the payment is disputed" apply the Ticket rule "Listable for resale".
- `components/usecase/resale-listing/create`: "List one of the fan's own tickets while its stock's resale is open" names the Ticket rule "Listable for resale" for its early check.
- `components/entity/series`: "Share token only on an unlisted series" also states that only an UNLISTED Series without a share token takes a first one.
- `components/entity/series/publish-events`: "Share token stored with the publish" applies the Series share token rule.
- `components/usecase/series/publish`: "Unlisted series gets a share token" names the Series share token rule.
- `components/entity/organizer/associate-artist`: "AssociateArtist gives an Artist at most one Organizer" applies the Organizer rule "The roster is fixed once deactivated".
- `components/entity/ticket-sale`: adds "Due for its draw", "Pending milestone within a lookahead and a lookback", "Time zone of a discovered sale", "Result date kept from the pages" and "A discovered sale is stored only with a start and an end time".
- `components/entity/ticket-sale/list-due-for-draw`: "Closed lotteries with entries still Entered are due" selects by "Due for its draw".
- `components/entity/ticket-sale/list-with-pending-milestones`: "Sales are selected by start time and end time" selects by "Pending milestone within a lookahead and a lookback".
- `components/entity/ticket-sale/search-published-sales`: "Times are read in the time zone of the page" and "A lottery's result date is returned when the pages state it" apply the TicketSale rules for a discovered sale's time zone and result date.
- `components/entity/ticket-sale/upsert-discovered`: "A sale without a known start or end is skipped" applies "A discovered sale is stored only with a start and an end time".
- `components/entity/discovered-series`: adds "Time zone of a discovered event" and "Repeated discovered events".
- `components/entity/concert/search`: "Search removes repeated events" and "Time zone of each event" apply the DiscoveredSeries rules.
- `components/entity/catalog-artist`: adds "A worldwide release counts for no country".

## Impact

- **specification**: the schema `openspec/schemas/liverty-clean-arch/schema.yaml`, `docs/event-delivery-design.md`, `scripts/check-diagrams.py`, and the delta specs below.
- **backend**: `internal/entity` (new methods and functions, unit tests), `internal/infrastructure/database/rdb` (concert, lottery entry, resale entry, refund, dispute, resale listing, series events, organizer, series, ticket sale repositories), `internal/infrastructure/gcp/gemini`, `internal/infrastructure/music/musicbrainzdump`, `AGENTS.md`, the `schema.sql` table comment and one migration that only rewrites that comment (`COMMENT ON TABLE`, no schema change). No proto change, no RPC change.
- **cloud-provisioning**: one comment in `src/gcp/components/monitoring.ts`; no resource changes.
- Every repository's contract tests keep passing unchanged, which is the evidence that no observable behavior moved.
