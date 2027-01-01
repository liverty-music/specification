Each code task lands its tests, one per scenario of the specs it names, marked with the scenario.

## 1. backend: answer the two open questions

- [x] 1.1 Run Zitadel v4.23.2 in a local container and change a passkey user's username and email with `UpdateUser`. Record in design.md whether the session, the access token and the refresh token still work, whether the old name signs in nobody, and that Zitadel sent no email. Record too that the ID token of a sign-up requested with `max_age` carries `auth_time` (design decision 5). If the session ends, stop and ask the owner (design, Risks).
- [x] 1.2 On the same container, send an assertion created on another listed origin and record whether Zitadel refuses it. Serve `/.well-known/webauthn` for a test RP ID and call `signalCurrentUserDetails` from another origin in Chrome; record whether the passkey is renamed. Decide where the call lives (design decision 8).

## 2. specification: add the RPCs and the analytics events

- [x] 2.1 Add `EmailVerification`, a 6-digit code type and `email_verified` on `User`; `EmailVerificationService` (`Create`, `Get`, `Confirm`); `SetIdentityEmail` in `rpc.backend.user.v1` (design decision 5, `rpc-design` skill). Remove nothing yet. Verify that CI reports no breaking change.
- [x] 2.2 Add the three events of design decision 10 to `docs/analytics/event-catalog.md` as dormant.
- [x] 2.3 Cut the proto Release. Verify that the generated Go and TypeScript packages of that version can be installed.

## 3. cloud-provisioning: the key and the login image

- [x] 3.1 Create `email-verification-code-key` in Pulumi (design decision 9). Verify in the pull request's preview that it creates only this secret and its version.
- [x] 3.2 Owner: run the prod `pulumi up` for 3.1. Verify read-only that the secret has an enabled version.
- [x] 3.3 After 3.2, sync the key to the fan API, its candidate and the workflow worker with their ExternalSecrets. Verify that all three report Ready in production.
- [x] 3.4 Patch the login image to call `signalCurrentUserDetails` after a passkey sign-in (design decision 8), build it and set its tag. Verify with a unit test in the patch per scenario of `components/infrastructure/fan/web/global/hosted-login` "A passkey sign-in keeps the passkey's name current", and with `curl` in production that `https://auth.liverty-music.app/.well-known/webauthn` answers 404 and that signing in still works.
- [x] 3.5 Patch the login image so that a sign-up sends an invite code and opens the code screen, and goes on with an identity that has no credential (design decision 11). Verify with one unit test per scenario of the five added sign-up requirements of `components/infrastructure/fan/web/global/hosted-login`, and in containers on a local machine with a mail catcher and a virtual authenticator: leave before the code, leave after the code, sign up again in another browser, somebody else's half-made identity, three wrong codes, an address with a passkey, the passkey screen opened directly, a member invitation, and the link opened in another browser. Record the results and the rate limit in design.md.
- [x] 3.6 The Japanese and English text of the sign-up email on the product organization, as a dynamic resource. Verify in the pull request's preview that it changes only this text. Owner: run the prod `pulumi up`.
- [x] 3.7 After 3.6, build the login image and set its tag. Verify in production with a throwaway account: the email in both languages, the sign-up, and one that is left and finished later. Owner: sign up once with an Android phone from the installed app, switching to the mail app and back.
- [x] 3.8 After an address change, the hosted login's account list still shows the old address, and tapping it opens a password step that a passkey account cannot pass (found on preview, task 5.6). Make that entry sign the fan in with the new address. Add the scenario to `components/infrastructure/fan/web/global/hosted-login`, and verify it with a unit test in the login image patch and in production with a throwaway account that changes its address.
- [x] 3.9 Login image: the limit of 3 sign-up emails in 10 minutes holds whatever the browser sends. Without `invite=true` in the code screen's address, the resend sends Zitadel's verification email with no limit (patch `0003`, `trySendVerification`). Verify with a unit test of the resend for a sign-up identity without it, pin the image and merge (**it goes live**), then add the `@spec-manual` line of "Code screen address changed" to design.md.

## 4. backend: verification, change and the gates

