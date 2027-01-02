## Why

The public launch brings callers who use the product in ways nobody planned. Today a limit counts the requests of one caller, but not what a request sets off: an email, a paid search, a new artist to look up. One caller within the request limit can therefore use up something every fan shares.

Two of these shared things stop for everyone at once: the paid search stops for the rest of the month when its spending limit is reached, and the email service may suspend an account that sends too many unwanted emails.

## What Changes

- **Emails**: one address gets at most 3 verification emails in 60 minutes, and one User asks for at most 10 in 24 hours. Today only 3 in 10 minutes per User are limited.
- **Paid concert searches**: fans never ask for one directly, but the first follow of an artist starts one, and every followed artist is then searched again every 4 to 14 days. A daily run searches at most 40 artists, the one that has been due longest first. A follow starts no search once 70 artists were searched in 24 hours; the artist then waits for a daily run. Today 173 artists are followed, which needs about 21 searches a day. This also settles liverty-music/backend#864.
- **New artists**: name search and similar artists register no new artist once 1,500 were registered in 60 minutes, which is less than the look-ups after a registration can work off. Search keeps answering beyond that.
- **Requests**: the existing limit per signed-in fan goes from 100 to 10 a second, with a burst of 100.
- **Push subscriptions**: only addresses of the browsers' own push services are accepted, and a fan keeps at most 10.
- **Sizes**: a request to the fan API and a notice from the payment provider have a maximum size, and every text in a request a maximum length.
- **Slow payment provider**: starting a paid plan no longer keeps a database connection while the payment provider answers, so a slow provider does not slow down other fans.

No new table, entity or service is needed: two more limits of a kind that exists, and two counts of rows that are stored already. Nobody has to change how they use the app. The limits are meant to stay above ordinary use; design.md gives the measurements behind them and says which are estimates.

## Capabilities

### New Capabilities

- `components/entity/concert-search/count-since`: how many artists were searched since a moment
- `components/entity/artist/count-registered-since`: how many artists were registered since a moment
- `components/entity/concert-search/list-by-artists`: the searches of many artists in one read
- `components/infrastructure/fan/api/server/request-size`: the largest request and the longest text the fan API reads

### Modified Capabilities

- `components/usecase/email-verification/create`: limits per address and per day
- `components/usecase/concert/search-new-concerts` (also Purpose): at most 40 artists in a daily run, the longest overdue first
- `components/entity/artist`: the id tells when the artist was registered
- `components/entity/concert-search`: the time since when a search is due
- `components/entity/follow/list-all`: also returns the time of the oldest follow of each artist
- `components/usecase/concert/search-new-concerts-on-first-follow`: no search once 70 artists were searched in 24 hours
- `components/usecase/artist/search`, `components/usecase/artist/list-similar`: no registration after 1,500 new artists in 60 minutes
- `components/usecase/follow-plan/subscribe`: the order of a fan's calls, without a lock during the call to the payment provider
- `components/usecase/user/delete`: a removal leaves no email address at the payment provider, also when one was being written
- `components/entity/follow-plan/get-subscription`: also returns the secret of a first payment that can still be made
- `components/infrastructure/backend/process/database-decisions`: drops the two calls to the payment provider that were allowed under a lock
- `components/entity/push-subscription`, `components/entity/push-subscription/create`: known push services, at most 10 per fan
- `components/adapter/fan/api/webhook/payment-events`: the size of a notice
- `components/infrastructure/fan/api/server/rate-limiting`: the lower limit per signed-in fan
- `components/infrastructure/backend/process/database-waits`: no database change stays open during a call to an external system
- `components/infrastructure/fan/web/global/email-verification-sheet`: the message after too many codes names no time, because there are now three limits
- `components/infrastructure/fan/web/global/hosted-login`: the public address of the sign-in service does not answer with its metrics

`FollowPlan.StartSubscription`, `FollowPlan.SetCustomerEmail` and the other operations of ConcertSearch are used as they are.

## Impact

- **specification**: maximum lengths in `rpc.artist.v1`, `rpc.email_verification.v1` and `rpc.user.v1`. No message changes its shape.
- **backend**: fan API, webhook server, workflow worker, the daily concert search job; one migration that lets the fan API start the new workflow.
- **frontend**: no new screen. Where a new limit can answer with ResourceExhausted, the message says to try later, and the search field takes at most 100 characters.
- **cloud-provisioning**: one setting of the sign-in service (cloud-provisioning#1044).
- **Analytics**: no new event. No screen or fan action is added; a refused call is in the access log.
- **Not included**: everything about selling tickets and about Organizers, which the public launch does not need. It is collected in an issue (specification#1847).
- **Other changes**: `prepare-production-for-public-launch` owns the limit per client address at the edge, the number of instances and the alerts on spending and emails. This change does not repeat them. Both edit "Per-user rate limiting for authenticated endpoints"; the one archived second takes over the text of the first.
