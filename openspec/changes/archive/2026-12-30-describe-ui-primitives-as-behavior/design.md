## Context

See proposal.md, "Why".

## Goals / Non-Goals

**Goals:** each requirement says what a fan sees; the implementation choices worth keeping are recorded here.

**Non-Goals:** any change a fan can see; the other requirements of `ui-primitives`, which already describe behavior.

## Decisions

### Icons

- One element, `svg-icon`, holds every icon definition, so no template carries inline SVG. It renders only the named icon (`switch.bind`) and nothing for an unknown name.
- A size step is the host's `data-size` (`sm`, `md`, `lg`, `xl`); without one it is `1em`.
- Stroke icons use `stroke="currentColor"`, filled ones (`warning`, `x-circle`) `fill="currentColor"`.
- The list of icon names is not kept in a spec: the element's template is its record, and the stories check a fixed list of names.

### Empty states and progress

- `state-placeholder` takes the icon name as an attribute and the rest as projected content (`au-slot`); it uses the `xl` icon.
- `circular-progress` is one shared element of the fan app and the organizer console (`shared/ui/`).

### Which screens the empty-state rule names

The rule names the three screens that use `state-placeholder` for an empty state. Notifications, lottery entries and resale entries say the same in a plain paragraph at the start of the page column. This change does not decide whether they should look alike.

A message without an icon is no scenario: every screen that uses the placeholder for an empty state gives it one.

### Button catalog

The button stories show the four variants side by side and compare them with an approved screenshot. This guards the variants' look; it is a test method, so it is no scenario.

### Release

- **Preview:** none. Nothing a fan sees changes.
- **Approval before archive:** not needed.
- **Analytics:** no event.

## Risks / Trade-offs

- [The icon set is no longer listed in a spec] → `name` is a plain `string`, so a mistyped name draws nothing without a type error; the stories cover only their list. The spec list did not prevent this either.
