## 1. specification: the term "entity behavior" (its own pull request, after this plan)

- [x] 1.1 In `openspec/schemas/liverty-clean-arch/schema.yaml`, rename the slot `components/entity/<entity>/<operation>/spec.md` to `<behavior>` and every sentence about it from operation to behavior, with the definition of design D4; verify `openspec validate --all --strict` passes and `grep -n -i "entity operation\|<operation>" openspec/schemas/liverty-clean-arch/schema.yaml` finds nothing
- [x] 1.2 Replace "entity operation" with "entity behavior" in `docs/event-delivery-design.md` and in `scripts/check-diagrams.py` (messages and comments; the check itself is unchanged), and in the main specs whose text says it (`components/entity/event/get-organizer-id`, `components/infrastructure/backend/process/event-delivery`, `components/usecase/lottery-entry/end-for-cancelled-event`); verify `python3 scripts/check-diagrams.py` passes and `git grep -n -i "entity operation" -- docs scripts openspec/specs openspec/schemas` finds nothing

## 2. backend: the term and the clock

- [x] 2.1 Replace "entity operation" with "entity behavior" in `AGENTS.md` (Announcements) and in the `watermill_events_outbox` table comment of `schema.sql` (a new migration carries the comment; the applied migration `20261030130000_create_events_outbox.sql` stays as it is); verify `git grep -n -i "entity operation"` finds only that migration
- [x] 2.2 Pass `now` into `TicketSaleRepository.ListWithPendingMilestones` and `UpsertDiscovered` from their callers instead of reading the wall clock (design D3), regenerate the mocks with `make mocks`, and verify the existing contract tests of "List with pending milestones" and "Upsert discovered" and the usecase tests pass

## 3. backend: Event (components/entity/event, components/entity/concert/merge, list-upcoming-by-artist, components/entity/series/list-upcoming-tours-by-artist)

- [x] 3.1 Add the Event rules "Mergeable into another event" (checks in the order the requirement states, the last-event fact as an argument) and "Venue names a merge adds", and "Upcoming at an instant"; verify one unit test per scenario of each passes, annotated `@spec components/entity/event`
- [x] 3.2 Make `ConcertRepository.Merge` and `upcomingAt`, and the Series upcoming filter, call those rules, keeping today's lock order (design D1); verify the contract tests of `components/entity/concert/merge`, `list-upcoming-by-artist` and `components/entity/series/list-upcoming-tours-by-artist` pass unchanged

## 4. backend: entries and Order (components/entity/lottery-entry, components/entity/order, commit-refund)

- [x] 4.1 Add the LotteryEntry rule "An entry the fan may make" (with a snapshot of the store facts, as `ResaleEntry.CheckCreate`) and the Order rules "An entry's Order holds its card authorization", "A refund to record is complete" and "What recording a refund does by the Order's status"; verify one unit test per scenario passes, annotated `@spec`
- [x] 4.2 Make `LotteryEntryRepository.Create`, `ResaleEntryRepository.Create` and `RefundRepository.Commit` call those rules (one card-authorization check for both entries); verify the contract tests of `components/entity/lottery-entry/create`, `components/entity/resale-entry/create` and `components/entity/order/commit-refund` pass unchanged

## 5. backend: Dispute and Ticket (components/entity/dispute, accept, submit-evidence, components/entity/ticket, components/entity/resale-listing/create)

- [x] 5.1 Add the Dispute rules "Accepted while Open or a Contested inquiry", "Takes evidence only while Open" and "Settled by a refund of its Order", and the Ticket rule "Listable for resale"; verify one unit test per scenario passes, annotated `@spec`
- [x] 5.2 Make `DisputeRepository.Accept`, `SubmitEvidence`, the dispute settlement in `RefundRepository` and `ResaleListingRepository.Create` call those rules; verify the contract tests of `components/entity/dispute/accept`, `submit-evidence`, `components/entity/order/commit-refund` and `components/entity/resale-listing/create` pass unchanged

## 6. backend: Series and Organizer (components/entity/series, publish-events, components/entity/organizer/associate-artist)

- [x] 6.1 Extend the Series rule "Share token only on an unlisted series" with its new scenarios and make `setFirstShareToken` call it; make `OrganizerRepository.AssociateArtist` call the existing Organizer rule "The roster is fixed once deactivated"; verify the unit tests per scenario and the contract tests of `components/entity/series/publish-events` and `components/entity/organizer/associate-artist` pass

## 7. backend: TicketSale and discovery (components/entity/ticket-sale, components/entity/discovered-series, list-due-for-draw, list-with-pending-milestones, search-published-sales, upsert-discovered, components/entity/concert/search)

- [x] 7.1 Add the TicketSale rules "Due for its draw", "Pending milestone within a lookahead and a lookback", "Time zone of a discovered sale", "Result date kept from the pages" and "A discovered sale is stored only with a start and an end time", and the DiscoveredSeries rules "Time zone of a discovered event" and "Repeated discovered events"; verify one unit test per scenario passes, annotated `@spec`
- [x] 7.2 Make `ticket_sale_repo.go` (ListDueForDraw, ListWithPendingMilestones, UpsertDiscovered) and `gcp/gemini` (validatePublishedSale, publishedResultDate, resolveArea, mergeDrafts) call those rules; verify the contract tests of the four TicketSale behaviors and of `components/entity/concert/search` pass unchanged

## 8. backend: CatalogArtist (components/entity/catalog-artist)

- [x] 8.1 Add the CatalogArtist rule "A worldwide release counts for no country" and make `musicbrainzdump` call it when it resolves release countries; verify its unit test and the dump reader's tests pass

## 9. backend: release and check

- [x] 9.1 Verify `git grep -n -E "apperr.New\(codes\.(FailedPrecondition|InvalidArgument|AlreadyExists)" -- internal/infrastructure` lists no rule this change moved (each remaining one is a store fact or a concurrency check), open the backend pull requests of sections 2 to 8, merge them and cut the backend release; verify read-only in prod that the API and the workers roll out and log no new errors for an hour

## 10. cloud-provisioning: the term

- [x] 10.1 Replace "Entity operations" with "Entity behaviors" in the comment of `src/gcp/components/monitoring.ts`; verify `git grep -n -i "entity operation"` finds nothing, open the pull request and merge it (the dev `pulumi up` it starts has nothing to apply)
