# Spec Delta

## ADDED Requirements

### Requirement: Opening the Concert page is recorded

Each time the Concert page shows an Event, the page SHALL send one usage analytics event with the Event, its performer shown first and the Concert page as the source, the same event that opening the concert sheet sends. A page that shows no Event, because there is none or the read failed, SHALL send none.

#### Scenario: Shared link opened

- **WHEN** a guest opens a shared link to an Event's Concert page
- **THEN** one concert view event is sent with the Event and the source Concert page

#### Scenario: Another date of the Series

- **WHEN** the fan switches to the tab of another date
- **THEN** one more concert view event is sent, with that date's Event

#### Scenario: Read fails and then succeeds

- **WHEN** reading the Event fails and the fan's retry succeeds
- **THEN** one concert view event is sent

#### Scenario: No such Event

- **WHEN** a fan opens a Concert page for an Event that does not exist
- **THEN** no concert view event is sent
