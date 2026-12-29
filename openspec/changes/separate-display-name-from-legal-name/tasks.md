Each code task lands its tests, one per scenario of the specs it names, marked with the scenario.

## 1. specification: align with the finished change, then the proto

- [ ] 1.1 Start when `require-verified-email-before-payment` is archived. Merge `origin/main` into this branch, rewrite every MODIFIED requirement from the current main spec, and check that no new text there names a user's name (`grep -rnE "display name|User\.name"`). Verify with `openspec validate separate-display-name-from-legal-name --strict`.
- [ ] 1.2 Add `DisplayName`, `User.display_name`, `UserService.SetDisplayName` and `CreateRequest.display_name`; remove and reserve `User.name`; correct the comments that say a name comes from the token (design decision 3, `rpc-design` skill). The pull request carries the label `buf skip breaking`. Verify that CI's only breaking finding is the removal of field 5.
- [ ] 1.3 Add `display_name.changed` as dormant and `has_display_name` of `tier.shared` and `timetable.shared` to `docs/analytics/event-catalog.md` (design decision 8). Correct the line on the identity provider's display name in `docs/event-delivery-design.md`.
- [ ] 1.4 Cut the proto Release. Verify that the generated Go and TypeScript packages of that version can be installed.

## 2. backend: the display name

- [ ] 2.1 Migration: add `users.display_name` with its length check and comment, and give `users.name` the default `''` (design decision 4, step 1). Verify with a migration test that the previous release's insert and an insert without `name` both succeed.
- [ ] 2.2 The User entity with its display name rule, `User.UpdateDisplayName`, and Create and Delete with a display name. Nothing reads or writes `name` any more, the sign-in claims included. Verify with one test per scenario of `components/entity/user` "Display name" and "A display name comes only from the User", `components/entity/user/{create,delete,update-display-name}`; the store tests run against PostgreSQL.
- [ ] 2.3 `UserUseCase.SetDisplayName` and Create, the fan RPCs and the admin's GetByEmail. Verify with one test per scenario of `components/usecase/user/{create,set-display-name}` and `components/adapter/{fan,admin}/api/rpc/user`.
- [ ] 2.4 Dispute evidence carries the full name (design decision 9). Verify with one test per scenario of `components/entity/dispute/submit-evidence` "The evidence names the User by full name". Tell the session or the change `payments-legal-compliance` that task 3.2 has to cover it.
- [ ] 2.5 Merge (**the migration reaches production at once**) and release. Verify read-only that the migration is applied, that all backend workloads run the release, and that an announcement recorded after it holds no display name.

## 3. cloud-provisioning: sign-up asks for the email only

- [ ] 3.1 Add the further patch of the hosted login (design decision 5), with its unit tests in the login app. Verify with the built image against a local Zitadel v4.23.2 container, in Chrome with a virtual authenticator: one field on the sign-up page, the code step after it, the identity stored with `Fan` in all three name fields, `displayName` empty in the options given to `navigator.credentials.create`, and a sign-in with that passkey. Do the same for a passkey added later, one from a recovery link, and a member's passkey from an invitation, whose name is `<email> (<short name>)` (`components/infrastructure/organizer/web/global/hosted-login` "A member's passkey carries the user name and no second name").
- [ ] 3.2 Make the call of `signalCurrentUserDetails` that `require-verified-email-before-payment` shipped pass an empty `displayName`. Verify with one unit test per changed scenario of `components/infrastructure/fan/web/global/hosted-login` "A passkey sign-in keeps the passkey's name current", and in Chrome with a virtual authenticator: a passkey registered with a second name has none after the sign-in. If an empty string does not clear it, record that in design.md and correct the scenario "Passkey from before". Correct the stale comment about the login image in `src/zitadel/components/frontend.ts`.
- [ ] 3.3 Pin the new image for production and merge (**it goes live**). Verify in production that the sign-up page has the email field only and that signing in works.

## 4. frontend: the display name, on preview

