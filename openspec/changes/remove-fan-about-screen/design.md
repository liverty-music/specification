## Context

See proposal.md - Why. The route is `about` in `src/app-shell.ts` of `frontend` (`auth: false`, `header: false`, navigation bar shown). No spec describes the screen itself (`spec: null` in `src/route-specs.ts`). Many tests use it as the plainest public screen with its own lazy chunk.

## Goals / Non-Goals

**Goals:**
- A fan can reach none of the starter text.
- Each test that used `/about` checks as much as it did.

**Non-Goals:**
- Changing how unknown addresses are served. The fan app answers them with status 200 and without `noindex`; that is true of every unknown address and is reported as a follow-up.

## Decisions

### The old address shows the not-found screen

No redirect is added. Nothing links to `/about` and the sitemap never listed it, so there is no visitor to carry to another screen. The removed addresses `/events/<id>` and `/dashboard` behave the same way. A redirect to `/welcome` was considered and rejected: it would keep a route to maintain for an address nobody was given.

### `/consent` replaces `/about` in the tests

`/consent` is public, has no page header, shows the navigation bar and is its own lazy chunk, which are the properties of `/about` the tests rely on. Where a test depends on something `/consent` lacks (for example it calls the server or writes storage that the test counts), the test uses a legal document instead, and the implementation records which and why here.

### Release: directly to production

No preview. The change removes one unlinked screen, and CI builds and runs the app's routes.

### No approval before archive

No screen a fan can navigate to changes: nothing links to `/about`, and the not-found screen is unchanged. The owner approves the removal with this plan.

## Risks / Trade-offs

- [`require-verified-email-before-payment` also modifies the Brand Expression Registry, and a MODIFIED requirement replaces the whole text] → This plan removes the About row from its delta. If that change archives first, this change's delta is rebuilt from the new main spec before its own archive (task 2.1).
