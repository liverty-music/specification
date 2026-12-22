## Why

The `app-shell` spec still requires a `<page-shell>` custom element, but frontend commit adbf33a8 (2026-03-15, "delete page-shell") removed it, and no source, test or story in frontend refers to it now. The requirement describes behavior no screen has, so a reader of the spec looks for a component that does not exist. It was found while closing out `keep-shell-still-during-view-transition`.

## What Changes

- Remove the requirement "Page Shell Component" and its four scenarios from the `app-shell` spec.
- No code changes: the element is already gone.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: the requirement "Page Shell Component" is removed.

## Impact

- Spec only. No frontend, backend or infrastructure change, no release.
- No analytics event: nothing a fan does changes.
