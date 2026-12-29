## Context

See proposal.md for the motivation. What constrains the approach, as measured on 2026-12-29:

| Fact | Evidence |
|---|---|
| `users.name` is the empty string for all 10 Users in production; 3 have a full name | read-only query through `db-proxy` |
| It can only ever be empty: the backend reads the access token's `name` claim, and the token hook adds `email` and nothing else about the person | backend `internal/infrastructure/auth/jwt_validator.go`, `internal/adapter/webhook/pre_access_token_handler.go:129` |
| Three places read it: the admin console's Users screen, dispute evidence (`CustomerName`), and nothing in the fan app | frontend `users-route.ts`, backend `dispute_uc.go:700`, `stripe_dispute.go` |
| Zitadel requires a given and a family name of at least 1 character for every person | `SetHumanProfile` in v4.23.2; the request to lift it, zitadel/zitadel#4386, is open |
| Zitadel fills an absent display name itself: "given family", else the email | `ensureDisplayName` in v4.23.2 |
| Zitadel's display name reaches the passkey (`user.displayName`), the hosted login's account list and the ID token | v4.23.2 source |

Two outside sources decide where a name belongs:

- WebAuthn Level 3 on `user.displayName`: the site "SHOULD let the user choose this"; with no suitable name it "SHOULD set this value to an empty string" (https://www.w3.org/TR/webauthn-3/). The email already is `user.name`.
- Zitadel: "We recommend storing business relevant data in the database of your application, and only authentication and authorization relevant data in ZITADEL" (https://zitadel.com/docs/guides/integrate/onboarding/end-users).

## Goals / Non-Goals

**Goals:**

- Each name has one purpose, one owner and one place where it is kept, so that a later name is added without changing an existing one.
- Nothing a fan typed as a legal name becomes public.

**Non-Goals:**

- Showing one fan's display name to another inside the app. That needs rules on impersonation, reporting and blocking, and terms of service for them; they are designed together with the first feature that does it.
- A unique user name (a handle), and a name verified by an official identity check. Decision 1 says where they will fit.
- Choosing colours or adding a note to the images.

## Decisions

### 1. One name per purpose

| Name | Purpose | Set by | Kept in | Shown to |
|---|---|---|---|---|
| full name | 本人確認 (identity check) on tickets | the fan, at a purchase or in Settings | `users.full_name` | the fan, whoever checks the ticket, the card issuer in a dispute |
| display name | the fan's public name | the fan, any time | `users.display_name` | whoever sees an image the fan shares; the fan; an admin |
| email | sign-in and contact | the fan | `users.email` and Zitadel's sign-in name | the fan, an admin |

Four rules follow. They hold for every name added later:

1. Zitadel holds no name of a fan.
2. No name is derived from another. An absent display name stays absent.
3. A name identifies nobody. Records refer to the User's id and keep no copy of a display name.
4. Each screen and image states in its spec which name it shows.

A handle would be a new attribute with its own uniqueness rule, and a verified name belongs to IdentityVerification. Neither changes the rows above.

*Alternatives.* Reusing `users.name`: its meaning ("from the identity provider") is the opposite of the new one, and the word does not say which name it is. Keeping the display name in Zitadel: every image and screen would depend on a token claim or an API call, and it contradicts the advice quoted above.

### 2. The rule for a display name

1 to 20 Unicode code points. The first is a letter, a number, a punctuation mark or a symbol; the last is not white space; none is a control character, a line or paragraph separator, or a character that changes the writing direction (U+061C, U+200E, U+200F, U+202A to U+202E, U+2066 to U+2069), or a letter or symbol that is drawn blank (U+115F, U+1160, U+2800, U+3164, U+FFA0).

- The first-character rule excludes a leading space and a name made only of joiners or variation selectors. The five blank letters and symbols are named one by one, because Unicode classes them as visible ones and white-space trimming keeps them.
- The fan app trims the ends before it checks and sends. The backend rejects and does not repair, so what is stored is what the fan saw.
- One pattern serves the proto (RE2), Go and TypeScript, each with a test over the same table of examples.

*Alternative:* the Nickname profile of RFC 8266, which WebAuthn suggests. Measured with `golang.org/x/text/secure/precis` v0.45.0: it rejects `miku❤️` (U+FE0F) and `👨‍👩‍👧` (U+200D), which fans will type. Its purpose is comparing nicknames, and these are not compared.

### 3. API

- `entity.v1.DisplayName` (message with `value` and the rule of decision 2), and `User.display_name = 16`, optional.
- `UserService.SetDisplayName(display_name)`, beside `SetHome` (`rpc-design`: `Set<Attribute>` replaces one attribute). An absent `display_name` removes the stored one.
- `CreateRequest.display_name = 4`, optional, ignored when the User exists, as `home` is.
- `User.name = 5` is removed and its number and name are reserved, in the same Release.

The removal needs no second Release: proto3 does not send an empty string, so a client built with the old package already receives no `name`.

Every place that shows the display name reads `User.display_name`, as returned by `UserService.Get`, `Create` and `SetDisplayName`; the admin console reads it from the User of `GetByEmail`. A guest's comes from the device.

`User.UpdateDisplayName` is a method of the User repository. It checks nothing before it writes except the rule, so it needs no lock; two devices writing at once leave the later value.

### 4. Moving the stored data

The stored `users.name` values were checked before deciding: all are empty, so there is nothing to copy into `display_name`.

1. Add `display_name TEXT NULL` with a length check, and give `name` the default `''`, so that the old and the new backend both run.
2. Release the backend, which no longer reads or writes `name`.
3. Drop `name` in a later migration that first raises an exception when any row holds a non-empty `name`. A value that appears unexpectedly stops the migration instead of being lost.

### 5. Sign-up and the passkey (hosted login image)

A second patch in `cloud-provisioning/zitadel-login/patches`:

- `register-form.tsx` shows the email field only.
- `registerUser` takes no names. `addHumanUser` sends given name, family name and display name as the fixed value `Fan`. This is a **workaround** for Zitadel's required fields; it goes away when zitadel/zitadel#4386 is done. The organizer identities already do the same with `Owner`.
- `register-passkey.tsx` sets `publicKey.user.displayName` to the empty string before `navigator.credentials.create`. This holds for every passkey made there, a fan's or an Organizer member's, because both use the same page. A member's passkey loses the second name `Owner`; its first name, `<email> (<short name>)`, tells it apart from the same person's fan passkey.

Where `require-verified-email-before-payment` calls `signalCurrentUserDetails`, which takes both names, it passes the empty string as `displayName`. An existing passkey keeps its second name until that call runs on its device.

*Alternatives.* The email as Zitadel's display name: a copy that every email change would have to update, and the standard asks for an empty string. Asking for a display name at sign-up: one more field in the step where fans drop out, before they have anything to put the name on.

### 6. The names already in Zitadel

The people who signed up typed something into 「姓」 and 「名」. That is not in our database and was not read for this plan. The owner overwrites the three fields of each fan identity with `Fan` in the Zitadel Console, by hand: it is a one-time action on about 10 identities. No value is copied into a display name, because it was asked for as a first and a last name and a display name is public; and none into a full name, because the fan confirms that at a purchase.

Zitadel keeps its history as events, so the old values stay in its event store until the identity is deleted.

### 7. In the fan app

- **Images.** The display name stands on the line of the app's name, once, in all three images. One drawing function serves them, so there is one rule for the place, the smallest size (24 px) and the cut (「…」). The titles do not change.
- **Tier view.** Outside edit mode a row beside the share button leads to the sheet. Saving redraws the image, as a moved artist does.
- **Settings.** A row at the top of the Account section, away from 「チケットの名義」, which stays the only place of the full name.
- **Guest.** `guest.displayName` in the device's storage, read and written through `UserStore` like the guest's home. A stored value that breaks the rule counts as none, so it cannot make sign-up fail. `clearGuest()` removes it when a sign-in or a sign-up completes, and `SignedOut` removes it too, for a sign-up that was interrupted between the two. [Get Started] keeps it, like the other guest data: `stories/merge-guest-data-on-signup` said otherwise, against the Welcome route's spec and the app, and is corrected here.

### 8. Analytics

Emitted by the frontend. None carries the name.

| Event | When | Properties |
|---|---|---|
| `display_name.changed` | the sheet saved a new or removed name | `surface`: `tier` or `settings`; `is_set` |
| `tier.shared`, `timetable.shared` | as today | adds `has_display_name` |

### 9. Dispute evidence

`DisputeEvidenceAccount.Name` becomes `FullName` and is read from `User.full_name`. The provider's field is the customer's name, which a name chosen for the public does not answer. Today the field is never sent, because `User.name` is empty. The Privacy Policy already lists the full name and the payment provider; `payments-legal-compliance` task 3.2 decides whether its list of data sent to the provider must name it, and this change tells that one.

### Preview

**The fan app goes to preview first.** It adds a screen element to the Tier view and changes what fans post in public, which the owner should see on a real phone. The backend is released directly before it. The hosted login has no preview: its image is checked in a local container, goes live on merge, and the owner then signs up once on Android.

### Approval before archive

**Needed, and the approval on preview counts as it**, together with the owner's sign-up check. The change alters the UI and sign-up and drops a column.

## Risks / Trade-offs

- [How Android shows a passkey whose second name is empty was not seen] → The standard and web.dev both prescribe it. The owner checks it on Android right after the login image goes live; reverting that one line of the patch restores the present look.
- [A fan sets a legal name or an offensive one as display name] → The sheet says that it is public and need not be the real name. Only the fan's own images show it, so the fan is the one who posts it.
- [The login image goes live before the E2E sign-up helper is updated] → The production E2E sign-up test fails in between. The helper is the first frontend task and needs no release; no fan is affected.
- [Every Zitadel upgrade must rebase two patches instead of one] → The build fails when a patch does not apply, and `register.test.ts` covers the fixed values.
- [After `name` is dropped the previous backend release cannot run] → The drop is the last step, after the fan app's promotion.

## Migration Plan

Proto Release → backend (first migration, then release) → hosted login image → fan app on preview, then promoted → the profiles in Zitadel → second migration.

Rollback: until the second migration every release can go back to the previous one. A display name already stored is then not shown and not lost.
