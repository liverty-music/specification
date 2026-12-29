## Why

The Timetable Grid lists concerts by date in three lanes, one for each stage (HOME, NEAR, AWAY). The Timetable, the Welcome demo and Discovery's Concerts view show it. Its requirement "Timetable Grid Custom Element" (`components/infrastructure/fan/web/global/timetable-grid`) is written about a custom element and its bindings (`<timetable-grid>`, `dateGroups`, `isReadonly`) instead of what a fan sees and can do, against the store's rule on the subjects of a spec. Part of it describes something no screen does.

## What Changes

- Replace "Timetable Grid Custom Element" with two requirements about what a fan sees: each date lists its concerts in the lanes of their stages, and a laser beam (the spotlight effect) falls on each matched card (a card whose artist's hype level matches the concert).
- Drop what another requirement already states: the stage header, lanes and sticky date separator ("Three-Lane Timetable Grid Layout"), and opening a concert by tapping its card (the route specs of the Timetable, Welcome and Discovery).
- **Remove the read-only mode**, in which a tap on a card does nothing. No screen sets `isReadonly`: the Timetable, the Welcome demo and the Concerts view all leave it `false`. The property, the card's `readonly`, their scenario, stories and tests go.
- Remove two more requirements of the same spec, "Event card computes display properties" and "Live highway displays grouped events". They name a `LiveHighway` component that no longer exists, an HSL card background and a card date that the card does not have, and behaviour that the route specs state.
- Move two rules from the Timetable route's "Timetable uses semantic HTML structure" to the Timetable Grid spec: an empty lane shows a dash, and a screen reader reads dates and lanes as lists. They then cover all three screens.
- State two things the app does and no spec says: the Concerts view shows no laser beam, and the Welcome demo shows every concert unmatched, so no laser beam falls there either.
- Drop one clause with no successor: "the element's own CSS SHALL NOT establish a CSS containing block that would clip `position: fixed` children". It protected the laser beams when they were fixed to the viewport. They are now positioned inside the lane area.

Nothing a fan sees or does changes, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/timetable-grid`: two requirements added, three removed.
- `components/infrastructure/fan/web/route/timetable`: "Timetable uses semantic HTML structure" removed.
- `components/infrastructure/fan/web/route/welcome`: one requirement added for the unmatched cards of the Welcome demo.

## Other requirements with the same wording

Other fan web specs also make a custom element, a component or a binding the subject of a requirement. There are 16 such requirements in 9 specs, too many to rewrite here, so this change leaves them. The table lists them with a recommendation for one follow-up change per surface.

| spec under `components/infrastructure/fan/web/` | requirement | recommendation |
|---|---|---|
| `global/bottom-sheet` | Bottom Sheet Custom Element (34 scenarios) | A change of its own: state what a sheet does for a fan (opening, dismissing by swipe, tap outside or back, the page behind it, focus) and move the platform choices to a design record. |
| `global/snack-bar` | Snack Bar Component | Make the snack bar the subject; drop the Popover API details and the former `<toast-notification>` name. |
| `global/ui-primitives` | SVG Icon Component | Remove: a fan meets icons only through screens. Keep the size and colour rules in `design-tokens`. |
| `global/ui-primitives` | State Placeholder Component | State the shared layout of empty and informational states. |
| `global/ui-primitives` | Circular Progress Indicator | Make the progress indicator the subject; keep its sizes, accessibility and reduced motion. The organizer console shares it. |
| `global/page-header` | renders i18n title; supports trailing actions via slot; consistent visual styling; participates in route grid layout; globally registered; single shell-hosted instance | Keep the title, the height and one header across navigation, merged with "Page identity follows the displayed route". Remove the slot, grid area and registration rules, which a fan cannot observe. |
| `global/home-area-selector` | One home area selector serves every caller | State the selector's two steps; state where each screen saves the choice in that screen's spec. |
| `global/post-signup-dialog` | Dialog reliably opens when active is true at creation time | Fold into "Celebration Precedes Post-Signup Dialog" as when the dialog opens. |
| `global/app-shell` | Overlay elements excluded from grid flow | State that an overlay does not move the screen. It names `toast-notification` and `pwa-install-prompt`, which no longer exist. |
| `route/settings` | Consent Toggle Observable Binding | State that the consent switches show the current consent, also after a change made elsewhere. |
| `route/my-artists` | Inline Dot Slider | State what a fan sees and does on the artist row, without the row component and its event. |

Four more requirements have a class or service as their subject, and the same follow-ups can take them in: `route/timetable` "Timetable service groups concerts by date" (there is no `TimetableService`) and "Timetable routes event selection and shows its loading states", and `global/error-banner` "Captured errors are stored and exposed for display" and "Error boundary service captures errors and builds the report email".

## Impact

- `specification`: the three delta specs.
- `frontend`: the Timetable Grid and concert card (remove `isReadonly`, `readonly` and the unused `formattedDate`), the Welcome demo template (stop asking for beams that never appear), their stories and tests, and the `@spec` annotations of the renamed scenarios. No API, proto, data or infrastructure change.
