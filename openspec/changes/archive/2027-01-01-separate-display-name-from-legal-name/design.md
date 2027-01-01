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

1 to 20 Unicode code points. The first is a letter, a number, a punctuation mark or a symbol, counting an unassigned code point as a symbol; the last is not white space; none is a control character, a line or paragraph separator, or a character that changes the writing direction (U+061C, U+200E, U+200F, U+202A to U+202E, U+2066 to U+2069), or a letter or symbol that is drawn blank (U+115F, U+1160, U+2800, U+3164, U+FFA0).

- The first-character rule excludes a leading space and a name made only of joiners or variation selectors. The five blank letters and symbols are named one by one, because Unicode classes them as visible ones and white-space trimming keeps them.
- The fan app trims the ends before it checks and sends. The backend rejects and does not repair, so what is stored is what the fan saw.
- One pattern serves the proto (RE2), Go and TypeScript, each with a test over the same table of examples. It names what may not come first (marks, separators, the categories Cc, Cf, Co and Cs, the five blank ones) instead of listing the four allowed classes, so a code point without a category yet passes. An emoji newer than the Unicode version of the server or the browser then gets the same answer on both sides. `\p{C}` would not do: in Go 1.25 and later and in JavaScript it includes unassigned code points (measured on 2026-12-30 with U+0378). The few reserved code points that will never be visible, such as U+2065, pass too and are not listed one by one: no keyboard types them, and only the fan's own images would show nothing.

*Alternative:* the Nickname profile of RFC 8266, which WebAuthn suggests. Measured with `golang.org/x/text/secure/precis` v0.45.0: it rejects `miku❤️` (U+FE0F) and `👨‍👩‍👧` (U+200D), which fans will type. Its purpose is comparing nicknames, and these are not compared.

### 3. API

- `entity.v1.DisplayName` (message with `value` and the rule of decision 2), and `User.display_name = 16`, optional.
- `UserService.SetDisplayName(display_name)`, beside `SetHome` (`rpc-design`: `Set<Attribute>` replaces one attribute). An absent `display_name` removes the stored one.
- `CreateRequest.display_name = 4`, optional, ignored when the User exists, as `home` is.
- `User.name = 5` is deprecated in that Release. A second Release removes it and reserves its number and name, once the fan app and the admin console that no longer read it are in production.

On the wire one Release would do: proto3 does not send an empty string, so a client built with the old package already receives no `name`. The second one is for the build. `require-verified-email-before-payment` upgrades the generated packages while this change is in progress, and its build would fail on the code that still reads the field.

Every place that shows the display name reads `User.display_name`, as returned by `UserService.Get`, `Create` and `SetDisplayName`; the admin console reads it from the User of `GetByEmail`. A guest's comes from the device.

`User.UpdateDisplayName` is a method of the User repository. It checks nothing before it writes except the rule, so it needs no lock; two devices writing at once leave the later value.

### 4. Moving the stored data

The stored `users.name` values were checked before deciding: all are empty, so there is nothing to copy into `display_name`.

1. Add `display_name TEXT NULL` with a length check, and give `name` the default `''`, so that the old and the new backend both run.
2. Release the backend, which no longer reads or writes `name`.
3. Drop `name` in a later migration that first raises an exception when any row holds a non-empty `name`. A value that appears unexpectedly stops the migration instead of being lost.

### 5. Sign-up and the passkey (hosted login image)

A further patch in `cloud-provisioning/zitadel-login/patches`, on top of those of `require-verified-email-before-payment`, which put the code before the passkey (its design decisions 8 and 11 on the branch `worktree-require-verified-email-before-payment`; `main` holds an older plan until its archive):

- `register-form.tsx` shows the email field only.
- `registerUser` takes no names. `addHumanUser` sends given name, family name and display name as the fixed value `Fan`. This is a **workaround** for Zitadel's required fields; it goes away when zitadel/zitadel#4386 is done. The identities of Organizer members already do so with `Owner` as given and family name; their display name is the user name.
- For an identity without a credential, the patch of `require-verified-email-before-payment` writes the typed name and the language before it sends the code. It now writes the fixed value in all three name fields, and the language as before. The write stays: an identity left unfinished before this image can hold a name a stranger typed, and the copy run of decision 6 would make it the fan's full name.
- The hosted login shows the display name on its account list, its signed-in page and the header of its other pages. It shows the sign-in name instead wherever the display name is the fixed value `Fan`, so that no account is called `Fan` (found while implementing; scenario "Account named by its email"). An identity that still holds a typed name shows it until the overwrite run of decision 6.
- `register-passkey.tsx` sets `publicKey.user.displayName` to the empty string before `navigator.credentials.create`. This holds for every passkey made there, a fan's or an Organizer member's, because both use the same page. A member's passkey carries `<email> (<short name>)` twice today, as its name and as its second name; it loses the repetition, and the name still tells it apart from the same person's fan passkey.

