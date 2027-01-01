## Context

Production runs against the sandbox `pannpers.dev sandbox` (`cloud-provisioning/src/index.ts`, `docs/runbooks/stripe-livemode-cutover.md`). One unrestricted key, `stripeSecretKey`, serves every backend workload, the preview lane and Pulumi. The live account `pannpers.dev` exists; only its failed-payment settings are known (set on 2026-12-10). Its review status, Connect status, business name and statement descriptor have not been read, because the Dashboard needs the owner's login.

Read-only counts in the production database (2026-12-22): `follow_plans` 2 with a subscription, `card_authorizations` 12, `orders` 16, `settlements` 9, `payout_accounts` 1, `organizers` 1 ("E2E Test"). The sale 「E2E Sale 1030b」 is open until 2027-03-16. All of them are tests against the sandbox.

No gate stands between an Organizer and a ticket sale: a sale opens without a payout account. Only an admin creates an Organizer.

## Goals / Non-Goals

**Goals:**
- Charge real money for FollowPlan as soon as Stripe has reviewed the live account.
- Let the public launch happen before that without giving away paid plans.
- Make an accidental ticket charge impossible, not only unlikely.

**Non-Goals:**
- Ticket sales in live mode, Connect, receipts for tickets and 適格請求書 (qualified invoices): `payments-legal-compliance`.
- One key per backend workload. Every workload uses the same FollowPlan permissions today; split the key when ticket sales give the workloads different needs.

## Decisions

### 1. One live account, sandboxes by purpose

