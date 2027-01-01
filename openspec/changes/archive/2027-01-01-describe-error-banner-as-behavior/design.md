## Context

Requirements state what a fan sees; platform choices move here.

## Goals / Non-Goals

**Goals:** rewrite `global/error-banner` without changing behaviour.

**Non-Goals:** any change to the app.

## Decisions

- **Release and approval:** no release, preview or owner approval before archive, because only specs, tests and annotations change.
- **Proceeding ahead of `prepare-fan-web-for-public-launch`:** the owner decided on 2027-01-01 not to wait for its archive. Its only edits to these requirements are the contact address, which this change carries.
- **Where the platform choices stay:** the error history keeps the last 20 errors. The router restores the previous screen (`restorePreviousRouteTreeOnError`) in built apps only; on the development server it does not, so that a developer sees the failure where it happens.

## Where the removed text and the app differ

- The old text said the last 30 steps are kept and, with analytics on, included in the error report. The app keeps 30 steps in memory, but the report's steps are the ones the analytics SDK holds (`addExceptionStep`), which it limits by size (32 KB by default), not by count. The scenario therefore states no number.

## Risks / Trade-offs

- [`prepare-fan-web-for-public-launch` still holds a `global/error-banner` delta, which can no longer be archived] → its session is told to drop that delta and to point its task 4.7 at the tests of the living spec.