Where `require-verified-email-before-payment` calls `signalCurrentUserDetails`, which takes both names, it passes the display name of the identity. This change passes the empty string instead. That an empty string clears a second name was not measured; task 3.2 does it. An existing passkey keeps its second name until that call runs on its device.

*Alternatives.* The email as Zitadel's display name: a copy that every email change would have to update, and the standard asks for an empty string. Asking for a display name at sign-up: one more field in the step where fans drop out, before they have anything to put the name on.

*Verified on 2026-12-30* with the built image against a local Zitadel v4.23.2, in Chrome with a virtual authenticator: one field on the sign-up page, then the code screen; `Fan` in all three name fields, also for an identity left unfinished with a typed name; an empty `displayName` in the options of `navigator.credentials.create` at sign-up, when added later, from a recovery link and from a member's invitation (name `<email> (<short name>)`); a passkey sign-in with it. A passkey registered with the second name `山田 花子` had an empty one after the next passkey sign-in, so an empty string does clear it.

Zitadel's default email texts greet with the display name ("こんにちは Fan さん"). No fan receives one: the sign-up email has its own text without a name, and the backend sends the passkey link and the email code itself (`ReturnCode`). The hosted login's `VerifyEmail` mail goes only to an identity whose address is unverified, which sign-up no longer leaves behind.

### 6. The names already in Zitadel move to the full name

The people who signed up typed their names into 「姓」 and 「名」. Only Zitadel holds them, so they are moved before the fields are overwritten with `Fan`. They become the User's **full name**: they were asked for as a first and a last name, which is what a full name is. They do not become a display name, because that one is public and the fan did not choose to publish them.

- **A User without a full name** gets `<family name> <given name>`, as in `山田 花子`; when both are written in Latin letters, `<given name> <family name>`.
- **A User who already has a full name keeps it.** They gave it later, for their tickets. In production 3 of 10 Users have one.
- **A name already `Fan` is no name.** Everyone who signs up after the new login image is live has it in both fields. Both runs skip these identities, so that nobody gets the full name `Fan Fan`.
- **A User without a full name whose typed name breaks the full name rule** (blank, or over 200 characters) gets none, and the identity is not overwritten, because it holds the only copy.

The fan still confirms the name before it is used: checkout, the lottery entry and the resale entry open with it filled in, and Settings shows it and lets the fan change it. The full name and the phone number are stored independently, so a full name without a phone number is valid.

A one-time backend program does it with the backend's own Zitadel machine user (`ORG_USER_MANAGER` on the product organization), which already reads identities. It has two separate runs, so that the copy is checked before anything is destroyed:

1. **Copy**: writes the full name only where it is absent (`WHERE full_name IS NULL`).
2. **Overwrite**: sets the three name fields to `Fan`, only for an identity whose User has a full name, whether copied or given by the fan. The owner approves this run, because it cannot be undone from the current profile.

Both runs can be repeated, and print counts and User ids, never a name. They run after the new login image is live, so that no further name is typed in between. The program is deleted afterwards. An identity without a User has nowhere to move its name to; it is counted, left as it is and reported to the owner.

Zitadel keeps its history as events, so the old values stay in its event store until the identity is deleted.

*Alternative.* The owner overwrites the fields by hand in the Console: the names would be lost, or copied by hand into a database that people only read.

### 7. In the fan app

