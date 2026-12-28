## MODIFIED Requirements

### Requirement: The conflict dialog says what each choice keeps

The conflict dialog SHALL show the start time, open time and listed venue name of the candidate and of the existing event side by side, and offer `Keep existing`, `Adopt candidate` and `Publish as another show`. Its lede SHALL say that:

- the first two keep one event and list the candidate's artist as one of its performers;
- Keep existing keeps its venue, listed venue name and times and remembers the candidate's name;
- Adopt candidate gives it the candidate's and remembers the former name;
- a wrong listing is to be rejected.

#### Scenario: Dialog explains the choices

- **WHEN** approval detects a duplicate and presents the conflict dialog
- **THEN** the lede states what each of the three choices keeps, and that a wrong listing is to be rejected

### Requirement: Adopt refused for an Organizer's event

When Approve refuses adopt the candidate with FailedPrecondition (the existing event is an Organizer's, an Organizer is preparing it at its present venue, or another event is in the way), the conflict dialog SHALL stay open with the row kept in the queue and SHALL say that the event keeps its venue, listed venue name and times and that Keep existing or rejecting the candidate remains.

#### Scenario: Adopt refused

- **WHEN** the admin chooses Adopt candidate and Approve fails with FailedPrecondition
- **THEN** the dialog stays open, says to choose Keep existing or reject the candidate, and the row stays in the queue

## ADDED Requirements

### Requirement: The conflict dialog explains a second show and a published event

The conflict dialog's lede SHALL say that Publish as another show adds a second event and is for two shows on one day, and that an Organizer's published event keeps its performers, listed venue name and times, so Adopt candidate does not apply to it. An unknown time of the candidate replaces nothing. `Publish as another show` SHALL be disabled, with the reason, when the conflict says that no second event can exist beside the existing one.

#### Scenario: Two shows on one day

- **WHEN** the candidate starts at 18:00, the existing event at 13:00, and the admin chooses Publish as another show
- **THEN** Approve is called with that choice and the row leaves the queue on success

#### Scenario: Start time unknown

- **WHEN** the candidate has no start time and the existing event is at the same venue
- **THEN** Publish as another show is disabled and the dialog says a start time is needed to tell two shows apart
