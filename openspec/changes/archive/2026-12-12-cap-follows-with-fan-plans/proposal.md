## Why

Every artist a fan follows is checked for new concerts on a schedule, and that check is the platform's largest variable cost (about 13 JPY per followed artist per month after the 2026-12 move to the cheaper search tier). Nothing limits how many artists one fan may follow. In production, 9 out of 10 followed artists are followed by one fan only, so one fan who follows hundreds of artists can use up the monthly search budget, and once it is used up, the search stops for every fan. Before the app is opened to the public, follows need a limit that keeps the shared budget fair, and fans who want to follow more need a way to pay for it.

## What Changes

- **Follow plans.** Every fan has one follow plan, named after the size of a live venue:
  - LIVE HOUSE: free, up to 30 artists. Every fan and every guest starts here.
  - HALL: 300 JPY a month (tax included), up to 50 artists.
  - ARENA: 700 JPY a month (tax included), up to 100 artists.

  There is no unlimited plan. A plan is a ceiling the fan chooses, and the charge never changes because of how many artists the fan follows.
- **Following stops at the limit.** A follow beyond the fan's limit is refused. The fan is shown the plans in a sheet and can choose a bigger one there; after paying, the artist they tapped is followed. A guest is limited to 30 follows and is invited to sign up instead. A fan who already follows more than their limit keeps those follows but cannot add more.
- **50 new follows a day.** A fan can newly follow at most 50 artists per day (JST), counting artists they unfollowed again. Without this cap, a fan could follow and unfollow repeatedly and start a first concert search each time.
- **Plan screen.** A new screen, opened from Settings and from My Artists, shows how many artists the fan follows, explains why bigger plans cost money, and lists the plans. The Discovery limit sheet uses the same plan list. Choosing a bigger plan charges the fan at once. Choosing a smaller plan takes effect when the paid period ends. The fan can update their card and see receipts on the payment provider's billing page.
- **Choosing which artists to keep.** When a smaller plan would leave the fan over the new limit, the fan picks which artists to keep before the period ends. The list starts with the artists the fan is most enthusiastic about (highest hype level) already picked. When the plan drops without a choice, because payment failed or the fan did not pick, the app keeps the artists by hype level and unfollows the rest.
- **My Artists shows the remaining room only when it runs low.** A card appears when 3 or fewer follows remain and opens the Plan screen.
- **Less frequent checks for quiet artists.** An artist with no new concert found in the last 30 days, or never found, is checked at most once every 7 days instead of every 96 hours.
- **Legal pages.** A new 特商法 表記 (Specified Commercial Transactions Act disclosure) page for Liverty Music as the seller of the plans, and the Terms of Service state the plan terms: monthly auto-renewal, how to cancel, no refund for the rest of a period, and how follows are removed when a plan drops.
- **Account deletion** ends a paid plan at once, without refunding the rest of the period, and the delete-account screen says so.
- The wording never mentions AI. The Plan screen explains the cost as checking artists' official sites and ticket information for new concerts.

## Capabilities

### New Capabilities

- `components/entity/follow-plan`: the FollowPlan entity: tiers, their follow limits and prices, payment status, the tier for the next period, and which follows are kept when the limit drops.
- `components/entity/follow-plan/get-by-user-id`: reads a fan's FollowPlan.
- `components/entity/follow-plan/upsert`: stores a fan's FollowPlan as the payment provider reports it.
- `components/entity/follow-plan/set-kept-artists`: stores the artists the fan chose to keep.
- `components/entity/follow-plan/start-subscription`: starts a paid plan with the payment provider, pending the fan's payment.
- `components/entity/follow-plan/change-subscription`: moves a paid plan to another tier at the payment provider.
- `components/entity/follow-plan/end-subscriptions`: ends every subscription of a paying customer at once at the payment provider.
- `components/entity/follow-plan/get-subscription`: reads a paid plan's current state from the payment provider.
- `components/entity/follow-plan/create-billing-page-link`: makes a link to the payment provider's billing page for the fan.
- `components/usecase/follow-plan/get`: returns the fan's FollowPlan, a new LiveHouse one when none is stored.
- `components/usecase/follow-plan/subscribe`: starts paying for HALL or ARENA.
- `components/usecase/follow-plan/set-tier`: moves a paid fan to another tier.
- `components/usecase/follow-plan/set-kept-artists`: records the artists to keep when the plan drops.
- `components/usecase/follow-plan/open-billing-page`: returns the billing page link.
- `components/usecase/follow-plan/sync`: applies the payment provider's state to the FollowPlan and unfollows the artists beyond a lower limit.
- `components/adapter/fan/api/rpc/follow-plan`: the fan's follow plan service.
- `components/infrastructure/fan/web/route/plan`: the Plan screen and the screen for choosing which artists to keep.
- `components/infrastructure/fan/web/global/plan-list`: the plan list shared by the Plan screen and the follow-limit sheet, with the payment confirmation.
- `components/infrastructure/fan/web/global/follow-limit-sheet`: the sheet shown when a follow is refused at the limit.
- `stories/choose-a-follow-plan`: a fan reaches the limit, chooses a bigger plan, pays, and later goes back to a smaller plan.

