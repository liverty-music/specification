# Tasks

## 1. Owner: the live account

- [x] 1.1 Owner: log in to the Stripe Dashboard and read, or let a session read: whether `pannpers.dev` is activated for live payments, its public business name, statement descriptor, support address and Connect status, which account the key `pk_test_51UAmbzLhlskSSXf…` belongs to, and whether another business takes payments there; record the answers in design.md
- [x] 1.2 Owner: if the account is not activated, submit it for review today (business: a concert notification service with monthly plans; site: `https://liverty-music.app`, seller disclosure: `/legal/commercial-transactions`). The sections below do not wait for the result, except 6

## 2. backend: paid plans off sale in test mode, restricted key

- [x] 2.1 Refuse Subscribe in production while `STRIPE_MODE` is `test` (design.md decision 2), wired from the config in `internal/di` for fan-api and its preview lane; verify unit tests annotated with "Production in test mode", "Production in live mode" and "Another environment in test mode"
- [x] 2.2 Refuse an unrestricted key in live mode in `validateStripeMode`; verify unit tests annotated with "Unrestricted live key", "Restricted live key" and "Unrestricted test key", and that the error holds no part of the key. Add a unit test that a refused read of a Price (403) stops the start, annotated "The key may not read the prices", and one that the same refusal at the check before the first charge fails with Internal, annotated "The refusal shows only after the start"
- [x] 2.3 Owner: in the `ci` sandbox create a restricted key with exactly the backend permissions of design.md decision 3, and store it in ESC `liverty-music/prod` as `pulumiConfig.stripeTestFollowPlanKey` from a file
- [x] 2.4 Add a sandbox test that runs every FollowPlan request of the production adapter with that key (`STRIPE_FOLLOW_PLAN_KEY`; the unrestricted `ci` key prepares and cleans up) and checks that creating a PaymentIntent, a Transfer and a Refund is refused for lack of permission; skip it when the key is absent; run it with the key read from ESC into the environment, correct the permission list in design.md from what Stripe answers, and stop for the owner if PaymentIntents write is needed
- [x] 2.5 Merge and release 2.1 and 2.2; verify read-only that every backend workload runs the release and started, and that no Subscribe has succeeded since

## 3. frontend: plan list and legal texts

- [x] 3.1 Plan list: no このプランにする button and the 準備中 sentence in production unless the publishable key is a live key, in ja and en, with a story for the state; verify tests annotated with "Paid tiers not on sale yet" and "Paid tiers on sale"
- [x] 3.2 Follow-limit sheet, ja and en: while paid plans are not on sale, name only unfollowing to a fan and no plan to a guest; verify a test annotated with "Paid plans not on sale" Reword the texts that lead to the plans (Plan screen, My Artists card, guest help on Discovery and My Artists) so that they are true before and after the sale opens
- [x] 3.3 Privacy Policy, ja and en: Stripe as a processor, the plan information collected and its purpose, the 越境移転, the plan payment among the screens that send data to Stripe, the retention of payment records; take the operating company and the country from Stripe's own privacy pages and the years from the National Tax Agency, and cite both in the pull request; verify a test for "Stripe disclosed before a plan is paid"
- [x] 3.4 Terms of Service, ja and en: remove the reference to a free service from the limit of liability and update the revision date; verify a test for "Limit of liability"
- [x] 3.5 Release; verify in production, signed in as a LIVE HOUSE fan, that the Plan screen shows the 準備中 sentence without buttons and that the three legal pages show the new texts
- [x] 3.6 Show the card issuer's 3D Secure window above the payment sheet (found in 6.6 on 2026-12-28: Stripe.js opens its window in the top layer only when the page has a `dialog[open]`, and the sheet, a popover, had no `open`); verify a test annotated with "The bank asks for a code" that fails without the fix, then release

- [x] 3.7 Privacy Policy, ja and en: the email address among the data sent to Stripe and payment emails among the purposes (found in 6.6 on 2026-12-28: Stripe had no address to send receipts or failed-payment emails to), with a new revision date; verify the test of "Stripe disclosed before a plan is paid", and release it no later than 5.6

## 4. cloud-provisioning: Pulumi's own key and the runbooks

