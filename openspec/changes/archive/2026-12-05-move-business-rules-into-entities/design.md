## Context

See proposal.md (Why). The rules to move are listed there and specified in this change's entity delta specs; each behavior spec that stated a rule now names the entity's rule. Facts the design rests on, read on 2026-12-04 from backend `main` (7f68de0b and later):

- Two repositories already follow the target shape: `resale_entry_repo.go` asks `ResaleEntry.CheckCreate(entity.ResaleCreateSnapshot{...})` and `lottery_entry_repo.go` asks `entity.AdmitInDrawOrder`; `series_events_repo.go` asks `ClaimSlotPlan`, `SlotMergePlan` and `PlanSeriesUpdate`; `catalog_artist_read.go` asks `entity.OrderNamesakes`. The repository reads what the rule needs under its locks, passes it in, and stores the outcome.
- The rules listed in proposal.md decide inside the repository or client today, from values the repository already holds in memory at that point (the two Events, the locked Ticket's status and admit time, the Dispute row, the Series' visibility and token, the clock value).
- `ticket_sale_repo.go` ListWithPendingMilestones and UpsertDiscovered read `time.Now()` themselves instead of a `now` the caller passes.

## Goals / Non-Goals

**Goals:**
- Every rule in the entity delta specs is a method or function in `internal/entity` with one unit test per scenario, and the repository or client that decided it calls it.
- The term "entity operation" no longer appears in any document, schema, script or comment that a person maintains (an applied migration's text is fixed by its checksum).

**Non-Goals:**
- Changing any outcome, error code, query, lock or index. The contract tests of the touched repositories stay as they are and are the evidence.
- Moving filtering, ordering or counting that only the store evaluates at scale (a search ranking, a visibility filter, a count of tickets). They stay in SQL; the behavior's contract states them.
- Moving the interfaces of the behaviors out of `internal/entity`: declaring a behavior's interface in the entity layer is the intended shape.
- Renaming spec directories: a behavior's directory is still its method name.

## Decisions

### D1. A store fact is an argument, read under the same lock as today

Each rule takes the facts it cannot know from the entity as arguments: whether the source Event is the last of a Series with a TicketSale, whether an Order is disputed, the user's existing entry and held tickets, the resolved Area and its country's zones, the current instant. The repository keeps reading each fact where it does today (inside the same transaction, after the same lock) and calls the rule right after, so the time of check and the time of use do not move apart. For the merge, the repository keeps the order of today's checks: the different-Event, Venue and date checks come before the Series lock, so a refused merge never waits for or fails on that lock.

Alternative: a snapshot struct per rule (as `ResaleCreateSnapshot`). Used where a rule takes three or more facts (lottery entry); a rule with one fact takes it as a plain argument. Where today's code reads the fact only after cheaper checks pass (the last-event fact of a merge, the Disputes of a refund, the country's zones of a discovered event), the rule takes a function that reads it, so a refused or already decided case still takes no lock and runs no query.

### D2. One rule, one place

The card-authorization check exists twice (lottery and resale). It becomes one Order rule both repositories call. A rule a behavior spec states again (for example "One entry per account, sale and event") names the entity rule instead of restating it, so the spec and the code each state it once.

### D3. The clock comes from the caller

`ListWithPendingMilestones` and `UpsertDiscovered` take `now` from their callers like the other time-dependent behaviors; their usecases already have a clock (`time.Now` injected). This is a signature change of two repository methods and their interface in `internal/entity`, with the mocks regenerated.

### D4. "Entity behavior" in the schema

The schema's slot `components/entity/<entity>/<operation>/spec.md` becomes `.../<behavior>/spec.md` and is described as "one named behavior of the entity: a method on an interface the entity layer declares (a store access, a lookup in an external catalog, or a computation). Whether a store or a service realizes it is the implementation's concern; the business rules it applies are the entity's own pure logic, stated in the entity spec". Every other sentence that says operation for this slot says behavior. `scripts/check-diagrams.py` counts "distinct entity behaviors (<Entity>.<Behavior>)". The `<Entity>.<Operation>` notation of the events table ("announced by") becomes `<Entity>.<Behavior>` with the same values (`Order.Issue`).

## Risks / Trade-offs

- [A moved rule changes an error code or the order of two checks] → The repository contract tests that cover each rule today run unchanged; the order of checks is part of each entity requirement and of D1.
- [The term appears in an active change's artifacts] → Active changes keep their text; the archive of each carries it into the main specs, where the next change that touches the spec fixes it. Main specs and the schema are corrected now.
- [An applied migration's comment still says "entity operations"] → Left as is on purpose; `schema.sql`'s table comment, which is the living description, is corrected.

## Migration Plan

1. specification: this plan PR (the delta specs), then a pull request for section 1 of tasks.md (schema, docs, scripts, main spec wording). Merging that changes the schema every later change is written in.
2. backend: one pull request per group of rules in `tasks.md`, each with its entity tests; the only migration rewrites the `watermill_events_outbox` table comment (task 2.1) and changes no schema. Each merge reaches prod through the usual release; nothing a user sees changes.
3. cloud-provisioning: the comment change; merging it runs the dev `pulumi up`, which has nothing to apply.
4. Rollback: revert the backend pull request; the specs stay valid since they state today's behavior.