- [ ] 4.1 Update the production E2E sign-up helper and `hosted-login-offers-no-password-setup.guest.spec.ts` to the one-field form. This comes first, because the production E2E sign-up fails from 3.3 until it is merged. Verify by running both against production, with the scenarios of `components/infrastructure/fan/web/global/hosted-login` "Sign-up asks for the email address only" and "A passkey carries the email and no second name".
- [ ] 4.2 Owner: on an Android phone, sign up at `https://liverty-music.app` with a new address, and look at how the passkey is named when saving it and when signing in again. When it shows blank or wrong, the display name line of the patch is reverted (design, Risks).
- [ ] 4.3 `UserStore` with the display name for a guest and a signed-in fan, and its rule. Settle the guest's display name in `ensureLoaded` and at `SignedOut`, where the home area is settled. Verify with one test per scenario of `stories/merge-guest-data-on-signup` that this change adds or modifies, and with the examples of `components/entity/user` "Display name".
- [ ] 4.4 The display name sheet, opened from the Tier view and from Settings, in Japanese and English. Verify with one component test per scenario of `components/infrastructure/fan/web/global/display-name-sheet`, `route/my-artists` "The Tier view leads to the display name" and `route/settings` "The Account section holds the display name", and with a Storybook story per state in both languages.
- [ ] 4.5 The three images draw the display name with one function. Verify with one test per scenario of `components/infrastructure/fan/web/global/share-preview` "Shared images show the display name" and "An image tells nothing private", and with sample images in the pull request: no name, `りん`, `miku❤️` and 20 full-width characters.
- [ ] 4.6 The analytics events of design decision 8, and the Privacy Policy in both languages with its new date. Verify with one test per scenario of `share-preview` "A share says whether it carried a display name" and `legal-document` "The Privacy Policy discloses the display name".
- [ ] 4.7 The admin console's Users screen. Verify with one test per scenario of `components/infrastructure/admin/web/route/users` that changed.
- [ ] 4.8 The E2E tests of `stories/put-my-name-on-shared-images`, one per scenario.
- [ ] 4.9 Set `display_name.changed` to active in the catalogue with a specification pull request, because the preview already sends it. Then publish the pre-release. Verify on preview, in Chrome: the name set as a guest, on the tier list image, kept through sign-up, and changed in Settings.
- [ ] 4.10 Owner: check on `https://preview.liverty-music.app` with an Android phone and approve: put a name on the tier list, share it, change and remove it in Settings, look at the two live lineup images.
- [ ] 4.11 Promote. Verify that the stable fan app and the admin console serve the release and that `display_name.changed` arrives in PostHog without a name.

## 5. The names already stored

- [ ] 5.1 backend: write the one-time program of design decision 6, with its copy and overwrite runs. Verify with tests for each rule (no full name, a full name already given, a full name already given with an unusable typed name, Latin letters, blank name, a sign-up that already holds `Fan`, second run, an identity without a User), that no name appears in its output, and against a local Zitadel v4.23.2 container that a machine user with `ORG_USER_MANAGER` may read and update the profile.
- [ ] 5.2 backend: after 3.3 is live, do the copy run in production. Verify with a read-only query that counts only: every User whose identity holds a usable name has a full name, no full name is `Fan Fan`, and the full names that existed before are unchanged.
- [ ] 5.3 backend: report the counts to the owner and ask for the approval of the overwrite run; then do it. Verify that every identity whose User has a full name holds `Fan` in the three fields, that signing in with an existing passkey still works, and remove the program.
- [ ] 5.4 backend: after a read-only query that shows no non-empty `users.name`, drop the column with the migration of design decision 4, step 3, and merge. Verify with a migration test that it fails while a row holds a value and passes otherwise, and read-only in production that the column is gone and the APIs answer.

## 6. specification: Purposes and documents

- [ ] 6.1 In the main spec, to be committed with the archive, edit the Purpose of `components/entity/user`: the attribute `name` goes, `display name` comes (optional; the public name the User chose, shown on shared images; rule in "Display name"), and the sentence that lists what a User carries.
- [ ] 6.2 Add `stories/put-my-name-on-shared-images` to `docs/stories-index.md`, and correct any document that says sign-up asks for a name. Verify that `grep -rnE "first name|last name|identity provider.s display name" docs openspec/specs` finds none about fans.
