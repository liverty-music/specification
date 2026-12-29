## Why

Most requirements of the page header spec (`components/infrastructure/fan/web/global/page-header`) are written about a custom element, its bindings and the shell's layout (`page-header` CE, `title-key`, `au-slot`, `grid-area`) instead of what a fan sees and can do, against the store's rule on the subjects of a spec. Part of it describes things no screen does.

This is the first change of a series that rewrites the fan web requirements with this wording, listed in the archived `describe-timetable-grid-as-behavior`, "Other requirements with the same wording".

## What Changes

- Remove "Auth Status UI Redesign". The header shows no user name and no sign-in button; a guest signs in from Settings.
- Remove the requirements a fan cannot observe: the trailing slot, the grid area and the global registration. The one thing shown in the slot today, Discovery's onboarding progress, is stated by the Discovery spec ("Onboarding progress in the page header").
- Remove "Page header renders i18n title". "Page identity follows the displayed route" and "A screen has one English title" state what a fan sees of the title.
- Fold "Page header is a single shell-hosted instance bound to the displayed route" into "Page identity follows the displayed route": the header stays in place while its title changes, and a screen keeps its title while shown.
- Rename "Page header provides consistent visual styling" to "The page header looks the same on every screen" and state it about the header a fan sees.
- State the notification bell about the page header, without "shell-hosted".
- Rewrite the spec's Purpose, which still names trailing actions and authentication status.

Nothing a fan sees or does changes, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/page-header`: one requirement renamed, three modified, five removed.

## Impact

- `specification`: the delta spec and the Purpose of the page header spec.
- `frontend`: the `@spec` annotations of two renamed scenarios. No code, API, proto, data or infrastructure change, and no release.