- **Images.** The display name stands on the line of the app's name, once, in all three images. One drawing function serves them, so there is one rule for the place, the smallest size (24 px) and the cut (「…」). The titles do not change.
- **Tier view.** Outside edit mode a row beside the share button leads to the sheet. Saving redraws the image, as a moved artist does.
- **Settings.** A row at the top of the Account section, away from 「チケットの名義」, which stays the only place of the full name.
- **Guest.** `guest.displayName` in the device's storage, read and written through `UserStore` like the guest's home. A stored value that breaks the rule counts as none, so it cannot make sign-up fail. It is settled where the home area is: `UserStore.ensureLoaded` gives both to the user-create call, at sign-up or at the next start after a failed one, and removes them once the account is loaded; `SignedOut` removes what is left, at sign-out and when another account signs in over a lapsed session. [Get Started] keeps it, like the other guest data. The texts of `stories/merge-guest-data-on-signup` this change modifies are those of `resolve-living-spec-contradictions`, archived on 2026-12-30.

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

**Needed, and the approval on preview counts as it**, together with the owner's sign-up check. The change alters the UI and sign-up and drops a column. Both are given: the owner approved v1.219.1 on preview on 2026-12-31, and on 2027-01-01 signed up a new account in production on Android without a problem.

## Risks / Trade-offs

- [How Android shows a passkey whose second name is empty was not seen] → The standard and web.dev both prescribe it. The owner checks it on Android right after the login image goes live; reverting that one line of the patch restores the present look.
- [A fan sets a legal name or an offensive one as display name] → The field is labelled a nickname, and the sheet says that it appears on shared images. Only the fan's own images show it, so the fan is the one who posts it.
- [The login image goes live before the E2E sign-up helper is updated] → The production E2E sign-up test fails in between. The helper is the first frontend task and needs no release; no fan is affected.
- [Every Zitadel upgrade must rebase two patches instead of one] → The build fails when a patch does not apply, and `register.test.ts` covers the fixed values.
- [What someone typed at sign-up is not their legal name] → It is only filled in for them: every purchase shows it before use, and Settings changes it.
- [After `name` is dropped the previous backend release cannot run] → The drop is the last step, after the fan app's promotion.

## Findings from the login image rollout

liverty-music/cloud-provisioning#1021 went live on 2026-12-30 (image `v4.23.2-lm.05aa304d694e`, ArgoCD `Synced Healthy`). Checked in production: the sign-up page has one text field, `email`, and the E2E password test user signs in. A passkey sign-up and sign-in were not run in production; task 4.2 does it on Android.

### Scenarios covered inside the login image

The archive gate does not see the tests inside the login image patches.

@spec-manual components/infrastructure/fan/web/global/hosted-login "Sign-in field asks for the email address" -- unit test in `zitadel-login/patches/0009` (`username-form-label.test.tsx`), run by the image build, and the production sign-in screen (task 3.5)
@spec-manual components/infrastructure/organizer/web/global/hosted-login "Member's sign-in field asks for the email address" -- unit test in `zitadel-login/patches/0009` (`username-form-label.test.tsx`), run by the image build, and the production sign-in screen (task 3.5)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Identity without a name" -- unit test in `zitadel-login/patches/0005` (`register.test.ts`), run by the image build, and the container run of 2026-12-30 (decision 5)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Account named by its email" -- unit test in `zitadel-login/patches/0005` (`user-avatar.test.tsx`), run by the image build, and the account list and signed-in page in the container run of 2026-12-30 (decision 5)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Fan with a display name" -- unit test in `zitadel-login/patches/0005` (`register-passkey.test.tsx`), run by the image build: the passkey gets an empty second name whatever the identity holds
@spec-manual components/infrastructure/fan/web/global/hosted-login "Choosing a credential to set up offers no password" -- unit tests in `zitadel-login/patches/0001`, run by the image build; unchanged by this change
@spec-manual components/infrastructure/fan/web/global/hosted-login "Password sent to the hosted login without its pages" -- unit tests in `zitadel-login/patches/0001`, run by the image build; unchanged by this change
@spec-manual components/infrastructure/fan/web/global/hosted-login "Name after a change" -- unit test in `zitadel-login/patches/0005` (`login-passkey.test.tsx`), run by the image build
@spec-manual components/infrastructure/fan/web/global/hosted-login "Browser without support" -- unit tests in `zitadel-login/patches/0002` (`login-passkey.test.tsx`), run by the image build
@spec-manual components/infrastructure/fan/web/global/hosted-login "Passkey from before" -- unit test in `zitadel-login/patches/0005` (`login-passkey.test.tsx`), run by the image build, and the container run of 2026-12-30 (decision 5)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Left before the code" -- unit test in `zitadel-login/patches/0003` (`register.test.ts`), run by the image build
@spec-manual components/infrastructure/fan/web/global/hosted-login "Left after the code" -- unit test in `zitadel-login/patches/0003` (`register.test.ts`), run by the image build
@spec-manual components/infrastructure/fan/web/global/hosted-login "Somebody else typed the address first" -- unit tests in `zitadel-login/patches/0003` (`register.test.ts`, `verify/page.test.tsx`), run by the image build
@spec-manual components/infrastructure/fan/web/global/hosted-login "Name from an earlier sign-up" -- unit test in `zitadel-login/patches/0005` (`register.test.ts`), run by the image build, and the container run of 2026-12-30 (decision 5)
@spec-manual components/infrastructure/fan/web/global/hosted-login "Address already in use" -- unit tests in `zitadel-login/patches/0003` (`register.test.ts`), run by the image build
@spec-manual components/infrastructure/organizer/web/global/hosted-login "Owner sets up a passkey from the invitation" -- unit test in `zitadel-login/patches/0005` (`register-passkey.test.tsx`), run by the image build, and the container run of 2026-12-30 (decision 5)
@spec-manual components/infrastructure/organizer/web/global/hosted-login "Fan and owner with the same email" -- unit test in `zitadel-login/patches/0005` (`register-passkey.test.tsx`), run by the image build

