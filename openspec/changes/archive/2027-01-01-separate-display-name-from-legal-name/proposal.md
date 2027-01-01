## Why

A fan has no name of their own choosing in Liverty Music, so the images they share carry nothing that says who made them. The product wants fans to post those images and, later, to meet each other, and that needs a public name that is not the legal one.

The names that exist today get in the way. Sign-up demands a first and a last name, which reads as a request for the legal name and which nothing uses. `User.name` is meant to hold that name, but it is empty for every User in production (10 of 10, read on 2026-12-29), because the access token never carries it.

## What Changes

- **Display name**: a fan can choose a display name of 1 to 20 characters, change it and remove it at any time. It is optional, need not be unique, and is never filled in from another name or from the email address.
- **Shared images**: the tier list image and the two live lineup images show the display name when the fan has set one. Without one they look as they do today.
- **Where it is set**: from the Tier view and from Settings, in one bottom sheet. A guest can set it too; it is kept on the device and moves to the account at sign-up.
- **Sign-up asks for the email address only.** The first-name and last-name fields go away.
- **Passkeys** carry the email address and no second name.
- **BREAKING**: `User.name` is removed from the API and the database. No value is lost: every stored one is empty.
- **The names typed at sign-up are kept.** The first and last name that existing fans typed move from the identity provider to their full name, unless they already gave one. Only then are they overwritten at the identity provider.
- **Dispute evidence** names the User by the full name instead of `User.name`.
- **The admin console's Users screen** shows the display name, and names a User by email address before deleting.
- **The Privacy Policy** lists the display name and says where it appears.

## Capabilities

### New Capabilities

- `components/entity/user/update-display-name`: stores or removes a User's display name
- `components/usecase/user/set-display-name`: the caller changes or removes their own display name
- `components/infrastructure/fan/web/global/display-name-sheet`: the bottom sheet where a guest or a fan sets it
- `stories/put-my-name-on-shared-images`: a fan's chosen name on what they share, from guest to account

### Modified Capabilities

- `components/entity/user` (also Purpose): the display name and its rule; the attribute `name` goes away
- `components/entity/user/create`: stores a display name; the announcement carries none
- `components/entity/user/delete`: the display name goes with the User
- `components/usecase/user/create`: takes an optional display name instead of the identity's name
- `components/entity/dispute/submit-evidence`: the account carries the full name, never the display name. `components/usecase/dispute/submit-evidence` is unchanged: it hands over the account it reads with User.Get
- `components/adapter/fan/api/rpc/user`: Create takes no name from the sign-in; SetDisplayName is added; a returned User carries the display name
- `components/adapter/admin/api/rpc/user`: GetByEmail returns the display name
- `components/infrastructure/admin/web/route/users`: shows the display name; the deletion dialog names the email address
- `components/infrastructure/backend/process/event-delivery`: no announcement carries a display name
- `components/infrastructure/fan/web/global/hosted-login`: sign-up asks for the email only; a passkey carries no second name, and loses the one it has at the next sign-in; an unfinished sign-up goes on without the name typed before
- `components/infrastructure/organizer/web/global/hosted-login`: a member's passkey carries the user name and no second name
- `components/infrastructure/fan/web/global/share-preview`: the shared images show the display name; what stays private is stated by name
- `components/infrastructure/fan/web/route/my-artists`: the Tier view leads to the display name
- `components/infrastructure/fan/web/route/settings`: a display name row in the Account section
- `components/infrastructure/fan/web/global/legal-document`: the Privacy Policy discloses the display name
- `stories/merge-guest-data-on-signup`: a guest's display name moves to the new account and never stays for the next person

## Impact

- **specification**: `User`, `UserService` (a proto Release that adds the display name, and a later one with a breaking removal), the analytics catalogue.
- **backend**: two migrations (add `users.display_name`; later drop `users.name`), the User entity, repository and usecases, dispute evidence, the sign-in claims.
- **cloud-provisioning**: a further patch of the hosted login image. It goes live when merged.
- **frontend**: the fan app (images, Tier view, Settings, guest storage, Privacy Policy), the admin console, the production E2E sign-up helper.
- **Zitadel**: the names in the profiles of the existing fan identities are copied to the full name by a one-time backend program, then overwritten once the owner approves.
- **Analytics**: a new event `display_name.changed`; `tier.shared` and `timetable.shared` say whether the image showed a display name. The effect on sign-up is read from the existing `auth.started` and `user.created`.
- **Depends on** `require-verified-email-before-payment`, which changes the same User, hosted login and Settings. The two run side by side: each part of this change starts when that one has shipped the same part, and this one is archived after it (design.md, Migration Plan).
