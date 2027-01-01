## Why

The public launch brings callers who use the product in ways nobody planned. Today a limit counts the requests of one caller, but not what a request sets off: an email, a paid search, a payment, a new artist to look up, a message to every receiver. One caller within the request limit can therefore use up something every fan shares.

Two of these shared things stop for everyone at once: the paid search stops for the rest of the month when its spending limit is reached, and the email service may suspend an account that sends too many unwanted emails.

## What Changes

- **Limits that count effects**: a new entity, LimitedAction, records an action that costs something, and refuses it once its limit is used up. It is kept in the database, so a deployment or a second instance does not start the count again.
- **Emails**: one address gets at most 3 verification emails in 60 minutes, and one User asks for at most 10 in 24 hours. Today only 3 in 10 minutes per User are limited.
- **Paid searches**: each of the three places that start one gets a limit: 40 artists in a daily run, 10 in the daily ticket sale run, and 600 in 30 days for searches that fans' actions start. An artist is due 4, 7 or 14 days after its last search or find, as today. What does not fit waits for a later daily run, and the artist that has been due longest goes first. 40 a day serve about 290 followed artists without a delay; today 173 are followed. This also settles liverty-music/backend#864.
- **New artists**: name search and similar artists together register at most 1,500 new artists in 60 minutes, which is less than the look-ups after a registration can work off. Search keeps answering beyond that.
- **Payments**: one User starts at most 20 payments in 24 hours, counted when the payment starts. Stripe itself limits how many cards are tried on one payment.
- **Requests**: the existing limit per signed-in fan goes from 100 to 10 a second, with a burst of 100.
- **Push subscriptions**: only addresses of the browsers' own push services are accepted, and a fan keeps at most 10.
- **Sizes**: a request to the fan API and a notice from the payment provider have a maximum size, and every text in a request a maximum length.
- **Slow payment provider**: starting a paid plan no longer keeps a database connection while the payment provider answers, so a slow provider does not slow down other fans.

Nobody has to change how they use the app. The limits are meant to stay above ordinary use; design.md gives the measurements behind them and says which are estimates.

## Capabilities

### New Capabilities

- `components/entity/limited-action`: an action that costs something, and how many of them fit in a time
- `components/entity/limited-action/record`: counts an action, or refuses it
- `components/entity/concert-search/list-by-artists`: the searches of many artists in one read
- `components/infrastructure/fan/api/server/request-size`: the largest request and the longest text the fan API reads

### Modified Capabilities

- `components/usecase/email-verification/create`: limits per address and per day
- `components/usecase/concert/search-new-concerts` (also Purpose): at most 40 artists in a daily run, the longest overdue first, and at most 600 searches in 30 days started by fans' actions
- `components/entity/concert-search`: the time since when a search is due
- `components/entity/follow/list-all`: also returns the time of the oldest follow of each artist
- `components/usecase/concert/search-new-concerts-on-first-follow`, `components/usecase/ticket-sale/discover-on-tracking`: what happens when those 600 are used up
- `components/usecase/ticket-sale/discover-for-artist` (also Purpose): at most 10 artists searched in a daily run
- `components/usecase/artist/search`, `components/usecase/artist/list-similar`: at most 1,500 new artists in 60 minutes
- `components/usecase/follow-plan/subscribe`, `components/usecase/checkout/authorize-card`, `components/usecase/lottery-entry/authorize-card`, `components/usecase/resale-entry/authorize-card`: the limit on payments
- `components/entity/push-subscription`, `components/entity/push-subscription/create`: known push services, at most 10 per fan
- `components/adapter/fan/api/webhook/payment-events`: the size of a notice
- `components/infrastructure/fan/api/server/rate-limiting`: the lower limit per signed-in fan
- `components/infrastructure/backend/process/database-waits`: no database change stays open during a call to an external system

`FollowPlan.StartSubscription`, `FollowPlan.SetCustomerEmail`, `ConcertSearch` and `TicketSaleSearch` are used as they are. `usecase/user/request-passkey-recovery` keeps its requirement; its count moves to LimitedAction.

## Impact

- **specification**: maximum lengths in `rpc.artist.v1`, `rpc.email_verification.v1` and `rpc.user.v1`. No message changes its shape.
- **backend**: fan API, webhook server, workflow worker, both daily search jobs; one new table.
- **frontend**: no new screen. The existing messages for ResourceExhausted are checked where a new limit can answer with it.
- **Analytics**: no new event. No screen or fan action is added; a refused call is in the access log.
- **Other changes**: `prepare-production-for-public-launch` owns the limit per client address at the edge, the number of instances and the alerts on spending and emails. This change does not repeat them. Both edit "Per-user rate limiting for authenticated endpoints"; the one archived second takes over the text of the first.