FollowPlan uses the live account `pannpers.dev`. Stripe asks for separate accounts for businesses that "operate independently from one another" ([multiple accounts](https://docs.stripe.com/get-started/account/multiple-accounts)); Liverty Music is one business. Ticket sales may join this account or start in one of their own, and that choice stays open because no live ticket data exists. No other business takes payments through `pannpers.dev`: its payments are paused. The launch uses this account as it is (owner, 2026-12-22). A Stripe organization, which manages several accounts together ([organizations](https://docs.stripe.com/get-started/account/orgs)), has no use for a single one.

State of the live account, read in the Dashboard on 2026-12-23, after the owner submitted the security checklist every business in Japan must complete: payments, payouts and JCB payments are active, and no task is open (Cartes Bancaires payments, a French card network, stay paused); the PCI page says "No action needed"; website `liverty-music.app`, public business name `pannpers.dev`, statement descriptor `LIVERTY MUSIC`; a subscription is cancelled when all retries of a payment fail. Set since then (task 6.1, read on 2026-12-28): the support email, customer emails in Japanese, receipts for payments and refunds, and the link a fan confirms a renewal with. The support address stays empty (owner, 2026-12-28), because every receipt would show it; Stripe emails no receipt without one, so fans read receipts on the billing page (decision 8). Connect is started but not finished and has no live connected account, and stays that way.

| Account | Use |
|---|---|
| live `pannpers.dev` | production |
| `staging` (today `pannpers.dev sandbox`, renamed) | try a Dashboard setting or a key's permissions before live |
| `ci` | the nightly Stripe Sandbox E2E |
| `local` | development on a laptop |
| `dev` | unused while the dev environment is stopped; kept |

Stripe does not synchronise settings between live and a sandbox ([sandbox settings](https://docs.stripe.com/sandboxes/dashboard/sandbox-settings)). What the API can set stays in Pulumi; Dashboard-only settings are recorded per account in the table of `stripe-follow-plans.md`.

### 2. Paid plans are on sale in production only in live mode

Production in test mode refuses Subscribe, and the plan list shows HALL and ARENA without a button. The rule derives from values that exist and that CI already keeps equal: `STRIPE_MODE` and `ENVIRONMENT` in the backend, the prefix of `stripePublishableKey` and `environment` in the fan web app. The switch to live therefore opens the sale by itself.

Alternative rejected: a separate on/off setting. It could be forgotten in either direction, and one direction gives paid plans away.

The plan list and the follow-limit sheet read the same rule, so the sheet never recommends a plan the list does not sell. A production app without a publishable key counts as not on sale.

Consequence: a plan can no longer be bought in production as a test. The follow plan story in the `ci` sandbox covers it.

### 3. Three restricted keys

| ESC `liverty-music/prod` `pulumiConfig.` | Used by | Permissions |
|---|---|---|
| `stripeSecretKey` | every backend workload | write: Customers, Subscriptions (with schedules), Customer portal; read: Prices, Invoices, PaymentIntents |
| `stripeResourcesKey` (new) | Pulumi, prod only | write: Products, Prices, Payment method domains, Payment method configurations, Customer portal |
| `stripeWebhookAdminKey` | Pulumi | write: Webhook endpoints |

Stripe recommends restricted keys over `sk_live_`, one for each service ([restricted keys](https://docs.stripe.com/keys/restricted-api-keys)), and its permissions reference has a write permission for each object above ([reference](https://docs.stripe.com/keys/permissions-reference)).

The list for the backend comes from reading `stripe_follow_plan.go` and that reference: Subscription Schedules fall under Subscriptions, the only invoice request is a preview, which needs read, and refunds fall under Charges, which the key does not have. The code never calls PaymentIntents: the fan's browser confirms the payment with the publishable key. Creating a subscription with `default_incomplete` still needs PaymentIntents **read**, which Stripe does not document: without it the sandbox answered 403 `more_permissions_required`, naming `payment_intent_read` (2026-12-22, task 2.4). Read charges nothing. If **write** turns out to be required, the key can no longer refuse ticket charges; stop and bring the owner a new design for that guard, because this change promises it.

**The backend's key must not charge for tickets.** Until `payments-legal-compliance` opens ticket sales, the key carries no permission that charges for a ticket, pays an Organizer or refunds a payment, so Stripe refuses such a request whatever the backend does. This is a rule about a key the owner sets up, and it is temporary, so it stands here and not in a spec.

The `ci` sandbox gets a restricted key with exactly these permissions, and the nightly E2E runs the FollowPlan requests with it, so a new Stripe call that needs another permission fails there and not in production. The same test checks that Stripe refuses a ticket charge, a payout and a refund.

`pkg/config` refuses an `sk_live_` key where `STRIPE_MODE` is `live`. Stripe also asks for an access policy on every live key ([keys](https://docs.stripe.com/keys)). The policy is made by hand in the Dashboard: the pages read on 2026-12-22 document no API for it.

### 4. The sandbox records are deleted, not converted

Sandbox ids do not exist in the live account, and a settlement that is due would make the hourly release call Stripe with one. A data migration deletes the test purchases with everything that hangs on them, the payout account, and every `follow_plans` row. An admin then deactivates and deletes the E2E Organizer in the admin console; the deletion removes its Series with the open sale, and it is refused while the Organizer is active, a payout account exists or an Order is Paid (`components/entity/organizer/delete`), which is why the migration comes first. A fan without a FollowPlan is on LIVE HOUSE and keeps the artists already followed (`components/entity/follow-plan`), so no follow is lost.

With no Organizer left, nobody can open a ticket sale, so no fan can reach a checkout that the restricted key would refuse. `payments-legal-compliance` creates the next Organizer only when its gate opens.

The two sandbox subscriptions are cancelled only after the switch to live, once the sandbox's webhook endpoint is deleted. A cancellation that reaches the backend while the FollowPlan is stored moves the fan to LIVE HOUSE, and `FollowPlanUseCase.Sync` then unfollows every artist above its limit of 30: the two test fans follow 62 and 32 artists (read 2026-12-22). One that arrives after the migration unfollows nothing, but stores the sandbox customer id again. Until the switch the only notice these subscriptions send by themselves is the renewal on 2027-01-11, which would store both plans again. If the switch comes later than that, `follow_plans` is emptied once more the same way, before the switch; the runbook's step 2 shows whether it is needed.

The migration names the rows by the E2E Organizer and aborts when it finds an order that belongs to another Organizer.

Deleting production data needs the owner's approval, given in the backend session before the merge.

### 5. Steps by hand

By hand in the Dashboard, because Stripe offers no API for them or they happen once: the account's activation, public business details, statement descriptor, customer emails, failed-payment settings, renaming the sandbox, creating keys and access policies.

### 6. Payment records

Under the 電子帳簿保存法 (electronic books act) the seller keeps the records of electronic transactions. The runbook says which Stripe reports to export, how often, where to and for how many years, with the source of the National Tax Agency (国税庁). The Privacy Policy states the same number of years.

### 7. Stripe gets the fan's email address only once the customer id is stored

Found with the first real purchase: Stripe had no address, so it could not tell a fan about a failed renewal. Subscribe sets the address on the customer after it has stored the customer id, not when it creates the customer: a customer whose id was never stored would keep the address after the account is deleted. Deleting the account removes the address, and Sync does it for a fan who is gone by the time a notice arrives.

### 8. The billing page follows the customer id, not the tier

Found with the first real purchase: a fan back on LIVE HOUSE had no way to past receipts. The FollowPlan response says whether the billing page is available, by the condition OpenBillingPage has: a provider customer id. A fan who left before paying gets the button too, and a billing page without receipts. A second condition (a paid invoice exists) was rejected: it needs new stored data and would let the button and the RPC disagree.

### 9. The fan completes every payment in the app

Found by comparing the integration with Stripe's guides after the switch (2026-12-28). Two flows broke one rule: opening the card form already created a Customer and a Subscription, and an upgrade was charged by the server alone (`error_if_incomplete`), which fails for good when the card issuer asks for 3D Secure. One rule now holds for both: the fan completes a payment in the app, and the tier follows the payment provider's notice.

- **First payment:** the card form is created from the amount alone ([deferred intent](https://docs.stripe.com/payments/accept-a-payment-deferred)); Subscribe runs when the fan taps the payment button.
- **Upgrade:** the update uses `pending_if_incomplete` ([pending updates](https://docs.stripe.com/billing/subscriptions/pending-updates)). A saved card that pays changes the tier at once, as before. Otherwise Stripe keeps the Subscription as it is, scheduled end included, and SetTier returns the payment secret. SetTier reads the secret from the Subscription (`GetSubscription`), not from the change's workflow, because a workflow's result is stored and the secret never is.

The update always sends `cancel_at_period_end=false`, scheduled end or not, for two reasons: paying the waiting charge then also withdraws a scheduled end, and scheduling an end while the charge waits then voids it. Stripe voids a waiting charge only when a later update conflicts with it, so without the field a fan back at LiveHouse could still pay the upgrade.

Checked in the `ci` sandbox with the restricted key (2026-12-28):

- With an authentication-required card and with a declined card, the tier and the scheduled end stay as they were, and the charge expires after 23 hours.
- Paying the waiting charge with another card moves the tier, withdraws the scheduled end and saves that card.
- A second upgrade voids the first charge. So does scheduling the end, when the upgrade sent the field; the charge stayed open when it had not. Ending the Subscription voids it too.
- A Customer without any card gets an error and no waiting charge. The billing page only replaces a card, so this takes a card removed by hand in the Dashboard; the upgrade then fails and the fan updates the card first.
- No further key permission is needed.

Rejected:

- Checkout Sessions with Elements, which Stripe suggests for most integrations: its key permission can also charge for tickets (decision 3), and it cannot change an existing Subscription, so a second mechanism would stay.
- The hosted portal's `subscription_update_confirm`: it leaves the app, and the amounts and terms (特商法 final confirmation) would be stated twice, once by Stripe.

An app from before this change reads the new SetTier answer as "paid, not shown yet" when the saved card did not pay. The frontend release follows the backend's at once, and there are no users yet.

### 10. A disputed plan payment ends the plan with its period

A dispute found its owner only among Orders, so one on a plan payment was logged and the plan went on renewing. The payment now leads to its Subscription through its invoice ([invoice payments](https://docs.stripe.com/api/invoice-payment/list)), and the plan is scheduled to end, for a dispute and for an [early fraud warning](https://docs.stripe.com/disputes/measuring#early-fraud-warnings) alike. It reuses the change to LiveHouse and its workflow, named after the dispute or warning, so each acts once.

It ends with the period and not at once: ending at once unfollows every artist above 30, which cannot be undone, and a warning can be wrong. The fan can still tap このプランを続ける. The refund and the dispute's answer are the owner's in the Dashboard, because the backend's key can do neither; an alert says so.

The webhook endpoint keeps the account's default API version: it can only be changed by replacing the endpoint and its signing secret, and the backend takes from a plan notice only the id and reads the current state.

Fraud warnings on tickets, and the lottery and resale card forms that also open a payment before the fan pays, belong to the change that opens ticket sales.

## Preview

No. The screen change is one sentence and two missing buttons, and the preview hostname uses the keys of production, so it cannot rehearse the switch. Releases go straight to production. After the switch, **a payment on `preview.liverty-music.app` charges real money**; the preview runbook says so.

## Approval before archive

Needed: the change deals with payments and deletes production data. The owner's real purchase (task 6.6) and the sandbox runs of section 8 are what the approval looks at.

## Risks / Trade-offs

- [The review of the live account takes longer than the launch] → the launch goes ahead with LIVE HOUSE only; sections 2 to 4 do not depend on the review. Stripe says 2 to 3 business days, up to 1 to 2 weeks.
- [The key lacks a permission in live] → the `ci` E2E uses the same list, the backend does not start when Stripe refuses to show it the Prices (`stripeUnreachable` in `stripe_follow_plan.go` treats only network failures, 429 and 5xx as an outage; this change writes that into `components/entity/follow-plan`), and the owner's purchase exercises the rest within minutes of the switch.
- [Tickets cannot be tested in production after the switch] → accepted; no Organizer exists in production until the ticket gate opens (decision 4), and ticket flows are covered by the `ci` sandbox E2E until their gate opens.
- [Pods restart with a live key while `STRIPE_MODE` is still `test`] → they refuse to start and the old Pods keep serving; the runbook merges the Kubernetes pull request right after `pulumi up`.

## Migration Plan

1. backend and frontend releases: paid plans off sale in production. This is safe at any time and must be out before the public launch.
2. First prod `pulumi up`: Pulumi's own key and the `ci` secret, still in the sandbox.
3. The data migration runs; the owner deletes the E2E Organizer.
4. When the review is done, best before 2027-01-11 (decision 4): live keys, second `pulumi up`, the Kubernetes pull request, a real purchase, and last the sandbox's webhook endpoint and subscriptions.

Going back: put the sandbox keys and ids back as the runbook says. Paid plans then go off sale by themselves. Subscriptions already sold in live must be cancelled and refunded in the Dashboard first.

## Open Questions

None.
