## 1. specification: proto (worktree `<change>-proto`)

- [x] 1.1 Add `entity/v1/follow_plan.proto` (`FollowPlan` with `tier`, `status`, `next_tier`, `period_end_time`, `kept_artist_ids`; enums `FollowPlanTier` LIVE_HOUSE / HALL / ARENA and `FollowPlanStatus` ACTIVE / PAYMENT_FAILED; no provider ids) and `rpc/follow_plan/v1/follow_plan_service.proto` (`Get`, `Subscribe(tier)` → `payment_confirmation_secret`, `SetTier(tier)`, `SetKeptArtists(artist_ids)` max 100, `OpenBillingPage` → `url`) with protovalidate rules matching components/adapter/fan/api/rpc/follow-plan; verify `buf lint` and `buf breaking` pass in the PR's CI and the names pass the `rpc-design` checklist
- [x] 1.2 Merge the proto PR, publish a GitHub Release, and verify `buf-release.yml` succeeded and the generated Go and TS packages for the new version exist on BSR

## 2. cloud-provisioning: payment provider settings (worktree `cap-follows-with-fan-plans`)

- [x] 2.1 Check that the Stripe key Pulumi uses (`stripeWebhookAdminKey`) may write Products, Prices and Billing Portal configurations in both sandboxes, and widen its permissions if not; verify with a `pulumi preview` that reads them without a permission error
- [x] 2.2 Add Pulumi dynamic resources for the follow plan Product, the HALL (300 JPY, monthly, tax inclusive) and ARENA (700 JPY) Prices, replacing a Price when its amount changes, with unit tests next to `src/stripe/dynamic/__tests__`; verify `pulumi preview` for dev shows the three resources to create
- [x] 2.3 Add a Billing Portal configuration resource that allows only updating the payment method and viewing invoices, with `return_url` = the Plan screen; verify in its unit test that subscription update and cancel are disabled
- [x] 2.4 Add `customer.subscription.created`, `.updated` and `.deleted` to `src/stripe/webhook-events.ts`; verify the dev preview shows the endpoint's event list updated
- [x] 2.5 Pass the Price ids and the billing page configuration id to the backend as `STRIPE_FOLLOW_PLAN_HALL_PRICE_ID`, `STRIPE_FOLLOW_PLAN_ARENA_PRICE_ID` and `STRIPE_FOLLOW_PLAN_BILLING_PORTAL_CONFIGURATION_ID` in the prod overlay (the follow plan Stripe objects are prod only; dev gets them when dev runs again, see the cloud-provisioning runbook); verify the rendered ConfigMap contains all three
- [x] 2.6 By hand (Dashboard only, see design.md "Persistent settings"): in the live account, set Smart Retries, then "cancel the subscription" after the last retry, and turn on failed-payment emails; in the prod sandbox, the first two (Stripe does not email customers from a sandbox); record the settings in `docs/runbooks/stripe-follow-plans.md`. Verified by reading the settings pages on 2026-12-10 (liverty-music/cloud-provisioning#908). The dev sandbox is dropped while dev is stopped; the runbook says what to set when it runs again.
- [x] 2.7 Merge, verify the dev `pulumi up` run succeeded, and ask the owner to run the prod `pulumi up` (reserved for the owner); verify afterwards with a read-only `pulumi stack output` that the prod Price ids exist

## 3. backend: data (worktree `cap-follows-with-fan-plans`)

- [x] 3.1 Add migrations: `followed_artists.create_time timestamptz NOT NULL DEFAULT now()`, table `follow_creations(user_id, create_time)` with its index, and table `follow_plans` per design.md; verify `atlas migrate lint` passes and the migration applies to a local database
- [x] 3.2 Add the create time to the Follow entity (components/entity/follow) and return it from Follow.ListByUser; verify one contract test per scenario of components/entity/follow/list-by-user

## 4. backend: FollowPlan entity and behaviors

- [x] 4.1 Implement the FollowPlan entity (components/entity/follow-plan): tier table, new FollowPlan, "may follow one more", "Follows kept under a lower limit"; verify one unit test per scenario (LiveHouse, Hall, Arena, Fan who never paid, Below/At/Above the limit, Picks kept first, Fewer picks than the limit, No picks, Within the limit)
- [x] 4.2 Implement FollowPlan.GetByUserID, Upsert and SetKeptArtists in the store, Upsert and SetKeptArtists able to join a caller's transaction and Upsert locking the fan's users row; verify one contract test per scenario of components/entity/follow-plan/{get-by-user-id,upsert,set-kept-artists}
- [x] 4.3 Implement StartSubscription, ChangeSubscription (replacing any scheduled change; for a bigger tier, charging first and withdrawing only after the charge succeeds), EndSubscriptions, GetSubscription and CreateBillingPageLink in a Stripe adapter (design.md "Paying uses the in-app Payment Element", "Changing tier", "One Sync path"); verify one contract test per scenario of each behavior spec, following the existing Stripe adapter test pattern
- [x] 4.4 Read the two Price ids at startup and refuse to start when either is missing or its amount, currency, interval or tax behavior differs from the tier table; verify a unit test per mismatch and that the backend starts with the dev configuration

## 5. backend: follow limit

- [x] 5.1 Change Follow.Follow to fail with NotFound for an unknown fan or artist, and to read the fan's tier and enforce its limit and the 50-a-day cap under the lock on the fan's users row (design.md "The follow limit is enforced"); verify one contract test per scenario of components/entity/follow/follow (First follow, Repeat follow, Repeat follow at the limit, Unknown artist, At the limit, Paying fan at Hall, Follow while the plan drops, Two follows at once at 29, 51st new follow of the day, Next day)
- [x] 5.2 Change FollowUseCase.Follow to pass on the limit's FailedPrecondition (told apart from an unknown artist's) and ResourceExhausted; verify one unit test per scenario of components/usecase/follow/follow

