## Why

Ticket sales are not open yet, so their rules can still change without hurting anyone. Reading the code and the specs for misuse showed that the rules cover a fan who buys once, but not one who keeps tickets from others without buying, nor an Organizer who was turned off or who acts for an artist it does not represent.

## What Changes

- **Holding without buying**: a Checkout that replaces another one keeps its hold expiry, and a fan who let three holds for an Event end without buying within 24 hours cannot start a fourth.
- **A deactivated Organizer takes no more money**: nothing of it can be bought, entered, drawn or resold, and nothing is paid out to it. Tickets already sold stay valid.
- **Only one's own concert**: an Organizer can prepare a concert found by discovery only when one of its Artists performs there and no performer is represented by another Organizer.
- **Official pages are web pages**: the link of a concert can only be an http or https address that shows its real host.
- **Honest errors**: the checkout and the lottery entry screen say that loading failed and offer to try again, instead of saying that the concert does not exist.
- **The sale opens by itself**: a Concert page that is already open shows the action to buy when the sale opens, without a reload.

## Capabilities

### New Capabilities

- `components/entity/event/is-event-on-sale`: whether tickets of an Event may be sold, entered for or resold

### Modified Capabilities

- `components/entity/checkout` (also Purpose): the hold expiry of a Checkout that replaces another
- `components/entity/checkout/get-or-create-held`: the limit on holds that end without a purchase
- `components/usecase/checkout/start`, `components/usecase/order/place`, `components/usecase/lottery-entry/authorize-card`, `components/usecase/resale-entry/authorize-card`, `components/usecase/resale-listing/create`, `components/usecase/ticket-sale/list-by-event` (also Purpose diagrams): need an Event that is on sale instead of only PUBLISHED
- `components/adapter/fan/api/rpc/checkout`: the limit on holds reaches the fan with a retry time
- `components/entity/lottery-entry/create`, `components/usecase/lottery-entry/confirm`: no entry is stored for an Event that is not on sale
- `components/usecase/lottery-entry/draw`, `components/entity/lottery-entry/persist-draw-outcome`, `components/usecase/resale-entry/draw`, `components/entity/resale-entry/persist-draw-outcome`: nobody wins for an Event that is not on sale
- `components/entity/lottery-entry`, `components/entity/resale-entry` (also Purpose): the lost reason "sale stopped"
- `components/entity/notification`, `components/usecase/notification/send-lottery-loss`, `components/usecase/notification/send-resale-entry-ended`, `stories/win-tickets-in-a-lottery`: what fans are told and shown for it
- `components/usecase/settlement/release-due-settlements`: pays nothing to a deactivated Organizer
- `components/entity/series/create-draft`, `components/entity/series/update`: which discovered Event a date can be
- `components/usecase/concert/list-by-place`: shows only the concerts a member can prepare
- `components/entity/series`, `components/entity/concert/search`: a source page is a web page
- `components/infrastructure/fan/web/route/checkout`, `components/infrastructure/fan/web/route/new-lottery-entry`: failed loads, and the limit on holds
- `components/infrastructure/fan/web/global/concert-sheet`: opens only web pages
- `components/infrastructure/fan/web/route/concert`: follows the sale window while it is open

`Event.IsEventPublished` stays as it is for Scanners and for orders already placed or won. `OrganizerUseCase.Deactivate` does not change.

## Impact

- **specification**: the error detail of `CheckoutService.Start`, one value in `LotteryEntryLostReason` and one in `ResaleEntryLostReason`.
- **backend**: checkout, orders, lottery, resale, settlements, series and concert search; the two new values in the database.
- **frontend**: the checkout, lottery entry, entry result and Concert screens of the fan web app.
- **Analytics**: no new event. The existing lottery result and checkout events carry the new reasons.
- **Other changes**: `limit-what-one-caller-can-cause` limits payment attempts. specification#1515 (give tickets back when a fan leaves the checkout) has to count holds differently, see design.md. `payments-legal-compliance` owns what must be settled before sales open.
