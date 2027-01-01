## Why

The payment provider writes receipts and failed-payment notices to the fan's email address, but a fan can pay with an address nobody has confirmed. A mistyped address sends those emails, with links to the fan's billing, to a stranger.

The emailed verification link makes a mistyped address worse. It works without signing in, so the stranger who receives it can confirm the address, ask for a passkey recovery link and take over the account. This follows from reading the code; it was not reproduced.

An address also gets stuck. The identity exists as soon as the address is typed, before the passkey. A fan who leaves at that point can neither sign up again (the address is taken) nor sign in (there is no passkey), even when the address is right. A mistyped address shuts out the person it belongs to in the same way. This, too, follows from the source of the login app v4.23.2 and was not reproduced.

## What Changes

- **Verification before payment**: subscribing to a FollowPlan and authorizing a card for a checkout, a lottery entry or a resale application are refused while the User's email is not verified. Only Users from before this change can be in that state; they verify from Settings.
- **Verification during sign-up**: the hosted login emails a code as soon as the address is typed and registers the passkey only after the code is right. A sign-up that was left half-way goes on when the same address is typed again.
- **Code instead of link**: in the app, too, an address is confirmed with a 6-digit code that only the signed-in fan can use. **BREAKING**: the `/verify-email` screen, `UserService.VerifyEmail` and `UserService.ResendEmailVerification` are removed.
- **The product keeps the verified state** on the User, instead of asking the identity provider. A new User takes it from the sign-up. The fan API no longer reaches the identity service.
- **Email change**: a fan can change the address before and after it is verified, after signing in again. The old address stays in use until the new one is confirmed with a code.
- **After a change**, the sign-in name and the payment provider's customer record follow the new address. A passkey shows it after the fan next signs in with one.
- **Notices to a verified old address**: one when a change is requested, one when it is done, each with the support address for a fan who did not ask for it.

## Capabilities

### New Capabilities

- `components/entity/email-verification`: the one confirmation of an address a User has in progress, with its code, validity and attempts
- `components/entity/email-verification/create`: stores it, replacing the User's earlier one
- `components/entity/email-verification/get`: reads it by id
- `components/entity/email-verification/get-by-user-id`: reads the one a User has
- `components/entity/email-verification/count-attempt`: counts an attempt before the code is compared
- `components/entity/email-verification/confirm`: makes its address the User's verified email
- `components/entity/email-verification/send-code`: emails the code
- `components/entity/email-verification/send-address-taken-email`: tells the owner of an address that it already has an account
- `components/entity/user/set-identity-email`: sets the sign-in name and email at the identity provider
- `components/entity/user/send-email-change-notice`: tells the old address about a change
- `components/usecase/email-verification/create`: starts a verification for the caller
- `components/usecase/email-verification/get`: tells the caller whether a code sent earlier still works
- `components/usecase/email-verification/send`: sends its email
- `components/usecase/email-verification/confirm`: checks the code
- `components/usecase/user/notify-email-change`: sends the notice
- `components/usecase/user/apply-email-change`: carries a changed address to the identity provider and the payment provider
- `components/adapter/fan/api/rpc/email-verification`: the fan's calls
- `components/infrastructure/fan/web/global/email-verification-sheet`: the sheet that takes the code or a new address
- `stories/change-email-address`: a fan moves their account to another address

### Modified Capabilities

- `components/entity/user` (also Purpose): whether the email is verified; the event User.EmailChanged
- `components/entity/user/delete`: the EmailVerification goes with the User; one long requirement becomes three
- `components/entity/user/send-verification`, `components/entity/user/resend-verification`, `components/entity/user/verify-email`: removed
- `components/entity/user/send-passkey-registration-link`: reads the verified state from the User
- `components/usecase/user/verify-email`, `components/usecase/user/resend-email-verification`, `components/usecase/user/reissue-email-verification`: removed
- `components/usecase/email/send`: the email of an EmailVerification is given up after 1 hour instead of 24
- `components/usecase/user/create`: sends no verification email; a new User takes the verified state from the sign-up
- `components/usecase/user/send-passkey-recovery-link`: the verified state is the User's
- `components/usecase/follow-plan/subscribe` (also Purpose): refuses an unverified email
- `components/usecase/checkout/authorize-card` (also Purpose), `components/usecase/lottery-entry/authorize-card` (also Purpose), `components/usecase/resale-entry/authorize-card`: refuse an unverified email
- `components/adapter/fan/api/rpc/user`: without the two removed calls; a returned User says whether its email is verified
- `components/adapter/fan/api/webhook/pre-access-token`: the token says whether the email is verified
- `components/infrastructure/backend/process/identity-provider-credentials`: the fan API reaches no identity-service operation
- `components/infrastructure/backend/process/durable-workflows`: the fan API too starts only with the key of the codes; the email of an EmailVerification is given up after 1 hour instead of 24
- `components/infrastructure/fan/web/route/verify-email`: removed
- `components/infrastructure/fan/web/route/settings`: the email row verifies or changes the address
- `components/infrastructure/fan/web/global/hosted-login`: a sign-up confirms the address before the passkey and can be continued; a passkey sign-in keeps the passkey's name current; the changed address is the sign-in name; no other origin may use the passkeys
- `components/infrastructure/fan/web/global/i18n`: without the title of the removed screen
- `components/infrastructure/fan/web/global/plan-list`, `components/infrastructure/fan/web/route/checkout`, `components/infrastructure/fan/web/route/new-lottery-entry`, `components/infrastructure/fan/web/route/new-resale-entry`: a fan whose email is not verified is asked for no card and led to Settings
- `stories/verify-email-address` (also Purpose): verification during sign-up, and in Settings for an address that is not verified

`FollowPlan.SetCustomerEmail`, `FollowPlan.GetByUserID`, `User.Get`, `User.GetByEmail` and `Email` are used as they are.

## Impact

- **specification**: a new `EmailVerificationService` for fans, `email_verified` on `User`, removed calls in `rpc.user.v1` and `rpc.backend.user.v1`, three analytics events.
- **backend**: fan API, workflow worker and identity service; one table, one column; three workflows replace two.
- **cloud-provisioning**: one new secret, the passkey rename after a sign-in (in the patched login image), the fan API's access to the identity service removed, a runbook. Needs a prod `pulumi up` by the owner.
- **frontend**: the sheet, Settings, and a notice in the four payment entries.
- **Analytics**: `email_verification.opened`, `email_verification.dismissed` and `email_verification.verified` measure how many fans who open the sheet confirm an address and where the others stop. The sign-up runs in the hosted login and is not measured by them.
