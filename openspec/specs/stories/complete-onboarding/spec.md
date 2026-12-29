# Complete onboarding

## Purpose

Guides a new user through the onboarding sequence from landing to an irreversible completed state, tracking concert-search progress, presenting a final non-blocking analytics notice, and routing the app based on completion status.

## Requirements

### Requirement: Onboarding is one latched state

The fan web app SHALL model onboarding as a single persisted yes/no state, not an ordered step machine. A brand-new visitor SHALL start in `onboarding`, the state SHALL persist on the device across sessions (an absent value means `onboarding`), and it SHALL move exactly once, irreversibly, to `completed`, except via an explicit fresh-onboarding reset. "The Timetable tab is held until the onboarding progress is 100%" states what the tab does meanwhile.

#### Scenario: Brand-new user defaults to onboarding

- **WHEN** a user opens the app for the first time on a device with no stored onboarding state
- **THEN** the fan SHALL be in onboarding

#### Scenario: Completion is one-way

- **WHEN** onboarding is already completed
- **AND** the user revisits the timetable or any onboarding-relevant surface
- **THEN** onboarding SHALL stay completed

### Requirement: Onboarding has no steps and no route guard

There SHALL be no onboarding steps and no route guard for onboarding: every route opens from its address at any time, and a guest with no follows is guided there by an in-page empty-state CTA, not a redirect.

#### Scenario: A link to the timetable below 100%

- **WHEN** a fan in onboarding with no followed artist opens `/timetable` from a link or a notification
- **THEN** the timetable SHALL be displayed, not Discovery
- **AND** its empty state SHALL be shown once no home-area prompt is open over it
- **AND** the empty state SHALL say that followed artists' concerts appear there and offer the way to Discovery

### Requirement: Onboarding completes on a meaningful timetable arrival or sign-in

Onboarding SHALL have these states and transitions:

| State        | Description                                   |
|--------------|-----------------------------------------------|
| `onboarding` | First-run experience (default for a new user) |
| `completed`  | Onboarding finished (terminal; one-way)       |

```mermaid
stateDiagram-v2
    [*] --> onboarding
    onboarding --> completed : meaningful timetable arrival OR sign-in / sign-up
    completed --> [*]
```

#### Scenario: Completion latches on first meaningful timetable arrival

- **WHEN** a fan in onboarding reaches the timetable
- **AND** the timetable is real (a home area is set and the concert data has loaded)
- **AND** the fan follows at least one artist
- **THEN** onboarding SHALL become completed
- **AND** the latch SHALL be evaluated after the light-celebration decision (so that decision still sees the fan in onboarding), honoring the deferral while the home area is not yet chosen

#### Scenario: Completion latches after choosing the home area on arrival

- **WHEN** a fan in onboarding who follows at least one artist reaches the timetable without a home area
- **AND** the fan chooses a home area in the home-area prompt
- **AND** the timetable then loads, including when it loads from concert data already fetched earlier in the same session
- **THEN** onboarding SHALL become completed exactly once

#### Scenario: Latch is independent of whether the celebration is shown

- **WHEN** a fan in onboarding reaches a meaningful first timetable (home area set, data loaded, at least one followed artist)
- **AND** the light celebration is suppressed (it was already shown in an earlier session, or the timetable holds no concert)
- **THEN** onboarding SHALL still become completed
- **AND** the latch SHALL NOT be gated on the celebration overlay actually rendering

#### Scenario: A friend on the tier list story reaches the Timetable by the bottom navigation

- **WHEN** a fan in onboarding on the tier list story (stories/recommend-liverty-music-to-a-friend), who follows at least one artist, shares the tier list and stays on the Tier view, then taps the Timetable on the bottom navigation
- **AND** chooses a home area in the home-area prompt
- **THEN** onboarding SHALL become completed, as for any other fan who reaches a meaningful first timetable

#### Scenario: No latch for a zero-follow timetable arrival

- **WHEN** a fan in onboarding with zero followed artists lands on the timetable (e.g. via deep link, served the empty-state CTA)
- **THEN** onboarding SHALL NOT become completed
- **AND** the fan SHALL stay in onboarding so the onboarding progress on Discovery still applies until the fan follows an artist or signs in

#### Scenario: Completion latches on sign-in or sign-up

- **WHEN** a user completes a successful sign-up or sign-in through the auth callback
- **THEN** onboarding SHALL become completed
- **AND** completing it again when it is already completed SHALL change nothing

### Requirement: The Timetable tab is held until the onboarding progress is 100%

While in onboarding and the onboarding progress on Discovery is below 100%, tapping the Timetable navigation tab SHALL NOT open the timetable: the fan SHALL stay with Discovery and a snack bar SHALL say how far the progress is, in the same percentage the progress shows. The tab SHALL open the timetable once the progress is 100%. When the progress is not yet known, as after a page load, the app SHALL work it out before deciding.

#### Scenario: The Timetable tab below 100% stays on Discovery

- **WHEN** a fan in onboarding whose progress is below 100% taps the Timetable tab
- **THEN** Discovery SHALL be displayed
- **AND** a snack bar SHALL say the progress percentage and ask the fan to follow more artists

#### Scenario: The Timetable tab opens at 100%

- **WHEN** a fan in onboarding whose progress is 100% taps the Timetable tab
- **THEN** the timetable SHALL be displayed
