## ADDED Requirements

### Requirement: A date can be a concert fans already see

Create SHALL take, for each event, an optional discovered Event that the member confirmed to be the same concert, and pass it on to Series.CreateDraft. A failure because another Event is in the way SHALL be returned unchanged as FailedPrecondition, storing no Series and no Event.

#### Scenario: Member confirms the discovered concert
- **WHEN** a member saves an event at Zepp Haneda on 2027-03-01 at 18:00 and names the discovered Event there, which has no start time
- **THEN** the returned Series has that Event as its DRAFT Event, fans see the same Concert as before, and nobody is notified

#### Scenario: Unanswered discovered concert
- **WHEN** a member saves the same event without naming the discovered Event
- **THEN** Create fails with FailedPrecondition and nothing is stored