### Modified Capabilities

- `components/entity/follow` (Purpose): adds the create time (`create_time`), which decides the order of follows with the same hype level when a plan drops.
- `components/entity/follow/list-by-user`: returns each Follow's create time, which Sync needs for the keep order.
- `components/entity/follow/follow`: fails with NotFound for an unknown fan or artist, so FailedPrecondition means only the limit; refuses a follow at the limit of the fan's plan (FailedPrecondition) and after 50 new follows in the day (ResourceExhausted).
- `components/usecase/follow/follow` (Purpose): passes on both refusals; its sequence diagram's failure note gains FailedPrecondition and ResourceExhausted at archive.
- `components/usecase/concert/search-new-concerts`: an artist with no find in 30 days is fresh for 7 days.
- `components/adapter/fan/api/webhook/payment-events`: subscription notices start FollowPlanUseCase.Sync.
- `components/usecase/user/delete`: ends every subscription of the fan before removing the User.
- `components/infrastructure/fan/web/route/discovery`: a follow at the limit opens the follow-limit sheet; the daily cap shows a message.
- `components/infrastructure/fan/web/route/concert`: a performer's follow control at the limit opens the follow-limit sheet.
- `components/infrastructure/fan/web/global/bottom-sheet`: the concert sheet's Follow button at the limit opens the follow-limit sheet.
- `components/infrastructure/fan/web/route/my-artists`: the remaining-follows card.
- `components/infrastructure/fan/web/route/settings`: the Plan row in the Account section.
- `components/infrastructure/fan/web/route/delete-account`: the notice that a paid plan ends without a refund.
- `components/infrastructure/fan/web/route/legal`: the 特商法 表記 route.
- `components/infrastructure/fan/web/global/legal-document`: the 特商法 表記 content and the plan terms in the Terms of Service.
- `stories/merge-guest-data-on-signup`: guest follows that do not fit the account's limit are not carried over and are not retried.

Unchanged: `components/entity/follow/unfollow` (Sync uses it as it is); `components/adapter/fan/api/rpc/follow` (it already passes the usecase's error codes through); `stories/follow-an-artist` (the limit is told in `stories/choose-a-follow-plan`).

## Impact

- **specification**: new FollowPlan entity and FollowPlanService in proto, released before backend and frontend build against them.
- **backend**: new `follow_plans` table and a record of new follows per day (migrations apply to prod on merge); FollowPlan store and payment provider adapter (subscriptions, checkout, billing page); FollowPlanUseCase; follow limit in Follow.Follow; webhook handling of subscription notices; the 7-day freshness for quiet artists; plan ending in account deletion.
- **frontend**: Plan screen, keep picker, shared plan list, follow-limit sheet, guest limit, My Artists card, Settings row, 特商法 表記 page, Terms of Service text, delete-account notice.
- **cloud-provisioning**: the payment provider's product and prices for HALL and ARENA, billing settings (retries, cancel after failed retries, billing page), the webhook's subscription events, and the backend's price configuration.
- **Owner input**: Liverty Music's 特商法 表記 details (seller name, representative, address, contact) are the owner's to provide.
- **Real money**: like ticket sales, plans charge real money only after the payment account leaves test mode, which `payments-legal-compliance` gates. Until then plans run in test mode, and the follow limit protects the search budget on its own.
