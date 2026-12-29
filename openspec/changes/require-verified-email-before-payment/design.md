## Context

See proposal.md for the motivation. What the code does today, read on 2026-12-29:

- `FollowPlanUseCase.Subscribe` and the three `AuthorizeCard` never look at whether the address is verified.
- Zitadel holds the verified state. The worker asks the identity service for a code, and `UserService.VerifyEmail`, which works without signing in, confirms it with a User id and the code from the link.
- `IssuePasskeyRegistrationLink` sends the recovery link to the address Zitadel calls verified. Together with the sign-in-free `VerifyEmail` this lets whoever receives the email of a mistyped address take over the account.
- Zitadel v4.23.2, the version in production, replaces an email at once. It has no pending address and sends no notice to the old one (zitadel/zitadel#12715, #12717, #12829 and #13340 are open).
- A fan has passkeys only. The sign-in name equals the email, and the passkey shows it.

## Goals / Non-Goals

**Goals:** no payment starts with an address nobody confirmed; only the signed-in fan can confirm one; a changed address reaches Zitadel, Stripe and the passkeys by itself.

**Non-Goals:**

- Chrome's Email Verification API (an origin trial). The owner left it out.
- Asking fans who already pay to verify. The gate stands where a payment starts. Changing tier, paying a renewal and opening the billing page are not gated.
- Freeing an address that an unverified account holds. The person it belongs to cannot sign up with it, as today, and writes to support.
- Marking today's fans as verified. They (the owner and one tester, by CLAUDE.md; production was not counted) type a code once more.

## Decisions

### 1. The User keeps the verified state

`users.email_verified` (boolean, not null, false for every row) becomes the only answer to "is it verified?". The payment gates, the passkey recovery and Settings read it. Nothing reads Zitadel's flag any more.

Why: the product now checks the code itself, so a copy at Zitadel could only disagree. The gates read their own database and cannot fail because Zitadel is slow. The fan API loses its last use of the identity service, so its listener, network rule and setting go away.

Alternatives: keep Zitadel's code and flag, with a sign-in in front of `VerifyEmail`. Zitadel cannot hold a new address until it is confirmed, so a change would need a second mechanism next to it.

### 2. One EmailVerification per User, its code computed from its id

Table `email_verifications`: `id` (UUIDv7, primary key), `user_id` (unique, foreign key to `users`, on delete cascade), `email`, `attempts` (0 to 5), `create_time`. Verifying the sign-up address and changing the address are the same record; it is a change when its email differs from the User's.

The code is the first 6 digits of an HOTP-style truncation (RFC 4226, section 5.3) of HMAC-SHA-256 over the id with a server key. `EmailVerification.Code(key)` is a pure function of the entity package, compared in constant time.

Why computed: the worker needs the code when it sends, possibly in a repeated step, and a workflow's input and results are stored. Passing a random code would write it to the workflow engine's tables. A computed code is in no record, and a repeated send carries the same code.

Alternative: a random code stored as a keyed hash. It needs the same key and still has to reach the worker in the clear.

Limits: 1 hour and 5 attempts per EmailVerification, 3 per 10 minutes per User. NIST SP 800-63B-4 asks for at least 6 digits and at most 24 hours for emailed codes. Guessing gains little: a right guess only lets the signed-in caller claim an address, never enter another account.

### 3. What each write locks

| Write | Runs in one transaction with | Why nothing slips through |
|---|---|---|
| `EmailVerificationUseCase.Create` | `LockUser`; stores the row; `app.start_send_email_verification`; `app.start_notify_email_change` | `ProcessClient.Start` runs on the transaction of `LockUser`, so the row and both workflows commit together |
| `EmailVerification.CountAttempt` | one `UPDATE ... SET attempts = attempts + 1 WHERE user_id = $1 AND attempts < 5 RETURNING` | attempts sent at once queue on the row |
| `EmailVerification.Confirm` | `SELECT ... FROM users FOR UPDATE`, then deletes the row by id, updates `users`, announces `User.EmailChanged` | Create takes the same lock; the unique index on the lower-cased email refuses an address taken meanwhile |
| setting the Stripe email, in `Subscribe` and `ApplyEmailChange` | `LockUser` around reading `User.email` and `FollowPlan.SetCustomerEmail` | Confirm needs the same lock, so the email cannot change between the two |

In `Subscribe` that last lock is a second one, taken after the first has committed: the customer id must be stored even when setting the email fails.

The limit of 3 per 10 minutes stays the in-memory limiter of today's resend (`resendRateLimit`), per API process.

### 4. Three workflows

| Workflow | Started by | Deadline |
|---|---|---|
| `send-email-verification` | `EmailVerificationUseCase.Create` | 1 hour after the create time |
| `notify-email-change` | `Create` (requested); a new receiver of `USER.email_changed` (done) | the one of every email workflow |
| `apply-email-change` | a new receiver of `USER.email_changed`, `InOrderOf(<user id>)` | 24 hours |

`send-email-verification` is the one email workflow that ends before 24 hours, because the code stops working after 1 hour. `components/usecase/email/send` and `components/infrastructure/backend/process/durable-workflows` say so.

`apply-email-change` has two steps, Zitadel first and Stripe second, and each reads the User's current email inside the step. A sign-in name held by an identity without a User ends the run with AlreadyExists after the Stripe step, and pages an admin (runbook in task 7.3).

`EmailUseCase.Send` reads what an email is about once and then only repeats the send. So `SendCode` itself reads the row again before each try and gives up with FailedPrecondition when it was replaced, as `SendPasskeyRegistrationLink` does for an unverified address.

`verify-user-email`, `send-verification` and `reissue-email-verification` leave in two releases, as `internal/di/receivers.go` asks: the first empties the receiver's subjects, the second removes the code once no run is left. `track-user-created` keeps `USER.created` alive.

### 5. RPCs: add first, remove last

Added to `rpc.email_verification.v1`: `EmailVerificationService` with `Create(email?, id_token?)`, `Get()` and `Confirm(code)`. `Create` without an address sends another code to the address of the current EmailVerification, or to the User's email when there is none. Naming an address needs a fresh sign-in; asking for another code to it does not, because the fan proved it when naming it. `EmailVerification` carries `email` and `create_time`. `User` gets `email_verified`. The id token is checked by `VerifyFreshSignIn`, as `UserService.Delete` does; right after a sign-up the token of that sign-up is fresh enough. The check needs the claim `auth_time`, which OpenID Connect guarantees only when the request carries `max_age`, and today's sign-up request does not. So the sign-up request gets `max_age`, as `FreshSignInService` has it (task 5.2), whether or not Zitadel would send the claim without it.

Added to `rpc.backend.user.v1`: `SetIdentityEmail(provider_user_id, email)` for the worker. It calls Zitadel's `UpdateUser` with the username and the email, `is_verified: true`, in one request.

Removed in a second proto Release, after the new fan app is live: `ResendEmailVerification` and `VerifyEmail` of `rpc.user.v1`; `SendEmailVerification`, `ResendEmailVerification` and `VerifyEmail` of `rpc.backend.user.v1`; the address in the answer of `IssuePasskeyRegistrationLink`. That pull request needs the label `buf skip breaking`. Until then the stable fan app keeps working while the new one is on preview.

### 6. The emails

All go through `EmailUseCase.Send` and Postmark, with new `EmailKind`s for the code, the taken address, the requested change and the done change. The subject starts with the code (「123456 は Liverty Music の確認コードです」), so a phone shows it in the notification.

A code and no link: OWASP allows both. Only the signed-in fan may confirm, and a link opened in another browser, or by a mail scanner, is not signed in. With a code there is nothing to click and one rule less. iOS and Android do not promise to offer codes from email in every mail app; copy and paste always works.

The notice to the old address follows the OWASP Authentication Cheat Sheet, "Change A User's Registered Email Address" (sign in again, confirm the new address, notify the old one).

### 7. The sheet

`email-verification-sheet` is one component with a code step and an address step. It decides its step from the server (`Get`), not from the device, so a reload while the fan reads the email loses nothing.

| Shown | Read from |
|---|---|
| the address the code went to, the time until 「コードを再送」 | `EmailVerification.email`, `.create_time` (Create, Get) |
| the current address, verified or not | `User.email`, `User.email_verified` (UserService.Get, Confirm) |

`profile.email` and `emailVerified` of the sign-in token are no longer read: a token keeps the old address until it is renewed.

The code field is one `<input inputmode="numeric" autocomplete="one-time-code">`, not six boxes, so paste, autofill and screen readers work.

After a sign-up a marker on the device (as the one of the post-signup dialog) opens the sheet until the fan verifies or taps 「あとで」. For the address step the fan returns from the hosted login through `FreshSignInService`. Its screens are fixed paths today; the sheet opens over many, some with ids in them (a checkout), so the service also takes the path to return to and accepts only paths of the app. The typed address waits in `sessionStorage`.

### 8. Renaming passkeys with the WebAuthn Signal API

After a change the app calls `PublicKeyCredential.signalCurrentUserDetails` with the RP ID of the hosted login (`auth.liverty-music.app`), the user id (`sub`, base64url) and the new address. Chrome 132 and Safari 26 support it; the app checks for the method and stays silent without it.

The RP ID is not the fan app's domain. WebAuthn Level 3 lets another origin use it when the RP ID serves `/.well-known/webauthn` with that origin, for signal methods too. The file lists the fan app and its preview address, nothing else.

It is served by the patched login image (a route handler that reads the origins from a setting), and the Gateway sends `/.well-known/webauthn` there with a path rewrite. Zitadel itself serves no such path.

If Chrome or Safari refuses the call from the fan app, the hosted login calls it instead after the next sign-in, in the same patch. The spec's scenario then holds from that sign-in on. The first tasks find out.

### 9. The key

`email-verification-code-key`: 32 random bytes from Pulumi (`random.RandomBytes`), stored in GSM and synced to the fan API and the workflow worker. Both refuse to start without it outside `local`. Replacing it breaks only the codes sent within the last hour.

### 10. Analytics

Emitted by the frontend, added to `docs/analytics/event-catalog.md` first. None carries an address or a code.

| Event | When | Properties |
|---|---|---|
| `email_verification.opened` | the sheet opens | `source`: `sign_up`, `payment` or `settings` |
| `email_verification.dismissed` | it closes without verifying | `source`, `step`: `code` or `address` |
| `email_verification.verified` | an address is verified | `source`, `is_change` |

### Preview

**The fan app goes to preview first.** The change reworks the sign-up flow, stands in front of every payment, and depends on what only a real phone shows (switching to the mail app, the code suggestion, the passkey name). The backend is released directly before it, because the workflow worker has no preview and the stable fan app keeps its calls.

### Approval before archive

**Needed, and the approval on preview counts as it.** The change alters the UI, payments and sign-in.

## Risks / Trade-offs

- [Zitadel's proto comment says a changed username ends the user's sessions; its source did not show it] → Task 1.1 tests it against v4.23.2 in a local container before anything is built on it. If sessions end, "The device … SHALL stay signed in" cannot hold, and the owner decides between a new sign-in after each change and another way.
- [The related-origins file also lets the fan app ask for passkeys of the hosted login] → Both are ours, and Zitadel accepts an assertion only from its own origin. Task 1.2 checks that it refuses one from the fan app.
- [Between the backend release and the promotion, the stable fan app cannot take a first payment from an unverified fan, and sends no email at sign-up] → The product has no users yet; the window lasts as long as the owner's check on preview.
- [Someone with a fan's unlocked, signed-in phone changes the address] → The change needs a passkey sign-in within 5 minutes, and the old address gets two emails with the support address. The runbook says how an admin moves the account back.
- [A signed-in person makes the product email a stranger] → 3 per 10 minutes per User, and the email says it can be ignored.
- [`withstand-launch-traffic-spike` is open and names `UserService.VerifyEmail` and a scenario "Email verifications from two addresses"] → Task 6.2 changes them to passkey recovery, in that change while it is open or in the main spec once it is archived.

## Migration Plan

1. The key in GSM (a `pulumi up` by the owner), then its ExternalSecret, the login image and the route.
2. The proto Release that only adds.
3. The backend release. Its migration, which applies on merge, adds the table, the column and the three `app.start_` functions; the running release ignores them.
4. The fan app as a pre-release, the owner's approval on preview, the promotion.
5. The proto Release that removes, the second backend release, then the fan API's access to the identity service.

Rollback: steps 1 to 4 only add, so the images can be pinned back. A User whose address was changed keeps it. After step 5 the removed calls come back only with a new release.