## 6. backend: FollowPlanUseCase, RPC and webhook

- [x] 6.1 Implement FollowPlanUseCase.Get, Subscribe, SetTier (running Sync before answering), SetKeptArtists and OpenBillingPage; verify one unit test per scenario of each usecase spec with the behaviors mocked
- [x] 6.2 Implement FollowPlanUseCase.Sync: re-read the subscription under the fan's users-row lock, and remove follows, clear picks and upsert in that one transaction; end the Customer's subscriptions when the fan is gone; verify one unit test per scenario of components/usecase/follow-plan/sync, and database tests that a follow made during Sync does not leave the fan above the new limit and that two concurrent Syncs store the later provider state
- [x] 6.3 Add the FollowPlanService handler (components/adapter/fan/api/rpc/follow-plan); verify one handler test per scenario
- [x] 6.4 Start Sync from the webhook for `customer.subscription.created/updated/deleted`; verify one test per scenario of components/adapter/fan/api/webhook/payment-events "A plan subscription notice is synced" and that the existing "Other notices are acknowledged" tests still pass

## 7. backend: search frequency and account deletion

- [x] 7.1 Add the quiet-artist freshness (`GCP_GEMINI_SEARCH_QUIET_AFTER` 720h, `GCP_GEMINI_SEARCH_QUIET_TTL` 168h) to `skipSearch` and fix the stale "prod sets 72h" comment; verify one unit test per new scenario (Quiet artist searched 5 days ago, 8 days ago, Artist found 20 days ago) and that the existing scenarios still pass
- [x] 7.2 End every subscription of the fan's Customer in UserUseCase.Delete's removal before its blocker re-check and User.Delete, which stay one atomic step; verify one unit test per scenario of components/usecase/user/delete "Removal ends a paid plan"
- [x] 7.3 Merge (the migrations apply to prod on merge and the follow limit goes live), then verify read-only in prod: the AtlasMigration status is synced, the rollout finished, the backend started with the Price ids, and the owner's account still follows its 67 artists

## 8. frontend: shared pieces (worktree `cap-follows-with-fan-plans`)

- [x] 8.1 Upgrade the generated package to the proto release and add the follow plan RPC client and the tier table constant; verify a unit test that the table equals 30/50/100 and 0/300/700
- [x] 8.2 Build the plan list (components/infrastructure/fan/web/global/plan-list) with the payment confirmation sheet on the Payment Element and the upgrade and downgrade confirmations; verify one component test per scenario
- [x] 8.3 Build the follow-limit sheet (components/infrastructure/fan/web/global/follow-limit-sheet), including following the tapped artist after payment and the guest variant; verify one component test per scenario

## 9. frontend: screens

