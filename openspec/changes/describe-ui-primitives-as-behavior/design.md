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
- The list of icon names is not kept in a spec: the type of the `name` property and the stories are its record.

### Empty states and progress

- `state-placeholder` takes the icon name as an attribute and the rest as projected content (`au-slot`); it uses the `xl` icon.
- `circular-progress` is one shared element of the fan app and the organizer console (`shared/ui/`).

### Button catalog

The button stories show the four variants side by side and compare them with an approved screenshot. This guards the variants' look; it is a test method, so it is no scenario.

### Release

- **Preview:** none. Nothing a fan sees changes.
- **Approval before archive:** not needed.
- **Analytics:** no event.

## Risks / Trade-offs

- [The icon set is no longer listed in a spec] → a missing icon fails the type check of the template's `name` and the stories.