## Migration Plan

Proto Release → backend (first migration, then release) → hosted login image → fan app on preview, then promoted → the names in Zitadel copied to the full name, then overwritten → second migration → proto Release without `User.name`.

This change does not wait for the archive of `require-verified-email-before-payment`. It waits only where both touch the same thing:

| Step here | Waits for, in that change | Why |
|---|---|---|
| proto, backend | task 4.11, the release that stores the verified state | both change `UserService.Create` and the User's table |
| hosted login image | task 3.7, the login image in production; 4.11 follows it, so it holds already | this patch is applied on top of that one |
| fan app | task 5.8, the promotion | both change Settings, and there is one preview |
| MODIFIED requirements, this archive | its archive | they are rewritten from the main spec |

Rollback: until the second migration every release can go back to the previous one. A display name already stored is then not shown and not lost.

## Findings from the backend release

v1.211.0 was released on 2026-12-30 and applied migration `20261230055559_add_user_display_name`. Read-only in production after the rollout: all backend workloads run v1.211.0, `users.display_name` exists, `fan_api` may update it, and none of the 11 Users has a `name` or a display name.

No announcement had been recorded since the release, and no User had a display name, so task 2.5's check that an announcement holds no display name could not be made. The encoder and repository tests cover it; task 5.4 repeats it in production, after the preview has given some User a display name.

## Findings from the copy run

The copy run of task 5.2 ran in production on 2026-12-30, after task 3.4 and before the fan app promotion (nothing in it depends on the fan app).

| | Count |
|---|---|
| Identities listed | 11 |
| User already had a full name, kept (md5 of each unchanged) | 3 |
| Full name copied | 8 |
| Unusable typed name, already `Fan`, or without a User | 0 |

After the run all 11 Users have a full name, none is `Fan Fan`, and a second dry run copies nothing. The overwrite run is therefore expected to cover 11 identities. The Migration Plan places it after the fan app promotion (task 4.11), so its approval (task 5.3) is asked then.

## Findings from the overwrite run

The owner approved the run of task 5.3, and it ran in production on 2026-12-31. It overwrote 11 identities; a read-only check then found all three name fields `Fan` in all 11. One further identity has no User (it did not exist at the copy run) and was left as it is. The program is removed (liverty-music/backend#1217). The owner then signed in with an existing passkey (2027-01-01).

## Findings from dropping users.name

The migration of decision 4, step 3 applied in production on 2026-12-31 (liverty-music/backend#1215), after a read-only query showed an empty name in all 11 rows. The column is gone, every workload is ready, and none logged an error in the 10 minutes after it. The owner then saved a display name and signed in: the `USER.signed_in` announcement of that sign-in carries the email and neither the display name nor the full name.

The owner also reported that the sign-in screen labels its email field with the login name label (ログイン名) instead of Email; handed to the cloud-provisioning session, cause not yet looked into.
