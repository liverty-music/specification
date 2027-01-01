## Context

Requirements state what a fan sees; platform choices move here.

## Goals / Non-Goals

**Goals:** rewrite `global/error-banner` without changing behaviour.

**Non-Goals:** any change to the app.

## Decisions

- **Release and approval:** no release, preview or owner approval before archive, because only specs, tests and annotations change.
- **Proceeding ahead of `prepare-fan-web-for-public-launch`:** the owner decided on 2027-01-01 not to wait for its archive. Its only edits to these requirements are the contact address, which this change carries.
- **Where the platform choices stay:** the error history keeps the last 20 errors. The router restores the previous screen (`restorePreviousRouteTreeOnError`) in built apps only; on the development server it does not, so that a developer sees the failure where it happens.

## Risks / Trade-offs

- [The other change's branch still holds its `global/error-banner` delta] → its session is told to drop it when it merges `main`.
