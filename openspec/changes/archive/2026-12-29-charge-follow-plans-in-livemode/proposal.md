## Why

Production still charges against a Stripe sandbox, so FollowPlan (HALL 300 JPY, ARENA 700 JPY a month) earns nothing, and after the public launch anyone could get ARENA with a published test card and drive the Gemini API cost that the follow limits exist to cap. Ticket sales wait for partner artists and their legal conditions, but Liverty Music sells FollowPlan itself, so FollowPlan can be charged for real first.

## What Changes

- Production switches to the live Stripe account `pannpers.dev` for FollowPlan only. One live account serves Liverty Music; no second account and no Stripe Organization is added.
- Until the switch, production does not sell HALL and ARENA: the plan list says they are being prepared, and the server refuses to start a paid plan. The switch opens them without another setting.
- The live keys are restricted keys. The backend's key can charge FollowPlan and cannot charge tickets, pay Organizers or refund. Pulumi gets a key of its own for the Stripe objects it manages. A backend process refuses to start in live mode with an unrestricted key.
- The Privacy Policy names Stripe as the payment processor, and the Terms of Service no longer justify the limit of liability by the service being free.
- The sandbox records in the production database (test purchases, the test sale, two test subscriptions, the test Organizer) are removed before the switch.
- The cutover runbook is rewritten for FollowPlan only, and the documents that disagree about which account production uses are corrected.
- **BREAKING** for testing: after the switch, tickets can no longer be bought in production, not even as a test. Ticket sales are verified in the `ci` sandbox until `payments-legal-compliance` opens them.
- A payment starts only when the fan pays, and the fan completes an upgrade in the app when the saved card is declined or its issuer asks for 3D Secure. A disputed plan payment, or one the issuer warns about, stops the plan's renewal.
- `payments-legal-compliance` becomes the gate for ticket sales only; the obligations FollowPlan needs move here.

No analytics event is added: `follow_limit.shown` and `follow_plan.chosen` already measure the demand and the choice, and a tier that is not on sale has no button to measure.

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/payment-mode`: in live mode a backend process accepts only a restricted payment key. (`prepare-production-for-public-launch` adds the mode check to the same capability; the two sets of requirements do not overlap, so either change may archive first.)
- `components/entity/follow-plan/set-customer-email`: stores the fan's email address on the customer at Stripe.
- `components/entity/follow-plan/get-subscription-id-by-payment`: finds the plan a payment was made for.
- `components/usecase/follow-plan/stop-renewal`: ends a plan with its period after a dispute or a fraud warning.

### Modified Capabilities

- `components/entity/follow-plan`: the service does not start with a key that may not read the prices, which a restricted key makes possible.
- `components/usecase/follow-plan/subscribe`: no paid plan starts in production while its payment mode is test; the fan's email address goes to Stripe for payment emails.
- `components/entity/follow-plan/end-subscriptions`, `components/usecase/follow-plan/sync`: an account's deletion removes that address and ends every subscription, one the fan never paid included.
- `components/entity/follow-plan/change-subscription`, `components/entity/follow-plan/get-subscription`, `components/usecase/follow-plan/set-tier`: an upgrade the saved card does not pay waits for the fan's payment instead of failing.
- `components/adapter/fan/api/webhook/payment-events`: a dispute or fraud warning on a plan payment stops the renewal.
- `components/infrastructure/fan/web/global/plan-list`: a paid tier that is not on sale has no button and says so; the payment starts with the payment button; the upgrade sheet completes 3D Secure or takes another card.
- `components/infrastructure/fan/web/global/follow-limit-sheet`: while HALL and ARENA are not on sale, the sheet suggests neither to a fan nor to a guest.
- `components/infrastructure/fan/web/route/plan`, `components/infrastructure/fan/web/route/my-artists`: the texts that lead to the plans hold before and after the sale opens.
- `components/adapter/fan/api/rpc/follow-plan`: the response says whether the billing page is available, and the Plan screen offers it from that, so a fan back on LIVE HOUSE can still read past receipts.
- `components/infrastructure/fan/web/global/legal-document`: the Privacy Policy names Stripe; the limit of liability covers paid plans.

Selling is not an attribute of the FollowPlan: whether the environment sells paid plans is not a property of a fan's plan. The other FollowPlan usecases serve fans who already pay, of whom there are none in production once the sandbox records are gone.

## Impact

- backend: `pkg/config` (key check), `FollowPlanUseCase.Subscribe`, one data migration, a sandbox test of the restricted key, `docs/stripe-sandbox-e2e.md`.
- frontend: plan list, follow-limit sheet, legal texts in ja and en.
- cloud-provisioning: a second Stripe key in `src/stripe/resources.ts`, a GitHub Actions secret, prod overlay values, runbooks.
- specification: `payments-legal-compliance` tasks, design and delta.
- Owner: the live account's review and settings, the keys, two prod `pulumi up`, one real purchase.
- proto: `FollowPlan.billing_page_available`, so that the app can offer the billing page to a fan whose paid plan has ended (added after the first real purchase); `SetTierResponse.payment_confirmation_secret`.