- [x] 4.1 Migration: `users.email_verified`, `email_verifications`, `app.start_send_email_verification`, `app.start_notify_email_change` and their grants (`apply-email-change` needs no function: only the worker starts it). Verify with a migration test that every existing User is unverified and that only the fan API and the worker may start the workflows they start.
- [x] 4.2 Entity `EmailVerification` with its code and its repository behaviors (Create, Get, GetByUserID, CountAttempt, Confirm), and the verified state of `User`. Verify with one unit or repository test per scenario of `components/entity/email-verification`, its behaviors, `components/entity/user` and `components/entity/user/delete`; "Ten attempts at once" runs against PostgreSQL.
- [x] 4.3 The four emails (SendCode, SendAddressTakenEmail, SendEmailChangeNotice requested and done), in Japanese and English. Verify with one test per scenario of their specs and with a rendered sample of each in the pull request.
- [x] 4.4 `SetIdentityEmail` in the identity service, allowed for the workflow worker only. Verify with one test per scenario of `components/entity/user/set-identity-email` and with a test that the admin console API is refused.
- [x] 4.5 Usecases and workflows of design decision 4, with the locks of decision 3. Empty the subjects of `verify-user-email`; keep the old workflows registered. Verify with one test per scenario of `components/usecase/email-verification/*`, `components/usecase/user/{notify-email-change,apply-email-change,create}`, and per added or changed scenario of `components/usecase/email/send` and `components/infrastructure/backend/process/durable-workflows` "Every workflow ends by a deadline".
- [x] 4.6 `EmailVerificationService`, and `email_verified` on every returned User. Verify with one handler test per scenario of `components/adapter/fan/api/rpc/email-verification` and of `components/adapter/fan/api/rpc/user` "A returned User says whether its email is verified".
- [x] 4.7 The gates in `Subscribe` and the three `AuthorizeCard`. Verify with one test per added scenario; "Email changed while Subscribe runs" runs against PostgreSQL. Update the Stripe Sandbox E2E to verify the address first, and run it.
- [x] 4.8 Passkey recovery reads the verified state of the User. Verify with one test per scenario of `components/entity/user/send-passkey-registration-link` and `components/usecase/user/send-passkey-recovery-link`, and with a test of `stories/verify-email-address` "Stranger at the mistyped address".
- [x] 4.9 The fan API and the worker refuse to start without the key. Verify with one configuration test per process (`components/infrastructure/backend/process/durable-workflows`).
- [x] 4.10 Merge (**the migration reaches production at once**) and release. Verify read-only that the migration is applied, that the fan API and the worker run the release, and that the logs show no `workflow needs an admin`.
- [x] 4.11 The pre-access-token webhook adds `email_verified`, and `UserService.Create` stores it (design decision 11). Verify with one test per scenario of "A new User takes the verified state it is given" and of "Create takes the verified state from the sign-in token", one per added scenario of the webhook, and release. The tests of v1.207.0 for `components/entity/user` "New User" and "Address verified at the identity provider only" follow the changed scenarios. Verify in production that a throwaway sign-up through the new login gets a verified User.

## 5. frontend: the sheet, on preview

- [x] 5.1 `email-verification-sheet` with both steps, the errors, the resend countdown and the analytics events (design decisions 7 and 10). `FreshSignInService` can return to Settings with the sheet open. Verify with one component test per scenario of its spec, and with a Storybook story per step and error in both languages.
- [x] 5.2 Sign-up: update what the fan app says and tests about it for the code step. Verify with Playwright that a sign-up from the Timetable, a Concert page and the Plan screen returns there and opens no sheet.
- [x] 5.3 In the plan list, the checkout, the lottery entry and the resale entry, lead a fan whose email is not verified to Settings (design decision 11). Verify with one component test per scenario of `components/infrastructure/fan/web/global/plan-list`, `route/checkout`, `route/new-lottery-entry` and `route/new-resale-entry`. specification: remove `source` from the three dormant events in `docs/analytics/event-catalog.md` (design decision 10).
- [x] 5.4 Settings: the email row reads the User, and opens the sheet. Remove `/verify-email`, its strings and title, and every use of the token's email. Verify with one test per scenario of the changed Settings requirements, and that no source file reads `profile.email` or `emailVerified`.
- [x] 5.5 The E2E tests of `stories/verify-email-address` and `stories/change-email-address`, one per scenario.
- [x] 5.6 Set the three events to active in `docs/analytics/event-catalog.md` with a specification pull request, because the preview already sends them. Then publish the pre-release. Verify on preview, in Chrome, a sign-up with a code after which the card form opens at once (without paying), and an address change, then a sign-in with the new address, after which the passkey shows it.
- [x] 5.7 Owner: check on `https://preview.liverty-music.app` with an Android phone and approve: verify the existing account from Settings, change the address, sign in with the new one and check that the passkey shows it.
- [x] 5.8 Promote. Verify that the stable fan app serves the release and that the three events arrive in PostHog. Then the tester verifies their account from Settings; count the Users that are not verified, check which are test accounts, and record the result without names in design.md. Owner: ask each User that is not a test account to verify from Settings. Verify that no such User is left unverified, or record how many did not answer.

## 6. specification: remove the old RPCs

- [x] 6.1 Remove what design decision 5 lists, with the label `buf skip breaking`, and cut the proto Release.
- [x] 6.2 In the open change `withstand-launch-traffic-spike`, or in the main spec once it is archived, replace what names `UserService.VerifyEmail` (design, Risks). Tell that change's session. Verify that no spec or design names the removed calls.

## 7. backend and cloud-provisioning: remove what is left