- [x] 4.1 Read `stripeResourcesKey` for the account provider in `src/stripe/resources.ts` instead of `stripeSecretKey`, required in prod, and publish `stripeTestFollowPlanKey` as the backend repository's Actions secret `STRIPE_TEST_FOLLOW_PLAN_KEY`; verify unit tests that the seven resources use the right provider and that a missing key fails with its name
- [x] 4.2 Owner: before the merge of 4.1, create a restricted key with the `stripeResourcesKey` permissions in the account production uses today and store it in ESC from a file
- [x] 4.3 Rewrite `docs/runbooks/stripe-livemode-cutover.md` for FollowPlan only: the three restricted keys with their permissions and access policies instead of `sk_live_`, Connect left off, a real HALL purchase, change of tier, cancellation and refund as the check, the gate being this change; add the section on payment records (design.md decision 6); verify a reader can follow it without another document
- [x] 4.4 Say in `docs/runbooks/prod-image-tag-pinning.md` that a payment on the preview hostname charges real money once production is live, and update the account names and the settings table in `docs/runbooks/stripe-follow-plans.md`
- [x] 4.5 Merge, then the owner runs the prod `pulumi up`; the preview must show no replacement of a Stripe resource. Verify that the backend's Actions secret `STRIPE_TEST_FOLLOW_PLAN_KEY` exists

## 5. backend: nightly check of the key, removal of the sandbox records

