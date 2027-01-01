## Context

See proposal.md, "Why". Three screens of fan web show the Timetable Grid. This is what each asks of it today:

| screen | read-only | beam effect | lanes |
|---|---|---|---|
| Timetable | not set (`false`) | the fan's choice, off by default | HOME, NEAR, AWAY |
| Welcome demo | not set (`false`) | on, but no card is matched | HOME, NEAR, AWAY |
| Concerts view | not set (`false`) | off | HOME, NEAR |

The Welcome demo builds its concerts with a fixed hype level of Watch, on purpose (`welcome-route.ts`, `loadPreviewData`), so no card there is ever matched.

## Goals / Non-Goals

**Goals:**
- The requirement reads as behaviour, and each behaviour it held that a screen has is stated once.
- Code that only the removed wording described is removed.

**Non-Goals:**
- Any change a fan can see.
- The requirements listed in proposal.md, "Other requirements with the same wording".
- The CSS values and selectors in "Three-Lane Timetable Grid Layout". Its subject is the Timetable, not an element or a binding.

## Decisions

### Each scenario of the old requirement has one new home

The table shows where each scenario goes, so that no behaviour is lost.

| old scenario | new home |
|---|---|
| Render date groups with 3-column layout | "A date's concerts are in their stages' lanes"; the stage header and sticky date separator stay in "Three-Lane Timetable Grid Layout" |
| Laser beam effects for matched events | "Matched cards on screen are lit"; following the scroll stays in "The beam effect is presentational and costs nothing to render" |
| A laser beam has its card's colours | same name, under "A laser beam falls on each matched card" |
| Readonly mode suppresses card interaction | removed |
| Interactive mode dispatches event selection | the route specs: timetable "Timetable routes event selection and shows its loading states", welcome "A card opens the concert sheet", discovery "Concerts view list" |
| Empty lane display | "A lane without a concert shows a dash" |

The new requirements are added beside "Three-Lane Timetable Grid Layout". Merging them into it would rewrite its twelve scenarios without changing any of them.

### The read-only mode is removed

No screen sets it. The Welcome demo is the screen a read-only grid would fit, and it opens the concert sheet on a tap on purpose ("A card opens the concert sheet"). Keeping the property would keep a branch in the card's tap handling and two in the grid's template that only stories and tests reach.

Without the property, the grid's `home-spot.bind="!isReadonly"` is always on and the condition of the home-area prompt loses its `!isReadonly &&`. Both are true today on every screen.

### The `position: fixed` clause is dropped

The clause dates from a beam overlay fixed to the viewport, where a containing block on the grid would have clipped the beams. The overlay is now `position: absolute` over the lane area (`laser-beams.css`), and no stylesheet of the grid, its cards or its prompt card uses `position: fixed`. What the clause protected, a beam that reaches its card, is the scenario "Matched cards on screen are lit". The story's fixed-child probe goes with the clause, and the comment in `timetable-grid.ts` that still calls the overlay viewport-fixed is corrected.

### The Welcome demo asks for no beams

The demo's template sets `show-beams="true"`, which draws nothing because no card is matched, and reads as if the demo had beams. It becomes `show-beams.bind="false"`. The setting only adds a view timeline to matched cards, so nothing on screen changes.

### The Timetable Grid's lists carry `role="list"`

Found during implementation. `shared/styles/reset.css` removes the markers of every `ul` and `ol`, and MDN ([list-style, "Accessibility"](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style)) says: "Safari does not recognize ordered or unordered lists as lists in the accessibility tree if they have a list-style value of none, unless the list is nested within the `<nav>` navigation element." The grid's date list and each date's lane list therefore did not meet "A screen reader reads dates and lanes as lists" on Safari. Both get `role="list"`, as other lists of fan web do. Nothing on screen changes; VoiceOver on Safari now reads the two lists, the lane list with its existing label "Concerts". No browser engine of the tests reproduces Safari's rule, so the story asserts the attribute.

### Release

- **Preview:** none. Nothing a fan sees changes, so the release goes to production directly.
- **Approval before archive:** not needed. No UI, stored data, sign-in, payment or infrastructure change.
- **Analytics:** no event. No screen or fan action is added or changed.

## Risks / Trade-offs

- [A screen later needs cards that cannot be tapped] → add the mode then, with a requirement of that screen saying what a fan sees.
- [A regression in an invisible change is easy to miss] → the release task checks the two places the edited template reaches: tapping a card on the Welcome demo, and the lit HOME lane while the home-area prompt is open.