- [x] 7.1 backend: after a read-only check that no run of `verify-user-email`, `send-verification` or `reissue-email-verification` is left, remove them, their `app.start_` functions, `UserService.ResendEmailVerification` and `VerifyEmail`, the identity service's verification procedures and its fan API listener. Upgrade to proto `v0.141.0`, which also drops the address from the answer of `IssuePasskeyRegistrationLink`. In `fan_passkey_recovery_test.go`, drop the subtest that calls `VerifyEmail` for two addresses and annotate the existing recovery-limit test (the eleventh request from one client) with `components/infrastructure/backend/process/client-address` "Passkey recovery requests from two addresses". Release. Verify read-only that the fan API and the identity service run it.
- [x] 7.2 cloud-provisioning: after 7.1, remove the fan API's `IDENTITY_SERVICE_URL` (stable and candidate) and the network rule and port 9102 of the identity service. Verify in production that a connection from the fan API to the identity service fails, and that the worker's still works. Annotate the test that proves the fan API is no longer admitted (`scripts/__tests__/identity-reachability.test.ts`) with `components/infrastructure/backend/process/identity-provider-credentials` "Fan API asks for another operation"; 7.1 removed the backend test that carried it, with the listener.
- [x] 7.3 cloud-provisioning: runbooks. In `support-email.md`, what to do when a fan writes that they did not change their address (find the previous one, move the account back, remove unknown passkeys). In `workflow-needs-admin.md`, `apply-email-change` ending before the sign-in name is set (AlreadyExists, another failure, or 24 hours of Unavailable). Verify that every read-only query in them runs against production.
- [x] 7.4 frontend: update the generated package to the version of 6.1. Verify that the build has no use of the removed calls.

## 8. specification: Purposes and documents

- [ ] 8.1 In the main specs, to be committed with the archive, edit the Purposes: `components/entity/user` (attribute "email verified", event User.EmailChanged, the relation to EmailVerification); the diagrams of `components/usecase/follow-plan/subscribe`, `components/usecase/checkout/authorize-card` `components/usecase/lottery-entry/authorize-card` (User.Get and the refusal) and `components/usecase/resale-entry/authorize-card` (which gets its first diagram: with User.Get its text names five entity behaviors); `stories/verify-email-address` (code during the sign-up, new diagram); `stories/sign-up-or-sign-in` (the code step in its diagram). Verify that the spec checks of the commit hook pass on the archive commit. The edits are prepared in `purposes.patch` of this change: apply it with `git apply` right after `openspec archive`, in the archive commit.
- [x] 8.2 Update `docs/stories-index.md`, `docs/index.html` and `docs/topics/auth-tenancy.html`. Verify that none of them mentions a verification link or the removed calls.
- [x] 8.3 Backend (test comments only, no release): annotate the existing tests with `@spec stories/change-email-address "Not the fan"` and `@spec components/usecase/resale-entry/authorize-card "Identity details kept"` (backend PRs 1212 and 1213). Verify that `python3 scripts/check-scenario-coverage.py require-verified-email-before-payment` counts both as covered.

## 9. frontend: the success display

- [x] 9.1 `email-verification-sheet`: the shape while the code is checked and the verified step (design decision 7), with one component test or story per scenario of "The sheet shows that the address is verified". Verify with a Playwright walk of `stories/verify-email-address` "Verified from Settings" at a phone size that the verified step shows and the sheet then closes.
- [x] 9.2 Release, once no pre-release of another change is held on preview. Verify that the stable fan app serves the release.

## 10. cloud-provisioning: the email's button fills the code in, and a code works for a day

- [x] 10.1 The sign-up email's link carries the code after `#`, and the code screen fills it in without submitting (patch 0007). Unit tests, and containers with a mail catcher
- [x] 10.2 Invite codes work for 24 hours (a Pulumi resource for the instance's secret generator), and the sign-up email text says so and names the button. Both in one prod `pulumi up` by the owner
- [x] 10.3 Verify in prod with a throwaway address: the button opens the code screen with the code filled in, and the email says 24 hours


## 11. Findings of the verification of 3.9, 9 and 10

- [x] 11.1 cloud-provisioning, login image and its settings (**goes live**): sign-up accepts only a plain address (scenario "Address written another way"; add its `@spec-manual` line); the limit of 3 also holds for the verification email of an identity that can sign in; a fan who used the email's button comes back to the app signed in when the same browser started the sign-up (or the owner accepts landing signed out, and the requirement says so); the code leaves the address bar and history once read; a code taken from the fragment drops `requestId`; the resent owner invitation names "Liverty Music Organizer", not "Zitadel Login". Verify with unit tests, containers and a production check.
- [x] 11.2 frontend, `email-verification-sheet` (released): the hidden buttons of the code step take no input while the code is checked; confirming again keeps the focus in the code field; "Verified on another device" shows the User's email, not the address the sheet held. Verify with one component test each.
