## Context

See proposal.md for the motivation. What the code does today, read on 2026-12-29:

- `FollowPlanUseCase.Subscribe` and the three `AuthorizeCard` never look at whether the address is verified.
- Zitadel holds the verified state. The worker asks the identity service for a code, and `UserService.VerifyEmail`, which works without signing in, confirms it with a User id and the code from the link.
- `IssuePasskeyRegistrationLink` sends the recovery link to the address Zitadel calls verified. Together with the sign-in-free `VerifyEmail` this lets whoever receives the email of a mistyped address take over the account.
- Zitadel v4.23.2, the version in production, replaces an email at once. It has no pending address and sends no notice to the old one (zitadel/zitadel#12715, #12717, #12829 and #13340 are open).
- A fan has passkeys only. The sign-in name equals the email, and the passkey shows it.

## Goals / Non-Goals

**Goals:** no payment starts with an address nobody confirmed; only the signed-in fan can confirm one; a changed address reaches Zitadel and Stripe by itself, and each passkey at the next sign-in with it.

**Non-Goals:**

- Chrome's Email Verification API (an origin trial). The owner left it out.
- Asking fans who already pay to verify. The gate stands where a payment starts. Changing tier, paying a renewal and opening the billing page are not gated.
- Finishing an unfinished sign-up from the sign-in form. It answers as for an unknown address (`ignoreUnknownUsernames`), so that nobody learns which addresses exist. The way on is to sign up again.
- Marking today's fans as verified. They (10 Users in production on 2026-12-29) type a code once more, in Settings.

## Decisions

### 1. The User keeps the verified state

`users.email_verified` (boolean, not null, false for every row) becomes the only answer to "is it verified?". The payment gates, the passkey recovery and Settings read it. Zitadel's flag is read once, when a User is created (decision 11), and never for a User that exists.

For the passkey recovery this moves the check from the identity service to the worker: `IssuePasskeyRegistrationLink` no longer refuses an identity Zitadel calls unverified, and the worker's sender issues no link for a User whose email is not verified and sends the link to `User.email`.

@spec-manual components/entity/user/send-passkey-registration-link "Link opened on a new device" -- unchanged by this change (the identity service builds and limits the link as before); walked through in production in task 7.1 of the archived change `fan-passkey-recovery-and-management`
@spec-manual components/entity/user/send-passkey-registration-link "Link older than 1 hour" -- unchanged by this change (the identity service builds and limits the link as before); walked through in production in task 7.1 of the archived change `fan-passkey-recovery-and-management`
@spec-manual components/entity/user/send-passkey-registration-link "Link used twice" -- unchanged by this change (the identity service builds and limits the link as before); walked through in production in task 7.1 of the archived change `fan-passkey-recovery-and-management`

Why: the product checks the code of a changed address itself, so a copy at Zitadel could only disagree. The one thing it takes from Zitadel is the state of a new User, once, at `UserService.Create` (decision 11). The gates read their own database and cannot fail because Zitadel is slow. The fan API loses its last use of the identity service, so its listener, network rule and setting go away.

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

Added to `rpc.email_verification.v1`: `EmailVerificationService` with `Create(email?, id_token?)`, `Get()` and `Confirm(code)`. `Create` without an address sends another code to the address of the current EmailVerification, or to the User's email when there is none. Naming an address needs a fresh sign-in; asking for another code to it does not, because the fan proved it when naming it. `EmailVerification` carries `email` and `create_time`. `User` gets `email_verified`. The id token is checked by `VerifyFreshSignIn`, as `UserService.Delete` does. The check needs the claim `auth_time`, which OpenID Connect guarantees only when the request carries `max_age`, as the one of `FreshSignInService` does. A sign-up or an ordinary sign-in does not ask for it. Zitadel v4.23.2 sends the claim for a sign-up all the same (measured below); for an ordinary sign-in it was not measured, and nothing depends on it. So the app takes the token of any sign-in whose `auth_time` is within 5 minutes, and asks for a new sign-in when the claim is missing. The fan app reads the claim from the profile `oidc-client-ts` keeps, which drops `auth_time` by default, so the app keeps it (`filterProtocolClaims`, liverty-music/frontend#1447); without that every address change asked for a new sign-in.

Added to `rpc.backend.user.v1`: `SetIdentityEmail(provider_user_id, email)` for the worker. It calls Zitadel's `UpdateUser` with the username and the email, `is_verified: true`, in one request.

Measured on 2026-12-29 with Zitadel and its login app v4.23.2 in local containers, a passkey user signed up through the hosted login, and Chrome's virtual authenticator. `UpdateUser` was called by a machine user with `ORG_USER_MANAGER`, the role of `backend-app`.

| After `UpdateUser` changed the username and the email | Result |
|---|---|
| Access token issued before | userinfo answers 200 |
| Refresh token issued before | the grant succeeds; the new ID token has the new `email` and `preferred_username`, the same `sid` and `auth_time` |
| Hosted-login session | an authorization request without `prompt`, and one with `prompt=none`, return to the app without a screen |
| Sign-in with the old name | signs in nobody: no identity has the login name, and the hosted login shows its password screen as for any unknown name (`ignoreUnknownUsernames`) |
| Sign-in with the new name and the same passkey | the same account |
| `prompt=login` with `login_hint` = the new name, in the browser whose hosted-login cookie holds the old name | signs in, with a new `auth_time` |
| Email sent by Zitadel | none (its SMTP provider pointed at a local mail catcher; the same call with `sendCode` instead of `is_verified` did send one) |
| The passkey's name | still the old one (decision 8) |

The ID token of a sign-up carries `auth_time` on v4.23.2 with and without `max_age=300` in the request; only the request with it makes the claim guaranteed.

So a change keeps the fan signed in. The comment in Zitadel's `user_service.proto` ("active tokens and sessions are invalidated when the username is changed") does not describe v4.23.2, and no consumer of `user.username.changed` in its source ends a session or a token.

The same call with the same values answers 200 and changes nothing. A username another identity has answers AlreadyExists and changes neither the username nor the email. An unknown user id answers NotFound. A `login_hint` with the old name leads to the password screen, so the fan app takes every `login_hint` from `User.email`.

@spec-manual components/infrastructure/fan/web/global/hosted-login "Next sign-in" -- the identity provider's own behaviour: the table above (same account with the same passkey), the preview check of task 5.6, the production check of the account list (cloud-provisioning#1020) and the owner's check of task 5.7
@spec-manual components/infrastructure/fan/web/global/hosted-login "Still signed in" -- the identity provider's own behaviour: the table above (the access token, the refresh token and the hosted-login session work after the change), and the preview check of task 5.6

Removed in a second proto Release, after the new fan app is live: `ResendEmailVerification` and `VerifyEmail` of `rpc.user.v1`; `SendEmailVerification`, `ResendEmailVerification` and `VerifyEmail` of `rpc.backend.user.v1`; the address in the answer of `IssuePasskeyRegistrationLink`; and the entity message `EmailVerificationCode`, the identity provider's code of 1 to 32 characters. The 6-digit code is the nested message `EmailVerification.Code`, so the old calls keep their type until then. That pull request needs the label `buf skip breaking`. Until then the stable fan app keeps working while the new one is on preview.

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

`profile.email` and `emailVerified` of the sign-in token are no longer read: a token keeps the old address until it is renewed. One read of `profile.email` stays: at the first load of a new identity the app sends it to `UserService.Create`, which ignores it and takes the address from the sign-in identity, but still requires a well-formed one in the request. The verification of task 5.4 excludes that read; making `CreateRequest.email` optional would remove it.

The code field is one `<input inputmode="numeric" autocomplete="one-time-code">`, not six boxes, so paste, autofill and screen readers work.

The sheet says in itself that the address is verified, and closes afterwards. Closing at once, with a snack bar, was the first build; on preview the owner saw the sheet drop the moment the pasted code was accepted and could not tell what had happened. The owner approved the replacement on 2026-12-31 from an HTML sample: a shape that morphs while the code is checked (M3 loading indicator), then a mark that grows with a check, small shapes thrown out and the address (an M3 Expressive hero moment), closing about 2 seconds later with no button. M3 has no success component, so the check, the small shapes and the sizes are this app's own. The path is morphed in script (`verification-mark`), because Safari cannot morph it from a stylesheet. The code step stays in the DOM, only unseen, so the field keeps the focus and the number keyboard when the code is refused. It needs no preview of its own: it changes one sheet, and component, Storybook and Playwright tests cover it. It shipped in fan app v1.219.1 (frontend#1471), which carried it through the preview of another change.

The sheet opens only from Settings. For the address step the fan returns there from the hosted login through `FreshSignInService`, whose screens are fixed paths; Settings is one more. The typed address waits in `sessionStorage`.

### 8. The hosted login renames passkeys at each sign-in

A passkey keeps the name it was registered with. After a passkey sign-in, and before it returns to the app, the patched login image calls `PublicKeyCredential.signalCurrentUserDetails` with its own host as the RP ID, the user id as `userId` (base64url; it is the `userHandle` Zitadel registered), the sign-in name as `name` and the identity's display name. `sendPasskey` returns these from the session it verified, and `LoginPasskey` makes the call before it follows the redirect. A browser without the method, one that refuses the call, or one that does not answer within a second changes nothing for the sign-in. In production on 2026-12-29 (login image `v4.23.2-lm.ea1159f3d156`), a passkey sign-in of a throwaway account with a virtual authenticator made the call with these values, it resolved, and the sign-in returned to the app. Chrome 132 and Safari 26 have the method; Safari was not tested.

Why at the hosted login, and at every sign-in:

- It is the RP ID's own origin, so no other origin gets access to the passkeys.
- Chrome's Signal API guidance is to call it after a user's name changes and on every sign-in. WebAuthn Level 3 (5.1.10.4) notes that an authenticator may not be attached at the time of a call, so a later sign-in reaches the ones present then.

A passkey therefore shows the old address until the fan next signs in with one. The owner accepted this on 2026-12-29.

The plan first had the fan app make the call, which needs `https://auth.liverty-music.app/.well-known/webauthn` to list the fan app as a related origin. Measured on 2026-12-29 (Chrome 158, Zitadel v4.23.2):

| Test | Result |
|---|---|
| `signalCurrentUserDetails` from a listed origin | the passkey is renamed |
| the same from an origin the file does not list | the browser refuses (SecurityError) |
| the same from the RP ID's own origin, with an empty file | the passkey is renamed: no file is needed there |
| an assertion created on a listed origin, sent to Zitadel's Session API | **Zitadel accepts it** (200, a verified `webAuthN` factor) |
| the session token of that session, sent as bearer to Zitadel | it registers a new passkey for the user and changes their email (200) |

With a stored RP ID, Zitadel's `internal/webauthn/webauthn.go` (`serverFromContext`) takes the allowed origin from the assertion's own `clientDataJSON`, although WebAuthn Level 3 (13.4.9) requires the RP to validate it. With the file in place, a script running on the fan app (an XSS) that got one passkey approval from the fan could have taken the account over for good, through the hosted login, which creates challenges and takes assertions (only `IAM_LOGIN_CLIENT` and `IAM_OWNER` may call the Session API). That relay was not reproduced.

Alternatives:

- The fan app with the file, and an origin check in the patched login image: safety would depend on covering every path that accepts an assertion (Login V1 too), and a Zitadel upgrade can add one.
- A page of the hosted login that the fan app passes through right after the code: the name would change at once, at the price of a redirect right after the success and a wait for `apply-email-change`. No official guidance covers this.

@spec-manual components/infrastructure/fan/web/global/hosted-login "Name after a change" -- a unit test of the passkey sign-in in the login image patch, run by `zitadel-login/build.sh`, and the owner's check on preview (task 5.7)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Browser without support" -- a unit test of the passkey sign-in in the login image patch, run by `zitadel-login/build.sh`
@spec-manual components/infrastructure/fan/web/global/hosted-login "Another origin" -- `curl https://auth.liverty-music.app/.well-known/webauthn` answers 404 (task 3.4)

Since `separate-display-name-from-legal-name` shipped its login patch, the sign-up asks for no name and the call passes an empty display name. The requirements of this change name neither, and that change rewrites them when it archives.

### 9. The key

`email-verification-code-key`: 32 random bytes from Pulumi (`random.RandomBytes`), stored in GSM and synced to the fan API, its candidate and the workflow worker by the `fan-api-backend-secrets` ExternalSecret. The stored value is the standard base64 of the 32 bytes; the processes read it from `EMAIL_VERIFICATION_CODE_KEY` and decode it. Both refuse to start without it outside `local`. Replacing it breaks only the codes sent within the last hour.

### 10. Analytics

Emitted by the frontend, added to `docs/analytics/event-catalog.md` first. None carries an address or a code.

| Event | When | Properties |
|---|---|---|
| `email_verification.opened` | the sheet opens | none |
| `email_verification.dismissed` | it closes without verifying | `step`: `code` or `address` |
| `email_verification.verified` | an address is verified | `is_change` |

### 11. The hosted login confirms the address before the passkey

Added on 2026-12-30, after the backend of decisions 1 to 6 was released. The plan before it registered the passkey first, opened the sheet after the sign-up with 「あとで」, and opened it again before each payment.

What the login app v4.23.2 does today (read in its source, not reproduced): `registerUser` creates the identity, sets the cookie that allows a passkey (`setUserVerificationCheckCookie`) and opens `/passkey/set`. An identity without a passkey stays when the fan leaves. A second sign-up fails because the address is taken, and a sign-in answers as for an unknown user.

A patch of the login image changes two things in `registerUser`:

1. After it created the identity it sends an **invite code** (`createInviteCode`) and opens the code screen (`/verify` with `invite=true`) instead of setting the cookie. The upstream code screen checks the code, sets the cookie and opens the choice of a credential, which offers only the passkey.
2. When the address is taken, it looks the identity up in the same organization and does the same for it. Zitadel refuses an invite code for an identity that has a password, a passkey or an identity provider (`Errors.User.AlreadyInitialised`), and the sign-up then fails as today.

Both cases are one path, and Zitadel, not our patch, decides whether an identity may still be taken over.

The patch adds five rules to this path (2026-12-30, found while the patch was reviewed and tested):

- **The name and the language are those typed now.** Before it sends the code for an identity that has no credential, the patch writes the typed name and the language of the hosted login to it. Without this a fan would keep the name a stranger typed, and get the email in that stranger's language.
- **The stored language is `ja` or `en`.** The hosted login speaks 15 languages, the organization has its own email text in two, and Zitadel's default text of the others holds no code.
- **The code screen shows the address and no name.** A second sign-up opens it for the identity of the first.
- **The link carries the code after `#` and no auth request.** The button opens the code screen with the code filled in, and the fan presses continue (2026-12-31, asked by the owner: a fan expects the button to save the typing). Only the browser sees the part after `#`, so no server or access log gets the code, and opening the link confirms nothing, which a mail scanner does. The login app takes a request without a code in its query for one of the browser's own, so the link carries no auth request: a stranger could have made the owner of an address finish the stranger's request. Because the link now carries the code, a code works for 24 hours: NIST SP 800-63A allows at most 24 hours for a code sent by email. No UX study was found that compares this with typing the code; it is a product choice.
- **One identity gets at most 3 sign-up emails in 10 minutes**, the limit of the fan API's own codes, counted in the login Pod's memory. Past it the code screen still opens and nothing is sent; an identity that can sign in is refused before this, by the patch itself. A fan whose code was spent by three wrong tries then waits, at most 10 minutes; without the limit a stranger could spend a victim's codes without end.

| Property of the invite code (`internal/command/user_v2_invite.go`, `cmd/defaults.yaml`) | Value |
|---|---|
| Right code | marks the email as verified and works once |
| Wrong codes | the third one ends the code; a new code starts again at zero |
| Validity, form | 24 hours (Zitadel's default is 72), 6 capital letters and digits |

**Why nobody gets into another person's account.** A passkey can be registered only in the browser that typed the right code (the signed cookie, valid 5 minutes), or after a sign-in. A person who typed somebody else's address holds neither, before and after its owner finishes the sign-up.

**Measured before and after the patch** (containers on a local machine, Zitadel v4.23.2, a mail catcher and a virtual authenticator, 2026-12-30):

| Case | Result |
|---|---|
| Unpatched: sign up, leave before the passkey, sign up again in another browser | "Could not create user"; the identity is active, unverified and has no credential; sign-in leads to the password page |
| New fan | code screen, passkey, back in the app with `email_verified: true` |
| Left before the code, or after it | a second sign-up gets a new code (the old one is refused) and registers the passkey |
| Somebody else typed the address first | the owner registers the passkey under their own name; the stranger's browser is refused on the passkey screen and on a second sign-up, which sends no email |
| Three wrong codes, then the right one | refused; "Resend code" sends a new one that works |
| Address with a passkey | refused, no email |
| Passkey screen opened directly, without the code | it renders, and "Continue" is refused ("Missing code for user-based registration") |
| Mistyped address | "Back" leads to the sign-up page; the new address gets its own code |
| Link of the email opened in another browser | the code is filled in there (task 10.1; empty before it) and the address stays unconfirmed until the fan continues; continuing works and ends at the default redirect |
| Member invitation in an organization without registration | link keeps the code, also after "Resend code"; sign-up stays disabled there |
| Fifth sign-up within 10 minutes with one address | 3 emails in all; the owner finishes with the last code |
| Sign-up in a Japanese, English and German browser | the Japanese text, the English text, the English text; each carries the code, none a name |

**Checked in production** (2026-12-30, image `v4.23.2-lm.159b066480ef`, throwaway accounts on `blackhole.postmarkapp.com`, a virtual authenticator): a sign-up in Japanese got the Japanese email, which names no person, and reached the app with `email_verified: true`; a sign-up in English left before the code and finished in another browser under another name got a new code, the old one was refused, and the account carries the name typed the second time. Both accounts were deleted from Settings. The code of such an address is read from Postmark's Messages API (`/messages/outbound?recipient=…`, then `/details`; subject and `HtmlBody`, `TextBody` is empty) with the server token `pulumiConfig.postmark.serverApiToken` of `liverty-music/prod`. The owner then signed up from the installed app on an Android phone, switching to the mail app and back, and it worked (2026-12-30).

**The User of such a sign-up** (2026-12-30, backend v1.210.0): a throwaway account that signed up the same way had `email_verified` true in the access token and in the responses of `UserService.Create` and `UserService.Get`, and was then deleted from Settings. Between tasks 3.7 and 4.11 a new sign-up got an unverified User.

**An expired owner invitation.** The invite code of an Organizer owner lives 24 hours too. Its owner gets a new one alone: the old link still opens the code screen, continuing says the invite could not be verified, and "Resend" on that screen sends a new invitation whose link leads to the passkey (measured on containers with Zitadel v4.23.2 and the patched login, 2026-12-31). No admin action is needed.

@spec-manual components/infrastructure/fan/web/global/hosted-login "Code used after a day" -- the identity provider refuses an expired invite code; `ZitadelInviteCodeGenerator` (cloud-provisioning, unit test of the request) sets the 24 hours, live from the owner's prod `pulumi up` (task 10.2)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Button in the email" -- unit tests of login image patch 0007 (`verify-form.test.tsx`, `verification-email.test.ts`), run by `zitadel-login/build.sh`; containers 2026-12-31: the field holds the code, opening sends it to no server and verifies nothing, continuing verifies
@spec-manual components/infrastructure/fan/web/global/hosted-login "Owner invitation opened after a day" -- containers 2026-12-31 with Zitadel v4.23.2: the expired code is refused and "Resend" sends a new invitation that leads to the passkey screen

**The button, checked in production** (2026-12-31, image `v4.23.2-lm.f26cbbba79c6`, a throwaway account on `blackhole.postmarkapp.com`): the Japanese email says 24 hours and names the button, its link carries the code after `#`, opening it in another browser fills the field and sends the code to no server, continuing leads to the passkey, and the account was then deleted from Settings.

@spec-manual components/infrastructure/fan/web/global/hosted-login "Address written another way" -- unit tests of login image patch `0008` (`register.test.ts`), run by `zitadel-login/build.sh`; production 2027-01-01
@spec-manual components/infrastructure/fan/web/global/hosted-login "Identity that can sign in" -- unit tests of patch `0008` (`verification-email.test.ts`), run by `zitadel-login/build.sh`; containers
@spec-manual components/infrastructure/fan/web/global/hosted-login "Button in the browser that started the sign-up" -- unit tests of patch `0008` (`sign-up-request.test.ts`, `verify.test.ts`), run by `zitadel-login/build.sh`; production 2027-01-01
@spec-manual components/infrastructure/fan/web/global/hosted-login "Button in another browser" -- unit tests of patch `0008` (`sign-up-request.test.ts`), run by `zitadel-login/build.sh`; containers
@spec-manual components/infrastructure/fan/web/global/hosted-login "Link that names a sign-in request" -- unit tests of patch `0008` (`verify-form.test.tsx`), run by `zitadel-login/build.sh`; containers
@spec-manual components/infrastructure/fan/web/global/hosted-login "Invitation sent again" -- the login app takes the name from `NEXT_PUBLIC_APPLICATION_NAME` (cloud-provisioning `k8s/namespaces/zitadel/base/values.yaml`); containers

**The findings of the later verification, checked in production** (2027-01-01, image `v4.23.2-lm.140aae20fa3d`, task 11.1, a throwaway account that was deleted afterwards): a sign-up with a quoted local part stayed on the register screen and Postmark got no email for it; the email's button, opened in a new tab of the same browser, filled the field, left no code in the address, and continuing led to the passkey and back into the app with `email_verified: true`. The other browser, the limit for an identity that can sign in, the dropped auth request and the name in the resent invitation were checked by unit tests and containers only.

**Rate limit.** The load balancer has none: no Cloud Armor policy exists in the project, and it was left out until the public launch because it costs a fixed amount ([cloud-provisioning#899](https://github.com/liverty-music/cloud-provisioning/pull/899)). The limit per identity above is the only one. It does not stop somebody from typing many different addresses; that needs a limit per client address at the edge.

@spec-manual components/infrastructure/fan/web/global/hosted-login "Passkey screen opened without the code" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Wrong three times" -- a unit test in the login image patch, run by `zitadel-login/build.sh` (the new code is asked for the same way), and the container run of task 3.5 (table above): Zitadel refused the right code after three wrong ones
@spec-manual components/infrastructure/fan/web/global/hosted-login "Mistyped address" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Left before the code" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above) and the production check of task 3.7
@spec-manual components/infrastructure/fan/web/global/hosted-login "Left after the code" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Somebody else typed the address first" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Address already in use" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Address typed again and again" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Japanese sign-up" -- a unit test of the text in cloud-provisioning (`src/zitadel/__tests__/sign-up-email-text.test.ts`), and the container run of task 3.5 (table above) and the production check of task 3.7
@spec-manual components/infrastructure/fan/web/global/hosted-login "Link opened by a mail scanner" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Member invitation" -- a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table above)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Choosing a credential to set up offers no password" -- unchanged by this change; the container run of task 3.5 (table above) showed the choice of a credential offering only Passkey
@spec-manual components/infrastructure/fan/web/global/hosted-login "Password sent to the hosted login without its pages" -- unchanged by this change; unit tests of the password refusal in the login image patch, run by `zitadel-login/build.sh`
@spec-manual components/infrastructure/fan/web/global/hosted-login "Picked after a change" -- unit tests in the login image patch, run by `zitadel-login/build.sh`, and the container run and production check of task 3.8
@spec-manual components/infrastructure/fan/web/global/hosted-login "Account deleted" -- a unit test in the login image patch, run by `zitadel-login/build.sh`
@spec-manual components/infrastructure/fan/web/global/hosted-login "Code screen address changed" -- unit tests of the resend without `invite=true` and with another spelling of the user ID in the login image patch `0006`, run by `zitadel-login/build.sh`; a container run (6 emails on the old image, 3 on the new) and the production check of task 3.9

**The verified state of the User.** The pre-access-token webhook of the fan API adds `email_verified`, from `user.human.is_email_verified` of Zitadel's payload, next to `email`. `UserService.Create` reads it from the token and gives it to `UserUseCase.Create`, which stores it (`NewUser`). Decision 1 rejected Zitadel's flag for the Users that exist, because the old link let a stranger set it for an account that already had a passkey. Here it is set before the identity has any credential, by the person who then registers it. An identity that comes without it, for example one made through Zitadel's API, becomes a User whose email is not verified, and the gates hold.

**The payment gates stay, the sheet before a payment goes.** Only Users from before this change can still be unverified: production had 10 Users on 2026-12-29. They verify from Settings; whose accounts they are is checked in task 5.8. One of them who starts a payment first is told so and led to Settings: the app knows `User.email_verified`, and without this a screen would look for the reason in the sale or in the tickets the fan holds. Each of the four screens states it in its own spec.

**The email.** Zitadel sends it. Its text for `InviteUser` greets by name and speaks of an invitation, so the product organization gets its own text in Japanese and English. The organizations of Organizers keep theirs. The Pulumi provider (0.2.0) has no resource for this text, so it is a dynamic resource over the Management API (`PUT /text/message/invite_user/{language}`), as the login translation is. A link is opened in the browser of the mail app or by a scanner, where the sign-up may not have started, so the patch puts the code after `#`, where opening the link confirms nothing, and leaves the auth request out. The browser that started the sign-up keeps that request itself, in a signed cookie bound to the browser and the identity for 1 hour, so continuing there returns the fan to the app, signed in (patch `0008`, task 11.1). The code screen takes the code out of the address once read, and follows no request that a link with a code names.

Alternatives:

- `EMAIL_VERIFICATION=true` of the login app: it asks after the passkey was registered, so a fan who leaves before that is still stuck.
- The email verification code of Zitadel instead of the invite code: it has no limit of tries, and a verified identity without a passkey would need a second path.
- Keep the check after the sign-up and only let an unfinished sign-up go on: a mistyped address with a passkey would still shut out its owner, and the sheet, its marker and its place in four payment flows would stay.
- The product creates the identity after its own code: the sign-up form, the code and its email would move to the fan app, next to the hosted login that still registers the passkey.

What it costs: a fan leaves for the mail app before the passkey, and cannot put it off. How many give up there is not known; the plan before asked for the same code right after the sign-up, but let the fan go on without it.

The limit holds because the login app decides which email to send from the identity (it cannot sign in yet and its organization allows registration), never from what the browser sends, and counts by the user ID as Zitadel spells it (patch `0006`, task 3.9). It holds for every email of that function, also the one to an identity that can sign in (patch `0008`). Sign-up takes only the HTML standard's "valid e-mail address", because Zitadel also takes quotes, brackets and comments, and each such spelling of one mailbox got its own identity and its own emails (patch `0008`). The count is kept per login Pod; production runs one, so a second replica or a restart would let more through.

### Frontend tests of the stories

`stories/change-email-address` is tested end to end in the fan app for "Changed", "Never confirmed" and "Address with an account"; "Not the fan" is about the two emails, which only the backend sends. Of `stories/verify-email-address`, "Verified from Settings" and "Sign up and pay" are tested in the fan app; "Stranger at the mistyped address" is tested in the backend. "Left to look for the email" and "Address typed by a stranger" happen inside the hosted login: the container tests of task 3.5 cover them.

@spec-manual stories/verify-email-address "Left to look for the email" -- the whole story runs inside the hosted login: a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table of decision 11)
@spec-manual stories/verify-email-address "Address typed by a stranger" -- the whole story runs inside the hosted login: a unit test in the login image patch, run by `zitadel-login/build.sh`, and the container run of task 3.5 (table of decision 11)

### Scenarios of the brand expression registry

The change removes the registry row "Screen title — Verify Email" with its screen; it adds no coined phrase and graduates none.

@spec-manual components/infrastructure/fan/web/global/i18n "Adding a new brand expression" -- reviewed in the spec change that edits the registry table; the app's registry is asserted by `test/locales/brand-expressions.node.spec.ts`
@spec-manual components/infrastructure/fan/web/global/i18n "Removing a graduated expression" -- reviewed in the spec change that edits the registry table
@spec-manual components/infrastructure/fan/web/global/i18n "Registry SHALL NOT include deprecated colloquial terms" -- reviewed in the spec change that edits the registry table

### Another change that names the removed screen

The open change `prepare-fan-web-for-public-launch` exempts "email verification" from the entrance screen of `components/infrastructure/fan/web/global/browser-handoff` and has the scenario "Email verification link inside an in-app browser". The screen is gone with task 5.4, so that change drops both before it is archived.

### Preview

**The fan app goes to preview first.** The change depends on what only a real phone shows (switching to the mail app, the code suggestion). The hosted login has no preview: its patch is checked with containers on a local machine first (task 3.5), then in production by a sign-up of a throwaway account and by the owner on an Android phone (task 3.7). The backend is released directly before it, because the workflow worker has no preview and the stable fan app keeps its calls.

Checked on preview on 2026-12-30 (frontend v1.218.0, task 5.6), in Chrome with a virtual authenticator and throwaway accounts that were deleted afterwards. A sign-up with a code showed the address as verified in Settings and opened the card form on the Plan screen. An address change was confirmed with the code, the fan then signed in with the new address, and the passkey's name became the new address. Two findings:

- The backend sends nothing to Postmark's black hole domain, so the app's code for such an address cannot be read. The check used a plus address of the Postmark server's own inbound address.
- The hosted login's account list kept the old address after the change, and tapping it led to the password step. "Add another account" with the new address signed in. The cause, confirmed in the login app's source and reproduced in containers: an entry whose session ended is built from the `sessions` cookie, which holds the login name of the day of the sign-in and no user id. Task 3.8 fixes it: the patch `0004` stores the user id in the cookie and asks Zitadel for the current login name; an entry written before this shows only while its login name still belongs to an account. In containers (2026-12-30, a virtual authenticator) the current image showed the old address and led to the password page, and the patched one showed the new address and signed in with the passkey. In production (cloud-provisioning#1020; checked on image `v4.23.2-lm.05aa304d694e`, which adds the patch of cloud-provisioning#1021 on top; fan app on preview), a throwaway account changed its address and signed out: the list showed only the new address, picking it signed in with the new address, and the account was deleted.

The owner checked on an Android phone and approved the promotion on 2026-12-30 (task 5.7). The passkey's new name showed in Google Password Manager after the next passkey sign-in, not at the change itself, because only the hosted login can rename it (decision 8). One passkey registered on an Android phone, recorded with an all-zero AAGUID, is not listed in Google Password Manager, so the check used another account. It is likely device-bound, as Zitadel v4.23.2 asks for no `residentKey` at registration (not verified; not part of this change). The code field sends the first 6 digits of whatever is put in; the owner was told and chose to release it so.

**Promoted** on 2026-12-30 (task 5.8): the stable fan app serves frontend v1.218.0. All three events arrived in PostHog: `opened` and `verified` from the stable fan app (2026-12-31), `dismissed` only from the preview, which runs the same build and reports to the same project. The owner verified their own account from Settings on 2026-12-31. Of the 11 Users, 3 are verified and 8 are not: 3 E2E accounts, 3 plus-address test accounts of the owner, and 2 testers. The testers could not be reached, so neither has verified (2 did not answer); until they do, they cannot recover a lost passkey by themselves or make a first payment.

### Approval before archive

**Needed, and the approval on preview counts as it.** The change alters the UI, payments and sign-in.

## Risks / Trade-offs

- [Zitadel does not check the origin of an assertion (decision 8)] → The hosted login serves no related origins, so a browser lets only `auth.liverty-music.app` ask for one. A related origin may be added only after Zitadel checks origins.
- [A passkey shows the old address until the next sign-in] → The fan signs in with the new address and the same passkey; nothing depends on the passkey's name.
- [A Zitadel upgrade starts ending sessions when a username changes, as its proto comment says] → The fan would sign in again with the new address and the same passkey; nothing is lost. Check decision 5's table when upgrading.
- [Between Confirm and `SetIdentityEmail`, `User.email` is not yet the sign-in name, so a `login_hint` taken from it leads to the password screen] → Only a signed-in fan's fresh sign-in sends a `login_hint` (the address step, passkeys, account deletion). The window ends when `SetIdentityEmail` succeeds, normally within seconds. It stays open while `apply-email-change` retries an Unavailable, and after a run that ends without setting the name (AlreadyExists, any other failure, or 24 hours of Unavailable) until an admin acts: each of these pages one (runbook in task 7.3).
- [Between the backend release and the promotion, the stable fan app cannot take a first payment from an unverified fan] → The product is not open to the public yet; the 10 Users of 2026-12-29 are those it can stop. A fan who signs up after tasks 3.7 and 4.11 is verified and can pay.
- [A sign-up between task 3.7 and task 4.11 leaves a User whose email is not verified, because the token does not say it yet] → Such a fan verifies from Settings. The two are released one after the other.
- [Anybody can make the hosted login send a sign-up email to any address, and ask for another one] → The email says it can be ignored, and one address gets at most 3 in 10 minutes. Nothing limits sign-ups with many different addresses until the edge has a rate limit (decision 11, "Rate limit"); the product is not open to the public yet.
- [A stranger submits an address between its owner submitting it and typing the code, and the identity takes the stranger's name] → It needs that timing and changes only the name and the language; nobody gets in, and the code screen shows no name. Writing the name only after the code would need a second step in another part of the login app.
- [A Zitadel upgrade changes the sign-up action the patch touches] → The build applies the patch and runs its unit tests, and fails when either breaks.
- [The code of the sign-up has letters and works 24 hours, the one in the app has 6 digits and works 1 hour] → Each screen says what it expects.
- [The lifetime of the invite code is one setting of the whole instance, so an Organizer owner's invitation also works for 24 hours instead of 72] → See "An expired owner invitation" in decision 11.
- [From the backend release, every existing User is unverified, so passkey recovery sends them nothing until they verify from a signed-in app; one who loses their passkey first cannot recover it alone] → The owner and the tester verify theirs from Settings right after the promotion, and the owner asks every other User that is not a test account to do the same (tasks 5.7 and 5.8). Migrating the identity provider's flag was rejected: it is what trusted an address nobody proved to own.
- [Someone with a fan's unlocked, signed-in phone changes the address] → The change needs a passkey sign-in within 5 minutes, and the old address gets two emails with the support address. The runbook says how an admin moves the account back.
- [A signed-in person makes the product email a stranger] → 3 per 10 minutes per User, and the email says it can be ignored.
- [`withstand-launch-traffic-spike` is open and names `UserService.VerifyEmail` and a scenario "Email verifications from two addresses"] → Task 6.2 changes them to passkey recovery. Done on that change's branch on 2026-12-30: the scenario is now "Passkey recovery requests from two addresses". The test on backend `main` still has the old name, so that change can be archived only after task 7.1 moves the annotation.

## Migration Plan

1. The key in GSM (a `pulumi up` by the owner), then its ExternalSecret and the login image.
2. The proto Release that only adds: `v0.139.0`.
3. The backend release. Its migration, which applies on merge, adds the table, the column and the three `app.start_` functions; the running release ignores them.
4. The login image that asks for the code and its email text, then the backend release that reads the verified state.
5. The fan app as a pre-release, the owner's approval on preview, the promotion.
6. The proto Release that removes (`v0.141.0`), the second backend release, then the fan API's access to the identity service.

Rollback: steps 1 to 5 only add, so the images can be pinned back. A User whose address was changed keeps it. After step 6 the removed calls come back only with a new release.