- [x] 9.1 Cap guest follows at 30 in the follow store, and open the follow-limit sheet at the limit (client pre-check and server FailedPrecondition) and show the daily-cap snack on ResourceExhausted from every follow control: Discovery bubbles and search, the Concert page and the concert sheet; verify one test per new scenario of the discovery, concert and bottom-sheet deltas and of stories/choose-a-follow-plan "Every follow control applies the limit"
- [x] 9.2 Add the Plan screen at `/settings/plan` with the follow count bar, explanation, notices and keep picker (components/infrastructure/fan/web/route/plan); verify one component test per scenario
- [x] 9.3 Add the remaining-follows card to My Artists, the Plan row and the 特商法 row to Settings, and the plan statement to the delete-account screen; verify one test per scenario of the my-artists, settings and delete-account deltas
- [x] 9.4 Drop guest follows refused at the limit during the sign-in merge and show the message; keep daily-cap refusals for boot reconciliation; verify one test per scenario of stories/merge-guest-data-on-signup "Guest follows beyond the account's limit are not carried over"
- [x] 9.5 Put the owner's 特商法 表記 details on the page (2026-12-10: trade name pannpers.dev; name, address and phone disclosed on request; no 運営統括責任者 row; contact support@liverty-music.app), add the no-fixed-term statement and yearly totals, and add the same terms to the payment and upgrade confirmations; verify one test per scenario of legal-document "Seller's details on request" and "Disclosure content" and plan-list "Terms on the payment confirmation" and "Terms on the upgrade confirmation", and read the page in prod
- [x] 9.6 Add the `/legal/commercial-transactions` page and the Terms of Service follow plan article in ja and en (components/infrastructure/fan/web/route/legal, global/legal-document); verify a route test that a guest reaches the page and a content test per scenario
- [x] 9.7 The owner runs the Plan flows in prod (the prod Stripe account is a sandbox, so test cards work; the dev environment is stopped and its sandbox has no plan Prices): Discovery at or over the plan limit → sheet → pay for HALL with a test card → tapped artist followed; HALL → ARENA; ARENA → LIVE HOUSE through the keep picker; guest at 30 → Sign Up sheet; on an Android phone and a desktop browser; verify each flow ends on the expected screen with no error shown. The owner reported on 2026-12-11 that every flow passed
- [x] 9.8 Merge and verify read-only in prod that the Plan screen loads for the owner's account and shows LIVE HOUSE with フォロー中 67 / 30組
- [x] 9.9 Fix what the owner found during 9.7 on 2026-12-11: name the tier on the upgrade and downgrade confirm buttons (they read `{{tier}}`), say in a message from when a scheduled smaller tier applies, and give the scheduled tier's card no button (the owner, still shown ARENA as 今のプラン, scheduled HALL three times); verify the tests of plan-list "Smaller tier already scheduled" and "Downgrade within the new limit", and a test that every template gives a text's placeholders their values
- [x] 9.10 Cover every plan change (the owner asked on 2026-12-11, since it moves money): in the backend, every state (HALL, HALL ending, ARENA, ARENA moving to HALL, ARENA ending, HALL after a scheduled move) times every tier, on a stub and on the Stripe sandbox with the amounts collected; in the frontend, every state's buttons and what each does; verify CI and `gh workflow run stripe-sandbox-e2e.yml` pass

## 11. The upgrade confirmation shows the real amounts

The owner asked on 2026-12-11: the sheet said the monthly difference (月400円) is charged today, while the charge is prorated.

- [x] 11.1 specification (proto): add `FollowPlanService.PreviewTier`, `FollowPlanQuote` and `SetTierRequest.quote_time`; merge and release, and verify the BSR generation succeeded
- [x] 11.2 backend: PreviewSubscriptionChange, PreviewTier and the quote time on SetTier; verify a unit test per new scenario and, on the Stripe sandbox, that the upgrade charges exactly the quoted amount, mid-period and a day before the renewal; merge, release and verify the rollout in prod
- [x] 11.3 frontend: show today's amount and the next charge on the upgrade confirmation; verify a component test per new scenario of plan-list, release and verify in prod

A commit review on 2026-12-11 found that an upgrade quote read again after a renewal showed the new amounts next to the old billing date: the date came from the plan the app read earlier.

- [x] 11.4 specification (proto): add `FollowPlanQuote.next_charge_time`; merge and release, and verify the BSR generation succeeded
- [x] 11.5 backend: fill the next charge time from the payment provider in PreviewSubscriptionChange; verify a unit test of preview-subscription-change "Renewal not yet synced"; merge, release and verify the rollout in prod
- [x] 11.6 frontend: take the date on the upgrade confirmation from the quote; verify a component test of plan-list "Renewed while the sheet was open", release (with 11.3, once no frontend preview is held) and verify in prod. Released on 2026-12-11 as frontend v1.192.2 (liverty-music/frontend#1270), with backend v1.182.0

## 12. Findings of the verification before the archive

`/opsx:verify` on 2026-12-11. One backend finding (a connection deadlock under the fan lock) was wrong: `TracedPool` runs `Query`, `QueryRow` and `Exec` on the bound transaction.

- [x] 12.1 frontend: a sheet opened over another sheet is usable (the follow-limit sheet over the concert sheet was inert), the merge message shows when the merge runs at app start, a refused downgrade says it failed, and the delete account screen keeps the no-refund statement when the plan cannot be read; a test per fix that fails without it; merge, release and verify in prod. Released as liverty-music/frontend v1.192.3 on 2026-12-11
- [x] 12.2 specification: match the delta specs to what shipped
- [x] 12.3 backend: tag the tests of the scenarios added by 12.2

## 10. Story and integration

- [x] 10.1 Add the stories/choose-a-follow-plan E2E test to the Stripe sandbox E2E workflow, covering each story scenario (the period end and the failed renewal driven with a Stripe test clock); verify `gh workflow run stripe-sandbox-e2e.yml` passes
- [x] 10.2 At archive, add FailedPrecondition and ResourceExhausted to the failure note of the sequence diagram in the Purpose of components/usecase/follow/follow, check that the Purpose of components/entity/follow lists the create time, and that the Sync sequence diagram still matches its requirements
