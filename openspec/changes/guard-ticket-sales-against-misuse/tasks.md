Each code task lands its tests, one per scenario of the specs it names, marked with the scenario.

## 1. specification: messages

- [ ] 1.1 Add `HoldLimitReached` with `retry_time` to `rpc.checkout.v1`, documented at `Start`, and "sale stopped" to `LotteryEntryLostReason` and `ResaleEntryLostReason`. Verify with `buf lint` and `buf breaking`, and that the release publishes the schema.

## 2. backend: holds (components/entity/checkout, components/entity/checkout/get-or-create-held, components/adapter/fan/api/rpc/checkout)

- [ ] 2.1 The hold expiry of a replacement and the limit of three holds (design decisions 1, 2 and 8). Verify with one test per scenario and a database test in which two starts of one User run at once and only one passes.

## 3. backend: events on sale (components/entity/event/is-event-on-sale)

- [ ] 3.1 `IsEventOnSale`, used by the six usecases that take new money or show sales and by `LotteryEntry.Create` (design decisions 3 and 4). Verify with one test per scenario, and that a Scanner still admits a Ticket of a deactivated Organizer's Event.
- [ ] 3.2 The lottery and resale draws with the new lost reason, its migration, and its email and Notification text in Japanese and English. Verify with one test per scenario.
- [ ] 3.3 `ReleaseDueSettlements` withholds. Verify with one test per scenario.

## 4. backend: Series (components/entity/series, components/usecase/concert/list-by-place, components/entity/concert/search)

- [ ] 4.1 The performer rule in CreateDraft and Update, and the filter in ListByPlace (design decision 5). Verify with one test per scenario and a database test in which an Artist is associated with another Organizer at the same moment.
- [ ] 4.2 The source page rule in Series and Search. Count stored rows that break it with a read-only query in production and record the number in design.md; add the migration when it is not zero. Verify with one test per scenario.

## 5. backend: release

- [ ] 5.1 Release. Verify that the migration is applied, the rollout is complete and the logs show no new error, and run the Stripe Sandbox E2E workflow.

## 6. frontend: fan web app

- [ ] 6.1 Failed loads on the checkout and the lottery entry screen, like `new-resale-entry-route.ts`. Verify with one test per scenario and with Playwright in a local build whose server refuses the first call.
- [ ] 6.2 The limit on holds on the checkout, in Japanese and English. Verify with one test per scenario and with Playwright in a local build.
- [ ] 6.3 The ticket section follows the sale window (design decision 7). Verify with one test per scenario and with Playwright and a fake clock.
- [ ] 6.4 The text for "sale stopped" on the entry results, and `sanitizeUrl` for the source page. Verify with component tests, one per scenario of components/infrastructure/fan/web/global/concert-sheet.
- [ ] 6.5 Release. Verify in production that the Concert, checkout and lottery entry screens open.

## 7. specification: diagrams

- [ ] 7.1 Update the Purpose sections the proposal names with "also Purpose". Verify with `openspec validate --specs --strict`.