- [x] 5.1 Pass the Actions secret `STRIPE_TEST_FOLLOW_PLAN_KEY` (published by 4.5) as `STRIPE_FOLLOW_PLAN_KEY` in `stripe-sandbox-e2e.yml`, failing when it is missing, and correct the account table and the key section of `docs/stripe-sandbox-e2e.md`; verify that a dispatched Stripe Sandbox E2E runs the test of 2.4 and passes
- [x] 5.2 Check what cancelling the two sandbox subscriptions does to the fans' follows, and order it against the migration (design.md decision 4: cancelled in 6.7, after the switch, so no follow is lost)
- [x] 5.3 Write the data migration of design.md decision 4 after counting, read-only, every table that refers to the E2E Organizer's orders; verify on a database filled with the same shape that it deletes all of them, leaves other Series and the follows of a fan on a paid plan alone, and aborts when an order belongs to another Organizer
- [x] 5.4 Owner: approve the deletion in this session, from the counts by table; then merge, and verify read-only that AtlasMigration is ready, that no row holds a sandbox id (the query of the runbook's step 2 returns 0 for every table)
- [x] 5.5 Owner: in the admin console deactivate, then delete the Organizer "E2E Test", after the session has checked that no scheduled test in production uses it; verify read-only that `organizers` is empty and that no sale is open

- [x] 5.6 Give the fan's email address to Stripe when a subscription starts, and remove it from the Customer when the account is deleted; verify tests of the new scenarios of set-customer-email, end-subscriptions and Subscribe, the nightly restricted-key test against the sandbox, then release

## 6. cloud-provisioning: switch to live (after 1.2 is approved and 2 to 5 are done)

- [x] 6.1 Owner: set the live account's business name, statement descriptor, support address, customer emails in Japanese with receipts, and check the failed-payment settings, as the runbook's step 1 says; leave Connect off; complete the PCI form if the Dashboard asks for one, and accept or confirm the data processing agreement. Done on 2026-12-28; the support address stays empty by the owner's decision (design.md decision 1), and Stripe lists no open task
- [x] 6.2 Owner: create the three live restricted keys with access policies and store them in ESC from files
- [x] 6.3 Prepare the Kubernetes pull request (`STRIPE_MODE=live`, `pk_live_…`; liverty-music/cloud-provisioning#948) and the pull request with the live `stripeDefaultPaymentMethodConfigurationId` (liverty-music/cloud-provisioning#947); merge the latter only once the live keys are in ESC and its preview passes, right before 6.4. A test keeps the former from merging with the sandbox's plan ids (liverty-music/cloud-provisioning#949)
- [x] 6.4 Owner: unprotect the webhook endpoint and run the prod `pulumi up` from a preview that shows exactly the seven replacements of the runbook
- [x] 6.5 Put the new Price and billing portal ids into the Kubernetes pull request and merge it at once; verify read-only that every backend Pod started with `STRIPE_MODE=live` and that the Plan screen offers HALL and ARENA
- [x] 6.6 Owner: buy HALL with a real card, open the billing page, change to ARENA, return to LIVE HOUSE, then refund and cancel in the Dashboard; verify that the fan's plan followed each step, that the webhook deliveries are all 2xx, that a receipt in Japanese arrived and that the card statement name is right. Done on 2026-12-28: every step as designed, all webhook deliveries 2xx, statement name `LIVERTY MUSIC`. The owner keeps the plan until its period ends, so the refund and the immediate cancellation were left out: the cancellation would remove follows above 30, and the nightly sandbox E2E covers the return to LIVE HOUSE. No receipt was emailed: Stripe had no address of the fan (fixed in 5.6) and the support address is empty; the billing page opens
- [x] 6.7 Owner: delete the production webhook endpoint in the sandbox, then cancel the two subscriptions there at once, and rename the sandbox to `staging`; record the live settings and the date in the runbook's table. Done on 2026-12-28 (runbook: liverty-music/cloud-provisioning#977)
- [x] 6.8 specification: add `billing_page_available` to the `FollowPlan` message and release the schema (found in 6.6: a fan back on LIVE HOUSE cannot read past receipts); verify `buf lint` and the breaking check in CI
- [x] 6.9 backend: return it as true when the FollowPlan has a provider customer id; verify a test for a fan at HALL, one back on LIVE HOUSE and one who never started paying, then release and check the rollout in production
- [x] 6.10 frontend: show お支払い方法と領収書 from it instead of from the tier; verify a test that fails without the change, then release after the backend
- [x] 6.11 cloud-provisioning: remove from the cutover runbook that the app opens the billing page only on HALL or ARENA

## 8. Payments the fan completes (design.md decisions 9 and 10; before section 7)

- [x] 8.1 specification: add `payment_confirmation_secret` to `SetTierResponse` and release the schema; verify `buf lint` and the breaking check in CI
- [x] 8.2 backend: upgrade with `pending_if_incomplete`, return the waiting charge's secret from GetSubscription and SetTier; verify the scenarios of change-subscription, get-subscription and set-tier, and the sandbox tests with an authentication-required and a declined card
- [x] 8.3 backend: GetSubscriptionIDByPayment, StopRenewal and the dispute and fraud warning notices of a plan payment; verify their scenarios, and the restricted-key test with the new requests against the sandbox
- [x] 8.4 backend: release; check the rollout in production
- [x] 8.5 frontend: create the card form without a payment, start the payment with the button, complete an upgrade in its sheet, set the form's language and colours; verify the scenarios of plan-list with tests that fail without the change
- [x] 8.6 frontend: allow in the Content Security Policy every host Stripe.js and Link need; verify a real card form, a 3D Secure payment and a declined card against a sandbox in a browser without a policy violation
- [x] 8.7 frontend: release right after 8.4; check the Plan screen in production
- [x] 8.8 cloud-provisioning: subscribe the webhook endpoint to `radar.early_fraud_warning.created`, alert an admin of a disputed plan payment, and describe in the runbooks what the admin then does and how the signing secret is replaced; verify unit tests and a prod preview that replaces no Stripe resource
- [ ] 8.9 Owner: run the prod `pulumi up`; turn on the expiring-card email and "Request 3D Secure for Billing payments that match Radar rules" in the live Dashboard, after 8.7
- [x] 8.10 specification: record the ticket-side gaps the comparison with Stripe's guides found in `payments-legal-compliance`

## 7. specification: the ticket gate

- [x] 7.1 Confirm that `payments-legal-compliance` still names, as its last step, what opens ticket sales after this change: PaymentIntents, Transfers, Refunds, Disputes and Connect permissions for the backend key, Connect turned on, and the first Organizer created only then
- [ ] 7.2 With the archive, move the Pending break of the diagram in `components/usecase/follow-plan/sync` below the `User.Get` step and its EndSubscriptions break, as its delta says (`openspec archive` does not touch a diagram); verify that the diagram and the requirements agree
