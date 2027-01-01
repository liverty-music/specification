## Context

See proposal.md for the motivation. Read in the backend and frontend on 2027-01-01; nothing was reproduced yet.

- `PlanCheckoutStart` releases the fan's holding Checkout when the count or the sale differs, and `NewCheckout` gives the new one 15 minutes from now. Nothing counts holds that ended without a purchase.
- Sales ask only `IsEventPublished`. `OrganizerUseCase.Deactivate` turns off the members' identities and frees the Artists, but leaves the Organizer's Events PUBLISHED and its Settlements Held.
- `Event.CheckNamedByDraft` compares Venue and date, not performers.
- `checkout-route.ts` and `new-lottery-entry-route.ts` show "not found" for every failed load. `concert-route.ts` reads the sales once.
- A Series' source page is checked for the form of a URI only. The fan app links it as it is; the admin console already passes it through `sanitizeUrl`. The Content-Security-Policy of the fan app most likely blocks script addresses, which was not tested.

## Goals / Non-Goals

**Goals:** tickets go to fans who buy; no new money for an Organizer that was turned off; an Organizer acts only for its own Artists.

**Non-Goals:**

- Cancelling the concerts of a deactivated Organizer, refunding its fans or deciding what happens to the withheld money. No admin can cancel a concert today. This is the owner's decision (Open Questions).
- Stopping an order that was placed, or an entry that had won, before the deactivation. Each ends within minutes and is refunded like any other if need be.
- One person with many accounts. Sales that need it use identity verification.

## Decisions

### 1. The hold expiry moves with a replacement

`PlanCheckoutStart` returns the replaced Checkout's hold expiry and `NewCheckout` takes it. Nothing else has to know that a Checkout replaced another: Checkouts of one User and TicketStock with the same hold expiry are one hold.

### 2. Three holds per User and Event in 24 hours

A hold starts with the first Checkout of a chain of replacements. All of them share its hold expiry, so the start is the hold expiry minus 15 minutes, whichever Checkout is read. `GetOrCreateHeld` counts the distinct pairs of TicketStock and hold expiry among the User's Expired and Released Checkouts of the Event whose hold started in the last 24 hours, and leaves out a pair that also has a Committed or Completed Checkout, which is a hold that led to a purchase. It counts after `lockUserForOrder`, which every start, entry and order of a User takes, so two starts at once cannot both pass. Expired but still Held Checkouts count as ended.

Three holds are 45 minutes, enough to fetch another card or ask a friend, and a fan who only changes the count uses one. A fan whose payment fails after the order was placed uses one as well.

Alternatives: a CAPTCHA (bothers every fan, does not stop a person); a waiting time after each hold (punishes the first mistake).

specification#1515 would end a hold when the fan leaves the checkout. Three short visits would then use up the three holds, so that issue has to change the rule to a total of 45 minutes held.

### 3. One question for selling: `Event.IsEventOnSale`

The port that answers `IsEventPublished` gets a second method with one query over Event, Series and Organizer. Everything that takes new money asks it instead of `IsEventPublished`. Scanners and `OrderUseCase.Issue` keep asking `IsEventPublished`, so tickets already sold are admitted.

Alternative: `Deactivate` cancels the Events. Cancelling starts refunds and tells every fan that the concert is off, which may be false: the concert can go on without Liverty Music.

### 4. Draws end the entries

An Organizer cannot be reactivated, so entries would wait for ever and their card authorizations would lapse. The draw ends them as lost, with the reason "sale stopped". "Concert cancelled" would be a false statement to fans. An entry whose card was authorized before the deactivation is refused when it is stored: `LotteryEntry.Create` asks the same question as `AuthorizeCard`. A resale entry stored in that moment ends at the next draw.

### 5. A discovered Event needs a performer of the Organizer

`Event.CheckNamedByDraft` also takes the Organizer's Artists and the Artists other Organizers represent, both read in the transaction that stores the draft, with the association rows locked `FOR SHARE`.

One shared performer is enough because a festival's organizer seldom represents all performers. The price: an Organizer that represents one performer of a festival can prepare the whole festival. An admin links Artists to Organizers by hand, so this needs a contract first.

### 6. Source pages

`Series` validates the source page when it is made. Search drops an unusable one and keeps the Concert. The fan app passes it through `sanitizeUrl` too, for rows stored before.

### 7. The Concert page follows the sale

A timer runs to the next start or end time among the sales the page already has (`TicketSale.start_time`, `end_time` of `TicketSaleService.ListByEvent`), at most 24 hours ahead, plus a random 0 to 3 seconds after a start. `visibilitychange` covers a sleeping phone. The device's clock can be wrong: when the answer still shows the sale as not open, the page asks again every 5 seconds, at most 3 times.

### 8. What fans are told

`CheckoutService.Start` answers the fourth hold with FailedPrecondition and a new message `HoldLimitReached` with `retry_time` (24 hours after the first of the three holds started), sent as a Connect error detail. The checkout has no such detail today and infers the reason by reading the sales again, which would name the per-account limit here. The backend and the fan app use error details for the first time.

### 9. Delivery

- **Preview:** no. No new screen; CI covers the cases, and ticket sales are not open.
- **Approval before archive:** yes, because the change decides who may buy and who is paid.

## Risks / Trade-offs

- [A fan with bad luck is locked out for a day] → The count step says so before the first hold, and the page names the time. Another date of the tour is not affected.
- [Entries end although the deactivation was a mistake] → Deactivating asks the admin to confirm; fans can enter a new sale.

## Migration Plan

Proto release, then the backend with the migration for the two lost reasons, then the fan web app. Before the backend release, a read-only query counts stored source pages that break decision 6; they are emptied by a migration when there are any. Rollback: the previous images ignore the new values, which occur only after a deactivation.

## Open Questions

For the owner, before the first Organizer sells tickets, none of them blocking this change:

- Does a concert of a deactivated Organizer go ahead for fans who hold tickets, or does Liverty Music cancel and refund? Cancelling needs a new admin operation.
- Who gets the withheld money, and after how long?
